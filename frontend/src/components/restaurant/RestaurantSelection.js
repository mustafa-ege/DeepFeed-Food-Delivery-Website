import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import '../../styles/RestaurantSelection.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faLeaf,
    faMosque,
    faBan,
    faDrumstickBite,
    faEgg,
    faSearch,
    faFilter,
    faStar,
    faTimesCircle
} from '@fortawesome/free-solid-svg-icons';

const tagIcons = {
    "Vegan": faLeaf,
    "Vegetarian": faEgg,
    "Gluten-Free": faBan,
    "Lactose-Free": faBan,
    "Halal": faMosque,
    "Keto-Friendly": faDrumstickBite
};

const tagColors = {
    "Vegan": "success",
    "Vegetarian": "warning",
    "Gluten-Free": "info",
    "Lactose-Free": "info",
    "Halal": "primary",
    "Keto-Friendly": "danger"
};

const RestaurantSelection = () => {
    const navigate = useNavigate();
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);
    const [suggestions, setSuggestions] = useState([]);
    const [selectedCuisine, setSelectedCuisine] = useState('');
    const [selectedRating, setSelectedRating] = useState('');
    const [calorieRange, setCalorieRange] = useState([100, 1500]);
    const [selectedDietaryTags, setSelectedDietaryTags] = useState([]);
    const [filtersVisible, setFiltersVisible] = useState(false);
    const cuisineOptions = [...new Set(restaurants.flatMap(r => r.cuisineType?.split(',').map(c => c.trim())))].filter(Boolean);

    useEffect(() => {
        const fetchRestaurants = async () => {
            try {
                const response = await fetch('/api/restaurants');
                if (!response.ok) throw new Error('Failed to fetch restaurants');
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

    const handleDietaryTagChange = (e) => {
        const tag = e.target.value;
        setSelectedDietaryTags(prev =>
            prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
        );
    };

    const handleRatingChange = (rating) => {
        setSelectedRating(prev => prev === rating ? '' : rating);
    };

    // Two separate sliders for min and max calorie values
    const handleMinCalorieChange = (e) => {
        const min = parseInt(e.target.value);
        setCalorieRange([Math.min(min, calorieRange[1] - 100), calorieRange[1]]);
    };

    const handleMaxCalorieChange = (e) => {
        const max = parseInt(e.target.value);
        setCalorieRange([calorieRange[0], Math.max(max, calorieRange[0] + 100)]);
    };

    const clearFilters = () => {
        setSearchTerm('');
        setSelectedCuisine('');
        setSelectedRating('');
        setCalorieRange([100, 1500]);
        setSelectedDietaryTags([]);
        setSuggestions([]);
    };

    const filteredRestaurants = restaurants.filter(restaurant => {
        const matchesSearch = restaurant.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCuisine = selectedCuisine === '' || (restaurant.cuisineType && restaurant.cuisineType.toLowerCase().includes(selectedCuisine.toLowerCase()));
        const matchesRating = selectedRating === '' || restaurant.averageRating >= parseFloat(selectedRating);
        const matchesCalorie = (() => {
            if (restaurant.minCalories == null || restaurant.maxCalories == null) return true;
            const [min, max] = calorieRange;
            return restaurant.maxCalories >= min && restaurant.minCalories <= max;
        })();

        const matchesDietaryTags = selectedDietaryTags.every(tag =>
            (restaurant.availableTags || []).includes(tag)
        );
        return matchesSearch && matchesCuisine && matchesRating && matchesCalorie && matchesDietaryTags;
    });

    const isFiltersActive = searchTerm || selectedCuisine || selectedRating ||
        calorieRange[0] > 100 || calorieRange[1] < 1500 ||
        selectedDietaryTags.length > 0;

    if (loading) {
        return (
            <Container className="mt-5 text-center">
                <div className="spinner-container">
                    <div className="spinner-border text-success" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3">Discovering restaurants...</p>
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
                    <Button variant="success" onClick={() => window.location.reload()}>Try Again</Button>
                </div>
            </Container>
        );
    }

    return (
        <Container fluid className="restaurant-selection-container">
            <div className="back-link mb-4">
                <Button variant="link" onClick={() => navigate('/')} className="text-success">
                    &larr; Back to Dashboard
                </Button>
            </div>

            <div className="page-header mb-4">
                <h2>Dive Deep, Feed Well</h2>
                <p className="text-muted">Browse our selection of {restaurants.length} restaurants</p>
            </div>

            <div className="search-section mb-4">
                <div className="search-bar-container">
                    <div className="search-input-wrapper">
                        <FontAwesomeIcon icon={faSearch} className="search-icon" />
                        <Form.Control
                            type="text"
                            placeholder="Search by restaurant name..."
                            className="search-input"
                            value={searchTerm}
                            onChange={(e) => {
                                const value = e.target.value;
                                setSearchTerm(value);
                                if (value.length >= 2) {
                                    const matched = restaurants.filter(r =>
                                        r.name.toLowerCase().includes(value.toLowerCase())
                                    );
                                    setSuggestions(matched.slice(0, 5));
                                } else {
                                    setSuggestions([]);
                                }
                            }}
                        />
                        {searchTerm && (
                            <Button
                                variant="link"
                                className="clear-search-btn"
                                onClick={() => setSearchTerm('')}
                            >
                                <FontAwesomeIcon icon={faTimesCircle} />
                            </Button>
                        )}
                    </div>

                    <Button
                        variant={filtersVisible ? "success" : "outline-success"}
                        className="filter-toggle-btn"
                        onClick={() => setFiltersVisible(!filtersVisible)}
                    >
                        <FontAwesomeIcon icon={faFilter} className="me-2" />
                        Filters {isFiltersActive && <Badge bg="success" className="ms-1">{getActiveFilterCount()}</Badge>}
                    </Button>
                </div>

                {suggestions.length > 0 && (
                    <ul className="autocomplete-suggestions">
                        {suggestions.map((s) => (
                            <li key={s.id} onClick={() => {
                                setSearchTerm(s.name);
                                setSuggestions([]);
                            }}>
                                {s.name}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {filtersVisible && (
                <div className="filters-container mb-4">
                    <Row className="g-3">
                        <Col md={4}>
                            <div className="filter-group">
                                <h6 className="filter-title">Cuisine</h6>
                                <Form.Select
                                    value={selectedCuisine}
                                    onChange={(e) => setSelectedCuisine(e.target.value)}
                                    className="cuisine-select"
                                >
                                    <option value="">All Cuisines</option>
                                    {cuisineOptions.map((cuisine, idx) => (
                                        <option key={idx} value={cuisine}>{cuisine}</option>
                                    ))}
                                </Form.Select>
                            </div>
                        </Col>

                        <Col md={4}>
                            <div className="filter-group">
                                <h6 className="filter-title">Rating</h6>
                                <div className="ratings-filter">
                                    {[5, 4, 3, 0].map((r) => (
                                        <Button
                                            key={r}
                                            variant={selectedRating === r.toString() ? "success" : "outline-secondary"}
                                            size="sm"
                                            className="rating-btn"
                                            onClick={() => handleRatingChange(r.toString())}
                                        >
                                            {r > 0 ? (
                                                <>
                                                    <FontAwesomeIcon icon={faStar} className="star-icon" />
                                                    {r}+
                                                </>
                                            ) : 'Any'}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </Col>

                        <Col md={4}>
                            <div className="filter-group">
                                <h6 className="filter-title">Calorie Range: {calorieRange[0]} - {calorieRange[1]}</h6>
                                <div className="calorie-slider-container">
                                    <div className="range-slider">
                                        <div className="range-values">
                                            <span>{calorieRange[0]}</span>
                                            <span>{calorieRange[1]}</span>
                                        </div>
                                        <div className="range-tracks">
                                            <input
                                                type="range"
                                                min="100"
                                                max="1400"
                                                step="100"
                                                value={calorieRange[0]}
                                                onChange={handleMinCalorieChange}
                                                className="min-range"
                                            />
                                            <input
                                                type="range"
                                                min="200"
                                                max="1500"
                                                step="100"
                                                value={calorieRange[1]}
                                                onChange={handleMaxCalorieChange}
                                                className="max-range"
                                            />
                                        </div>
                                    </div>
                                    <div className="calorie-range-labels">
                                        <span>100</span>
                                        <span>800</span>
                                        <span>1500</span>
                                    </div>
                                </div>
                            </div>
                        </Col>
                    </Row>

                    <div className="dietary-tags-filter mt-3">
                        <h6 className="filter-title">Dietary Preferences</h6>
                        <div className="tags-container">
                            {Object.entries(tagIcons).map(([tag, icon]) => (
                                <Button
                                    key={tag}
                                    variant={selectedDietaryTags.includes(tag) ? tagColors[tag] : "outline-secondary"}
                                    className="tag-btn"
                                    onClick={() => {
                                        setSelectedDietaryTags(prev =>
                                            prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
                                        );
                                    }}
                                >
                                    <FontAwesomeIcon icon={icon} className="me-2" />
                                    {tag}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {isFiltersActive && (
                        <div className="clear-filters-container mt-3">
                            <Button
                                variant="outline-secondary"
                                size="sm"
                                onClick={clearFilters}
                                className="clear-filters-btn"
                            >
                                Clear All Filters
                            </Button>
                        </div>
                    )}
                </div>
            )}

            {/* Filter summary */}
            {isFiltersActive && (
                <div className="filter-summary mb-4">
                    <div className="active-filters">
                        {searchTerm && (
                            <Badge bg="light" text="dark" className="filter-badge">
                                Search: {searchTerm}
                                <Button variant="link" className="remove-filter-btn" onClick={() => setSearchTerm('')}>
                                    <FontAwesomeIcon icon={faTimesCircle} />
                                </Button>
                            </Badge>
                        )}

                        {selectedCuisine && (
                            <Badge bg="light" text="dark" className="filter-badge">
                                Cuisine: {selectedCuisine}
                                <Button variant="link" className="remove-filter-btn" onClick={() => setSelectedCuisine('')}>
                                    <FontAwesomeIcon icon={faTimesCircle} />
                                </Button>
                            </Badge>
                        )}

                        {selectedRating && (
                            <Badge bg="light" text="dark" className="filter-badge">
                                Rating: {selectedRating}+
                                <Button variant="link" className="remove-filter-btn" onClick={() => setSelectedRating('')}>
                                    <FontAwesomeIcon icon={faTimesCircle} />
                                </Button>
                            </Badge>
                        )}

                        {(calorieRange[0] > 100 || calorieRange[1] < 1500) && (
                            <Badge bg="light" text="dark" className="filter-badge">
                                Calories: {calorieRange[0]}-{calorieRange[1]}
                                <Button
                                    variant="link"
                                    className="remove-filter-btn"
                                    onClick={() => setCalorieRange([100, 1500])}
                                >
                                    <FontAwesomeIcon icon={faTimesCircle} />
                                </Button>
                            </Badge>
                        )}

                        {selectedDietaryTags.map(tag => (
                            <Badge bg={tagColors[tag]} key={tag} className="filter-badge">
                                {tag}
                                <Button
                                    variant="link"
                                    className="remove-filter-btn"
                                    onClick={() => setSelectedDietaryTags(prev => prev.filter(t => t !== tag))}
                                >
                                    <FontAwesomeIcon icon={faTimesCircle} />
                                </Button>
                            </Badge>
                        ))}
                    </div>
                </div>
            )}

            <div className="results-container">
                <div className="results-header mb-3">
                    <h5 className="results-title">
                        {filteredRestaurants.length === 0
                            ? "No restaurants found"
                            : `Found ${filteredRestaurants.length} restaurant${filteredRestaurants.length !== 1 ? 's' : ''}`}
                    </h5>
                </div>

                {filteredRestaurants.length === 0 ? (
                    <div className="no-results">
                        <h5 className="mb-3">
                            No restaurants found
                            {searchTerm ? ` for "${searchTerm}"` : ''}
                            {isFiltersActive ? ' with the selected filters.' : '.'}
                        </h5>
                        <p>Try adjusting your filters or maybe try one of these?:</p>
                        <Row xs={1} md={2} lg={3} className="g-4 mt-4">
                            {restaurants.slice(0, 3).map((restaurant) => (
                                <Col key={restaurant.id}>
                                    <RestaurantCard
                                        restaurant={restaurant}
                                        handleRestaurantSelect={handleRestaurantSelect}
                                    />
                                </Col>
                            ))}
                        </Row>
                    </div>
                ) : (
                    <Row xs={1} md={2} lg={3} className="g-4">
                        {filteredRestaurants.map(restaurant => (
                            <Col key={restaurant.id}>
                                <RestaurantCard
                                    restaurant={restaurant}
                                    handleRestaurantSelect={handleRestaurantSelect}
                                />
                            </Col>
                        ))}
                    </Row>
                )}
            </div>
        </Container>
    );

    // Helper function to count active filters
    function getActiveFilterCount() {
        let count = 0;
        if (searchTerm) count++;
        if (selectedCuisine) count++;
        if (selectedRating) count++;
        if (calorieRange[0] > 100 || calorieRange[1] < 1500) count++;
        count += selectedDietaryTags.length;
        return count;
    }
};

// Extracted Restaurant Card component for cleaner code
const RestaurantCard = ({ restaurant, handleRestaurantSelect }) => {
    return (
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
                    {restaurant.rating && (
                        <div className="rating-badge">
                            <FontAwesomeIcon icon={faStar} className="me-1" />
                            {restaurant.rating}
                        </div>
                    )}
                </div>
            )}
            <Card.Body>
                <Card.Title>{restaurant.name}</Card.Title>
                {restaurant.cuisineType && (
                    <div className="cuisine-tags mb-2">
                        {restaurant.cuisineType.split(',').map((cuisine, index) => (
                            <span key={index} className="cuisine-tag">{cuisine.trim()}</span>
                        ))}
                    </div>
                )}
                <Card.Text className="restaurant-description">{restaurant.description}</Card.Text>

                {restaurant.availableTags && restaurant.availableTags.length > 0 && (
                    <div className="dietary-tags">
                        {restaurant.availableTags.slice(0, 3).map(tag => (
                            <Badge
                                key={tag}
                                bg={tagColors[tag] || "secondary"}
                                className="dietary-tag"
                            >
                                <FontAwesomeIcon icon={tagIcons[tag]} className="me-1" />
                                {tag}
                            </Badge>
                        ))}
                        {restaurant.availableTags.length > 3 && (
                            <Badge bg="light" text="dark" className="dietary-tag">
                                +{restaurant.availableTags.length - 3}
                            </Badge>
                        )}
                    </div>
                )}
            </Card.Body>
            <Card.Footer>
                <Button variant="success" className="w-100">Select Restaurant</Button>
            </Card.Footer>
        </Card>
    );
};

export default RestaurantSelection;