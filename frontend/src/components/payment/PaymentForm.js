import React, { useState } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';

const PaymentForm = ({ onPaymentSubmit, loading }) => {
    const [cardDetails, setCardDetails] = useState({
        cardNumber: '',
        expiryDate: '',
        cvv: '',
        cardholderName: ''
    });
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Basic validation
        if (!cardDetails.cardNumber || !cardDetails.expiryDate || !cardDetails.cvv || !cardDetails.cardholderName) {
            setError('Please fill in all card details');
            return;
        }

        // Validate card number (basic check)
        if (!/^\d{16}$/.test(cardDetails.cardNumber.replace(/\s/g, ''))) {
            setError('Please enter a valid 16-digit card number');
            return;
        }

        // Validate expiry date (MM/YY format)
        if (!/^\d{2}\/\d{2}$/.test(cardDetails.expiryDate)) {
            setError('Please enter a valid expiry date (MM/YY)');
            return;
        }

        // Validate CVV (3 or 4 digits)
        if (!/^\d{3,4}$/.test(cardDetails.cvv)) {
            setError('Please enter a valid CVV');
            return;
        }

        onPaymentSubmit(cardDetails);
    };

    const formatCardNumber = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = matches && matches[0] || '';
        const parts = [];

        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }

        if (parts.length) {
            return parts.join(' ');
        } else {
            return value;
        }
    };

    const formatExpiryDate = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        if (v.length >= 3) {
            return `${v.substring(0, 2)}/${v.substring(2, 4)}`;
        }
        return v;
    };

    return (
        <Form onSubmit={handleSubmit}>
            {error && <Alert variant="danger">{error}</Alert>}
            
            <Form.Group className="mb-3">
                <Form.Label>Cardholder Name</Form.Label>
                <Form.Control
                    type="text"
                    placeholder="Name on card"
                    value={cardDetails.cardholderName}
                    onChange={(e) => setCardDetails({...cardDetails, cardholderName: e.target.value})}
                    required
                />
            </Form.Group>

            <Form.Group className="mb-3">
                <Form.Label>Card Number</Form.Label>
                <Form.Control
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    value={cardDetails.cardNumber}
                    onChange={(e) => setCardDetails({...cardDetails, cardNumber: formatCardNumber(e.target.value)})}
                    maxLength="19"
                    required
                />
            </Form.Group>

            <div className="row">
                <div className="col-md-6">
                    <Form.Group className="mb-3">
                        <Form.Label>Expiry Date</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="MM/YY"
                            value={cardDetails.expiryDate}
                            onChange={(e) => setCardDetails({...cardDetails, expiryDate: formatExpiryDate(e.target.value)})}
                            maxLength="5"
                            required
                        />
                    </Form.Group>
                </div>
                <div className="col-md-6">
                    <Form.Group className="mb-3">
                        <Form.Label>CVV</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="123"
                            value={cardDetails.cvv}
                            onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value.replace(/\D/g, '')})}
                            maxLength="4"
                            required
                        />
                    </Form.Group>
                </div>
            </div>

            <Button variant="primary" type="submit" disabled={loading}>
                {loading ? 'Processing...' : 'Pay Now'}
            </Button>
        </Form>
    );
};

export default PaymentForm; 