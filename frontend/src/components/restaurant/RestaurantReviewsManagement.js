import React, { useState, useEffect, useContext } from 'react';
import { Container, Card, Table, Badge, Spinner, Alert, Tabs, Tab, Dropdown } from 'react-bootstrap';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const RestaurantReviewsManagement = () => {
    const { currentUser } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [restaurants, setRestaurants] = useState([]);
    const [selectedRestaurant, setSelectedRestaurant] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(false);

    // Fetch owner's restaurants
    useEffect(() => {
        const fetchRestaurants = async () => {
            if (!currentUser?.userId) {
                setError('You need to be logged in as a restaurant owner to view this page');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const response = await axios.get(`/api/restaurants/owner/${currentUser.userId}`);
                setRestaurants(response.data);
                
                // Select the first restaurant by default if available
                if (response.data.length > 0) {
                    setSelectedRestaurant(response.data[0]);
                    fetchReviewsForRestaurant(response.data[0].id);
                }
            } catch (err) {
                console.error('Error fetching restaurants:', err);
                setError('Failed to load restaurants');
            } finally {
                setLoading(false);
            }
        };

        fetchRestaurants();
    }, [currentUser]);

    // Fetch reviews for a specific restaurant
    const fetchReviewsForRestaurant = async (restaurantId) => {
        try {
            setReviewsLoading(true);
            console.log(`Fetching reviews for restaurant ${restaurantId}`);
            const response = await axios.get(`/api/reviews/restaurant/${restaurantId}`);
            console.log('Restaurant reviews response:', response.data);
            
            // Filter for restaurant reviews if reviewType is available
            const filteredReviews = response.data.filter(review => 
                !review.reviewType || review.reviewType === "RESTAURANT");
            console.log('Filtered restaurant reviews:', filteredReviews);
            
            setReviews(filteredReviews);
        } catch (err) {
            console.error('Error fetching restaurant reviews:', err);
            setReviews([]);
        } finally {
            setReviewsLoading(false);
        }
    };

    // Handle restaurant selection
    const handleRestaurantSelect = (restaurant) => {
        setSelectedRestaurant(restaurant);
        fetchReviewsForRestaurant(restaurant.id);
    };

    // Render stars based on rating
    const renderRatingStars = (rating) => {
        if (!rating) return <span className="text-muted">No rating</span>;
        
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        // Add full stars
        for (let i = 0; i < fullStars; i++) {
            stars.push(<FaStar key={`full-${i}`} color="#ffc107" />);
        }
        
        // Add half star if needed
        if (hasHalfStar) {
            stars.push(<FaStarHalfAlt key="half" color="#ffc107" />);
        }
        
        // Add empty stars
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<FaRegStar key={`empty-${i}`} color="#ffc107" />);
        }
        
        return (
            <div className="d-flex align-items-center">
                <span className="me-1">{rating.toFixed(1)}</span>
                <div className="d-flex">{stars}</div>
            </div>
        );
    };

    const formatDate = (timestamp) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <Container className="mt-4 text-center">
                <Spinner animation="border" />
                <p>Loading your restaurants...</p>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="mt-4">
                <Alert variant="danger">{error}</Alert>
            </Container>
        );
    }

    if (restaurants.length === 0) {
        return (
            <Container className="mt-4">
                <Alert variant="info">
                    You don't have any restaurants yet. Please add a restaurant to see reviews.
                </Alert>
            </Container>
        );
    }

    return (
        <Container className="mt-4">
            <h2 className="mb-4">Restaurant Reviews</h2>
            
            {/* Restaurant Selector */}
            <Card className="mb-4">
                <Card.Header>
                    <h5 className="mb-0">Select Restaurant</h5>
                </Card.Header>
                <Card.Body>
                    <Dropdown>
                        <Dropdown.Toggle variant="success" id="restaurant-dropdown">
                            {selectedRestaurant ? selectedRestaurant.name : 'Select a restaurant'}
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                            {restaurants.map(restaurant => (
                                <Dropdown.Item 
                                    key={restaurant.id} 
                                    onClick={() => handleRestaurantSelect(restaurant)}
                                    active={selectedRestaurant?.id === restaurant.id}
                                >
                                    {restaurant.name}
                                </Dropdown.Item>
                            ))}
                        </Dropdown.Menu>
                    </Dropdown>
                </Card.Body>
            </Card>
            
            {/* Reviews Section */}
            {selectedRestaurant && (
                <Card>
                    <Card.Header>
                        <div className="d-flex justify-content-between align-items-center">
                            <h5 className="mb-0">Reviews for {selectedRestaurant.name}</h5>
                            {selectedRestaurant.averageRating && (
                                <div className="d-flex align-items-center">
                                    {renderRatingStars(selectedRestaurant.averageRating)}
                                    <Badge bg="secondary" className="ms-2">
                                        {selectedRestaurant.reviewCount || 0} review{selectedRestaurant.reviewCount !== 1 ? 's' : ''}
                                    </Badge>
                                </div>
                            )}
                        </div>
                    </Card.Header>
                    <Card.Body>
                        {reviewsLoading ? (
                            <div className="text-center py-4">
                                <Spinner animation="border" />
                                <p>Loading reviews...</p>
                            </div>
                        ) : reviews.length === 0 ? (
                            <Alert variant="info">
                                <div className="text-center">
                                    <p className="mb-0">No reviews yet for this restaurant.</p>
                                    <p className="mt-2 small text-muted">When customers leave reviews, they will appear here.</p>
                                </div>
                            </Alert>
                        ) : (
                            <Table responsive>
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Customer</th>
                                        <th>Rating</th>
                                        <th>Comment</th>
                                        <th>Order ID</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reviews.map(review => (
                                        <tr key={review.id}>
                                            <td>{formatDate(review.createdAt)}</td>
                                            <td>{review.customer?.user?.name || 'Anonymous'}</td>
                                            <td>{renderRatingStars(review.rating)}</td>
                                            <td>{review.comment || <span className="text-muted">No comment</span>}</td>
                                            <td>#{review.order?.orderId}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        )}
                    </Card.Body>
                </Card>
            )}
        </Container>
    );
};

export default RestaurantReviewsManagement; 