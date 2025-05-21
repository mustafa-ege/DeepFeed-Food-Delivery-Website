import React, { useState, useEffect, useContext } from 'react';
import { Container, Card, Table, Badge, Spinner, Alert, Button, Modal } from 'react-bootstrap';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import ReviewForm from './ReviewForm';
import { FaStar, FaEdit, FaUtensils, FaMotorcycle } from 'react-icons/fa';
import './OrderHistory.css';

const OrderHistory = () => {
    const { currentUser } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [customerId, setCustomerId] = useState(null);
    const [reviewableOrders, setReviewableOrders] = useState({});
    const [orderReviews, setOrderReviews] = useState({});
    
    // For the review modal
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [selectedEntityId, setSelectedEntityId] = useState(null);
    const [selectedEntityType, setSelectedEntityType] = useState(null);
    const [selectedReview, setSelectedReview] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        const fetchCustomerId = async () => {
            if (!currentUser?.userId) return;

            try {
                const response = await axios.get(`/api/customers/by-user/${currentUser.userId}`);
                setCustomerId(response.data.id);
            } catch (err) {
                console.error('Error fetching customer ID:', err);
                setError('Failed to load customer information');
            }
        };

        fetchCustomerId();
    }, [currentUser]);

    const fetchOrders = async () => {
        if (!customerId) return;

        try {
            setLoading(true);
            // Use the new optimized endpoint that includes review information
            const response = await axios.get(`/api/orders/by-customer/${customerId}/with-reviews`);
            
            // Process the response data
            const ordersWithReviews = response.data;
            
            // Extract orders and review information
            const extractedOrders = ordersWithReviews.map(item => item.order);
            setOrders(extractedOrders);
            
            // Build reviewable orders map
            const reviewableOrdersMap = {};
            const orderReviewsMap = {};
            
            ordersWithReviews.forEach(item => {
                if (item.order.orderStatus === 'DELIVERED') {
                    // Set reviewable status
                    reviewableOrdersMap[item.order.orderId] = {
                        canReviewRestaurant: item.canReviewRestaurant || false,
                        canReviewCourier: item.canReviewCourier || false
                    };
                    
                    // Set existing reviews
                    if (item.restaurantReview || item.courierReview) {
                        orderReviewsMap[item.order.orderId] = {
                            restaurant: item.restaurantReview || null,
                            courier: item.courierReview || null
                        };
                    }
                }
            });
            
            setReviewableOrders(reviewableOrdersMap);
            setOrderReviews(orderReviewsMap);
            
            setError(null);
        } catch (err) {
            console.error('Error fetching orders:', err);
            setError('Failed to load order history');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [customerId]);

    const getStatusBadgeVariant = (status) => {
        switch (status) {
            case 'PENDING': return 'warning';
            case 'CONFIRMED': return 'info';
            case 'REJECTED': return 'danger';
            case 'IN_PREPARATION': return 'primary';
            case 'READY_FOR_PICKUP': return 'success';
            case 'DELAYED': return 'warning';
            case 'PICKED_UP': return 'primary';
            case 'DELIVERED': return 'success';
            case 'CANCELLED': return 'danger';
            default: return 'secondary';
        }
    };

    const formatDateTime = (timestamp) => {
        if (!timestamp) return 'N/A';
        return new Date(timestamp).toLocaleString();
    };

    // Open the review modal for new review
    const handleReviewClick = (orderId, entityId, entityType) => {
        setSelectedOrderId(orderId);
        setSelectedEntityId(entityId);
        setSelectedEntityType(entityType);
        setSelectedReview(null);
        setIsEditing(false);
        setShowReviewModal(true);
    };
    
    // Open the review modal for editing existing review
    const handleEditReview = (orderId, entityType, review) => {
        setSelectedOrderId(orderId);
        setSelectedEntityId(entityType === 'restaurant' ? review.restaurant.id : review.courier.id);
        setSelectedEntityType(entityType);
        setSelectedReview(review);
        setIsEditing(true);
        setShowReviewModal(true);
    };

    // Handle review submission
    const handleReviewSubmitted = () => {
        setShowReviewModal(false);
        setSelectedReview(null);
        setIsEditing(false);
        
        // Update the reviewable orders and reviews
        fetchOrders();
    };

    if (loading) {
        return (
            <Container className="mt-4 d-flex justify-content-center">
                <Spinner animation="border" />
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

    return (
        <Container className="mt-4">
            <h2>Order History</h2>
            {orders.length === 0 ? (
                <Card className="p-4 text-center">
                    <p className="mb-0">No orders found</p>
                </Card>
            ) : (
                <Table responsive striped hover className="order-history-table">
                    <thead className="bg-light">
                        <tr>
                            <th>Order #</th>
                            <th>Restaurant</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th>Review Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr 
                                key={order.orderId} 
                                className={
                                    order.orderStatus === 'DELIVERED' && 
                                    ((reviewableOrders[order.orderId]?.canReviewRestaurant || 
                                    (order.courier && reviewableOrders[order.orderId]?.canReviewCourier)) ? 
                                    'needs-review' : '')
                                }
                            >
                                <td className="text-muted">#{order.orderId}</td>
                                <td className="fw-bold">{order.restaurant?.name}</td>
                                <td>
                                    {order.orderItems?.map(item => (
                                        <div key={item.orderItemId} className="small">
                                            {item.quantity} × {item.menuItem?.name}
                                        </div>
                                    ))}
                                </td>
                                <td className="fw-bold">${order.totalAmount}</td>
                                <td>
                                    <Badge 
                                        bg={getStatusBadgeVariant(order.orderStatus)}
                                        className="px-3 py-2"
                                    >
                                        {order.orderStatus}
                                    </Badge>
                                </td>
                                <td className="small">
                                    {new Date(order.placedAt).toLocaleDateString('en-US', {
                                        year: 'numeric', 
                                        month: 'short', 
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                </td>
                                <td>
                                    {order.orderStatus === 'DELIVERED' && (
                                        <div className="review-actions d-flex flex-column gap-2">
                                            {/* Restaurant review actions */}
                                            {orderReviews[order.orderId]?.restaurant ? (
                                                <Button 
                                                    variant="outline-success" 
                                                    size="sm" 
                                                    className="d-flex align-items-center justify-content-center"
                                                    onClick={() => handleEditReview(
                                                        order.orderId,
                                                        'restaurant',
                                                        orderReviews[order.orderId].restaurant
                                                    )}
                                                >
                                                    <FaEdit className="me-1" /> 
                                                    <FaUtensils className="me-1" />
                                                    <span>Edit Restaurant Review</span>
                                                </Button>
                                            ) : reviewableOrders[order.orderId]?.canReviewRestaurant && (
                                                <Button 
                                                    variant="primary" 
                                                    size="sm" 
                                                    className="d-flex align-items-center justify-content-center"
                                                    onClick={() => handleReviewClick(
                                                        order.orderId, 
                                                        order.restaurant.id, 
                                                        'restaurant'
                                                    )}
                                                >
                                                    <FaStar className="me-1 text-warning" /> 
                                                    <FaUtensils className="me-1" />
                                                    <span>Rate Restaurant</span>
                                                </Button>
                                            )}
                                            
                                            {/* Courier review actions */}
                                            {order.courier && (
                                                <>
                                                    {orderReviews[order.orderId]?.courier ? (
                                                        <Button 
                                                            variant="outline-info" 
                                                            size="sm"
                                                            className="d-flex align-items-center justify-content-center mt-2"
                                                            onClick={() => handleEditReview(
                                                                order.orderId,
                                                                'courier',
                                                                orderReviews[order.orderId].courier
                                                            )}
                                                        >
                                                            <FaEdit className="me-1" />
                                                            <FaMotorcycle className="me-1" />
                                                            <span>Edit Courier Review</span>
                                                        </Button>
                                                    ) : reviewableOrders[order.orderId]?.canReviewCourier && (
                                                        <Button 
                                                            variant="info" 
                                                            size="sm"
                                                            className="d-flex align-items-center justify-content-center mt-2 text-white"
                                                            onClick={() => handleReviewClick(
                                                                order.orderId,
                                                                order.courier.id,
                                                                'courier'
                                                            )}
                                                        >
                                                            <FaStar className="me-1 text-warning" />
                                                            <FaMotorcycle className="me-1" />
                                                            <span>Rate Courier</span>
                                                        </Button>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}
            
            {/* Review Modal */}
            <Modal show={showReviewModal} onHide={() => setShowReviewModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        {isEditing ? 'Edit Review' : 'Leave a Review'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {customerId && selectedOrderId && selectedEntityId && selectedEntityType && (
                        <ReviewForm 
                            customerId={customerId}
                            orderId={selectedOrderId}
                            entityId={selectedEntityId}
                            entityType={selectedEntityType}
                            onReviewSubmitted={handleReviewSubmitted}
                            existingReview={selectedReview}
                            isEditing={isEditing}
                        />
                    )}
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default OrderHistory; 