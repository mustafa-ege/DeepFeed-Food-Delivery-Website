import React, { useState } from 'react';
import { Form, Button, Alert, Card } from 'react-bootstrap';
import { FaStar } from 'react-icons/fa';
import axios from 'axios';

const ReviewForm = ({ customerId, orderId, entityId, entityType, onReviewSubmitted }) => {
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating === 0) {
            setError('Please select a rating');
            return;
        }

        try {
            setIsSubmitting(true);
            setError(null);

            const reviewData = {
                customerId,
                orderId,
                rating,
                comment,
            };

            // Set either restaurantId or courierId based on entityType
            if (entityType === 'restaurant') {
                reviewData.restaurantId = entityId;
            } else if (entityType === 'courier') {
                reviewData.courierId = entityId;
            }

            await axios.post('/api/reviews', reviewData);
            setSuccess(true);
            setRating(0);
            setComment('');
            
            // Call the callback if provided
            if (onReviewSubmitted) {
                onReviewSubmitted();
            }
        } catch (err) {
            console.error('Error submitting review:', err);
            setError(err.response?.data?.message || 'Failed to submit review. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (success) {
        return (
            <Alert variant="success">
                Thank you for your review! Your feedback helps improve our service.
            </Alert>
        );
    }

    return (
        <Card className="mb-4">
            <Card.Body>
                <Card.Title>
                    {entityType === 'restaurant' ? 'Rate this Restaurant' : 'Rate this Courier'}
                </Card.Title>
                <Form onSubmit={handleSubmit}>
                    {error && <Alert variant="danger">{error}</Alert>}
                    
                    <div className="mb-3">
                        <Form.Label>Rating</Form.Label>
                        <div className="d-flex">
                            {[...Array(5)].map((_, index) => {
                                const ratingValue = index + 1;
                                return (
                                    <label key={index} style={{ cursor: 'pointer', marginRight: '10px' }}>
                                        <input 
                                            type="radio" 
                                            name="rating" 
                                            value={ratingValue}
                                            onClick={() => setRating(ratingValue)}
                                            style={{ display: 'none' }}
                                        />
                                        <FaStar 
                                            size={30}
                                            color={ratingValue <= (hover || rating) ? '#ffc107' : '#e4e5e9'}
                                            onMouseEnter={() => setHover(ratingValue)}
                                            onMouseLeave={() => setHover(0)}
                                        />
                                    </label>
                                );
                            })}
                        </div>
                    </div>
                    
                    <Form.Group className="mb-3">
                        <Form.Label>Comment (Optional)</Form.Label>
                        <Form.Control 
                            as="textarea" 
                            rows={3} 
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Tell us about your experience..."
                        />
                    </Form.Group>
                    
                    <Button 
                        variant="primary" 
                        type="submit" 
                        disabled={isSubmitting || rating === 0}
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit Review'}
                    </Button>
                </Form>
            </Card.Body>
        </Card>
    );
};

export default ReviewForm; 