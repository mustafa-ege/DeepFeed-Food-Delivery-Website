import React, { useState, useEffect, useContext } from 'react';
import { Container, Card, Table, Badge, Spinner, Alert, Button, Modal } from 'react-bootstrap';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import ReviewForm from './ReviewForm';

const OrderHistory = () => {
    const { currentUser } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [customerId, setCustomerId] = useState(null);
    const [reviewableOrders, setReviewableOrders] = useState({});
    
    // For the review modal
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [selectedEntityId, setSelectedEntityId] = useState(null);
    const [selectedEntityType, setSelectedEntityType] = useState(null);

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
            const response = await axios.get(`/api/orders/by-customer/${customerId}`);
            setOrders(response.data);
            
            // Check which orders can be reviewed
            await checkReviewableOrders(response.data);
            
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

    // Check which orders can be reviewed
    const checkReviewableOrders = async (orders) => {
        try {
            // Filter delivered orders
            const deliveredOrders = orders.filter(order => 
                order.orderStatus === 'DELIVERED'
            );
            
            // Create a map to store review status for each order
            const reviewStatus = {};
            
            // Check review status for each delivered order
            for (const order of deliveredOrders) {
                try {
                    const response = await axios.get(`/api/reviews/can-review`, {
                        params: {
                            customerId: customerId,
                            orderId: order.orderId
                        }
                    });
                    
                    reviewStatus[order.orderId] = response.data;
                } catch (error) {
                    console.error(`Error checking review status for order ${order.orderId}:`, error);
                    reviewStatus[order.orderId] = { 
                        canReviewRestaurant: false, 
                        canReviewCourier: false 
                    };
                }
            }
            
            setReviewableOrders(reviewStatus);
        } catch (error) {
            console.error('Error checking reviewable orders:', error);
        }
    };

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

    // Open the review modal
    const handleReviewClick = (orderId, entityId, entityType) => {
        setSelectedOrderId(orderId);
        setSelectedEntityId(entityId);
        setSelectedEntityType(entityType);
        setShowReviewModal(true);
    };

    // Handle review submission
    const handleReviewSubmitted = () => {
        setShowReviewModal(false);
        
        // Update the reviewable orders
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
                <Table responsive striped hover>
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Restaurant</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Placed At</th>
                            <th>Delivery Address</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order.orderId}>
                                <td>#{order.orderId}</td>
                                <td>{order.restaurant?.name}</td>
                                <td>
                                    {order.orderItems?.map(item => (
                                        <div key={item.orderItemId}>
                                            {item.quantity}x {item.menuItem?.name}
                                        </div>
                                    ))}
                                </td>
                                <td>${order.totalAmount}</td>
                                <td>
                                    <Badge bg={getStatusBadgeVariant(order.orderStatus)}>
                                        {order.orderStatus}
                                    </Badge>
                                </td>
                                <td>{formatDateTime(order.placedAt)}</td>
                                <td>{order.deliveryAddress}</td>
                                <td>
                                    {order.orderStatus === 'DELIVERED' && reviewableOrders[order.orderId] && (
                                        <div className="d-flex flex-column">
                                            {reviewableOrders[order.orderId].canReviewRestaurant && (
                                                <Button 
                                                    variant="outline-primary" 
                                                    size="sm" 
                                                    className="mb-1"
                                                    onClick={() => handleReviewClick(
                                                        order.orderId, 
                                                        order.restaurant.id, 
                                                        'restaurant'
                                                    )}
                                                >
                                                    Rate Restaurant
                                                </Button>
                                            )}
                                            
                                            {order.courier && reviewableOrders[order.orderId].canReviewCourier && (
                                                <Button 
                                                    variant="outline-primary" 
                                                    size="sm"
                                                    onClick={() => handleReviewClick(
                                                        order.orderId,
                                                        order.courier.id,
                                                        'courier'
                                                    )}
                                                >
                                                    Rate Courier
                                                </Button>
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
                        Leave a Review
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
                        />
                    )}
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default OrderHistory; 