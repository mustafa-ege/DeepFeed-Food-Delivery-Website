import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { AuthContext } from '../../context/AuthContext';
import { loadStripe } from '@stripe/stripe-js';
import {
    Elements,
    CardElement,
    useStripe,
    useElements
} from '@stripe/react-stripe-js';
import axios from 'axios';
import { Container, Form, Button, Spinner, Alert } from 'react-bootstrap';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY); // from your .env

const CheckoutForm = () => {
    const { cart, clearCart } = useCart();
    const { currentUser } = useContext(AuthContext);
    const [address, setAddress] = useState('');
    const [customerId, setCustomerId] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const stripe = useStripe();
    const elements = useElements();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCustomer = async () => {
            try {
                const res = await axios.get(`/api/customers/by-user/${currentUser.userId}`);
                setCustomerId(res.data.id);
            } catch (err) {
                setError('Failed to load customer information.');
            }
        };
        if (currentUser?.userId) fetchCustomer();
    }, [currentUser]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!stripe || !elements || !customerId) return;

        setLoading(true);
        setError(null);

        try {
            // 1. Create payment intent
            const amount = cart.reduce((acc, item) => acc + item.price * item.quantity, 0) * 100; // convert to cents
            const { data } = await axios.post('/api/payment/create-payment-intent', {
                amount: Math.round(amount),
                currency: 'usd',
                paymentMethodType: 'card',
            });

            const clientSecret = data.clientSecret;

            // 2. Confirm payment
            const result = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                }
            });

            if (result.error) {
                throw new Error(result.error.message);
            }

            // 3. Payment succeeded → confirm order
            const confirmRes = await axios.post('/api/orders/confirm', {
                customerId,
                address,
                cart,
                paymentIntentId: result.paymentIntent.id
            });

            await clearCart();
            navigate(`/order-confirmation/${confirmRes.data.id}`);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Payment failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Form onSubmit={handleSubmit}>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form.Group className="mb-3" controlId="address">
                <Form.Label>Delivery Address</Form.Label>
                <Form.Control
                    type="text"
                    placeholder="Enter your address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                />
            </Form.Group>

            <Form.Group className="mb-3">
                <CardElement />
            </Form.Group>

            <Button variant="primary" type="submit" disabled={loading || !stripe}>
                {loading ? <Spinner animation="border" size="sm" /> : 'Pay & Place Order'}
            </Button>
        </Form>
    );
};

const CheckoutPage = () => (
    <Container className="mt-5">
        <h2>Checkout</h2>
        <Elements stripe={stripePromise}>
            <CheckoutForm />
        </Elements>
    </Container>
);

export default CheckoutPage;
