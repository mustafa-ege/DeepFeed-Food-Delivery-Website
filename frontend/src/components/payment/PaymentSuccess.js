import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from 'react-bootstrap';

const PaymentSuccess = () => {
    const navigate = useNavigate();

    return (
        <div className="container py-5 text-center">
            <div className="mb-4">
                <i className="fas fa-check-circle text-success" style={{ fontSize: '4rem' }}></i>
            </div>
            <h2 className="mb-3">Payment Successful!</h2>
            <p className="text-muted mb-4">
                Thank you for your payment. Your transaction has been completed successfully.
            </p>
            <div className="d-flex justify-content-center gap-3">
                <Button
                    variant="primary"
                    onClick={() => navigate('/orders')}
                >
                    View Orders
                </Button>
                <Button
                    variant="outline-primary"
                    onClick={() => navigate('/')}
                >
                    Return to Home
                </Button>
            </div>
        </div>
    );
};

export default PaymentSuccess; 