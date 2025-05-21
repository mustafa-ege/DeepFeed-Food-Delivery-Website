import React from 'react';
import { Card, ListGroup, Badge } from 'react-bootstrap';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const ReviewsList = ({ reviews, entityType, reviewCount }) => {
    if (!reviews || reviews.length === 0) {
        return (
            <Card className="mb-4">
                <Card.Body className="text-center">
                    <p className="mb-0">No reviews yet.</p>
                </Card.Body>
            </Card>
        );
    }

    const formatDate = (timestamp) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    // Render full, half, or empty stars based on rating
    const renderStars = (rating) => {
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
        
        return stars;
    };

    // Calculate average rating
    const calculateAverageRating = () => {
        if (reviews.length === 0) return 0;
        const sum = reviews.reduce((total, review) => total + review.rating, 0);
        return (sum / reviews.length).toFixed(1);
    };

    // Use the provided reviewCount if available, otherwise use reviews.length
    const displayedReviewCount = reviewCount !== undefined ? reviewCount : reviews.length;

    return (
        <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h5>{entityType === 'restaurant' ? 'Restaurant' : 'Courier'} Reviews</h5>
                <div>
                    <span className="me-2">{calculateAverageRating()}</span>
                    {renderStars(parseFloat(calculateAverageRating()))}
                    <Badge bg="secondary" className="ms-2">{displayedReviewCount} review{displayedReviewCount !== 1 ? 's' : ''}</Badge>
                </div>
            </div>
            
            <ListGroup>
                {reviews.map((review) => (
                    <ListGroup.Item key={review.id} className="p-3">
                        <div className="d-flex justify-content-between">
                            <div>
                                <div className="d-flex align-items-center mb-1">
                                    {renderStars(review.rating)}
                                    <span className="ms-2 text-muted">
                                        {review.customer?.user?.name || 'Anonymous'} - {formatDate(review.createdAt)}
                                    </span>
                                </div>
                                <p className="mb-0">{review.comment || 'No comment provided.'}</p>
                            </div>
                        </div>
                    </ListGroup.Item>
                ))}
            </ListGroup>
        </div>
    );
};

export default ReviewsList; 