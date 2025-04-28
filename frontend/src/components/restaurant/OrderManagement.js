import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { 
    getOrdersForOwner, 
    updateOrderStatus, 
    formatOrderStatus, 
    getStatusColor, 
    getStatusTextColor,
    getNextStatusOptions
} from '../../services/orderService';
import { 
    Container, 
    Row, 
    Col, 
    Card, 
    Badge, 
    Button, 
    Form, 
    Modal, 
    Spinner, 
    Accordion,
    Alert
} from 'react-bootstrap';
import { format } from 'date-fns';

// Mock data for when we cannot load real orders
const MOCK_ORDERS = [
    {
        orderId: 1001,
        customer: { name: "John Doe", customerId: 101 },
        orderStatus: "PENDING",
        placedAt: new Date().toISOString(),
        totalAmount: 25.99,
        deliveryAddress: "123 Main St, Anytown",
        orderItems: [
            { orderItemId: 10001, quantity: 2, menuItem: { name: "Chicken Burger" }, priceAtOrder: 10.99 },
            { orderItemId: 10002, quantity: 1, menuItem: { name: "French Fries" }, priceAtOrder: 4.01 }
        ]
    },
    {
        orderId: 1002,
        customer: { name: "Jane Smith", customerId: 102 },
        orderStatus: "CONFIRMED",
        placedAt: new Date(Date.now() - 60*60000).toISOString(),
        totalAmount: 33.50,
        deliveryAddress: "456 Elm St, Somewhere",
        orderItems: [
            { orderItemId: 10003, quantity: 1, menuItem: { name: "Veggie Pizza" }, priceAtOrder: 16.99 },
            { orderItemId: 10004, quantity: 2, menuItem: { name: "Garlic Bread" }, priceAtOrder: 5.50 },
            { orderItemId: 10005, quantity: 1, menuItem: { name: "Caesar Salad" }, priceAtOrder: 5.51 }
        ]
    },
    {
        orderId: 1003,
        customer: { name: "Michael Johnson", customerId: 103 },
        orderStatus: "DELIVERED",
        placedAt: new Date(Date.now() - 2*60*60000).toISOString(),
        totalAmount: 42.75,
        deliveryAddress: "789 Oak St, Elsewhere",
        orderItems: [
            { orderItemId: 10006, quantity: 1, menuItem: { name: "Steak" }, priceAtOrder: 28.99 },
            { orderItemId: 10007, quantity: 1, menuItem: { name: "Mashed Potatoes" }, priceAtOrder: 6.99 },
            { orderItemId: 10008, quantity: 1, menuItem: { name: "Chocolate Cake" }, priceAtOrder: 6.77 }
        ]
    }
];

