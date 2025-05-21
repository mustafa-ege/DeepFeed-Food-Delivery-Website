import React, { useState, useEffect } from 'react';
import { Container, Spinner, Alert, Card, Tab, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import CourierHeader from './CourierHeader';
import ReviewsList from '../customer/ReviewsList';

const CourierProfile = () => {
    const { id } = useParams();
    const [courier, setCourier] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Load courier data
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`/api/couriers/${id}`);
                setCourier(response.data);
            } catch (err) {
                console.error('Error fetching courier:', err);
                setError('Failed to load courier information');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    // Load courier reviews
    useEffect(() => {
        const fetchReviews = async () => {
            try {
                setReviewsLoading(true);
                const response = await axios.get(`/api/reviews/courier/${id}`);
                setReviews(response.data);
            } catch (err) {
                console.error('Error fetching courier reviews:', err);
                // Don't set an error state, just show empty reviews
                setReviews([]);
            } finally {
                setReviewsLoading(false);
            }
        };

        fetchReviews();
    }, [id]);

    if (loading) {
        return (
            <Container className="text-center mt-5">
                <Spinner animation="border" />
                <p>Loading courier information...</p>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="mt-5">
                <Alert variant="danger">{error}</Alert>
            </Container>
        );
    }

    return (
        <Container className="mt-5">
            <CourierHeader courier={courier} />

            <Tabs defaultActiveKey="reviews" id="courier-tabs" className="mb-4">
                <Tab eventKey="reviews" title="Reviews">
                    <h2 className="reviews-title mb-4">Customer Reviews</h2>
                    {reviewsLoading ? (
                        <div className="text-center py-4">
                            <Spinner animation="border" />
                            <p className="mt-2">Loading reviews...</p>
                        </div>
                    ) : (
                        <ReviewsList 
                            reviews={reviews} 
                            entityType="courier" 
                            reviewCount={courier?.reviewCount}
                        />
                    )}
                </Tab>
            </Tabs>
        </Container>
    );
};

export default CourierProfile; 