import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import '../../styles/RestaurantSelection.css';

const RestaurantSelection = () => {
    const navigate = useNavigate();
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);
    const [suggestions, setSuggestions] = useState([]);
    const [selectedCuisine, setSelectedCuisine] = useState('');

    const cuisineOptions = [...new Set(restaurants.flatMap(r => r.cuisineType?.split(',').map(c => c.trim())))];

    useEffect(() => {
        const fetchRestaurants = async () => {
            try {
                const response = await fetch('/api/restaurants');
                if (!response.ok) {
                    throw new Error('Failed to fetch restaurants');
                }
                const data = await response.json();
                setRestaurants(data);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching restaurants:', err);
                setError(err.message);
                setLoading(false);
            }
        };

        fetchRestaurants();
    }, []);

    const handleRestaurantSelect = (restaurantId) => {
        navigate(`/restaurant/${restaurantId}`);
    };

    const filteredRestaurants = restaurants.filter(restaurant => {
        const matchesSearch = restaurant.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCuisine = selectedCuisine === '' ||
            (restaurant.cuisineType && restaurant.cuisineType.toLowerCase().includes(selectedCuisine.toLowerCase()));

        return matchesSearch && matchesCuisine;
    });

    if (loading) {
        return (
            <Container className="mt-5 text-center">
                <div className="spinner-container">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3">Loading restaurants...</p>
                </div>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="mt-5 text-center">
                <div className="error-container">
                    <h3>Oops! Something went wrong</h3>
                    <p>{error}</p>
                    <Button variant="primary" onClick={() => window.location.reload()}>
                        Try Again
                    </Button>
                </div>
            </Container>
        );
    }

    return (
        <Container className="restaurant-selection-container">
            <div className="back-link mb-4">
                <Button variant="link" onClick={() => navigate('/')}>
                    &larr; Back to Dashboard
                </Button>
            </div>

            <h2 className="mb-4">Select a Restaurant</h2>

            <Form className="search-form mb-4">
                <Form.Select
                    className="mb-3"
                    value={selectedCuisine}
                    onChange={(e) => setSelectedCuisine(e.target.value)}
                >
                    <option value="">All Cuisines</option>
                    {cuisineOptions.map((cuisine, idx) => (
                        <option key={idx} value={cuisine}>{cuisine}</option>
                    ))}
                </Form.Select>

                <Form.Group className="position-relative">
                    <Form.Control
                        type="text"
                        placeholder="Search by restaurant name..."
                        value={searchTerm}
                        onChange={(e) => {
                            const value = e.target.value;
                            setSearchTerm(value);

                            if (value.length >= 2) {
                                const matched = restaurants.filter(r =>
                                    r.name.toLowerCase().startsWith(value.toLowerCase())
                                );
                                setSuggestions(matched.slice(0, 5));
                            } else {
                                setSuggestions([]);
                            }
                        }}
                    />

                    {suggestions.length > 0 && (
                        <ul className="autocomplete-suggestions">
                            {suggestions.map((s) => (
                                <li
                                    key={s.id}
                                    onClick={() => {
                                        setSearchTerm(s.name);
                                        setSuggestions([]);
                                    }}
                                >
                                    {s.name}
                                </li>
                            ))}
                        </ul>
                    )}
                </Form.Group>
            </Form>

            {(searchTerm || selectedCuisine) && (
                <div className="filter-summary mb-4 d-flex align-items-center gap-3">
                    <div className="text-muted">
                        <strong>Showing results for:</strong>{' '}
                        {searchTerm && <span>"{searchTerm}"</span>}
                        {searchTerm && selectedCuisine && ' | '}
                        {selectedCuisine && <span>Cuisine: {selectedCuisine}</span>}
                    </div>
                    <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => {
                            setSearchTerm('');
                            setSelectedCuisine('');
                            setSuggestions([]);
                        }}
                    >
                        Clear Filters
                    </Button>
                </div>
            )}

            {filteredRestaurants.length === 0 ? (
                <div className="no-results text-center my-5">
                    <h5 className="mb-3 text-muted">
                        No restaurants found for "<strong>{searchTerm}</strong>"
                    </h5>
                    <p className="text-muted">Maybe try one of these?</p>
                    <Row xs={1} md={2} lg={3} className="g-4 mt-4">
                        {restaurants.slice(0, 5).map((restaurant) => (
                            <Col key={restaurant.id}>
                                <Card className="h-100 shadow-sm">
                                    <Card.Body>
                                        <Card.Title>{restaurant.name}</Card.Title>
                                        <Card.Subtitle className="mb-2 text-muted">
                                            {restaurant.cuisineType}
                                        </Card.Subtitle>
                                        <Card.Text className="text-truncate">
                                            {restaurant.description}
                                        </Card.Text>
                                        <Button
                                            variant="success"
                                            className="w-100 mt-3"
                                            onClick={() => handleRestaurantSelect(restaurant.id)}
                                        >
                                            View This Restaurant
                                        </Button>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </div>
            ) : (
                <Row xs={1} md={2} lg={3} className="g-4">
                    {filteredRestaurants.map(restaurant => (
                        <Col key={restaurant.id}>
                            <Card className="restaurant-card h-100" onClick={() => handleRestaurantSelect(restaurant.id)}>
                                {restaurant.imageUrl && (
                                    <div className="restaurant-img-container">
                                        <Card.Img
                                            variant="top"
                                            src={restaurant.imageUrl.startsWith('http') ? restaurant.imageUrl : `http://localhost:8080/${restaurant.imageUrl}`}
                                            alt={restaurant.name}
                                            onError={(e) => {
                                                console.error(`Failed to load image for ${restaurant.name}. URL: ${e.target.src}`);
                                                e.target.src = '/images/placeholder-restaurant.jpg';
                                            }}
                                        />
                                    </div>
                                )}
                                <Card.Body>
                                    <Card.Title>{restaurant.name}</Card.Title>
                                    {restaurant.cuisineType && (
                                        <div className="cuisine-type mb-2">{restaurant.cuisineType}</div>
                                    )}
                                    <Card.Text>{restaurant.description}</Card.Text>
                                    {restaurant.rating && (
                                        <div className="rating mb-2">
                                            <span className="stars">
                                                {'★'.repeat(restaurant.rating)}
                                                {'☆'.repeat(5 - restaurant.rating)}
                                            </span>
                                            <span className="rating-value">{restaurant.rating}</span>
                                        </div>
                                    )}
                                </Card.Body>
                                <Card.Footer>
                                    <Button variant="primary" className="w-100">Select Restaurant</Button>
                                </Card.Footer>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}
        </Container>
    );
};

export default RestaurantSelection;
