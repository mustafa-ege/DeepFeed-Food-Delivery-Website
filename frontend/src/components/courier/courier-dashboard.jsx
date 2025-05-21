import React, {useState, useEffect, useContext} from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, ProgressBar, Alert, Modal, Form, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { Link } from 'react-router-dom'; // Import the Link component
import '../../styles/courier-dashboard.css';
import {AuthContext} from "../../context/AuthContext";
import { FaMotorcycle, FaMapMarkerAlt, FaStar, FaClock, FaCheckCircle, FaTimesCircle, FaUtensils, FaPlus } from 'react-icons/fa';
import NewCourierScreen from './NewCourierScreen';

const CourierDashboard = () => {
  const [courier, setCourier] = useState({
    id: null, // Default courier ID for testing
    availabilityStatus: 'UNAVAILABLE',
    vehicleDetails: '',
    averageRating: 0,
    currentLocation: '',
    totalDeliveries: 0
  });

  const { currentUser } = useContext(AuthContext);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [currentOrders, setCurrentOrders] = useState([]);
  const [orderHistory, setOrderHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [checkingRestaurants, setCheckingRestaurants] = useState(true);
  const [error, setError] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [registeredRestaurants, setRegisteredRestaurants] = useState([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState('');
  const [registrationSuccess, setRegistrationSuccess] = useState(null);
  const [registrationError, setRegistrationError] = useState(null);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [newRestaurantId, setNewRestaurantId] = useState('');

  useEffect(() => {
    if (!currentUser?.userId) return; // Skip if no userId yet
    const fetchCourierId = async () => {
      try {
        const response = await axios.get(`/api/courier/by-user/${currentUser.userId}`);
        setCourier(response.data);
      } catch (err) {
        console.error('Failed to fetch customer ID:', err);
      }
    };
    fetchCourierId();
  }, [currentUser?.userId]);  // This is the dependency, when this changes i.e the userId is loaded the function will run again

  // Fetch courier data on component mount
  useEffect(() => {
    if (!courier.id) return;
    fetchCourierData();
    fetchCurrentOrders();
    fetchOrderHistory();
  }, [courier.id]);

  // Fetch available orders when courier becomes available
  useEffect(() => {
    if (courier.availabilityStatus === 'AVAILABLE') {
      fetchAvailableOrders();
    } else {
      setAvailableOrders([]);
    }
  }, [courier.availabilityStatus]);

  // Add this useEffect to fetch restaurants
  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoading(true);
      try {
        const response = await axios.get('/api/restaurants');
        setRestaurants(response.data);
      } catch (err) {
        console.error('Error fetching restaurants:', err);
        setError('Failed to load restaurants.');
      } finally {
        setLoading(false);
      }
    };

    if (courier.id) {
      fetchRestaurants();
      fetchRegisteredRestaurants();
    }
  }, [courier.id]);

  const fetchCourierData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/couriers/${courier.id}`);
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
      setAvailableOrders(prev => prev.filter(order => order.orderId !== orderId));
      fetchCurrentOrders();
    } catch (err) {
      console.error('Error accepting order:', err);
      setError('Failed to accept order.');
    } finally {
      setLoading(false);
    }
  };

  const rejectOrder = async (orderId) => {
    setLoading(true);
    try {
      await axios.patch(`/api/courier/${courier.id}/orders/${orderId}/reject`);
      setAvailableOrders(prev => prev.filter(order => order.orderId !== orderId));
      fetchCurrentOrders();
    } catch (err) {
      console.error('Error rejecting order:', err);
      setError('Failed to reject order.');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    setLoading(true);
    try {
      const response = await axios.put(`/api/courier/${courier.id}/orders/${orderId}/status`, {
        orderStatus: status,
        pickedUpAt: status === 'PICKED_UP' ? new Date().toISOString() : undefined,
        deliveredAt: status === 'DELIVERED' ? new Date().toISOString() : undefined
      });
      fetchCurrentOrders();
      if (status === 'DELIVERED') fetchOrderHistory();
    } catch (err) {
      console.error('Error updating order status:', err);
      setError('Failed to update order status.');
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'READY_FOR_PICKUP':
        return <FaClock className="me-1" />;
      case 'ASSIGNED_TO_COURIER':
        return <FaMotorcycle className="me-1" />;
      case 'PICKED_UP':
        return <FaMapMarkerAlt className="me-1" />;
      case 'DELIVERED':
        return <FaCheckCircle className="me-1" />;
      default:
        return null;
    }
  };

  const fetchRegisteredRestaurants = async () => {
    setCheckingRestaurants(true);
    try {
      const response = await axios.get(`/api/courier/${courier.id}/registered-restaurants`);
      setRegisteredRestaurants(response.data);
    } catch (err) {
      console.error('Error fetching registered restaurants:', err);
      setError('Failed to load registered restaurants.');
    } finally {
      setCheckingRestaurants(false);
    }
  };

  const handleRestaurantChange = (event) => {
    setSelectedRestaurantId(event.target.value);
  };

  const handleRegister = async () => {
    if (!selectedRestaurantId) {
      setRegistrationError('Please select a restaurant.');
      return;
    }

    setLoading(true);
    setRegistrationSuccess(null);
    setRegistrationError(null);

    try {
      const response = await axios.post(`/api/courier/${courier.id}/register-restaurant/${selectedRestaurantId}`);
      setRegistrationSuccess(response.data);
      fetchRegisteredRestaurants();
      setSelectedRestaurantId('');
    } catch (err) {
      console.error('Error registering with restaurant:', err);
      if (err.response && err.response.data) {
        setRegistrationError(err.response.data);
      } else {
        setRegistrationError('Failed to register with the restaurant.');
      }
    } finally {
      setLoading(false);
    }
  };

  const isRestaurantRegistered = (restaurantId) => {
    return registeredRestaurants.some((restaurant) => restaurant.id === restaurantId);
  };

  const canRegisterMore = registeredRestaurants.length < 5;

  const handleRegisterNewRestaurant = async () => {
    if (!newRestaurantId) {
      setRegistrationError('Please select a restaurant.');
      return;
    }

    setLoading(true);
    setRegistrationSuccess(null);
    setRegistrationError(null);

    try {
      const response = await axios.post(`/api/courier/${courier.id}/register-restaurant/${newRestaurantId}`);
      setRegistrationSuccess(response.data);
      fetchRegisteredRestaurants();
      setShowRegistrationModal(false);
      setNewRestaurantId('');
    } catch (err) {
      console.error('Error registering with restaurant:', err);
      if (err.response && err.response.data) {
        setRegistrationError(err.response.data);
      } else {
        setRegistrationError('Failed to register with the restaurant.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (checkingRestaurants) {
    return (
        <Container className="mt-4 d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
          <div className="text-center">
            <Spinner animation="border" variant="primary" />
            <h4 className="mt-3">Loading your dashboard...</h4>
          </div>
        </Container>
    );
  }

  if (registeredRestaurants.length === 0) {
    return <NewCourierScreen courierId={courier.id} onRegistrationComplete={() => fetchRegisteredRestaurants()} />;
  }

  return (
      <Container className="mt-4">
        <h2 className="mb-4">Courier Dashboard</h2>

        {error && <Alert variant="danger">{error}</Alert>}

        <Row>
          <Col md={8}>
            {courier.availabilityStatus === 'AVAILABLE' && (
                <Card className="shadow-sm mb-4">
                  <Card.Body>
                    <Card.Title className="d-flex justify-content-between align-items-center">
                      <span>Available Orders for Pickup</span>
                      <Badge bg="primary" pill>{availableOrders.length}</Badge>
                    </Card.Title>
                    {availableOrders.length === 0 ? (
                        <Alert variant="info" className="mb-0">
                          No orders available for pickup at the moment.
                        </Alert>
                    ) : (
                        <div className="table-responsive">
                          <Table hover className="orders-table">
                            <thead className="table-light">
                            <tr>
                              <th>Order ID</th>
                              <th>Restaurant</th>
                              <th>Delivery Address</th>
                              <th>Distance to Restaurant (km)</th>
                              <th>Distance to Delivery (km)</th>
                              <th>ETA (min)</th>
                              <th>Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {availableOrders.map(order => (
                                <tr key={order.orderId}>
                                  <td>#{order.orderId}</td>
                                  <td>{order.restaurant?.name || 'Restaurant'}</td>
                                  <td>{order.deliveryAddress}</td>
                                  <td>{order.distanceToRestaurant || '2.5'}</td>
                                  <td>{order.distanceToDelivery || '3.0'}</td>
                                  <td>{order.eta || 'Calculating...'}</td>
                                  <td>
                                    <div className="d-flex gap-2">
                                      <Button
                                          variant="success"
                                          size="sm"
                                          onClick={() => acceptOrder(order.orderId)}
                                          disabled={loading}
                                      >
                                        Accept
                                      </Button>
                                      <Button
                                          variant="danger"
                                          size="sm"
                                          onClick={() => rejectOrder(order.orderId)}
                                          disabled={loading}
                                      >
                                        Reject
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                            ))}
                            </tbody>
                          </Table>
                        </div>
                    )}
                  </Card.Body>
                </Card>
            )}

            <Card className="shadow-sm mb-4">
              <Card.Body>
                <Card.Title className="d-flex justify-content-between align-items-center">
                  <span>Current Orders</span>
                  <Badge bg="warning" pill>{currentOrders.length}</Badge>
                </Card.Title>
                {currentOrders.length === 0 ? (
                    <Alert variant="info" className="mb-0">
                      No current orders to display.
                    </Alert>
                ) : (
                    <div className="table-responsive">
                      <Table hover className="orders-table">
                        <thead className="table-light">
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
                              <td>#{order.orderId}</td>
                              <td>
                                <Badge bg={getStatusBadgeVariant(order.orderStatus)} className="d-flex align-items-center">
                                  {getStatusIcon(order.orderStatus)}
                                  {order.orderStatus}
                                </Badge>
                              </td>
                              <td>{order.restaurant?.name || 'Restaurant'}</td>
                              <td>{order.deliveryAddress}</td>
                              <td>
                                {order.orderStatus === 'ASSIGNED_TO_COURIER' && (
                                    <Button
                                        variant="primary"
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

            <Card className="shadow-sm">
              <Card.Body>
                <Card.Title className="d-flex justify-content-between align-items-center">
                  <span>Order History</span>
                  <Badge bg="secondary" pill>{orderHistory.length}</Badge>
                </Card.Title>
                {orderHistory.length === 0 ? (
                    <Alert variant="info" className="mb-0">
                      No order history available.
                    </Alert>
                ) : (
                    <div className="table-responsive">
                      <Table hover className="orders-table">
                        <thead className="table-light">
                        <tr>
                          <th>Order ID</th>
                          <th>Restaurant</th>
                          <th>Delivery Address</th>
                          <th>Delivery Time</th>
                          <th>Status</th>
                        </tr>
                        </thead>
                        <tbody>
                        {orderHistory.map(order => {
                          const deliveryTime = order.pickedUpAt && order.deliveredAt
                              ? Math.round((new Date(order.deliveredAt) - new Date(order.pickedUpAt)) / (1000))
                              : 'N/A';
                          return (
                              <tr key={order.orderId}>
                                <td>#{order.orderId}</td>
                                <td>{order.restaurant?.name || 'Restaurant'}</td>
                                <td>{order.deliveryAddress}</td>
                                <td>{deliveryTime} min</td>
                                <td>
                                  <Badge bg={getStatusBadgeVariant(order.orderStatus)}>
                                    {order.orderStatus}
                                  </Badge>
                                </td>
                              </tr>
                          );
                        })}
                        </tbody>
                      </Table>
                    </div>
                )}
              </Card.Body>
            </Card>
          </Col>

          <Col md={4}>
            <Card className="courier-profile-card shadow-sm mb-4">
              <Card.Body>
                <div className="d-flex align-items-center mb-3">
                  <div className="courier-avatar me-3">
                    <FaMotorcycle size={40} />
                  </div>
                  <div>
                    <h4 className="mb-0">{courier.user.name || `Courier ${courier.id}`}</h4>
                    <div className="d-flex align-items-center">
                      <FaStar className="text-warning me-1" />
                      <span className="fw-bold">{courier.averageRating.toFixed(1)}</span>
                      <span className="text-muted ms-2">({courier.totalDeliveries || 0} deliveries)</span>
                    </div>
                  </div>
                </div>
                <div className="courier-stats mb-3">
                  <Row>
                    <Col>
                      <div className="stat-item">
                        <h6 className="text-muted mb-1">Vehicle</h6>
                        <p className="mb-0">{courier.vehicleDetails || 'Not specified'}</p>
                      </div>
                    </Col>
                    <Col>
                      <div className="stat-item">
                        <h6 className="text-muted mb-1">Location</h6>
                        <p className="mb-0">{courier.currentLocation || 'Not specified'}</p>
                      </div>
                    </Col>
                  </Row>
                </div>
                <div className="availability-status">
                  <h6 className="text-muted mb-2">Availability Status</h6>
                  <Badge
                      bg={courier.availabilityStatus === 'AVAILABLE' ? 'success' : 'danger'}
                      className="status-badge p-2"
                  >
                    {courier.availabilityStatus}
                  </Badge>
                </div>
                <div className="availability-controls mt-3">
                  <Button
                      variant={courier.availabilityStatus === 'AVAILABLE' ? 'outline-success' : 'success'}
                      className="w-100 mb-2"
                      onClick={() => updateAvailability('AVAILABLE')}
                      disabled={courier.availabilityStatus === 'AVAILABLE' || loading}
                  >
                    <FaCheckCircle className="me-2" />
                    Set Available
                  </Button>
                  <Button
                      variant={courier.availabilityStatus === 'UNAVAILABLE' ? 'outline-danger' : 'danger'}
                      className="w-100"
                      onClick={() => updateAvailability('UNAVAILABLE')}
                      disabled={courier.availabilityStatus === 'UNAVAILABLE' || loading}
                  >
                    <FaTimesCircle className="me-2" />
                    Set Unavailable
                  </Button>
                </div>
              </Card.Body>
            </Card>

            <Card className="shadow-sm">
              <Card.Body>
                <Card.Title className="d-flex justify-content-between align-items-center">
                  <span>Registered Restaurants</span>
                  <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setShowRegistrationModal(true)}
                      disabled={!canRegisterMore}
                  >
                    <FaPlus className="me-1" />
                    Register New
                  </Button>
                </Card.Title>
                {registeredRestaurants.length === 0 ? (
                    <Alert variant="info" className="mb-0">
                      No restaurants registered yet.
                    </Alert>
                ) : (
                    <div className="list-group">
                      {registeredRestaurants.map((restaurant) => (
                          <div key={restaurant.id} className="list-group-item">
                            {restaurant.name}
                          </div>
                      ))}
                    </div>
                )}
                {!canRegisterMore && (
                    <Alert variant="warning" className="mt-3 mb-0">
                      You have reached the maximum limit of 5 registered restaurants.
                    </Alert>
                )}
              </Card.Body>
            </Card>

            {/* New Reviews Card */}
            <Card className="shadow-sm mt-4">
              <Card.Body>
                <Card.Title className="d-flex justify-content-between align-items-center">
                  <span>My Reviews</span>
                  <Badge bg="info" pill>{courier.reviewCount || 0}</Badge>
                </Card.Title>
                <div className="d-flex align-items-center mb-3">
                  <FaStar className="text-warning me-1" size={22} />
                  <span className="fw-bold fs-5">{courier.averageRating?.toFixed(1) || 'N/A'}</span>
                  <span className="text-muted ms-2">based on {courier.reviewCount || 0} reviews</span>
                </div>
                <Link to="/courier-reviews" className="btn btn-outline-primary w-100">
                  View All Reviews
                </Link>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Modal show={showRegistrationModal} onHide={() => setShowRegistrationModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Register with New Restaurant</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {registrationError && <Alert variant="danger">{registrationError}</Alert>}
            <Form.Group>
              <Form.Label>Select Restaurant</Form.Label>
              <Form.Select
                  value={newRestaurantId}
                  onChange={(e) => setNewRestaurantId(e.target.value)}
                  disabled={loading}
              >
                <option value="">Please select a restaurant</option>
                {restaurants
                    .filter(restaurant => !isRestaurantRegistered(restaurant.id))
                    .map((restaurant) => (
                        <option key={restaurant.id} value={restaurant.id}>
                          {restaurant.name}
                        </option>
                    ))}
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowRegistrationModal(false)}>
              Cancel
            </Button>
            <Button
                variant="primary"
                onClick={handleRegisterNewRestaurant}
                disabled={loading || !newRestaurantId}
            >
              {loading ? 'Registering...' : 'Register'}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
  );
};

export default CourierDashboard;
