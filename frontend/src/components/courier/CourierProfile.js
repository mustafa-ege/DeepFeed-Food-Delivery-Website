import React, { useState, useEffect } from 'react';
import { Container, Spinner, Alert, Card, Tab, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import CourierHeader from './CourierHeader';
import CourierReviews from './CourierReviews';

const CourierProfile = () => {
    const { id } = useParams();
    const [courier, setCourier] = useState(null);
    const [loading, setLoading] = useState(true);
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

        // We no longer need to load reviews here as CourierReviews component handles that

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
                    <CourierReviews courierId={id} />
                </Tab>
            </Tabs>
        </Container>
    );
};

export default CourierProfile; 