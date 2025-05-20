import React, { useState, useEffect } from 'react';
import { Container, Card, Button, Alert, Form } from 'react-bootstrap';
import { FaUtensils } from 'react-icons/fa';
import axios from 'axios';
import '../../styles/courier-dashboard.css';

const NewCourierScreen = ({ courierId, onRegistrationComplete }) => {
    const [restaurants, setRestaurants] = useState([]);
    const [selectedRestaurantId, setSelectedRestaurantId] = useState('');
    const [registrationSuccess, setRegistrationSuccess] = useState(null);
    const [registrationError, setRegistrationError] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchRestaurants = async () => {
            setLoading(true);
            try {
                const response = await axios.get('/api/restaurants');
                setRestaurants(response.data);
            } catch (err) {
                console.error('Error fetching restaurants:', err);
                setRegistrationError('Failed to load restaurants.');
            } finally {
                setLoading(false);
            }
        };

        fetchRestaurants();
    }, []);

    const handleRestaurantChange = (event) => {
        setSelectedRestaurantId(event.target.value);
    };

    const handleRegister = async () => {
        if (!selectedRestaurantId) {
            setRegistrationError('Please select a restaurant.');
            return;
        }

        setLoading(true);
        setRegistrationSuccess(null);
        setRegistrationError(null);

        try {
            const response = await axios.post(`/api/courier/${courierId}/register-restaurant/${selectedRestaurantId}`);
            setRegistrationSuccess(response.data);
            onRegistrationComplete();
        } catch (err) {
            console.error('Error registering with restaurant:', err);
            if (err.response && err.response.data) {
                setRegistrationError(err.response.data);
            } else {
                setRegistrationError('Failed to register with the restaurant.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="mt-4">
            <Card className="shadow-sm">
                <Card.Body className="text-center">
                    <FaUtensils size={64} className="text-primary mb-4" />
                    <h2 className="mb-3">Welcome to DeepFeed!</h2>
                    <p className="text-muted mb-4">To start receiving orders, you need to register with at least one restaurant.</p>
                    
                    {registrationSuccess && <Alert variant="success">{registrationSuccess}</Alert>}
                    {registrationError && <Alert variant="danger">{registrationError}</Alert>}

                    <div className="registration-form">
                        <Form.Group className="mb-3">
                            <Form.Label>Select a Restaurant to Register With</Form.Label>
                            <Form.Select
                                value={selectedRestaurantId}
                                onChange={handleRestaurantChange}
                                disabled={loading}
                            >
                                <option value="">Please select a restaurant</option>
                                {restaurants.map((restaurant) => (
                                    <option key={restaurant.id} value={restaurant.id}>
                                        {restaurant.name}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>

                        <Button
                            variant="primary"
                            size="lg"
                            onClick={handleRegister}
                            disabled={loading || !selectedRestaurantId}
                        >
                            {loading ? 'Registering...' : 'Register with Restaurant'}
                        </Button>
                    </div>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default NewCourierScreen; 