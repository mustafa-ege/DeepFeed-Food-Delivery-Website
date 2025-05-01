import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Form, Modal } from 'react-bootstrap';
import axios from 'axios';
import '../../styles/admin-courier.css';


const AdminCourierManagement = () => {
  const [couriers, setCouriers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentCourier, setCurrentCourier] = useState({
    id: null,
    vehicleDetails: '',
    averageRating: 4.0,
    currentLocation: '',
    availabilityStatus: 'UNAVAILABLE'
  });

  // Fetch all couriers on component mount
  useEffect(() => {
    fetchCouriers();
  }, []);

  const fetchCouriers = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/admin/courier');
      setCouriers(response.data);
    } catch (err) {
      console.error('Error fetching couriers:', err);
      setError('Failed to load couriers. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCourier = () => {
    setCurrentCourier({
      id: null,
      vehicleDetails: '',
      averageRating: 4.0,
      currentLocation: '',
      availabilityStatus: 'UNAVAILABLE'
    });
    setShowAddEditModal(true);
  };

  const handleEditCourier = (courier) => {
    setCurrentCourier({ ...courier });
    setShowAddEditModal(true);
  };

  const handleDeleteCourier = (courier) => {
    setCurrentCourier(courier);
    setShowDeleteModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentCourier(prev => ({
      ...prev,
      [name]: name === 'averageRating' ? parseFloat(value) : value
    }));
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
    } catch (err) {
      console.error('Error creating default courier:', err);
      setError('Failed to create default courier. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4">
      <h2 className="mb-4">Admin Courier Management</h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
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
              <small>You can also create courier users from the <a href="/admin/users">User Management</a> panel by selecting the Courier role.</small>
            </div>
          </div>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Body>
              <Card.Title>Couriers</Card.Title>
              {loading && <p>Loading...</p>}
              {!loading && couriers.length === 0 ? (
                <p className="text-muted">No couriers found.</p>
              ) : (
                <div className="table-responsive">
                  <Table striped hover className="couriers-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Vehicle Details</th>
                        <th>Rating</th>
                        <th>Current Location</th>
                        <th>Availability</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {couriers.map(courier => (
                        <tr key={courier.id}>
                          <td>{courier.id}</td>
                          <td>{courier.vehicleDetails || 'Not specified'}</td>
                          <td>{courier.averageRating} ⭐</td>
                          <td>{courier.currentLocation || 'Not set'}</td>
                          <td>
                            <span className={`status-indicator ${courier.availabilityStatus.toLowerCase()}`}>
                              {courier.availabilityStatus}
                            </span>
                          </td>
                          <td>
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
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Add/Edit Courier Modal */}
      <Modal show={showAddEditModal} onHide={() => setShowAddEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{currentCourier.id ? 'Edit Courier' : 'Add New Courier'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Vehicle Details</Form.Label>
              <Form.Control
                type="text"
                name="vehicleDetails"
                value={currentCourier.vehicleDetails}
                onChange={handleInputChange}
                placeholder="e.g., Honda Civic 2023"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Average Rating (0-5)</Form.Label>
              <Form.Control
                type="number"
                name="averageRating"
                value={currentCourier.averageRating}
                onChange={handleInputChange}
                min="0"
                max="5"
                step="0.1"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Current Location</Form.Label>
              <Form.Control
                type="text"
                name="currentLocation"
                value={currentCourier.currentLocation}
                onChange={handleInputChange}
                placeholder="e.g., Downtown"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Availability Status</Form.Label>
              <Form.Select
                name="availabilityStatus"
                value={currentCourier.availabilityStatus}
                onChange={handleInputChange}
              >
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="UNAVAILABLE">UNAVAILABLE</option>
                <option value="ON_DELIVERY">ON_DELIVERY</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving...' : 'Save'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete courier #{currentCourier.id}? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminCourierManagement;
