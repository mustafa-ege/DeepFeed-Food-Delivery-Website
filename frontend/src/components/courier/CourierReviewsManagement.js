import React, { useState, useEffect, useContext } from 'react';
import { Container, Card, Table, Badge, Spinner, Alert } from 'react-bootstrap';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const CourierReviewsManagement = () => {
    const { currentUser } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [courier, setCourier] = useState(null);
    const [reviews, setReviews] = useState([]);

    // Fetch courier data and reviews
    useEffect(() => {
        const fetchCourierData = async () => {
            if (!currentUser?.userId) {
                setError('You need to be logged in as a courier to view this page');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                
                // First, get the courier ID based on user ID
                const courierResponse = await axios.get(`/api/courier/by-user/${currentUser.userId}`);
                setCourier(courierResponse.data);
                console.log('Courier data:', courierResponse.data);
                
                // Then, fetch reviews for this courier
                console.log(`Fetching reviews for courier ${courierResponse.data.id}`);
                const reviewsResponse = await axios.get(`/api/reviews/courier/${courierResponse.data.id}`);
                console.log('Courier reviews response:', reviewsResponse.data);
                
                // Filter for courier reviews if reviewType is available
                const filteredReviews = reviewsResponse.data.filter(review => 
                    !review.reviewType || review.reviewType === "COURIER");
                console.log('Filtered courier reviews:', filteredReviews);
                
                setReviews(filteredReviews);
            } catch (err) {
                console.error('Error fetching courier data or reviews:', err);
                setError('Failed to load courier data or reviews');
            } finally {
                setLoading(false);
            }
        };

        fetchCourierData();
    }, [currentUser]);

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
                <p>Loading your reviews...</p>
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

    if (!courier) {
        return (
            <Container className="mt-4">
                <Alert variant="warning">
                    No courier profile found. Please contact support.
                </Alert>
            </Container>
        );
    }

    return (
        <Container className="mt-4">
            <h2 className="mb-4">My Delivery Reviews</h2>
            
            {/* Courier Stats Card */}
            <Card className="mb-4">
                <Card.Header>
                    <h5 className="mb-0">My Performance</h5>
                </Card.Header>
                <Card.Body>
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h4>{courier.user?.name || 'Courier'}</h4>
                            <p className="text-muted mb-0">
                                Vehicle: {courier.vehicleDetails || 'Not specified'}
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="mb-2">
                                {renderRatingStars(courier.averageRating)}
                            </div>
                            <Badge bg="secondary">
                                {courier.reviewCount || 0} review{courier.reviewCount !== 1 ? 's' : ''}
                            </Badge>
                        </div>
                    </div>
                </Card.Body>
            </Card>
            
            {/* Reviews List */}
            <Card>
                <Card.Header>
                    <h5 className="mb-0">Customer Reviews</h5>
                </Card.Header>
                <Card.Body>
                    {reviews.length === 0 ? (
                        <Alert variant="info">
                            <div className="text-center">
                                <p className="mb-0">No reviews yet. Keep delivering great service!</p>
                                <p className="mt-2 small text-muted">When customers leave reviews for your deliveries, they will appear here.</p>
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
                                    <th>Restaurant</th>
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
                                        <td>{review.order?.restaurant?.name}</td>
                                        <td>#{review.order?.orderId}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    )}
                </Card.Body>
            </Card>
        </Container>
    );
};

export default CourierReviewsManagement; 