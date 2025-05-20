import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Button } from 'react-bootstrap';

const OrderConfirmation = () => {
    const { id } = useParams(); // ✅ Correct param name
    const navigate = useNavigate();

    useEffect(() => {
        if (!id) {
            navigate('/'); // fallback if accessed incorrectly
        }
    }, [id, navigate]);

    return (
        <Container className="text-center mt-5">
            <h1>🎉 Thank You for Your Order!</h1>

            <p>We are preparing your food and will deliver it as soon as possible. 🚚</p>

            <Button
                variant="primary"
                onClick={() => navigate('/restaurant-selection')}
                className="mt-4"
            >
                🍽 Browse More Restaurants
            </Button>
        </Container>
    );
};

export default OrderConfirmation;
