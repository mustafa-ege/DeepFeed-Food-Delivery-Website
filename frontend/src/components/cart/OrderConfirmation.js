import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Button, Alert, Card, Row, Col, Badge } from 'react-bootstrap';
import { useSettings } from '../../context/SettingsContext';
import { FaClock, FaMoneyBillWave, FaTruck } from 'react-icons/fa';
import { getTimeRemaining } from '../../utils/timeUtils';

const OrderConfirmation = () => {
    const { id } = useParams(); // ✅ Correct param name
    const navigate = useNavigate();
    const { settings } = useSettings();
    const [timeRemaining, setTimeRemaining] = useState({ minutes: 0, seconds: 0 });
    const [orderTime] = useState(new Date()); // In a real app, fetch this from backend

    useEffect(() => {
        if (!id) {
            navigate('/'); // fallback if accessed incorrectly
        }
    }, [id, navigate]);

    useEffect(() => {
        // Update time remaining every second
        const timer = setInterval(() => {
            const remaining = getTimeRemaining(orderTime, settings.refundTimeWindow);
            setTimeRemaining(remaining);
            
            // Stop timer when time is up
            if (remaining.minutes === 0 && remaining.seconds === 0) {
                clearInterval(timer);
            }
        }, 1000);
        
        return () => clearInterval(timer);
    }, [orderTime, settings.refundTimeWindow]);

    const handleRequestRefund = () => {
        // In a real app, implement the refund request API call
        alert('Refund request submitted successfully');
    };

    return (
        <Container className="py-5">
            <Card className="border-0 shadow-sm mb-4">
                <Card.Body className="text-center p-5">
                    <div className="mb-4">
                        <span className="display-1">🎉</span>
                    </div>
                    <h1 className="mb-3">Thank You for Your Order!</h1>
                    <h4 className="text-muted mb-4">Order #{id}</h4>
                    <p className="lead mb-0">
                        We are preparing your food and will deliver it as soon as possible.
                    </p>
                </Card.Body>
            </Card>
            
            <Row className="mb-4">
                <Col md={6} className="mb-3 mb-md-0">
                    <Card className="h-100 border-0 shadow-sm">
                        <Card.Body>
                            <div className="d-flex align-items-center mb-3">
                                <FaTruck className="text-primary me-2" size={24} />
                                <h4 className="mb-0">Delivery Information</h4>
                            </div>
                            <p className="mb-1">
                                <strong>Maximum Delivery Time:</strong> {settings.maxDeliveryTime} minutes
                            </p>
                            <p className="mb-0">
                                <strong>Estimated Delivery:</strong> By {new Date(orderTime.getTime() + parseInt(settings.maxDeliveryTime) * 60 * 1000).toLocaleTimeString()}
                            </p>
                        </Card.Body>
                    </Card>
                </Col>
                
                <Col md={6}>
                    <Card className="h-100 border-0 shadow-sm">
                        <Card.Body>
                            <div className="d-flex align-items-center mb-3">
                                <FaMoneyBillWave className="text-success me-2" size={24} />
                                <h4 className="mb-0">Refund Window</h4>
                            </div>
                            
                            {timeRemaining.minutes > 0 || timeRemaining.seconds > 0 ? (
                                <>
                                    <p className="mb-2">
                                        You can request a refund within: 
                                        <Badge bg="warning" text="dark" className="ms-2 p-2">
                                            <FaClock className="me-1" />
                                            {timeRemaining.minutes.toString().padStart(2, '0')}:{timeRemaining.seconds.toString().padStart(2, '0')}
                                        </Badge>
                                    </p>
                                    <Button 
                                        variant="outline-danger" 
                                        size="sm"
                                        onClick={handleRequestRefund}
                                    >
                                        Request Refund
                                    </Button>
                                </>
                            ) : (
                                <Alert variant="secondary" className="mb-0">
                                    The refund window for this order has expired.
                                </Alert>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
            
            <div className="text-center">
                <Button
                    variant="primary"
                    onClick={() => navigate('/order-history')}
                    className="me-2"
                >
                    View Order History
                </Button>
                <Button
                    variant="outline-primary"
                    onClick={() => navigate('/restaurant-selection')}
                >
                    Browse More Restaurants
                </Button>
            </div>
        </Container>
    );
};

export default OrderConfirmation;