const OrderManagement = () => {
    const { currentUser } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const [orders, setOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]);
    const [filter, setFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showRejectionModal, setShowRejectionModal] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [newStatus, setNewStatus] = useState('');
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [useMockData, setUseMockData] = useState(false);

    useEffect(() => {
        console.log("Current user in OrderManagement:", currentUser);
    }, [currentUser]);

    // Fetch orders when component mounts
    useEffect(() => {
        const fetchOrders = async () => {
            try {
                setLoading(true);
                setError(null);

                // Get the owner ID from the user object
                let ownerId;
                if (currentUser?.restaurantOwnerId) {
                    ownerId = currentUser.restaurantOwnerId;
                } else if (currentUser?.id) {
                    ownerId = currentUser.id; // Assume user ID is the owner ID if restaurantOwnerId is not set
                } else if (currentUser?.userId) {
                    ownerId = currentUser.userId; // Try userId as well
                } else {
                    console.warn("No owner ID found in currentUser:", currentUser);
                    
                    // Only use mock data for default restaurant owner
                    if (currentUser?.role === 'RESTAURANT_OWNER' && (currentUser?.username === 'restaurant_owner1' || currentUser?.name?.includes('Default'))) {
                        setError('Using demonstration data for default restaurant owner.');
                        setOrders(MOCK_ORDERS);
                        setFilteredOrders(MOCK_ORDERS);
                        setUseMockData(true);
                    } else {
                        setError('Could not determine restaurant owner ID. Please contact support.');
                        setOrders([]);
                        setFilteredOrders([]);
                        setUseMockData(false);
                    }
                    
                    setLoading(false);
                    return;
                }

                console.log("Fetching orders for owner ID:", ownerId);
                const ownerData = await getOrdersForOwner(ownerId);
                console.log("Received orders:", ownerData);
                
                if (ownerData && Array.isArray(ownerData)) {
                    // Sort orders by placedAt date (newest first)
                    const sortedOrders = ownerData.sort((a, b) => 
                        new Date(b.placedAt || 0) - new Date(a.placedAt || 0)
                    );
                    
                    if (sortedOrders.length === 0) {
                        // Only use mock data for default restaurant owner
                        if (currentUser?.role === 'RESTAURANT_OWNER' && (currentUser?.username === 'restaurant_owner1' || currentUser?.name?.includes('Default'))) {
                            console.log("No orders found for default owner, using mock data");
                            setOrders(MOCK_ORDERS);
                            setFilteredOrders(MOCK_ORDERS);
                            setUseMockData(true);
                        } else {
                            console.log("No orders found for this owner");
                            setOrders([]);
                            setFilteredOrders([]);
                            setUseMockData(false);
                            setError('You currently have no orders.');
                        }
                    } else {
                        setOrders(sortedOrders);
                        setFilteredOrders(sortedOrders);
                        setUseMockData(false);
                    }
                } else {
                    console.error("Invalid order data received:", ownerData);
                    
                    // Only use mock data for default restaurant owner
                    if (currentUser?.role === 'RESTAURANT_OWNER' && (currentUser?.username === 'restaurant_owner1' || currentUser?.name?.includes('Default'))) {
                        setError("Using demonstration data instead.");
                        setOrders(MOCK_ORDERS);
                        setFilteredOrders(MOCK_ORDERS);
                        setUseMockData(true);
                    } else {
                        setError("Failed to load valid order data.");
                        setOrders([]);
                        setFilteredOrders([]);
                        setUseMockData(false);
                    }
                }
                
            } catch (err) {
                console.error('Error fetching orders:', err);
                
                // Only use mock data for default restaurant owner
                if (currentUser?.role === 'RESTAURANT_OWNER' && (currentUser?.username === 'restaurant_owner1' || currentUser?.name?.includes('Default'))) {
                    setError('Using demonstration data instead.');
                    setOrders(MOCK_ORDERS);
                    setFilteredOrders(MOCK_ORDERS);
                    setUseMockData(true);
                } else {
                    setError('Failed to load orders. Please try again later.');
                    setOrders([]);
                    setFilteredOrders([]);
                    setUseMockData(false);
                }
            } finally {
                setLoading(false);
            }
        };

        if (currentUser) {
            fetchOrders();
        } else {
            setLoading(false); // Stop loading if no user
        }
    }, [currentUser, refreshTrigger]);

    // Filter orders based on selected filter
    useEffect(() => {
        if (filter === 'all') {
            setFilteredOrders(orders);
        } else {
            const filtered = orders.filter(order => order.orderStatus === filter);
            setFilteredOrders(filtered);
        }
    }, [filter, orders]);

    const handleOpenModal = (order) => {
        setSelectedOrder(order);
        setShowModal(true);
    };

    const handleStatusChange = (status) => {
        if (status === 'CANCELLED') {
            // Open rejection modal for cancelled orders
            setNewStatus(status);
            setShowRejectionModal(true);
        } else {
            updateOrder(status);
        }
    };

    const updateOrder = async (status) => {
        try {
            setLoading(true);
            setError(null);
            
            if (useMockData) {
                // If using mock data, just simulate an API call
                console.log(`Mock update: Order ${selectedOrder.orderId} status to ${status}`);
                
                // Find and update the order in our mock data
                const updatedOrders = orders.map(order => {
                    if (order.orderId === selectedOrder.orderId) {
                        return { ...order, orderStatus: status };
                    }
                    return order;
                });
                
                // Update state
                setOrders(updatedOrders);
                setFilteredOrders(
                    filter === 'all' 
                        ? updatedOrders 
                        : updatedOrders.filter(order => order.orderStatus === filter)
                );
                
                // Simulate delay
                await new Promise(resolve => setTimeout(resolve, 500));
            } else {
                // Real API call
                await updateOrderStatus(
                    selectedOrder.orderId, 
                    status, 
                    status === 'CANCELLED' ? rejectionReason : null
                );
                
                // Manually update the order in the current state to avoid a full refresh
                const updatedOrders = orders.map(order => {
                    if (order.orderId === selectedOrder.orderId) {
                        return { ...order, orderStatus: status };
                    }
                    return order;
                });
                
                setOrders(updatedOrders);
                setFilteredOrders(
                    filter === 'all' 
                        ? updatedOrders 
                        : updatedOrders.filter(order => order.orderStatus === filter)
                );
            }
            
            setSuccess(`Order ${selectedOrder.orderId} has been updated to ${formatOrderStatus(status)}`);
            setShowModal(false);
            setShowRejectionModal(false);
            setRejectionReason('');
            
            // Trigger a refresh only after a short delay (for real API calls)
            if (!useMockData) {
                setTimeout(() => {
                    setRefreshTrigger(prev => prev + 1);
                }, 5000);
            }
        } catch (err) {
            console.error('Error updating order:', err);
            setError('Failed to update order. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const closeSuccessAlert = () => {
        setSuccess(null);
    };

    const closeErrorAlert = () => {
        setError(null);
    };

    if (loading) {
        return (
            <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
                <Spinner animation="border" />
            </Container>
        );
    }

    return (
        <Container fluid>
            <Row className="mb-4">
                <Col>
                    <h2 className="mb-3">Manage Orders</h2>
                    
                    {useMockData && (
                        <Alert variant="warning" className="mb-3">
                            <strong>Demo Mode:</strong> Using sample data for demonstration purposes.
                        </Alert>
                    )}
                    
                    {error && (
                        <Alert variant="danger" dismissible onClose={closeErrorAlert}>
                            {error}
                        </Alert>
                    )}
                    
                    {success && (
                        <Alert variant="success" dismissible onClose={closeSuccessAlert}>
                            {success}
                        </Alert>
                    )}
                    
                    <Form.Group className="mb-3">
                        <Form.Label><strong>Filter Orders</strong></Form.Label>
                        <Form.Select 
                            value={filter} 
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            <option value="all">All Orders</option>
                            <option value="PENDING">Pending</option>
                            <option value="CONFIRMED">Confirmed</option>
                            <option value="PREPARING">Preparing</option>
                            <option value="READY_FOR_PICKUP">Ready for Pickup</option>
                            <option value="ASSIGNED_TO_COURIER">Assigned to Courier</option>
                            <option value="PICKED_UP">Picked Up</option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="CANCELLED">Cancelled</option>
                        </Form.Select>
                    </Form.Group>
                </Col>
            </Row>

            {filteredOrders.length === 0 ? (
                <Alert variant="info">
                    {error?.includes('no orders') ? 
                        'You currently have no orders.' : 
                        'No orders found for the selected filter.'}
                </Alert>
            ) : (
                <Row>
                    {filteredOrders.map(order => (
                        <Col key={order.orderId} xl={4} lg={6} md={6} sm={12} className="mb-4">
                            <Card className="h-100 shadow-sm">
                                <Card.Header style={{ 
                                    backgroundColor: getStatusColor(order.orderStatus),
                                    color: getStatusTextColor(order.orderStatus)
                                }}>
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h5 className="mb-0">Order #{order.orderId}</h5>
                                        <Badge bg="secondary">
                                            {formatOrderStatus(order.orderStatus)}
                                        </Badge>
                                    </div>
                                </Card.Header>
                                <Card.Body>
                                    <p><strong>Customer:</strong> {order.customer?.name || 'Unknown'}</p>
                                    <p><strong>Placed At:</strong> {order.placedAt ? format(new Date(order.placedAt), 'MMM dd, yyyy HH:mm') : 'Unknown'}</p>
                                    <p><strong>Total:</strong> ${order.totalAmount ? order.totalAmount.toFixed(2) : '0.00'}</p>
                                    <p><strong>Delivery Address:</strong> {order.deliveryAddress || 'Not specified'}</p>
                                    
                                    <Accordion className="mt-3">
                                        <Accordion.Item eventKey="0">
                                            <Accordion.Header>Order Items</Accordion.Header>
                                            <Accordion.Body>
                                                {order.orderItems && order.orderItems.length > 0 ? (
                                                    order.orderItems.map(item => (
                                                        <div key={item.orderItemId} className="mb-2">
                                                            <strong>{item.quantity}x</strong> {item.menuItem?.name || 'Unknown Item'} 
                                                            <span className="ms-2 text-muted">
                                                                ${item.priceAtOrder ? item.priceAtOrder.toFixed(2) : '0.00'}
                                                            </span>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <p>No items in this order</p>
                                                )}
                                            </Accordion.Body>
                                        </Accordion.Item>
                                    </Accordion>
                                </Card.Body>
                                <Card.Footer className="bg-white">
                                    <Button 
                                        variant="primary" 
                                        onClick={() => handleOpenModal(order)}
                                        disabled={
                                            order.orderStatus === 'DELIVERED' ||
                                            order.orderStatus === 'CANCELLED' ||
                                            getNextStatusOptions(order.orderStatus).length === 0
                                        }
                                        className="w-100"
                                    >
                                        Manage Order
                                    </Button>
                                </Card.Footer>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}

            {/* Order Management Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Manage Order #{selectedOrder?.orderId}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p><strong>Current Status:</strong> {formatOrderStatus(selectedOrder?.orderStatus)}</p>
                    <p><strong>Update Status:</strong></p>
                    
                    <div className="d-grid gap-2">
                        {selectedOrder && getNextStatusOptions(selectedOrder.orderStatus).map(option => (
                            <Button 
                                key={option.value} 
                                variant={option.value === 'CANCELLED' ? 'danger' : 'success'}
                                onClick={() => handleStatusChange(option.value)}
                                className="mb-2"
                            >
                                {option.label}
                            </Button>
                        ))}
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Rejection Reason Modal */}
            <Modal show={showRejectionModal} onHide={() => setShowRejectionModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Reject Order</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group>
                        <Form.Label>Please provide a reason for rejection:</Form.Label>
                        <Form.Control 
                            as="textarea" 
                            rows={3} 
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="e.g., Out of stock, Unable to fulfill, etc."
                        />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowRejectionModal(false)}>
                        Cancel
                    </Button>
                    <Button 
                        variant="danger" 
                        onClick={() => updateOrder('CANCELLED')}
                        disabled={!rejectionReason.trim()}
                    >
                        Reject Order
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default OrderManagement; 