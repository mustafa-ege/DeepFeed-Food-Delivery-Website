import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, ListGroup } from 'react-bootstrap';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';

const RestaurantRegistrationScreen = () => {
    const [restaurants, setRestaurants] = useState([]);
    const [registeredRestaurants, setRegisteredRestaurants] = useState([]);
    const [selectedRestaurantId, setSelectedRestaurantId] = useState('');
    const [registrationSuccess, setRegistrationSuccess] = useState(null);
    const [registrationError, setRegistrationError] = useState(null);
    const [loading, setLoading] = useState(false);
    const { currentUser } = useContext(AuthContext);
    const [courierId, setCourierId] = useState(null);

    useEffect(() => {
        if (currentUser?.userId) {
            const fetchCourierId = async () => {
                try {
                    const response = await axios.get(`/api/courier/by-user/${currentUser.userId}`);
                    setCourierId(response.data.id);
                } catch (err) {
                    console.error('Failed to fetch courier ID:', err);
                }
            };
            fetchCourierId();
        }
    }, [currentUser?.userId]);

    useEffect(() => {
        if (courierId) {
            fetchRestaurants();
            fetchRegisteredRestaurants();
        }
    }, [courierId]);

    const fetchRestaurants = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/api/restaurants');
            setRestaurants(response.data);
        } catch (error) {
            console.error('Error fetching restaurants:', error);
            setRegistrationError('Failed to load restaurants.');
        } finally {
            setLoading(false);
        }
    };

    const fetchRegisteredRestaurants = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`/api/courier/${courierId}/registered-restaurants`);
            setRegisteredRestaurants(response.data);
        } catch (error) {
            console.error('Error fetching registered restaurants:', error);
            setRegistrationError('Failed to load registered restaurants.');
        } finally {
            setLoading(false);
        }
    };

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
            fetchRestaurants(); // Reload restaurants to update the list (e.g., disable already registered ones)
            fetchRegisteredRestaurants(); // Reload registered restaurants
            setSelectedRestaurantId(''); // Reset the selection
        } catch (error) {
            console.error('Error registering with restaurant:', error);
            if (error.response && error.response.data) {
                setRegistrationError(error.response.data);
            } else {
                setRegistrationError('Failed to register with the restaurant.');
            }
        } finally {
            setLoading(false);
        }
    };

    const isRestaurantRegistered = (restaurantId) => {
        return registeredRestaurants.some((restaurant) => restaurant.id === restaurantId);
    };

    const canRegisterMore = registeredRestaurants.length < 5;

    return (
        <Container className="mt-4">
            <Row className="justify-content-center">
                <Col md={8}>
                    <Card>
                        <Card.Body>
                            <Card.Title className="mb-4">Restaurant Registration</Card.Title>
                            {registrationSuccess && <Alert variant="success">{registrationSuccess}</Alert>}
                            {registrationError && <Alert variant="danger">{registrationError}</Alert>}

                            <Row className="mb-3">
                                <Col md={6}>
                                    <Form>
                                        <Form.Group controlId="restaurantSelect">
                                            <Form.Label>Select Restaurant to Register With</Form.Label>
                                            <Form.Control
                                                as="select"
                                                value={selectedRestaurantId}
                                                onChange={handleRestaurantChange}
                                                disabled={loading || !canRegisterMore}
                                            >
                                                <option value="">Please select a restaurant</option>
                                                {restaurants.map((restaurant) => (
                                                    <option
                                                        key={restaurant.id}
                                                        value={restaurant.id}
                                                        disabled={isRestaurantRegistered(restaurant.id) || !canRegisterMore}
                                                    >
                                                        {restaurant.name}
                                                        {isRestaurantRegistered(restaurant.id) ? ' (Registered)' : ''}
                                                        {!canRegisterMore ? ' (Max Registered)' : ''}
                                                    </option>
                                                ))}
                                            </Form.Control>
                                        </Form.Group>

                                        <Button
                                            variant="primary"
                                            onClick={handleRegister}
                                            disabled={loading || !selectedRestaurantId || !canRegisterMore}
                                        >
                                            {loading ? 'Registering...' : 'Register'}
                                        </Button>
                                        {!canRegisterMore && (
                                            <Alert variant="warning" className="mt-2">
                                                You have reached the maximum limit of 5 registered restaurants.
                                            </Alert>
                                        )}
                                    </Form>
                                </Col>
                                <Col md={6}>
                                    <Card className="mt-md-0 mt-3">
                                        <Card.Body>
                                            <Card.Title>Registered Restaurants</Card.Title>
                                            {registeredRestaurants.length === 0 ? (
                                                <p className="text-muted">No restaurants registered yet.</p>
                                            ) : (
                                                <ListGroup>
                                                    {registeredRestaurants.map((restaurant) => (
                                                        <ListGroup.Item key={restaurant.id}>{restaurant.name}</ListGroup.Item>
                                                    ))}
                                                </ListGroup>
                                            )}
                                        </Card.Body>
                                    </Card>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default RestaurantRegistrationScreen;