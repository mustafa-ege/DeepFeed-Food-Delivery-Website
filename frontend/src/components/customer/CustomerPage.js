import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHeart, faHeartBroken, faClock, faHistory, faStar, faUtensils, faMotorcycle } from '@fortawesome/free-solid-svg-icons';
import './CustomerPage.css';

const CustomerPage = () => {
    const { currentUser } = useContext(AuthContext);
    const navigate = useNavigate();
    const [favoriteRestaurants, setFavoriteRestaurants] = useState([]);
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [customer, setCustomer] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            if (!currentUser || currentUser.role !== 'CUSTOMER') {
                navigate('/login');
                return;
            }

            try {
                // Fetch customer data
                const customerResponse = await axios.get(`/api/customers/by-user/${currentUser.userId}`);
                const customerData = customerResponse.data;
                setCustomer(customerData);

                // Fetch favorite restaurants
                const favoritesResponse = await axios.get(`/api/customers/${customerData.id}/favorites`);
                setFavoriteRestaurants(favoritesResponse.data);

                // Fetch recent orders with reviews
                const ordersResponse = await axios.get(`/api/orders/by-customer/${customerData.id}/with-reviews`);
                const ordersWithReviews = ordersResponse.data;
                const extractedOrders = ordersWithReviews.map(item => item.order);
                
                // Apply REFUNDED status to orders that have been refunded previously
                const refundedOrders = JSON.parse(localStorage.getItem('refundedOrders') || '[]');
                const ordersWithRefundStatus = extractedOrders.map(order => {
                    if (refundedOrders.includes(order.orderId)) {
                        return { ...order, orderStatus: 'REFUNDED' };
                    }
                    return order;
                });
                
                setRecentOrders(ordersWithRefundStatus);
            } catch (error) {
                setError('Failed to load data');
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [currentUser, navigate]);

    const handleRemoveFavorite = async (restaurantId) => {
        try {
            await axios.delete(`/api/customers/${customer.id}/favorites/${restaurantId}`);
            setFavoriteRestaurants(prev => prev.filter(restaurant => restaurant.id !== restaurantId));
        } catch (error) {
            console.error('Error removing favorite:', error);
        }
    };

    // Get CSS class for status badge based on order status
    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'PENDING': return 'badge-pending';
            case 'CONFIRMED': return 'badge-confirmed';
            case 'REJECTED': return 'badge-rejected';
            case 'IN_PREPARATION': return 'badge-in-preparation';
            case 'READY_FOR_PICKUP': return 'badge-ready-for-pickup';
            case 'DELAYED': return 'badge-delayed';
            case 'ASSIGNED_TO_COURIER': return 'badge-assigned';
            case 'PICKED_UP': return 'badge-picked-up';
            case 'DELIVERED': return 'badge-delivered';
            case 'CANCELLED': return 'badge-cancelled';
            case 'REFUNDED': return 'badge-refunded';
            default: return 'badge-secondary';
        }
    };

    if (loading) {
        return (
            <Container className="mt-5 text-center">
                <div className="spinner-border text-success" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="mt-5 text-center">
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            </Container>
        );
    }

    return (
        <Container className="mt-4">
            {/* Profile Section */}
            <Card className="profile-card mb-4">
                <Card.Body>
                    <Row className="align-items-center">
                        <Col md="auto">
                            <div className="profile-image">
                                <img
                                    src={currentUser.profileImage || '/images/default-avatar.png'}
                                    alt={currentUser.name}
                                    className="rounded-circle"
                                />
                            </div>
                        </Col>
                        <Col>
                            <h2 className="mb-2">{currentUser.name}</h2>
                            <p className="text-muted mb-1">@{currentUser.username}</p>
                            <div className="customer-details">
                                <p><strong>Email:</strong> {currentUser.email}</p>
                                <p><strong>Phone:</strong> {customer?.phoneNumber || 'Not set'}</p>
                                <p><strong>Address:</strong> {customer?.address || 'Not set'}</p>
                            </div>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {/* Favorite Restaurants Section */}
            <Card className="mb-4">
                <Card.Header className="d-flex justify-content-between align-items-center">
                    <h3 className="mb-0">
                        <FontAwesomeIcon icon={faHeart} className="text-danger me-2" />
                        Favorite Restaurants
                    </h3>
                    {favoriteRestaurants.length > 6 && (
                        <Button 
                            variant="outline-primary"
                            onClick={() => navigate('/favorites')}
                        >
                            Show All
                        </Button>
                    )}
                </Card.Header>
                <Card.Body>
                    {favoriteRestaurants.length === 0 ? (
                        <div className="text-center py-4">
                            <h4>No favorite restaurants yet</h4>
                            <Button 
                                variant="success" 
                                className="mt-3"
                                onClick={() => navigate('/restaurant-selection')}
                            >
                                Browse Restaurants
                            </Button>
                        </div>
                    ) : (
                        <Row xs={1} md={2} lg={3} className="g-4">
                            {favoriteRestaurants.slice(0, 6).map(restaurant => (
                                <Col key={restaurant.id}>
                                    <Card className="h-100 restaurant-card">
                                        {restaurant.imageUrl && (
                                            <Card.Img
                                                variant="top"
                                                src={restaurant.imageUrl.startsWith('http') 
                                                    ? restaurant.imageUrl 
                                                    : `http://localhost:8080/${restaurant.imageUrl}`}
                                                alt={restaurant.name}
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = '/images/placeholder-restaurant.jpg';
                                                }}
                                            />
                                        )}
                                        <Card.Body>
                                            <Card.Title>{restaurant.name}</Card.Title>
                                            <Card.Text>{restaurant.description}</Card.Text>
                                            <div className="d-flex justify-content-between align-items-center">
                                                <Button 
                                                    variant="success"
                                                    onClick={() => navigate(`/restaurant/${restaurant.id}`)}
                                                >
                                                    View Menu
                                                </Button>
                                                <Button
                                                    variant="link"
                                                    className="text-danger"
                                                    onClick={() => handleRemoveFavorite(restaurant.id)}
                                                >
                                                    <FontAwesomeIcon icon={faHeartBroken} />
                                                </Button>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    )}
                </Card.Body>
            </Card>

            {/* Recent Orders Section */}
            <Card>
                <Card.Header className="d-flex justify-content-between align-items-center">
                    <h3 className="mb-0">
                        <FontAwesomeIcon icon={faClock} className="text-primary me-2" />
                        Recent Orders
                    </h3>
                    <Button 
                        variant="outline-primary"
                        onClick={() => navigate('/order-history')}
                    >
                        View All Orders
                    </Button>
                </Card.Header>
                <Card.Body>
                    {recentOrders.length === 0 ? (
                        <div className="text-center py-4">
                            <h4>No orders yet</h4>
                            <Button 
                                variant="success" 
                                className="mt-3"
                                onClick={() => navigate('/restaurant-selection')}
                            >
                                Place Your First Order
                            </Button>
                        </div>
                    ) : (
                        <Row xs={1} md={2} lg={3} className="g-4">
                            {recentOrders.slice(0, 3).map(order => (
                                <Col key={order.orderId}>
                                    <Card className="h-100 order-card">
                                        <Card.Body>
                                            <Card.Title className="d-flex justify-content-between align-items-center">
                                                <span>Order #{order.orderId}</span>
                                                <Badge 
                                                    className={`px-3 py-2 status-badge ${getStatusBadgeClass(order.orderStatus)}`}
                                                >
                                                    {order.orderStatus}
                                                </Badge>
                                            </Card.Title>
                                            <Card.Text>
                                                <strong>Restaurant:</strong> {order.restaurant?.name}<br />
                                                <strong>Date:</strong> {new Date(order.placedAt).toLocaleString()}<br />
                                                <strong>Total:</strong> ${order.totalAmount.toFixed(2)}
                                            </Card.Text>
                                            <div className="d-flex justify-content-between align-items-center">
                                                <Button 
                                                    variant="outline-primary"
                                                    onClick={() => navigate(`/order-history/${order.orderId}`)}
                                                >
                                                    View Details
                                                </Button>
                                                {order.orderStatus === 'DELIVERED' && (
                                                    <div className="d-flex gap-2">
                                                        <Button 
                                                            variant="outline-success"
                                                            onClick={() => navigate(`/order-history/${order.orderId}/review`)}
                                                        >
                                                            <FontAwesomeIcon icon={faStar} className="me-1" />
                                                            Review
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    )}
                </Card.Body>
            </Card>
        </Container>
    );
};

export default CustomerPage; 