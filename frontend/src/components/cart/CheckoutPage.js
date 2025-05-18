import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import { Container, Form, Button, Spinner, Alert } from 'react-bootstrap';

const CheckoutPage = () => {
    const { cart, clearCart } = useCart();
    const { currentUser, loading: authLoading } = useContext(AuthContext); // 🆕
    const [address, setAddress] = useState('');
    const [loading, setLoading] = useState(true); // Local loading for customer fetch
    const [error, setError] = useState(null);
    const [customerId, setCustomerId] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        if (authLoading) return; // Wait for auth first

        const fetchCustomerId = async () => {
            if (!currentUser?.userId) {
                console.log('No current user');
                setLoading(false);
                return;
            }

            try {
                const response = await axios.get(`/api/customers/by-user/${currentUser.userId}`);
                setCustomerId(response.data.id);
            } catch (err) {
                console.error('Failed to fetch customer ID:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchCustomerId();
    }, [currentUser, authLoading]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!address.trim()) {
            setError('Please enter a delivery address.');
            return;
        }

        if (!customerId) {
            setError('Customer information not loaded. Please try again.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const encodedAddress = encodeURIComponent(address);

            console.log(`[CheckoutPage] Sending checkout request: customerId=${customerId}, address=${address}`);
            console.log(cart);
            const response = await fetch(`/api/cart/checkout?customerId=${customerId}&deliveryAddress=${encodedAddress}`, {
                method: 'POST',
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('[CheckoutPage] Checkout failed with status:', response.status, 'Message:', errorText);
                throw new Error('Checkout failed!');
            }

            const data = await response.json();
            console.log(`[CheckoutPage] ✅ Order placed successfully! Order ID: ${data.id}`);

            // Clear cart and redirect to confirmation page
            await clearCart();

            // Then redirect to order confirmation
            navigate(`/order-confirmation/${data.id}`);
        } catch (err) {
            console.error('[CheckoutPage] ❌ Checkout failed:', err);
            setError('Checkout failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };


    if (loading) {
        return (
            <Container className="text-center mt-5">
                <Spinner animation="border" />
                <p>Loading checkout page...</p>
            </Container>
        );
    }

    if (!currentUser) {
        console.warn('[CheckoutPage] No currentUser, showing login warning.');
        return (
            <Container className="text-center mt-5">
                <p>Please log in to checkout.</p>
            </Container>
        );
    }

    return (
        <Container className="mt-5">
            <h2>Checkout</h2>

            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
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

                <Button variant="primary" type="submit" disabled={loading}>
                    {loading ? <Spinner animation="border" size="sm" /> : 'Place Order'}
                </Button>
            </Form>
        </Container>
    );
};

export default CheckoutPage;
