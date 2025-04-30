import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge } from 'react-bootstrap';
import axios from 'axios';
import { Link } from 'react-router-dom'; // Import the Link component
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
  const [orderHistory, setOrderHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch courier data on component mount
  useEffect(() => {
    fetchCourierData();
    fetchCurrentOrders();
    fetchOrderHistory();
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

  const fetchCurrentOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/courier/${courier.id}/orders/current`);
      setCurrentOrders(response.data);
    } catch (err) {
      console.error('Error fetching current orders:', err);
      setError('Failed to load current orders. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderHistory = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/courier/${courier.id}/orders/history`);
      setOrderHistory(response.data);
    } catch (err) {
      console.error('Error fetching order history:', err);
      setError('Failed to load order history. Please try again later.');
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
      await axios.put(`/api/courier/${courier.id}/orders/${orderId}/accept`);
      // Remove the accepted order from available orders (optional, as current orders will update)
      setAvailableOrders(prevOrders => prevOrders.filter(order => order.orderId !== orderId));
      // Refetch current orders to ensure consistency
      fetchCurrentOrders();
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
      await axios.put(`/api/courier/${courier.id}/orders/${orderId}/status`, {
        orderStatus: status
      });

      // Refetch current orders to ensure consistency
      fetchCurrentOrders();

      // If order is delivered, refetch order history
      if (status === 'DELIVERED') {
        fetchOrderHistory();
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
          <Col md={8}>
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
          <Col md={4} className="d-flex align-items-center justify-content-end">
            <Link to="/register-restaurant"> {/* Use Link to navigate */}
              <Button variant="outline-primary">Register with Restaurant</Button>
            </Link>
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

        {/* Mevcut Siparişler Bölümü (Her Zaman Gösterilir) */}
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Body>
                <Card.Title>Current Orders</Card.Title>
                {currentOrders.length === 0 ? (
                    <p className="text-muted">No current orders.</p>
                ) : (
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
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Sipariş Geçmişi Bölümü */}
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Body>
                <Card.Title>Order History</Card.Title>
                {orderHistory.length === 0 ? (
                    <p className="text-muted">No order history available.</p>
                ) : (
                    <div className="table-responsive">
                      <Table striped hover className="orders-table">
                        <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Restaurant</th>
                          <th>Delivery Address</th>
                          <th>Total Amount</th>
                          <th>Status</th>
                        </tr>
                        </thead>
                        <tbody>
                        {orderHistory.map(order => (
                            <tr key={order.orderId}>
                              <td>{order.orderId}</td>
                              <td>{order.restaurant?.name || 'Restaurant'}</td>
                              <td>{order.deliveryAddress}</td>
                              <td>${order.totalAmount}</td>
                              <td>
                                <Badge bg={getStatusBadgeVariant(order.orderStatus)}>
                                  {order.orderStatus}
                                </Badge>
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
      </Container>
  );
};

export default CourierDashboard;