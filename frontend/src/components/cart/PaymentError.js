import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Container, Button, Alert } from 'react-bootstrap';

const PaymentError = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const message = location.state?.message || 'Your payment could not be completed.';

    return (
        <Container className="text-center py-5">
            <Alert variant="danger">
                <h4>Payment Failed</h4>
                <p>{message}</p>
            </Alert>
            <div className="d-flex justify-content-center gap-3">
                <Button variant="primary" onClick={() => navigate('/checkout')}>
                    Try Again
                </Button>
                <Button variant="outline-secondary" onClick={() => navigate('/restaurant-selection')}>
                    Browse More Restaurants
                </Button>
            </div>
        </Container>
    );
};

export default PaymentError;
