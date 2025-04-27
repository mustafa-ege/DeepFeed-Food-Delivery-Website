import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { Container, Form, Button, Spinner, Alert } from 'react-bootstrap';

const CheckoutPage = () => {
    const { cart } = useCart();
    const [address, setAddress] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!address.trim()) {
            setError('Please enter a delivery address.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const encodedAddress = encodeURIComponent(address);
            const response = await fetch(`/api/cart/checkout?customerId=${cart.customer_id}&deliveryAddress=${encodedAddress}`, {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error('Checkout failed!');
            }

            const data = await response.json();
            console.log('Order placed:', data);

            navigate(`/order-confirmation/${data.id}`); // assuming your Order entity has 'id' field
        } catch (err) {
            console.error('Checkout failed:', err);
            setError('Checkout failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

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
