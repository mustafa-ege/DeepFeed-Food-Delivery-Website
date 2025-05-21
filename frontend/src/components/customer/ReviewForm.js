import React, { useState, useEffect } from 'react';
import { Form, Button, Alert, Card } from 'react-bootstrap';
import { FaStar, FaUtensils, FaMotorcycle } from 'react-icons/fa';
import axios from 'axios';
import './ReviewForm.css'; // We'll create this CSS file

const ReviewForm = ({ customerId, orderId, entityId, entityType, onReviewSubmitted, existingReview, isEditing }) => {
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [reviewId, setReviewId] = useState(null);

    // Initialize form with existing review data if provided
    useEffect(() => {
        if (isEditing && existingReview) {
            setRating(existingReview.rating || 0);
            setComment(existingReview.comment || '');
            setReviewId(existingReview.id);
        } else {
            setRating(0);
            setComment('');
            setReviewId(null);
        }
    }, [isEditing, existingReview]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating === 0) {
            setError('Please select a rating');
            return;
        }

        try {
            setIsSubmitting(true);
            setError(null);

            if (isEditing && reviewId) {
                // Update existing review
                await axios.put(`/api/reviews/customer/${customerId}/edit/${reviewId}`, {
                    rating,
                    comment
                });
                setSuccess(true);
                
                // Call the callback if provided
                if (onReviewSubmitted) {
                    onReviewSubmitted();
                }
            } else {
                // Create new review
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
            <Alert variant="success" className="review-success">
                <div className="text-center py-3">
                    <div className="mb-3">
                        {entityType === 'restaurant' ? (
                            <FaUtensils size={40} className="text-success" />
                        ) : (
                            <FaMotorcycle size={40} className="text-info" />
                        )}
                    </div>
                    <h5>
                        {isEditing ? 
                            'Your review has been updated!' : 
                            'Thank you for your review!'}
                    </h5>
                    <p className="mb-0">
                        Your feedback helps improve our service and community.
                    </p>
                </div>
            </Alert>
        );
    }

    return (
        <Card className="review-form-card">
            <Card.Body>
                <div className="text-center mb-4">
                    {entityType === 'restaurant' ? (
                        <div className="entity-icon restaurant-icon mb-2">
                            <FaUtensils size={32} />
                        </div>
                    ) : (
                        <div className="entity-icon courier-icon mb-2">
                            <FaMotorcycle size={32} />
                        </div>
                    )}
                    <Card.Title>
                        {isEditing ? 
                            `Edit your ${entityType === 'restaurant' ? 'Restaurant' : 'Courier'} Review` : 
                            `Rate this ${entityType === 'restaurant' ? 'Restaurant' : 'Courier'}`}
                    </Card.Title>
                </div>

                <Form onSubmit={handleSubmit}>
                    {error && <Alert variant="danger">{error}</Alert>}
                    
                    <div className="mb-4">
                        <Form.Label className="fw-bold">Your Rating</Form.Label>
                        <div className="d-flex justify-content-center star-rating">
                            {[...Array(5)].map((_, index) => {
                                const ratingValue = index + 1;
                                return (
                                    <label 
                                        key={index} 
                                        className={`star-label ${ratingValue <= (hover || rating) ? 'active' : ''}`}
                                    >
                                        <input 
                                            type="radio" 
                                            name="rating" 
                                            value={ratingValue}
                                            checked={ratingValue === rating}
                                            onClick={() => setRating(ratingValue)}
                                        />
                                        <FaStar 
                                            size={40}
                                            onMouseEnter={() => setHover(ratingValue)}
                                            onMouseLeave={() => setHover(0)}
                                        />
                                    </label>
                                );
                            })}
                        </div>
                        {rating > 0 && (
                            <div className="text-center mt-2">
                                <span className="rating-text">
                                    {rating === 1 && "Poor"}
                                    {rating === 2 && "Fair"}
                                    {rating === 3 && "Good"}
                                    {rating === 4 && "Very Good"}
                                    {rating === 5 && "Excellent"}
                                </span>
                            </div>
                        )}
                    </div>
                    
                    <Form.Group className="mb-4">
                        <Form.Label className="fw-bold">Your Comments</Form.Label>
                        <Form.Control 
                            as="textarea" 
                            rows={4} 
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder={`Share your experience with this ${entityType}...`}
                            className="review-textarea"
                        />
                    </Form.Group>
                    
                    <div className="d-grid">
                        <Button 
                            variant={entityType === 'restaurant' ? 'success' : 'info'} 
                            type="submit" 
                            disabled={isSubmitting || rating === 0}
                            className={`submit-button ${entityType === 'courier' ? 'text-white' : ''}`}
                        >
                            {isSubmitting ? 'Submitting...' : (isEditing ? 'Update Review' : 'Submit Review')}
                        </Button>
                    </div>
                </Form>
            </Card.Body>
        </Card>
    );
};

export default ReviewForm; 