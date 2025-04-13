import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge } from 'react-bootstrap';
import axios from 'axios';
import '../../styles/courier-dashboard.css';

const CourierDashboard = () => {
  const [courier, setCourier] = useState({
    id: 1, // Default courier ID for testing
    availabilityStatus: 'UNAVAILABLE',
    vehicleDetails: '',
    averageRating: 0,
    currentLocation: ''
  });
  
  const [availableOrders, setAvailableOrders] = useState([]);
  const [currentOrders, setCurrentOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);



  // Fetch courier data on component mount
  useEffect(() => {
    fetchCourierData();
  }, []);

  // Fetch available orders when courier becomes available
  useEffect(() => {
    if (courier.availabilityStatus === 'AVAILABLE') {
      fetchAvailableOrders();
    } else {
      setAvailableOrders([]);
    }
  }, [courier.availabilityStatus]);

  const fetchCourierData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/courier/${courier.id}`);
      setCourier(response.data);
    } catch (err) {
      console.error('Error fetching courier data:', err);
      setError('Failed to load courier data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/courier/${courier.id}/orders/available`);
      setAvailableOrders(response.data);
    } catch (err) {
      console.error('Error fetching available orders:', err);
      setError('Failed to load available orders. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const updateAvailability = async (status) => {
    setLoading(true);
    try {
      const response = await axios.put(`/api/courier/${courier.id}/availability`, {
        availabilityStatus: status
      });
      setCourier(response.data);
    } catch (err) {
      console.error('Error updating availability:', err);
      setError('Failed to update availability. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const acceptOrder = async (orderId) => {
    setLoading(true);
    try {
      const response = await axios.put(`/api/courier/${courier.id}/orders/${orderId}/accept`);
      // Remove the accepted order from available orders
      setAvailableOrders(prevOrders => prevOrders.filter(order => order.orderId !== orderId));
      // Add the accepted order to current orders
      setCurrentOrders(prevOrders => [...prevOrders, response.data]);
    } catch (err) {
      console.error('Error accepting order:', err);
      setError('Failed to accept order. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    setLoading(true);
    try {
      const response = await axios.put(`/api/courier/${courier.id}/orders/${orderId}/status`, {
        orderStatus: status
      });
      
      // Update the order in the current orders list
      setCurrentOrders(prevOrders => 
        prevOrders.map(order => 
          order.orderId === orderId ? response.data : order
        )
      );
      
      // If order is delivered, remove it from current orders
      if (status === 'DELIVERED') {
        setCurrentOrders(prevOrders => 
          prevOrders.filter(order => order.orderId !== orderId)
        );
      }
    } catch (err) {
      console.error('Error updating order status:', err);
      setError('Failed to update order status. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'READY_FOR_PICKUP':
        return 'primary';
      case 'ASSIGNED_TO_COURIER':
        return 'warning';
      case 'PICKED_UP':
        return 'info';
      case 'DELIVERED':
        return 'success';
      default:
        return 'secondary';
    }
  };

  return (
    <Container className="mt-4">
      <h2 className="mb-4">Courier Dashboard</h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <Row className="mb-4">
        <Col>
          <Card className="courier-profile-card">
            <Card.Body>
              <Card.Title>Courier Profile</Card.Title>
              <div className="courier-info">
                <p><strong>ID:</strong> {courier.id}</p>
                <p><strong>Rating:</strong> {courier.averageRating} ⭐</p>
                <p><strong>Vehicle:</strong> {courier.vehicleDetails || 'Not specified'}</p>
                <p>
                  <strong>Availability Status:</strong>{' '}
                  <Badge 
                    bg={courier.availabilityStatus === 'AVAILABLE' ? 'success' : 'danger'}
                    className="status-badge"
                  >
                    {courier.availabilityStatus}
                  </Badge>
                </p>
              </div>
              <div className="availability-controls mt-3">
                <Button 
                  variant={courier.availabilityStatus === 'AVAILABLE' ? 'outline-success' : 'success'}
                  className="me-2"
                  onClick={() => updateAvailability('AVAILABLE')}
                  disabled={courier.availabilityStatus === 'AVAILABLE' || loading}
                >
                  Set Available
                </Button>
                <Button 
                  variant={courier.availabilityStatus === 'UNAVAILABLE' ? 'outline-danger' : 'danger'}
                  onClick={() => updateAvailability('UNAVAILABLE')}
                  disabled={courier.availabilityStatus === 'UNAVAILABLE' || loading}
                >
                  Set Unavailable
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {courier.availabilityStatus === 'AVAILABLE' && (
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Body>
                <Card.Title>Available Orders for Pickup</Card.Title>
                {availableOrders.length === 0 ? (
                  <p className="text-muted">No orders available for pickup.</p>
                ) : (
                  <div className="table-responsive">
                    <Table striped hover className="orders-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Restaurant</th>
                          <th>Delivery Address</th>
                          <th>Total Amount</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {availableOrders.map(order => (
                          <tr key={order.orderId}>
                            <td>{order.orderId}</td>
                            <td>{order.restaurant?.name || 'Restaurant'}</td>
                            <td>{order.deliveryAddress}</td>
                            <td>${order.totalAmount}</td>
                            <td>
                              <Button 
                                variant="primary" 
                                size="sm"
                                onClick={() => acceptOrder(order.orderId)}
                                disabled={loading}
                              >
                                Accept Order
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {currentOrders.length > 0 && (
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Body>
                <Card.Title>Current Orders</Card.Title>
                <div className="table-responsive">
                  <Table striped hover className="orders-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Status</th>
                        <th>Restaurant</th>
                        <th>Delivery Address</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentOrders.map(order => (
                        <tr key={order.orderId}>
                          <td>{order.orderId}</td>
                          <td>
                            <Badge bg={getStatusBadgeVariant(order.orderStatus)}>
                              {order.orderStatus}
                            </Badge>
                          </td>
                          <td>{order.restaurant?.name || 'Restaurant'}</td>
                          <td>{order.deliveryAddress}</td>
                          <td>
                            {order.orderStatus === 'ASSIGNED_TO_COURIER' && (
                              <Button 
                                variant="info" 
                                size="sm"
                                onClick={() => updateOrderStatus(order.orderId, 'PICKED_UP')}
                                disabled={loading}
                              >
                                Mark as Picked Up
                              </Button>
                            )}
                            {order.orderStatus === 'PICKED_UP' && (
                              <Button 
                                variant="success" 
                                size="sm"
                                onClick={() => updateOrderStatus(order.orderId, 'DELIVERED')}
                                disabled={loading}
                              >
                                Mark as Delivered
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default CourierDashboard;
