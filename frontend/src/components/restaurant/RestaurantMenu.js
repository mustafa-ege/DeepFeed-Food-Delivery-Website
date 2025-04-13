import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import { useCart } from '../../context/CartContext';
import { FaFireAlt, FaShoppingCart } from 'react-icons/fa';

const RestaurantMenu = () => {
    const { id } = useParams(); // restaurantId
    const navigate = useNavigate();
    const { addToCart } = useCart();

    const [menuItems, setMenuItems] = useState([]);
    const [restaurant, setRestaurant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [customerId, setCustomerId] = useState(null); // for cart

    // Load customer by username
    useEffect(() => {
        const fetchCustomerByUsername = async () => {
            const username = "admin"; // hardcoded for demo
            try {
                const res = await fetch(`/api/customers/by-username/${username}`);
                if (!res.ok) {
                    throw new Error("Could not find customer by username.");
                }
                const customer = await res.json();
                setCustomerId(customer.id);
                localStorage.setItem("customerId", customer.id); // optional for reuse
            } catch (err) {
                console.error("Error loading customer:", err);
                setError("Customer not found.");
            }
        };

        fetchCustomerByUsername();
    }, []);

    // Load restaurant + menu
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [menuRes, restaurantRes] = await Promise.all([
                    fetch(`/api/menu-management/restaurants/${id}/menu-items`),
                    fetch(`/api/restaurants/${id}`),
                ]);

                if (!menuRes.ok || !restaurantRes.ok) {
                    throw new Error('Failed to fetch menu or restaurant data');
                }

                const menuData = await menuRes.json();
                const restaurantData = await restaurantRes.json();

                setMenuItems(menuData);
                setRestaurant(restaurantData);
            } catch (err) {
                console.error(err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const handleAddToCart = (item) => {
        if (!customerId) {
            console.warn("Customer ID not loaded yet");
            return;
        }

        addToCart(customerId, item.id, 1, '');
    };

    // Group by category
    const groupedItems = menuItems.reduce((acc, item) => {
        const cat = item.category || 'Other';
        acc[cat] = acc[cat] || [];
        acc[cat].push(item);
        return acc;
    }, {});

    if (loading) {
        return (
            <Container className="text-center mt-5">
                <Spinner animation="border" />
                <p>Loading menu...</p>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="text-center mt-5">
                <Alert variant="danger">{error}</Alert>
            </Container>
        );
    }

    return (
        <Container className="mt-5">
            <Button variant="link" onClick={() => navigate(-1)}>&larr; Back to restaurants</Button>

            {restaurant && (
                <Card className="mb-4 shadow-sm">
                    {restaurant.imageUrl && <Card.Img variant="top" src={restaurant.imageUrl} />}
                    <Card.Body>
                        <Card.Title>{restaurant.name}</Card.Title>
                        <Card.Text>{restaurant.description}</Card.Text>
                        <p><strong>Hours:</strong> {restaurant.businessHours || 'N/A'}</p>
                        <p><strong>Address:</strong> {restaurant.address || 'N/A'}</p>
                    </Card.Body>
                </Card>
            )}

            <h2>Menu</h2>

            {Object.keys(groupedItems).length === 0 ? (
                <p className="text-center mt-4">No menu items available for this restaurant.</p>
            ) : (
                Object.entries(groupedItems).map(([category, items]) => (
                    <div key={category} className="mb-5">
                        <h4 className="mb-3">{category}</h4>
                        <Row xs={1} md={2} lg={3} className="g-4">
                            {items.map(item => (
                                <Col key={item.id}>
                                    <Card className="h-100 shadow-sm">
                                        {item.imageUrl && (
                                            <Card.Img
                                                variant="top"
                                                src={item.imageUrl}
                                                alt={item.name}
                                                style={{ height: '180px', objectFit: 'cover' }}
                                            />
                                        )}
                                        <Card.Body>
                                            <Card.Title className="d-flex justify-content-between align-items-center">
                                                {item.name}
                                                <span className="text-primary">${item.price.toFixed(2)}</span>
                                            </Card.Title>
                                            <Card.Text>{item.description}</Card.Text>
                                            <div className="text-muted mb-2">
                                                <FaFireAlt className="me-1" />
                                                {item.calories} cal
                                                {item.allergens && (
                                                    <span className="ms-3">Contains: {item.allergens}</span>
                                                )}
                                            </div>
                                            {item.isPopular && (
                                                <Badge bg="warning" text="dark" className="mb-2">
                                                    Popular
                                                </Badge>
                                            )}
                                            <Button
                                                variant="primary"
                                                onClick={() => handleAddToCart(item)}
                                                className="w-100"
                                            >
                                                <FaShoppingCart className="me-2" />
                                                Add to Cart
                                            </Button>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    </div>
                ))
            )}
        </Container>
    );
};

export default RestaurantMenu;
