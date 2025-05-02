import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Button } from 'react-bootstrap';

const OrderConfirmation = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        if (!orderId) {
            navigate('/'); // if no orderId (somehow), send user to home
        }
    }, [orderId, navigate]);

    return (
        <Container className="text-center mt-5">
            <h1>🎉 Thank You for Your Order!</h1>
            <p>Your order number is: <strong>#{orderId}</strong></p>

            <p>We are preparing your food and will deliver it as soon as possible. 🚚🍔</p>

            <Button variant="primary" onClick={() => navigate('/restaurant-selection')}>
                Browse More Restaurants
            </Button>
        </Container>
    );
};

export default OrderConfirmation;
