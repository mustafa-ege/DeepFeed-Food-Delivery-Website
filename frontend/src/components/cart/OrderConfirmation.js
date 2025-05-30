import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Button, Alert, Card, Row, Col, Badge } from 'react-bootstrap';
import { useSettings } from '../../context/SettingsContext';
import { FaCheckCircle, FaReceipt, FaPhone, FaEnvelope } from 'react-icons/fa';

const OrderConfirmation = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { settings } = useSettings();
    const [orderTime] = useState(new Date());

    useEffect(() => {
        console.log('Order confirmation page loaded');
    }, []);

    return (
        <Container className="py-5">
            <Card className="border-0 shadow-sm mb-4">
                <Card.Body className="text-center p-5">
                    <div className="mb-4">
                        <span className="display-1">🎉</span>
                    </div>
                    <h1 className="mb-3">Thank You for Your Order!</h1>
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
                                <FaCheckCircle className="text-success me-2" size={24} />
                                <h4 className="mb-0">Order Status</h4>
                            </div>
                            <p className="mb-2">
                                <Badge bg="success" className="p-2 mb-2">Order Confirmed</Badge>
                            </p>
                            <p className="mb-1">
                                <strong>Order Time:</strong> {orderTime.toLocaleTimeString()}
                            </p>
                            <p className="mb-0">
                                <strong>Order Date:</strong> {orderTime.toLocaleDateString()}
                            </p>
                        </Card.Body>
                    </Card>
                </Col>
                
                <Col md={6}>
                    <Card className="h-100 border-0 shadow-sm">
                        <Card.Body>
                            <div className="d-flex align-items-center mb-3">
                                <FaReceipt className="text-primary me-2" size={24} />
                                <h4 className="mb-0">Need Help?</h4>
                            </div>
                            <p className="mb-2">
                                If you have any questions about your order, feel free to contact us:
                            </p>
                            <p className="mb-1">
                                <FaEnvelope className="me-2 text-muted" />
                                <strong>Email:</strong> {settings.contactEmail || 'admin@deepfeed.com'}
                            </p>
                            <p className="mb-0">
                                <FaPhone className="me-2 text-muted" />
                                <strong>Phone:</strong> {settings.supportPhone || '+1 (555) 123-4567'}
                            </p>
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
