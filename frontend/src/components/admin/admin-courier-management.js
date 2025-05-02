import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Table, Button, Form, Modal, Alert, Badge, Card, Nav, Tab } from 'react-bootstrap';
import axios from 'axios';
import '../../styles/admin-courier.css';
import AdminLayout from './AdminLayout';

const AdminCourierManagement = () => {
  const [couriers, setCouriers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [currentCourier, setCurrentCourier] = useState({
    id: null,
    user: {
      name: '',
      email: '',
      username: ''
    },
    phoneNumber: '',
    availabilityStatus: 'UNAVAILABLE',
    vehicleDetails: '',
    currentLocation: '',
    averageRating: 0,
    isAvailable: false
  });
  
  const availabilityStatusOptions = [
    { value: 'AVAILABLE', label: 'Available' },
    { value: 'UNAVAILABLE', label: 'Unavailable' }
  ];

  useEffect(() => {
    fetchCouriers();
  }, []);

  const fetchCouriers = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/admin/courier');
      setCouriers(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching couriers:', err);
      setError('Failed to load couriers. Please try again later.');
      setLoading(false);
    }
  };

  const handleAddCourier = () => {
    setCurrentCourier({
      id: null,
      user: {
        name: '',
        email: '',
        username: ''
      },
      phoneNumber: '',
      availabilityStatus: 'UNAVAILABLE',
      vehicleDetails: '',
      currentLocation: '',
      averageRating: 0,
      isAvailable: false
    });
    setShowAddEditModal(true);
  };

  const handleViewCourier = (courier) => {
    setCurrentCourier({ ...courier });
    setShowDetailsModal(true);
  };

  const handleEditCourier = (courier) => {
    setCurrentCourier({ ...courier });
    setShowAddEditModal(true);
  };

  const handleDeleteCourier = (courier) => {
    setCurrentCourier({ ...courier });
    setShowDeleteModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      // Handle nested objects like user.name
      const [parent, child] = name.split('.');
      setCurrentCourier(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      // Handle top-level properties
      setCurrentCourier(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setCurrentCourier(prev => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let response;
      if (currentCourier.id) {
        // Update existing courier
        response = await axios.put(`/api/admin/courier/${currentCourier.id}`, currentCourier);
        setCouriers(prevCouriers => 
          prevCouriers.map(c => c.id === response.data.id ? response.data : c)
        );
      } else {
        // Create new courier
        response = await axios.post('/api/admin/courier', currentCourier);
        setCouriers(prevCouriers => [...prevCouriers, response.data]);
      }
      setShowAddEditModal(false);
      setError('');
    } catch (err) {
      console.error('Error saving courier:', err);
      setError('Failed to save courier. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await axios.delete(`/api/admin/courier/${currentCourier.id}`);
      setCouriers(prevCouriers => prevCouriers.filter(c => c.id !== currentCourier.id));
      setShowDeleteModal(false);
      setError('');
    } catch (err) {
      console.error('Error deleting courier:', err);
      setError('Failed to delete courier. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDefaultCourier = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/admin/courier/default');
      setCouriers(prevCouriers => [...prevCouriers, response.data]);
      setError('');
    } catch (err) {
      console.error('Error creating default courier:', err);
      setError('Failed to create default courier. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const renderStatusBadge = (status) => {
    let variant;
    switch (status) {
      case 'AVAILABLE':
        variant = 'success';
        break;
      case 'UNAVAILABLE':
        variant = 'danger';
        break;
      default:
        variant = 'secondary';
    }
    return (
      <Badge bg={variant}>
        {status.replace('_', ' ').toLowerCase()}
      </Badge>
    );
  };

  return (
    <AdminLayout title="Courier Management">
      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
      
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <Button variant="primary" onClick={handleAddCourier} className="me-2">
                Add New Courier
              </Button>
              <Button variant="outline-secondary" onClick={handleCreateDefaultCourier}>
                Create Default Courier
              </Button>
            </div>
            <div className="text-muted">
              <small>You can also create courier users from the <a href="/admin/user-management">User Management</a> panel by selecting the Courier role.</small>
            </div>
          </div>
        </Col>
      </Row>

      <Row>
        <Col>
          <div className="table-responsive">
            {loading ? (
              <div className="text-center p-4">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : couriers.length > 0 ? (
              <Table striped bordered hover className="couriers-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone Number</th>
                    <th>Status</th>
                    <th>Rating</th>
                    <th>Vehicle</th>
                    <th>Location</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {couriers.map(courier => (
                    <tr key={courier.id}>
                      <td>{courier.id}</td>
                      <td>{courier.user?.name}</td>
                      <td>{courier.user?.email}</td>
                      <td>{courier.phoneNumber}</td>
                      <td>
                        {renderStatusBadge(courier.availabilityStatus)}
                      </td>
                      <td>
                        <span className="text-warning">{courier.averageRating ? courier.averageRating.toFixed(1) : 'N/A'} ★</span>
                      </td>
                      <td>
                        {courier.vehicleDetails ? 
                          (courier.vehicleDetails.length > 20 ? 
                            `${courier.vehicleDetails.substring(0, 20)}...` : 
                            courier.vehicleDetails) : 
                          'N/A'}
                      </td>
                      <td>
                        {courier.currentLocation ? 
                          (courier.currentLocation.length > 20 ? 
                            `${courier.currentLocation.substring(0, 20)}...` : 
                            courier.currentLocation) : 
                          'N/A'}
                      </td>
                      <td>
                        <Button 
                          variant="outline-info" 
                          size="sm" 
                          className="me-2"
                          onClick={() => handleViewCourier(courier)}
                        >
                          View
                        </Button>
                        <Button 
                          variant="outline-primary" 
                          size="sm" 
                          className="me-2"
                          onClick={() => handleEditCourier(courier)}
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => handleDeleteCourier(courier)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <Alert variant="info">
                No couriers found. Add your first courier by clicking the "Add New Courier" button.
              </Alert>
            )}
          </div>
        </Col>
      </Row>

      {/* Courier Details Modal */}
      <Modal size="lg" show={showDetailsModal} onHide={() => setShowDetailsModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Courier Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentCourier && (
            <Tab.Container defaultActiveKey="general">
              <Row>
                <Col sm={3}>
                  <Nav variant="pills" className="flex-column">
                    <Nav.Item>
                      <Nav.Link eventKey="general">General Info</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="vehicle">Vehicle</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="location">Location</Nav.Link>
                    </Nav.Item>
                  </Nav>
                </Col>
                <Col sm={9}>
                  <Tab.Content>
                    <Tab.Pane eventKey="general">
                      <Card>
                        <Card.Body>
                          <h5 className="card-title">{currentCourier.user?.name}</h5>
                          <h6 className="card-subtitle mb-2 text-muted">ID: {currentCourier.id}</h6>
                          
                          <Row className="mt-4">
                            <Col sm={6}>
                              <p><strong>Email:</strong> {currentCourier.user?.email}</p>
                              <p><strong>Phone:</strong> {currentCourier.phoneNumber}</p>
                              <p><strong>Rating:</strong> {currentCourier.averageRating ? currentCourier.averageRating.toFixed(1) : 'N/A'} ★</p>
                            </Col>
                            <Col sm={6}>
                              <p><strong>Username:</strong> {currentCourier.user?.username}</p>
                              <p><strong>Status:</strong> {renderStatusBadge(currentCourier.availabilityStatus)}</p>
                              <p><strong>Account Created:</strong> {new Date(currentCourier.createdAt).toLocaleDateString()}</p>
                            </Col>
                          </Row>
                        </Card.Body>
                      </Card>
                    </Tab.Pane>

                    <Tab.Pane eventKey="vehicle">
                      <Card>
                        <Card.Body>
                          <h5 className="card-title">Vehicle Information</h5>
                          <p>{currentCourier.vehicleDetails || 'No vehicle details available'}</p>
                        </Card.Body>
                      </Card>
                    </Tab.Pane>

                    <Tab.Pane eventKey="location">
                      <Card>
                        <Card.Body>
                          <h5 className="card-title">Current Location</h5>
                          <p>{currentCourier.currentLocation || 'No location data available'}</p>
                        </Card.Body>
                      </Card>
                    </Tab.Pane>
                  </Tab.Content>
                </Col>
              </Row>
            </Tab.Container>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
          <Button 
            variant="primary" 
            onClick={() => {
              setShowDetailsModal(false);
              handleEditCourier(currentCourier);
            }}
          >
            Edit Courier
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Add/Edit Courier Modal */}
      <Modal show={showAddEditModal} onHide={() => setShowAddEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{currentCourier.id ? 'Edit Courier' : 'Add New Courier'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <h5>User Information</h5>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                name="user.name"
                value={currentCourier.user.name}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="user.email"
                value={currentCourier.user.email}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Username</Form.Label>
              <Form.Control
                type="text"
                name="user.username"
                value={currentCourier.user.username}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
            
            <h5 className="mt-4">Courier Information</h5>
            <Form.Group className="mb-3">
              <Form.Label>Phone Number</Form.Label>
              <Form.Control
                type="text"
                name="phoneNumber"
                value={currentCourier.phoneNumber}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                name="availabilityStatus"
                value={currentCourier.availabilityStatus}
                onChange={handleInputChange}
              >
                {availabilityStatusOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                id="isAvailable"
                name="isAvailable"
                label="Is Available"
                checked={currentCourier.isAvailable}
                onChange={handleCheckboxChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Vehicle Details</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="vehicleDetails"
                value={currentCourier.vehicleDetails || ''}
                onChange={handleInputChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Current Location</Form.Label>
              <Form.Control
                type="text"
                name="currentLocation"
                value={currentCourier.currentLocation || ''}
                onChange={handleInputChange}
              />
            </Form.Group>
            {currentCourier.id && (
              <Form.Group className="mb-3">
                <Form.Label>Average Rating</Form.Label>
                <Form.Control
                  type="number"
                  name="averageRating"
                  min="0"
                  max="5"
                  step="0.1"
                  value={currentCourier.averageRating}
                  onChange={handleInputChange}
                />
              </Form.Group>
            )}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving...' : 'Save Courier'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete courier <strong>{currentCourier.user?.name}</strong>? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete Courier'}
          </Button>
        </Modal.Footer>
      </Modal>
    </AdminLayout>
  );
};

export default AdminCourierManagement;
