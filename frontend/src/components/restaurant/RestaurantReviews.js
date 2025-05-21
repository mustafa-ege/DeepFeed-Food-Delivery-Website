import React, { useState, useEffect } from 'react';
import { Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import ReviewsList from '../customer/ReviewsList';

const RestaurantReviews = ({ restaurantId }) => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [restaurant, setRestaurant] = useState(null);

    // Load restaurant data
    useEffect(() => {
        const fetchRestaurant = async () => {
            try {
                const response = await fetch(`/api/restaurants/${restaurantId}`);
                if (!response.ok) throw new Error('Failed to fetch restaurant data');
                const data = await response.json();
                setRestaurant(data);
            } catch (err) {
                console.error('Error fetching restaurant:', err);
                setError('Failed to load restaurant information');
            }
        };

        fetchRestaurant();
    }, [restaurantId]);

    // Load restaurant reviews
    useEffect(() => {
        const fetchReviews = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`/api/reviews/restaurant/${restaurantId}`);
                setReviews(response.data);
            } catch (err) {
                console.error('Error fetching restaurant reviews:', err);
                // Don't set an error state, just show empty reviews
                setReviews([]);
            } finally {
                setLoading(false);
            }
        };

        fetchReviews();
    }, [restaurantId]);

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
        <div className="restaurant-reviews">
            <h2 className="reviews-title mb-4">Customer Reviews</h2>
            <ReviewsList 
                reviews={reviews} 
                entityType="restaurant" 
                reviewCount={restaurant?.reviewCount}
            />
        </div>
    );
};

export default RestaurantReviews; 