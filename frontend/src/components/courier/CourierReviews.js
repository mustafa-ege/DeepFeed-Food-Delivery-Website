import React, { useState, useEffect } from 'react';
import { Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import ReviewsList from '../customer/ReviewsList';

const CourierReviews = ({ courierId }) => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [courier, setCourier] = useState(null);

    // Load courier data
    useEffect(() => {
        const fetchCourier = async () => {
            try {
                const response = await axios.get(`/api/couriers/${courierId}`);
                setCourier(response.data);
            } catch (err) {
                console.error('Error fetching courier:', err);
                setError('Failed to load courier information');
            }
        };

        fetchCourier();
    }, [courierId]);

    // Load courier reviews
    useEffect(() => {
        const fetchReviews = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`/api/reviews/courier/${courierId}`);
                setReviews(response.data);
            } catch (err) {
                console.error('Error fetching courier reviews:', err);
                // Don't set an error state, just show empty reviews
                setReviews([]);
            } finally {
                setLoading(false);
            }
        };

        fetchReviews();
    }, [courierId]);

    if (loading) {
        return (
            <div className="text-center py-4">
                <Spinner animation="border" />
                <p className="mt-2">Loading reviews...</p>
            </div>
        );
    }

    if (error) {
        return <Alert variant="danger">{error}</Alert>;
    }

    return (
        <div className="courier-reviews">
            <h2 className="reviews-title mb-4">Delivery Reviews</h2>
            <ReviewsList 
                reviews={reviews} 
                entityType="courier" 
                reviewCount={courier?.reviewCount}
            />
        </div>
    );
};

export default CourierReviews; 