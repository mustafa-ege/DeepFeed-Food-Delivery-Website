import React, { useState, useEffect, useContext } from 'react';
import { Card, Table, Badge, Button, Container, Row, Col, Form, Spinner, Alert, Modal } from 'react-bootstrap';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const OrderManagement = () => {
  const { currentUser } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'accepted', 'delivered', etc.
  const [restaurantFilter, setRestaurantFilter] = useState('all');
  const [restaurants, setRestaurants] = useState([]);
  
  // Modal states
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [statusToUpdate, setStatusToUpdate] = useState('');
  const [statusUpdateNote, setStatusUpdateNote] = useState('');

  // Debug Auth Info
  useEffect(() => {
    console.log("Auth user data:", currentUser);
  }, [currentUser]);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!currentUser) {
        setError('You need to be logged in to access this page');
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        
        // Get the correct user ID from the auth context
        // The Spring backend API expects the user ID, not the owner ID
        const userId = currentUser.userId || currentUser.id;
        
        if (!userId) {
          console.error("User object is missing ID:", currentUser);
          setError("User ID not found in auth data. Please log in again.");
          setLoading(false);
          return;
        }
        
        console.log(`Fetching orders for user ID: ${userId}`);
        const response = await axios.get(`/api/orders/by-restaurant-owner/${userId}`);
        console.log("Orders received:", response.data);
        
        // Remove any duplicates that might exist (by orderId)
        const uniqueOrders = [];
        const orderIds = new Set();
        response.data.forEach(order => {
          if (!orderIds.has(order.orderId)) {
            orderIds.add(order.orderId);
            uniqueOrders.push(order);
          }
        });
        
        setOrders(uniqueOrders);
        
        // Extract unique restaurants from orders for filtering
        const uniqueRestaurants = Array.from(
          new Set(uniqueOrders.map(order => order.restaurant.id))
        ).map(id => {
          const restaurant = uniqueOrders.find(order => order.restaurant.id === id).restaurant;
          return {
            id: restaurant.id,
            name: restaurant.name
          };
        });
        
        setRestaurants(uniqueRestaurants);
        setError(null);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError(`Failed to load orders: ${err.message || 'Unknown error'}`);
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [currentUser]);

  const handleStatusUpdate = async (orderId, newStatus, note = '') => {
    try {
      console.log(`Updating order ${orderId} to status: ${newStatus}, notes: ${note}`);
      
      // Build the request URL with parameters
      let url = `/api/orders/${orderId}/status?newStatus=${newStatus}`;
      if (note) {
        url += `&notes=${encodeURIComponent(note)}`;
      }
      
      const response = await axios.patch(url);
      console.log("Status update response:", response.data);
      
      // Update the order in local state
      setOrders(orders.map(order => 
        order.orderId === orderId ? response.data : order
      ));
      
      // Show success message based on status
      let successMessage = '';
      switch(newStatus) {
        case 'CONFIRMED':
          successMessage = `Order #${orderId} has been accepted`;
          break;
        case 'REJECTED':
          successMessage = `Order #${orderId} has been rejected: ${note}`;
          break;
        case 'IN_PREPARATION':
          successMessage = `Order #${orderId} is now in preparation`;
          break;
        case 'READY_FOR_PICKUP':
          successMessage = `Order #${orderId} is ready for pickup`;
          break;
        case 'DELAYED':
          successMessage = `Order #${orderId} has been marked as delayed: ${note}`;
          break;
        default:
          successMessage = `Order #${orderId} updated to ${newStatus}`;
      }
      
      toast.success(successMessage);
      
      // In a real app, you might want to notify the customer here
      // This would typically be handled by the backend through a notification service
    } catch (err) {
      console.error('Error updating order status:', err.response || err);
      toast.error(`Failed to update order status: ${err.response?.data?.message || err.message || 'Unknown error'}`);
    }
  };

  // Handle direct Accept action
  const handleAccept = (order) => {
    handleStatusUpdate(order.orderId, 'CONFIRMED');
  };

  // Handle Reject action (opens modal)
  const handleRejectClick = (order) => {
    setSelectedOrder(order);
    setRejectionReason('');
    setShowRejectModal(true);
  };

  // Handle final rejection with reason
  const handleRejectConfirm = () => {
    if (selectedOrder) {
      handleStatusUpdate(selectedOrder.orderId, 'REJECTED', rejectionReason);
      setShowRejectModal(false);
    }
  };

  // Handle other status update click (opens modal)
  const handleUpdateStatusClick = (order) => {
    setSelectedOrder(order);
    setStatusToUpdate('');
    setStatusUpdateNote('');
    setShowUpdateModal(true);
  };

  // Handle final status update with note
  const handleUpdateStatusConfirm = () => {
    if (selectedOrder && statusToUpdate) {
      handleStatusUpdate(selectedOrder.orderId, statusToUpdate, statusUpdateNote);
      setShowUpdateModal(false);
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

  // Apply both status and restaurant filters
  const filteredOrders = orders
    .filter(order => filter === 'all' || order.orderStatus === filter.toUpperCase())
    .filter(order => restaurantFilter === 'all' || order.restaurant.id.toString() === restaurantFilter);

  if (loading) {
    return (
      <Container className="mt-4 d-flex justify-content-center">
        <Spinner animation="border" />
      </Container>
    );
  }

  if (!currentUser) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">
          You need to be logged in as a restaurant owner to access this page.
        </Alert>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-4">
        <Card className="text-center p-4 text-danger">{error}</Card>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <ToastContainer position="top-right" autoClose={3000} />
      
      {/* Order Rejection Modal */}
      <Modal show={showRejectModal} onHide={() => setShowRejectModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Reject Order #{selectedOrder?.orderId}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Reason for Rejection</Form.Label>
            <Form.Control 
              as="textarea" 
              rows={3} 
              placeholder="Please provide a reason for rejecting this order"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRejectModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleRejectConfirm}
            disabled={!rejectionReason.trim()}
          >
            Reject Order
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Status Update Modal */}
      <Modal show={showUpdateModal} onHide={() => setShowUpdateModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Update Order #{selectedOrder?.orderId}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Select New Status</Form.Label>
            <Form.Select
              value={statusToUpdate}
              onChange={(e) => setStatusToUpdate(e.target.value)}
            >
              <option value="">Select status...</option>
              <option value="IN_PREPARATION">In Preparation</option>
              <option value="READY_FOR_PICKUP">Ready for Pickup</option>
              <option value="DELAYED">Delayed</option>
            </Form.Select>
          </Form.Group>
          
          <Form.Group>
            <Form.Label>Additional Notes</Form.Label>
            <Form.Control 
              as="textarea" 
              rows={3} 
              placeholder="Any additional information for the customer"
              value={statusUpdateNote}
              onChange={(e) => setStatusUpdateNote(e.target.value)}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUpdateModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleUpdateStatusConfirm}
            disabled={!statusToUpdate}
          >
            Update Status
          </Button>
        </Modal.Footer>
      </Modal>

      <Row className="mb-4">
        <Col>
          <h2>Manage Orders</h2>
          <p>View and manage orders from your restaurants</p>
          <div className="small text-muted">
            Logged in as: {currentUser.name} (User ID: {currentUser.userId || currentUser.id || 'Unknown'})
          </div>
        </Col>
      </Row>

      <Row className="mb-3">
        <Col md={4}>
          <Form.Group>
            <Form.Label>Filter by Status</Form.Label>
            <Form.Select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="rejected">Rejected</option>
              <option value="in_preparation">In Preparation</option>
              <option value="ready_for_pickup">Ready for Pickup</option>
              <option value="delayed">Delayed</option>
              <option value="picked_up">Picked Up</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={4}>
          <Form.Group>
            <Form.Label>Filter by Restaurant</Form.Label>
            <Form.Select
              value={restaurantFilter}
              onChange={(e) => setRestaurantFilter(e.target.value)}
            >
              <option value="all">All Restaurants</option>
              {restaurants.map(restaurant => (
                <option key={restaurant.id} value={restaurant.id.toString()}>
                  {restaurant.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      {filteredOrders.length === 0 ? (
        <Card className="p-4 text-center">
          <p className="mb-0">No orders found</p>
        </Card>
      ) : (
        <Table responsive striped hover>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Restaurant</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Notes</th>
              <th>Placed At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(order => (
              <tr key={order.orderId}>
                <td>#{order.orderId}</td>
                <td>
                  <Badge bg="light" text="dark" className="p-2">
                    {order.restaurant.name}
                  </Badge>
                </td>
                <td>{order.customer.user.name}</td>
                <td>
                  {order.orderItems.map(item => (
                    <div key={item.orderItemId}>
                      {item.quantity}x {item.menuItem.name}
                    </div>
                  ))}
                </td>
                <td>${order.totalAmount}</td>
                <td>
                  <Badge bg={getStatusBadgeVariant(order.orderStatus)}>
                    {order.orderStatus}
                  </Badge>
                </td>
                <td>
                  {order.rejectionReason && (
                    <span className="text-danger">
                      <strong>Rejected:</strong> {order.rejectionReason}
                    </span>
                  )}
                  {order.statusNotes && (
                    <span className="text-muted">
                      {order.statusNotes}
                    </span>
                  )}
                  {order.specialInstructions && (
                    <div className="mt-1">
                      <small className="text-secondary">
                        <strong>Customer Instructions:</strong> {order.specialInstructions}
                      </small>
                    </div>
                  )}
                </td>
                <td>{formatDateTime(order.placedAt)}</td>
                <td>
                  {/* Pending Order Actions */}
                  {order.orderStatus === 'PENDING' && (
                    <>
                      <Button
                        variant="outline-success"
                        size="sm"
                        className="me-1 mb-1"
                        onClick={() => handleAccept(order)}
                      >
                        Accept
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        className="mb-1"
                        onClick={() => handleRejectClick(order)}
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  
                  {/* Confirmed Order Actions */}
                  {order.orderStatus === 'CONFIRMED' && (
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => handleUpdateStatusClick(order)}
                    >
                      Update Status
                    </Button>
                  )}
                  
                  {/* In Preparation Order Actions */}
                  {order.orderStatus === 'IN_PREPARATION' && (
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => handleUpdateStatusClick(order)}
                    >
                      Update Status
                    </Button>
                  )}
                  
                  {/* Delayed Order Actions */}
                  {order.orderStatus === 'DELAYED' && (
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => handleUpdateStatusClick(order)}
                    >
                      Update Status
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default OrderManagement; 