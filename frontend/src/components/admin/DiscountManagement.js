import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Button,
  Modal,
  Form,
  Table,
  Container,
  Row,
  Col,
  Card,
  Alert
} from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import AdminLayout from './AdminLayout';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor for error handling
api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response || error);
    return Promise.reject(error);
  }
);

const DiscountManagement = () => {
  const [discounts, setDiscounts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDiscount, setSelectedDiscount] = useState(null);
  const [discountToDelete, setDiscountToDelete] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    percentage: '',
    minimumOrderValue: '',
    maximumDiscountAmount: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    active: true,
  });

  useEffect(() => {
    fetchDiscounts();
  }, []);

  const fetchDiscounts = async () => {
    setIsLoading(true);
    setError('');
    try {
      console.log('Fetching discounts from:', `${API_BASE_URL}/api/discounts`);
      const response = await api.get('/api/discounts');
      console.log('Discounts fetched:', response.data);
      setDiscounts(response.data);
    } catch (error) {
      console.error('Error fetching discounts:', error);
      setError(error.response?.data?.message || 'Failed to load discounts. Please check if the backend server is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleShow = (discount = null) => {
    setError('');
    setSuccess('');
    if (discount) {
      console.log('Editing discount:', discount);
      setSelectedDiscount(discount);
      setFormData({
        name: discount.name,
        code: discount.code,
        percentage: discount.percentage,
        minimumOrderValue: discount.minimumOrderValue || '',
        maximumDiscountAmount: discount.maximumDiscountAmount || '',
        startDate: new Date(discount.startDate).toISOString().split('T')[0],
        endDate: new Date(discount.endDate).toISOString().split('T')[0],
        active: discount.active,
      });
    } else {
      console.log('Creating new discount');
      setSelectedDiscount(null);
      setFormData({
        name: '',
        code: '',
        percentage: '',
        minimumOrderValue: '',
        maximumDiscountAmount: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        active: true,
      });
    }
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedDiscount(null);
    setError('');
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;
    
    console.log(`Input changed: ${name} = ${val}`);
    
    setFormData((prev) => ({
      ...prev,
      [name]: val,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);
    
    console.log('Form submitted with data:', formData);
    
    // Basic form validation
    if (!formData.name || !formData.code || !formData.percentage) {
      setError('Please fill in all required fields');
      setIsLoading(false);
      return;
    }
    
    try {
      const payload = {
        ...formData,
        percentage: Number(formData.percentage),
        minimumOrderValue: formData.minimumOrderValue ? Number(formData.minimumOrderValue) : null,
        maximumDiscountAmount: formData.maximumDiscountAmount ? Number(formData.maximumDiscountAmount) : null,
        startDate: new Date(formData.startDate),
        endDate: new Date(formData.endDate)
      };
      
      console.log('Sending payload:', payload);
      
      if (selectedDiscount) {
        console.log(`Updating discount with ID: ${selectedDiscount.id}`);
        const response = await api.put(`/api/discounts/${selectedDiscount.id}`, payload);
        console.log('Update response:', response.data);
        setSuccess('Discount updated successfully!');
      } else {
        console.log('Creating new discount');
        const response = await api.post('/api/discounts', payload);
        console.log('Create response:', response.data);
        setSuccess('Discount created successfully!');
      }
      
      // Fetch updated discounts list
      fetchDiscounts();
      
      // Close modal after a brief delay to show success message
      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (error) {
      console.error('Error saving discount:', error);
      setError(error.response?.data?.message || 'Failed to save discount. Please check if the backend server is running and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (id) => {
    setDiscountToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    setIsLoading(true);
    try {
      console.log(`Deleting discount with ID: ${discountToDelete}`);
      await api.delete(`/api/discounts/${discountToDelete}`);
      console.log('Discount deleted successfully');
      setSuccess('Discount deleted successfully!');
      setShowDeleteModal(false);
      fetchDiscounts();
    } catch (error) {
      console.error('Error deleting discount:', error);
      setError(error.response?.data?.message || 'Failed to delete discount. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AdminLayout title="Discount Management">
      {error && (
        <Alert variant="danger" onClose={() => setError('')} dismissible>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert variant="success" onClose={() => setSuccess('')} dismissible>
          {success}
        </Alert>
      )}
      
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h4 className="mb-0">Discount Management</h4>
          <Button variant="primary" onClick={() => handleShow()} disabled={isLoading}>
            <FaPlus className="me-2" />
            Add New Discount
          </Button>
        </Card.Header>
        <Card.Body>
          {isLoading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : discounts.length > 0 ? (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Code</th>
                  <th>Percentage</th>
                  <th>Min. Order Value</th>
                  <th>Max. Discount</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {discounts.map((discount) => (
                  <tr key={discount.id}>
                    <td>{discount.name}</td>
                    <td>{discount.code}</td>
                    <td>{discount.percentage}%</td>
                    <td>${discount.minimumOrderValue || '0'}</td>
                    <td>${discount.maximumDiscountAmount || 'No limit'}</td>
                    <td>{new Date(discount.startDate).toLocaleDateString()}</td>
                    <td>{new Date(discount.endDate).toLocaleDateString()}</td>
                    <td>{discount.active ? 'Active' : 'Inactive'}</td>
                    <td>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => handleShow(discount)}
                        disabled={isLoading}
                      >
                        <FaEdit />
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDelete(discount.id)}
                        disabled={isLoading}
                      >
                        <FaTrash />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="text-center py-5">
              <p>No discounts found. Create your first discount by clicking the "Add New Discount" button.</p>
            </div>
          )}
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{selectedDiscount ? 'Edit Discount' : 'Add New Discount'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && (
            <Alert variant="danger" className="mb-3">
              {error}
            </Alert>
          )}
          {success && (
            <Alert variant="success" className="mb-3">
              {success}
            </Alert>
          )}
          
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    disabled={isLoading}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Code <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleInputChange}
                    required
                    disabled={isLoading}
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Percentage <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="number"
                    name="percentage"
                    value={formData.percentage}
                    onChange={handleInputChange}
                    required
                    disabled={isLoading}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Minimum Order Value</Form.Label>
                  <Form.Control
                    type="number"
                    name="minimumOrderValue"
                    value={formData.minimumOrderValue}
                    onChange={handleInputChange}
                    disabled={isLoading}
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Maximum Discount Amount</Form.Label>
                  <Form.Control
                    type="number"
                    name="maximumDiscountAmount"
                    value={formData.maximumDiscountAmount}
                    onChange={handleInputChange}
                    disabled={isLoading}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    id="active-checkbox"
                    label="Active"
                    name="active"
                    checked={formData.active}
                    onChange={handleInputChange}
                    disabled={isLoading}
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                    disabled={isLoading}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>End Date <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    required
                    disabled={isLoading}
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <div className="d-flex justify-content-end mt-3">
              <Button
                variant="secondary"
                onClick={handleClose}
                className="me-2"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                disabled={isLoading}
              >
                {isLoading ? 'Saving...' : selectedDiscount ? 'Update Discount' : 'Create Discount'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete this discount code?</p>
          <p className="text-danger">This action cannot be undone.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={confirmDelete}
            disabled={isLoading}
          >
            {isLoading ? 'Deleting...' : 'Delete'}
          </Button>
        </Modal.Footer>
      </Modal>
    </AdminLayout>
  );
};

export default DiscountManagement; 