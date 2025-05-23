import React, { useState, useEffect, useContext } from 'react';
import { Container, Card, Table, Badge, Spinner, Alert, Button, Modal } from 'react-bootstrap';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import ReviewForm from './ReviewForm';
import { FaStar, FaEdit, FaUtensils, FaMotorcycle, FaClock, FaMoneyBillWave, FaExclamationTriangle, FaTimes, FaUtensils as FaCooking, FaCheck } from 'react-icons/fa';
import { useSettings } from '../../context/SettingsContext';
import { canRequestRefund, canLeaveRating } from '../../utils/timeUtils';
import './OrderHistory.css';

const OrderHistory = () => {
    const { currentUser } = useContext(AuthContext);
    const { settings } = useSettings();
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
    
    // For refund functionality
    const [showRefundModal, setShowRefundModal] = useState(false);
    const [orderToRefund, setOrderToRefund] = useState(null);
    const [refundLoading, setRefundLoading] = useState(false);
    const [refundSuccess, setRefundSuccess] = useState(false);
    const [refundError, setRefundError] = useState(null);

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
            // Use the real API endpoint to get customer orders with reviews
            const response = await axios.get(`/api/orders/by-customer/${customerId}/with-reviews`);
            
            // Process the response data
            const ordersWithReviews = response.data;
            
            // Extract orders and review information
            const extractedOrders = ordersWithReviews.map(item => item.order);
            
            // Apply REFUNDED status to orders that have been refunded previously
            // (Load from localStorage for persistence between sessions)
            const refundedOrders = JSON.parse(localStorage.getItem('refundedOrders') || '[]');
            const ordersWithRefundStatus = extractedOrders.map(order => {
                if (refundedOrders.includes(order.orderId)) {
                    return { ...order, orderStatus: 'REFUNDED' };
                }
                return order;
            });
            
            setOrders(ordersWithRefundStatus);
            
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

    // Check if order has been in preparation for a long time
    const isLongPreparation = (order) => {
        // Only consider orders in preparation, confirmed, or delayed
        if (!['IN_PREPARATION', 'CONFIRMED', 'DELAYED'].includes(order.orderStatus)) {
            return false;
        }

        if (!order.placedAt) return false;
        
        const orderTime = new Date(order.placedAt);
        const now = new Date();
        
        // Handle invalid dates
        if (isNaN(orderTime.getTime())) return false;
        
        // Check if it's been preparing for more than 30 minutes (default)
        const longPreparationMs = 30 * 60 * 1000; // 30 minutes in milliseconds
        
        return now.getTime() - orderTime.getTime() > longPreparationMs;
    };
    
    // In a real app, this would be determined by the backend
    // Here we're simulating a backend-provided flag that indicates if an order
    // is eligible for a special "long preparation" refund (past standard window)
    const isEligibleForLongPrepRefund = (order) => {
        // This would normally be provided by the backend
        // For this demo, we'll consider an order eligible if:
        // 1. It's past the normal refund window
        // 2. It's in preparation for too long
        
        if (!order.placedAt) return false;
        
        const isPastRefundWindow = !canRequestRefund(order.placedAt, settings.refundTimeWindow);
        return isPastRefundWindow && isLongPreparation(order);
    };
    
    // Check if an order is within the rating time window
    const isWithinRatingWindow = (order) => {
        if (!order.deliveredAt) return false;
        
        // Use the canLeaveRating utility to check against the admin-set time window
        return canLeaveRating(order.deliveredAt, settings.ratingTimeWindow);
    };
    
    // Handle refund request
    const handleRequestRefund = (order) => {
        setOrderToRefund(order);
        setShowRefundModal(true);
        setRefundError(null);
        setRefundSuccess(false);
    };
    
    // Process refund request
    const processRefund = async () => {
        if (!orderToRefund) return;
        
        setRefundLoading(true);
        setRefundError(null);
        
        try {
            // Simulate API call to backend to process refund
            // In a real app, this would be:
            // const response = await axios.post(`/api/orders/${orderToRefund.orderId}/refund`);
            
            // Simulate network delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Simulate backend response with updated order status
            const updatedOrder = { ...orderToRefund, orderStatus: 'REFUNDED' };
            
            // Update local state with the "response" from backend
            const updatedOrders = orders.map(order => 
                order.orderId === updatedOrder.orderId ? updatedOrder : order
            );
            
            setOrders(updatedOrders);
            
            // Store refunded orders in localStorage just for demo persistence
            // In a real app, this would be handled by the backend
            const refundedOrders = JSON.parse(localStorage.getItem('refundedOrders') || '[]');
            if (!refundedOrders.includes(orderToRefund.orderId)) {
                refundedOrders.push(orderToRefund.orderId);
                localStorage.setItem('refundedOrders', JSON.stringify(refundedOrders));
            }
            
            setRefundSuccess(true);
            
            // Close the modal after a delay
            setTimeout(() => {
                setShowRefundModal(false);
                setOrderToRefund(null);
                setRefundSuccess(false);
            }, 2000);
        } catch (err) {
            console.error('Error requesting refund:', err);
            setRefundError('Failed to process refund request. Please try again later.');
        } finally {
            setRefundLoading(false);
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

    // Get icon for status badge
    const getStatusIcon = (status) => {
        switch (status) {
            case 'PENDING': return <FaClock />;
            case 'CONFIRMED': return <FaCheck />;
            case 'REJECTED': return <FaTimes />;
            case 'IN_PREPARATION': return <FaCooking />;
            case 'READY_FOR_PICKUP': return <FaMotorcycle />;
            case 'DELAYED': return <FaClock />;
            case 'ASSIGNED_TO_COURIER': return <FaMotorcycle />;
            case 'PICKED_UP': return <FaMotorcycle />;
            case 'DELIVERED': return <FaUtensils />;
            case 'CANCELLED': return <FaTimes />;
            case 'REFUNDED': return <FaMoneyBillWave />;
            default: return null;
        }
    };

    // Calculate time in current status phase
    const getStatusPhaseTime = (order) => {
        // Different status types use different timestamp references
        let statusStartTime;
        
        switch(order.orderStatus) {
            case 'PENDING':
                statusStartTime = order.placedAt;
                break;
            case 'CONFIRMED':
            case 'IN_PREPARATION':
            case 'READY_FOR_PICKUP':
                statusStartTime = order.acceptedAt || order.placedAt;
                break;
            case 'PICKED_UP':
                statusStartTime = order.pickedUpAt || order.acceptedAt || order.placedAt;
                break;
            case 'DELIVERED':
                statusStartTime = order.deliveredAt || order.pickedUpAt || order.acceptedAt || order.placedAt;
                break;
            default:
                statusStartTime = order.placedAt;
        }
        
        if (!statusStartTime) return "N/A";
        
        const startTime = new Date(statusStartTime);
        
        // Handle invalid dates
        if (isNaN(startTime.getTime())) return "N/A";
        
        const now = new Date();
        
        // Calculate time difference in milliseconds
        const diffMs = now.getTime() - startTime.getTime();
        
        // Convert to minutes
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        
        if (diffMinutes < 60) {
            return `${diffMinutes} min`;
        } else {
            const hours = Math.floor(diffMinutes / 60);
            const minutes = diffMinutes % 60;
            return `${hours}h ${minutes}m`;
        }
    };

    const formatDateTime = (timestamp) => {
        if (!timestamp) return 'N/A';
        return new Date(timestamp).toLocaleString();
    };
    
    // Calculate time elapsed since order was placed
    const getElapsedTime = (placedAt, orderStatus) => {
        if (!placedAt) return 'Unknown';
        
        const orderTime = new Date(placedAt);
        
        // Handle invalid dates
        if (isNaN(orderTime.getTime())) return 'Unknown';
        
        const now = new Date();
        
        // Calculate time difference in milliseconds
        const diffMs = now.getTime() - orderTime.getTime();
        
        // Convert to minutes
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        
        let timeText;
        if (diffMinutes < 60) {
            timeText = `${diffMinutes} min ago`;
        } else {
            const hours = Math.floor(diffMinutes / 60);
            const minutes = diffMinutes % 60;
            timeText = `${hours}h ${minutes}m ago`;
        }
        
        // Check if order is in a "waiting" state and has been waiting a long time
        const isWaitingState = ['IN_PREPARATION', 'CONFIRMED', 'DELAYED', 'PENDING'].includes(orderStatus);
        const isLongWait = diffMinutes > 30; // More than 30 minutes
        
        if (isWaitingState && isLongWait) {
            return (
                <div className="d-flex align-items-center">
                    <FaExclamationTriangle className="text-warning me-1" />
                    <span>{timeText}</span>
                </div>
            );
        }
        
        return timeText;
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
                            <th style={{ width: '8%' }}>Order #</th>
                            <th style={{ width: '15%' }}>Restaurant</th>
                            <th style={{ width: '25%' }}>Items</th>
                            <th style={{ width: '10%' }}>Total</th>
                            <th style={{ width: '12%' }} className="status-column">Status</th>
                            <th style={{ width: '15%' }}>Date</th>
                            <th style={{ width: '15%' }} className="actions-column">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr 
                                key={order.orderId} 
                                className={
                                    (order.orderStatus === 'DELIVERED' && 
                                    ((reviewableOrders[order.orderId]?.canReviewRestaurant || 
                                    (order.courier && reviewableOrders[order.orderId]?.canReviewCourier)) ? 
                                    'needs-review' : '')) ||
                                    (isLongPreparation(order) ? 'long-preparation' : '')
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
                                <td className="status-column">
                                    <div className="mb-2">
                                        <Badge 
                                            className={`px-3 py-2 status-badge ${getStatusBadgeClass(order.orderStatus)}`}
                                        >
                                            {getStatusIcon(order.orderStatus)}
                                            {order.orderStatus === 'READY_FOR_PICKUP' ? 'BEING DELIVERED' : order.orderStatus}
                                        </Badge>
                                    </div>
                                    
                                    {isLongPreparation(order) && (
                                        <div>
                                            <Badge className="px-2 py-1 status-badge badge-delayed">
                                                <FaClock className="me-1" />
                                                Long Wait
                                            </Badge>
                                        </div>
                                    )}
                                </td>
                                <td className="small">
                                    <div className="d-flex flex-column">
                                        <span className="text-muted">
                                            {order.placedAt && !isNaN(new Date(order.placedAt).getTime()) ? 
                                                new Date(order.placedAt).toLocaleString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                }) : 'Date unknown'
                                            }
                                        </span>
                                    </div>
                                </td>
                                <td className="actions-column">
                                    {/* Refund action for eligible orders */}
                                    {isEligibleForLongPrepRefund(order) && (
                                        <div className="mb-2">
                                            <Button 
                                                variant="danger" 
                                                size="sm" 
                                                className="action-button"
                                                onClick={() => handleRequestRefund(order)}
                                            >
                                                <FaMoneyBillWave className="me-1" />
                                                <span>Request Refund</span>
                                            </Button>
                                        </div>
                                    )}
                                    
                                    {/* Review actions for delivered orders */}
                                    {order.orderStatus === 'DELIVERED' && isWithinRatingWindow(order) && (
                                        <div className="review-actions d-flex flex-column gap-2">
                                            {/* Restaurant review actions */}
                                            {orderReviews[order.orderId]?.restaurant ? (
                                                <div className="mb-2">
                                                    <Button 
                                                        variant="outline-success" 
                                                        size="sm" 
                                                        className="d-flex align-items-center justify-content-center action-button"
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
                                                </div>
                                            ) : reviewableOrders[order.orderId]?.canReviewRestaurant && (
                                                <div className="mb-2">
                                                    <Button 
                                                        variant="primary" 
                                                        size="sm" 
                                                        className="d-flex align-items-center justify-content-center action-button"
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
                                                </div>
                                            )}
                                            
                                            {/* Courier review actions */}
                                            {order.courier && (
                                                <>
                                                    {orderReviews[order.orderId]?.courier ? (
                                                        <div className="mb-2">
                                                            <Button 
                                                                variant="outline-info" 
                                                                size="sm"
                                                                className="d-flex align-items-center justify-content-center mt-2 action-button"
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
                                                        </div>
                                                    ) : reviewableOrders[order.orderId]?.canReviewCourier && (
                                                        <div className="mb-2">
                                                            <Button 
                                                                variant="info" 
                                                                size="sm"
                                                                className="d-flex align-items-center justify-content-center mt-2 text-white action-button"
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
                                                        </div>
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
            
            {/* Refund Request Modal */}
            <Modal show={showRefundModal} onHide={() => !refundLoading && setShowRefundModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Request Refund</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {refundSuccess ? (
                        <Alert variant="success">
                            <div className="text-center mb-3">
                                <span className="display-4">✅</span>
                            </div>
                            <p className="text-center">Your refund request has been processed successfully!</p>
                        </Alert>
                    ) : (
                        <>
                            {orderToRefund && (
                                <>
                                    <p>You are about to request a refund for order #{orderToRefund.orderId}.</p>
                                    
                                   
                                    <p className="mb-0">Order details:</p>
                                    <ul>
                                        <li><strong>Restaurant:</strong> {orderToRefund.restaurant?.name}</li>
                                        <li><strong>Total Amount:</strong> ${orderToRefund.totalAmount}</li>
                                        <li><strong>Order Date:</strong> {new Date(orderToRefund.placedAt).toLocaleString()}</li>
                                    </ul>
                                    
                                    <p>Are you sure you want to proceed with this refund request?</p>
                                    
                                    {refundError && (
                                        <Alert variant="danger">{refundError}</Alert>
                                    )}
                                </>
                            )}
                        </>
                    )}
                </Modal.Body>
                {!refundSuccess && (
                    <Modal.Footer>
                        <Button 
                            variant="secondary" 
                            onClick={() => setShowRefundModal(false)}
                            disabled={refundLoading}
                        >
                            Cancel
                        </Button>
                        <Button 
                            variant="danger" 
                            onClick={processRefund}
                            disabled={refundLoading}
                        >
                            {refundLoading ? (
                                <>
                                    <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                                    <span className="ms-2">Processing...</span>
                                </>
                            ) : 'Confirm Refund'}
                        </Button>
                    </Modal.Footer>
                )}
            </Modal>
        </Container>
    );
};

export default OrderHistory; 