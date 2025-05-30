import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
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
    faTimesCircle,
    faInfoCircle,
    faShieldAlt,
    faHeart,
    faHeartBroken
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';

const tagIcons = {
    "Vegan": faLeaf,
    "Vegetarian": faEgg,
    "Gluten-Free": faBan,
    "Lactose-Free": faBan,
    "Halal": faMosque,
    "Keto-Friendly": faDrumstickBite
};

const tagColors = {
    "Vegan": "pink",
    "Vegetarian": "warning",
    "Gluten-Free": "info",
    "Lactose-Free": "primary",
    "Halal": "primary",
    "Keto-Friendly": "danger"
};

// Scaling factor used in trust score calculation
const SCALING_FACTOR = 1; // Adjust as needed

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
    const [trustScoreFilter, setTrustScoreFilter] = useState(0); // New state for trust score filter
    const [sortByTrustScore, setSortByTrustScore] = useState(true); // New state for sorting option
    const cuisineOptions = [...new Set(restaurants.flatMap(r => r.cuisineType?.split(',').map(c => c.trim())))].filter(Boolean);

    useEffect(() => {
        const fetchRestaurants = async () => {
            try {
                const response = await fetch('/api/restaurants');
                if (!response.ok) throw new Error('Failed to fetch restaurants');
                const data = await response.json();

                // Use the trust score and reviewCount directly from the backend
                const restaurantsWithTrustScore = data.map(restaurant => {
                    return {
                        ...restaurant,
                        trustScore: restaurant.trustScore || 0,
                        numberOfReviews: restaurant.reviewCount || 0 // Use the actual reviewCount from backend
                    };
                });

                setRestaurants(restaurantsWithTrustScore);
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

    // Handle trust score filter change
    const handleTrustScoreChange = (e) => {
        setTrustScoreFilter(parseFloat(e.target.value));
    };

    // Toggle sort by trust score
    const handleSortToggle = () => {
        setSortByTrustScore(!sortByTrustScore);
    };

    const clearFilters = () => {
        setSearchTerm('');
        setSelectedCuisine('');
        setSelectedRating('');
        setCalorieRange([100, 1500]);
        setSelectedDietaryTags([]);
        setTrustScoreFilter(0);
        setSuggestions([]);
    };

    // Update the filtered restaurants logic to include address in search
    const filteredRestaurants = restaurants.filter(restaurant => {
        const matchesSearch = restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (restaurant.address && restaurant.address.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesCuisine = selectedCuisine === '' || (restaurant.cuisineType && restaurant.cuisineType.toLowerCase().includes(selectedCuisine.toLowerCase()));
        const matchesRating = selectedRating === '' || restaurant.averageRating >= parseFloat(selectedRating);
        const matchesCalorie = (() => {
            if (restaurant.minCalories == null || restaurant.maxCalories == null) return true;
            const [min, max] = calorieRange;
            return restaurant.maxCalories >= min && restaurant.minCalories <= max;
        })();

        const matchesTrustScore = trustScoreFilter === 0 || restaurant.trustScore >= trustScoreFilter;

        const matchesDietaryTags = selectedDietaryTags.every(tag =>
            (restaurant.availableTags || []).includes(tag)
        );

        return matchesSearch && matchesCuisine && matchesRating && matchesCalorie && matchesDietaryTags && matchesTrustScore;
    });

    // Sort restaurants by trust score if selected
    const sortedRestaurants = [...filteredRestaurants].sort((a, b) => {
        if (sortByTrustScore) {
            return b.trustScore - a.trustScore;
        }
        // Default sorting or whatever your previous logic was
        return b.averageRating - a.averageRating;
    });

    const isFiltersActive = searchTerm || selectedCuisine || selectedRating ||
        calorieRange[0] > 100 || calorieRange[1] < 1500 ||
        selectedDietaryTags.length > 0 || trustScoreFilter > 0;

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

    // Function to determine trust score label/badge
    const getTrustScoreBadge = (score) => {
        if (score >= 7.0) return { label: "Highly Trusted", color: "success" };
        if (score >= 5.0) return { label: "Trusted", color: "info" };
        if (score >= 3.0) return { label: "Moderately Trusted", color: "primary" };
        if (score > 0) return { label: "Building Trust", color: "warning" };
        return { label: "Not Enough Ratings", color: "secondary" };
    };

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
                            placeholder="Search by restaurant name or address..."
                            className="search-input"
                            value={searchTerm}
                            onChange={(e) => {
                                const value = e.target.value;
                                setSearchTerm(value);
                                if (value.length >= 2) {
                                    const matched = restaurants.filter(r =>
                                        r.name.toLowerCase().includes(value.toLowerCase()) ||
                                        (r.address && r.address.toLowerCase().includes(value.toLowerCase()))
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
                                onClick={() => {
                                    setSearchTerm('');
                                    setSuggestions([]);
                                }}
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
                                <div className="suggestion-name">{s.name}</div>
                                {s.address && <div className="suggestion-address">{s.address}</div>}
                            </li>
                        ))}
                    </ul>
                )}

            </div>

            {filtersVisible && (
                <div className="filters-section mb-4">
                    {isFiltersActive && (
                        <Button
                            variant="outline-secondary"
                            size="sm"
                            onClick={clearFilters}
                            className="clear-filters-button"
                        >
                            Clear All Filters
                        </Button>
                    )}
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
                                    {[5, 4, 3, 2, 1, 0].map((r) => (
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

                    <Row className="mt-3">
                        <Col md={8}>
                            <div className="filter-group">
                                <div className="d-flex align-items-center mb-2">
                                    <h6 className="filter-title mb-0 me-2 text-success">
                                        <FontAwesomeIcon icon={faShieldAlt} className="me-2" />
                                        Trust Score
                                    </h6>
                                    <OverlayTrigger
                                        placement="right"
                                        overlay={
                                            <Tooltip id="trust-score-tooltip" className="trust-score-tooltip">
                                                <div>
                                                    <strong>Trust Score</strong> helps you assess both the quality and quantity of a restaurant's ratings.
                                                    <p>Have you ever seen a place rated 5⭐ with just 2 reviews? Trust Score distinguishes those from restaurants with hundreds of reliable reviews.</p>
                                                    <p>It combines <strong>average rating</strong> and <strong>review count</strong> to reflect customer trustworthiness.</p>
                                                    <div className="score-guide">
                                                        <strong>Score Guide:</strong>
                                                        <ul className="list-unstyled mt-2">
                                                            <li>
                                                                <span className="score-range">0-2:</span>
                                                                <span className="score-description">New or unverified</span>
                                                            </li>
                                                            <li>
                                                                <span className="score-range">3-6:</span>
                                                                <span className="score-description">Trusted by many</span>
                                                            </li>
                                                            <li>
                                                                <span className="score-range">7+:</span>
                                                                <span className="score-description">Highly reliable and proven</span>
                                                            </li>
                                                        </ul>
                                                    </div>
                                                    <em>Use it to find dependable, consistent restaurants.</em>
                                                </div>
                                            </Tooltip>
                                        }
                                    >
                                        <Button variant="link" className="p-0 text-info">
                                            <FontAwesomeIcon icon={faInfoCircle} />
                                        </Button>
                                    </OverlayTrigger>
                                </div>
                                <Form.Range
                                    min="0"
                                    max="10"
                                    step="1"
                                    value={trustScoreFilter}
                                    onChange={handleTrustScoreChange}
                                    className="trust-score-range"
                                />
                                <div className="d-flex justify-content-between">
                                    <span>Any</span>
                                    <span>5</span>
                                    <span>10</span>
                                </div>
                            </div>
                        </Col>
                        <Col md={4}>
                            <div className="filter-group">
                                <h6 className="filter-title">Sort By</h6>
                                <Form.Check
                                    type="switch"
                                    id="trust-score-sort"
                                    label="Sort by Trust Score"
                                    checked={sortByTrustScore}
                                    onChange={handleSortToggle}
                                    className="mt-2"
                                />
                                <div className="small text-muted mt-1">
                                    {sortByTrustScore
                                        ? "Showing most trusted restaurants first"
                                        : "Sorting by average rating"}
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

                        {trustScoreFilter > 0 && (
                            <Badge bg="light" text="dark" className="filter-badge">
                                <FontAwesomeIcon icon={faShieldAlt} className="me-1" />
                                Trust Score: {trustScoreFilter}+
                                <Button variant="link" className="remove-filter-btn" onClick={() => setTrustScoreFilter(0)}>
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
                        {sortedRestaurants.length === 0
                            ? "No restaurants found"
                            : `Found ${sortedRestaurants.length} restaurant${sortedRestaurants.length !== 1 ? 's' : ''}`}
                    </h5>
                    {sortByTrustScore && sortedRestaurants.length > 0 && (
                        <div className="sort-info">
                            <Badge bg="success" className="sort-badge">
                                <FontAwesomeIcon icon={faShieldAlt} className="me-1" />
                                Sorted by Trust Score
                            </Badge>
                        </div>
                    )}
                </div>

                {sortedRestaurants.length === 0 ? (
                    <div className="no-results">
                        <h5 className="mb-3">
                            No restaurants found
                            {searchTerm ? ` for "${searchTerm}"` : ''}
                            {isFiltersActive ? ' with the selected filters.' : '.'}
                        </h5>
                        <p>Try adjusting your filters or maybe try one of these!</p>
                        <Row xs={1} md={2} lg={3} className="g-4 mt-4">
                            {restaurants.slice(0, 3).map((restaurant) => (
                                <Col key={restaurant.id}>
                                    <RestaurantCard
                                        restaurant={restaurant}
                                        handleRestaurantSelect={handleRestaurantSelect}
                                        getTrustScoreBadge={getTrustScoreBadge}
                                    />
                                </Col>
                            ))}
                        </Row>
                    </div>
                ) : (
                    <Row xs={1} md={2} lg={3} className="g-4">
                        {sortedRestaurants.map(restaurant => (
                            <Col key={restaurant.id}>
                                <RestaurantCard
                                    restaurant={restaurant}
                                    handleRestaurantSelect={handleRestaurantSelect}
                                    getTrustScoreBadge={getTrustScoreBadge}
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
        if (trustScoreFilter > 0) count++;
        if (calorieRange[0] > 100 || calorieRange[1] < 1500) count++;
        count += selectedDietaryTags.length;
        return count;
    }
};

const RestaurantCard = ({ restaurant, handleRestaurantSelect, getTrustScoreBadge }) => {
    const { currentUser } = useAuth();
    const [isFavorite, setIsFavorite] = useState(false);
    const [favoriteLoading, setFavoriteLoading] = useState(false);

    // Debug logs
    console.log('RestaurantCard - Current User:', currentUser);
    console.log('RestaurantCard - Is Customer?', currentUser?.role === 'CUSTOMER');
    console.log('RestaurantCard - Restaurant ID:', restaurant.id);

    useEffect(() => {
        const checkFavoriteStatus = async () => {
            if (!currentUser || currentUser.role !== 'CUSTOMER') {
                console.log('Not a customer, skipping favorite check');
                return;
            }
            
            try {
                console.log('Checking favorite status for restaurant:', restaurant.id);
                // First get the customer by user ID
                const customerResponse = await axios.get(`/api/customers/by-user/${currentUser.userId}`);
                const customer = customerResponse.data;
                console.log('Found customer:', customer);
                
                // Then get their favorites
                const favoritesResponse = await axios.get(`/api/customers/${customer.id}/favorites`);
                console.log('Favorites response:', favoritesResponse.data);
                
                const isRestaurantFavorite = favoritesResponse.data.some(fav => fav.id === restaurant.id);
                console.log('Is restaurant favorite:', isRestaurantFavorite);
                setIsFavorite(isRestaurantFavorite);
            } catch (error) {
                console.error('Error checking favorite status:', error);
            }
        };
        
        checkFavoriteStatus();
    }, [currentUser, restaurant.id]);

    const handleFavoriteClick = async (e) => {
        e.stopPropagation(); // Prevent restaurant selection when clicking favorite
        if (!currentUser || currentUser.role !== 'CUSTOMER' || favoriteLoading) {
            console.log('Cannot toggle favorite:', { 
                hasUser: !!currentUser, 
                isCustomer: currentUser?.role === 'CUSTOMER',
                isLoading: favoriteLoading 
            });
            return;
        }
        
        setFavoriteLoading(true);
        try {
            console.log('Toggling favorite for restaurant:', restaurant.id);
            // First get the customer by user ID
            const customerResponse = await axios.get(`/api/customers/by-user/${currentUser.userId}`);
            const customer = customerResponse.data;
            console.log('Found customer:', customer);
            
            if (isFavorite) {
                console.log('Removing from favorites...');
                const response = await axios.delete(`/api/customers/${customer.id}/favorites/${restaurant.id}`);
                console.log('Remove response:', response.data);
            } else {
                console.log('Adding to favorites...');
                const response = await axios.post(`/api/customers/${customer.id}/favorites/${restaurant.id}`);
                console.log('Add response:', response.data);
            }
            
            setIsFavorite(!isFavorite);
        } catch (error) {
            console.error('Error toggling favorite:', error);
            // Show error to user
            alert('Failed to update favorites. Please try again.');
        } finally {
            setFavoriteLoading(false);
        }
    };

    const { trustScore = 0, averageRating } = restaurant;
    const trustScoreInfo = getTrustScoreBadge(trustScore);

    // Get trust score badge color
    const getTrustBadgeColor = (score) => {
        if (score >= 7.0) return "success";
        if (score >= 5.0) return "primary";
        if (score >= 3.0) return "warning";
        return "danger";
    };

    return (
        <Card className="restaurant-card h-100" onClick={() => handleRestaurantSelect(restaurant.id)}>
            {restaurant.imageUrl && (
                <div className="restaurant-img-container">
                    <Card.Img
                        variant="top"
                        src={restaurant.imageUrl.startsWith('http') ? restaurant.imageUrl : `http://localhost:8080/${restaurant.imageUrl}`}
                        alt={restaurant.name}
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/images/placeholder-restaurant.jpg';
                        }}
                    />
                </div>
            )}
            <Card.Body>
                <div className="d-flex flex-column mb-2">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                        <Card.Title>{restaurant.name}</Card.Title>
                        {averageRating && (
                            <Badge bg="warning" className="rating-badge">
                                <FontAwesomeIcon icon={faStar} className="me-1" />
                                {averageRating.toFixed(1)}/5
                                <span className="ms-1 small">({restaurant.numberOfReviews})</span>
                            </Badge>
                        )}
                    </div>
                    {trustScore > 0 && (
                        <div className="text-end">
                            <OverlayTrigger
                                placement="top"
                                overlay={
                                    <Tooltip id={`trust-tooltip-${restaurant.id}`}>
                                        Trust Score: {trustScore.toFixed(1)}/10
                                        <br />
                                        Based on {restaurant.numberOfReviews} reviews
                                    </Tooltip>
                                }
                            >
                                <Badge bg={getTrustBadgeColor(trustScore)} className="trust-label">
                                    <FontAwesomeIcon icon={faShieldAlt} className="me-1" />
                                    {trustScore.toFixed(1)}/10
                                </Badge>
                            </OverlayTrigger>
                        </div>
                    )}
                </div>

                {/* Added restaurant address with more bold styling */}
                {restaurant.address && (
                    <div className="restaurant-address mb-2">
                        <span>{restaurant.address}</span>
                    </div>
                )}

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
                <div className="d-flex justify-content-between align-items-center">
                    <Button variant="success" className="flex-grow-1 me-2">Select Restaurant</Button>
                    {currentUser?.role === 'CUSTOMER' && (
                        <Button
                            variant={isFavorite ? "danger" : "outline-danger"}
                            className="favorite-btn"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleFavoriteClick(e);
                            }}
                            disabled={favoriteLoading}
                        >
                            <FontAwesomeIcon
                                icon={isFavorite ? faHeart : faHeartBroken}
                            />
                        </Button>
                    )}
                </div>
            </Card.Footer>
        </Card>
    );
};


export default RestaurantSelection;