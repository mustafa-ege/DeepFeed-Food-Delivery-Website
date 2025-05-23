import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { AuthContext } from '../../context/AuthContext';
import { loadStripe } from '@stripe/stripe-js';
import {
    Elements,
    CardNumberElement,
    CardExpiryElement,
    CardCvcElement,
    useStripe,
    useElements
} from '@stripe/react-stripe-js';
import axios from 'axios';
import { Container, Form, Button, Spinner, Alert } from 'react-bootstrap';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const CheckoutForm = () => {
    const { cart, clearCart, loading: cartLoading } = useCart();
    const { currentUser } = useContext(AuthContext);
    const [address, setAddress] = useState('');
    const [useDefaultAddress, setUseDefaultAddress] = useState(true);
    const [defaultAddress, setDefaultAddress] = useState('');
    const [specialInstructions, setSpecialInstructions] = useState('');
    const [customerId, setCustomerId] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [cardError, setCardError] = useState('');

    const stripe = useStripe();
    const elements = useElements();
    const navigate = useNavigate();

    const stripeStyle = {
        base: {
            fontSize: '16px',
            color: '#212529',
            fontFamily: '"Segoe UI", system-ui, sans-serif',
            '::placeholder': { color: '#adb5bd' },
            iconColor: '#666EE8'
        },
        invalid: {
            color: '#dc3545',
            iconColor: '#dc3545'
        }
    };

    useEffect(() => {
        const fetchCustomer = async () => {
            try {
                const res = await axios.get(`/api/customers/by-user/${currentUser.userId}`);
                setCustomerId(res.data.id);
                setDefaultAddress(res.data.address || '');
                setAddress(res.data.address || '');
            } catch (err) {
                setError('Failed to load customer information.');
                toast.error('Could not load your profile info.');
            }
        };
        if (currentUser?.userId) fetchCustomer();
    }, [currentUser]);

    useEffect(() => {
        setAddress(useDefaultAddress ? defaultAddress : '');
    }, [useDefaultAddress, defaultAddress]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (cartLoading) return toast.warn("Cart is still loading.");
        if (!stripe || !elements || !customerId) return toast.error("Stripe not ready.");
        if (!cart?.cartItems?.length) return toast.error("Cart is empty.");

        setLoading(true);
        setError(null);

        try {
            const amount = (cart.cartItems.reduce((acc, item) => acc + item.priceAtCart * item.quantity, 0) || 0) + (cart.deliveryFee || 0);
            const formData = new URLSearchParams();
            formData.append("amount", Math.round(amount));
            formData.append("customerId", customerId);

            const { data } = await axios.post('/api/payment/create-payment-intent', formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });

            const cardElement = elements.getElement(CardNumberElement);
            const result = await stripe.confirmCardPayment(data.clientSecret, {
                payment_method: { card: cardElement }
            });

            if (result.error) throw new Error(result.error.message);

            const confirmRes = await axios.post('/api/orders/place-paid', {
                customerId,
                address,
                paymentIntentId: result.paymentIntent.id,
                specialInstructions
            });

            await clearCart();
            navigate(`/order-confirmation/${confirmRes.data.id}`);
        } catch (err) {
            const msg = err.response?.data || err.message || 'Payment failed.';
            setError(msg);
            toast.error(msg);
            navigate('/payment-error', { state: { message: msg } });
        } finally {
            setLoading(false);
        }
    };

    if (cartLoading) {
        return (
            <div className="text-center my-4">
                <Spinner animation="border" />
                <p>Loading your cart...</p>
            </div>
        );
    }

    return (
        <>
            <Form
                onSubmit={handleSubmit}
                style={{ maxWidth: '600px', margin: '0 auto', boxShadow: '0 0 12px rgba(0,0,0,0.1)', padding: '2rem', borderRadius: '8px', background: '#fff' }}
            >
                <h3 className="mb-4">Checkout</h3>
                {error && <Alert variant="danger">{error}</Alert>}

                <Form.Group className="mb-3" controlId="useDefault">
                    <Form.Check
                        type="checkbox"
                        label="Use my default address"
                        checked={useDefaultAddress}
                        onChange={(e) => setUseDefaultAddress(e.target.checked)}
                    />
                </Form.Group>

                <Form.Group className="mb-3" controlId="address">
                    <Form.Label>Delivery Address</Form.Label>
                    <Form.Control
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Enter delivery address"
                        disabled={useDefaultAddress}
                        required
                    />
                </Form.Group>

                <Form.Group className="mb-3" controlId="specialInstructions">
                    <Form.Label>Special Instructions</Form.Label>
                    <Form.Control
                        as="textarea"
                        value={specialInstructions}
                        onChange={(e) => setSpecialInstructions(e.target.value)}
                        placeholder="e.g., leave at the door"
                        rows={3}
                    />
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>Card Number</Form.Label>
                    <div className="form-control p-2">
                        <CardNumberElement options={{ style: stripeStyle }} onChange={(e) => setCardError(e.error?.message || '')} />
                    </div>
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>Expiration Date</Form.Label>
                    <div className="form-control p-2">
                        <CardExpiryElement options={{ style: stripeStyle }} onChange={(e) => setCardError(e.error?.message || '')} />
                    </div>
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>CVC</Form.Label>
                    <div className="form-control p-2">
                        <CardCvcElement options={{ style: stripeStyle }} onChange={(e) => setCardError(e.error?.message || '')} />
                    </div>
                </Form.Group>

                {cardError && <div style={{ color: '#dc3545', marginTop: '0.5rem', fontSize: '0.875rem' }}>{cardError}</div>}

                <p className="text-end fw-bold mt-3">
                    Total: ${(cart?.cartItems.reduce((acc, item) => acc + item.priceAtCart * item.quantity, 0) + (cart?.deliveryFee || 0)).toFixed(2)}
                </p>

                <Button
                    variant="success"
                    type="submit"
                    className="mt-3 w-100"
                    disabled={loading || cartLoading || !stripe || !cart?.cartItems?.length || !!cardError}
                >
                    {loading ? <Spinner animation="border" size="sm" /> : 'Pay & Place Order'}
                </Button>
            </Form>

            <ToastContainer position="top-center" autoClose={5000} />
        </>
    );
};

const CheckoutPage = () => {
    const [stripePromise, setStripePromise] = useState(null);

    useEffect(() => {
        const fetchPublicKey = async () => {
            try {
                const response = await axios.get('/api/stripe/public-key');
                const stripe = await loadStripe(response.data);
                setStripePromise(stripe);
            } catch (error) {
                toast.error('Failed to initialize payment system.');
            }
        };

        fetchPublicKey();
    }, []);

    if (!stripePromise) {
        return (
            <div className="text-center mt-5">
                <Spinner animation="border" />
                <p>Initializing payment system...</p>
            </div>
        );
    }

    return (
        <Container className="mt-5">
            <Elements stripe={stripePromise}>
                <CheckoutForm />
            </Elements>
        </Container>
    );
};

export default CheckoutPage;
