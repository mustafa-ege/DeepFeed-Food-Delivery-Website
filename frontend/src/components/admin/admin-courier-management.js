import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Table, Button, Form, Modal, Alert } from 'react-bootstrap';
import axios from 'axios';
import '../../styles/admin-courier.css';
import AdminLayout from './AdminLayout';

const AdminCourierManagement = () => {
  const [couriers, setCouriers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentCourier, setCurrentCourier] = useState({
    id: null,
    name: '',
    email: '',
    phoneNumber: '',
    status: 'UNAVAILABLE',
  });

  useEffect(() => {
    fetchCouriers();
  }, []);

  const fetchCouriers = async () => {
    setLoading(true);
    try {
      // For demo purposes, we'll use a dummy response
      setTimeout(() => {
        setCouriers([
          { id: 1, name: 'John Doe', email: 'john@example.com', phoneNumber: '555-1234', status: 'AVAILABLE' },
          { id: 2, name: 'Jane Smith', email: 'jane@example.com', phoneNumber: '555-5678', status: 'ON_DELIVERY' },
          { id: 3, name: 'Mike Johnson', email: 'mike@example.com', phoneNumber: '555-9012', status: 'UNAVAILABLE' }
        ]);
        setLoading(false);
      }, 800);
      
      // In a real app, use axios:
      // const response = await axios.get('/api/admin/couriers');
      // setCouriers(response.data);
    } catch (err) {
      console.error('Error fetching couriers:', err);
      setError('Failed to load couriers. Please try again later.');
      setLoading(false);
    }
  };

  const handleAddCourier = () => {
    setCurrentCourier({
      id: null,
      name: '',
      email: '',
      phoneNumber: '',
      status: 'UNAVAILABLE',
    });
    setShowAddEditModal(true);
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
    setCurrentCourier(prev => ({ ...prev, [name]: value }));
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
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {couriers.map(courier => (
                    <tr key={courier.id}>
                      <td>{courier.id}</td>
                      <td>{courier.name}</td>
                      <td>{courier.email}</td>
                      <td>{courier.phoneNumber}</td>
                      <td>
                        <span className={`status-indicator ${courier.status.toLowerCase()}`}>
                          {courier.status.replace('_', ' ').toLowerCase()}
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
            ) : (
              <Alert variant="info">
                No couriers found. Add your first courier by clicking the "Add New Courier" button.
              </Alert>
            )}
          </div>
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
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={currentCourier.name}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={currentCourier.email}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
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
                name="status"
                value={currentCourier.status}
                onChange={handleInputChange}
              >
                <option value="AVAILABLE">Available</option>
                <option value="UNAVAILABLE">Unavailable</option>
                <option value="ON_DELIVERY">On Delivery</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            {loading ? 'Saving...' : 'Save Courier'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete courier <strong>{currentCourier.name}</strong>?</p>
          <p className="text-danger">This action cannot be undone.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            {loading ? 'Deleting...' : 'Delete Courier'}
          </Button>
        </Modal.Footer>
      </Modal>
    </AdminLayout>
  );
};

export default AdminCourierManagement;
