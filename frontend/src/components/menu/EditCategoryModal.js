import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Spinner } from 'react-bootstrap';

const EditCategoryModal = ({ show, onHide, category, onUpdateCategory, isLoading }) => {
  const [formData, setFormData] = useState({
    name: '',
    displayOrder: ''
  });
  
  const [nameError, setNameError] = useState('');
  const [displayOrderError, setDisplayOrderError] = useState('');
  
  // Update form data when category changes
  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || '',
        displayOrder: category.displayOrder || ''
      });
    }
  }, [category]);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear errors when user types
    if (name === 'name') {
      setNameError('');
    } else if (name === 'displayOrder') {
      setDisplayOrderError('');
    }
  };
  
  const validateForm = () => {
    let isValid = true;
    
    // Validate name
    if (!formData.name.trim()) {
      setNameError('Category name is required');
      isValid = false;
    } else if (formData.name.trim().length < 2) {
      setNameError('Name must be at least 2 characters');
      isValid = false;
    } else if (formData.name.trim().length > 50) {
      setNameError('Name cannot exceed 50 characters');
      isValid = false;
    } else if (!/^[a-zA-Z0-9\s&'-]+$/.test(formData.name.trim())) {
      setNameError('Name can only contain letters, numbers, spaces, and the characters &, -, and \'');
      isValid = false;
    }
    
    // Validate display order
    if (formData.displayOrder === '') {
      setDisplayOrderError('Display order is required');
      isValid = false;
    } else if (isNaN(parseInt(formData.displayOrder)) || parseInt(formData.displayOrder) < 0) {
      setDisplayOrderError('Display order must be a non-negative number');
      isValid = false;
    }
    
    return isValid;
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    // Create updated category object
    const updatedCategory = {
      id: category.id,
      name: formData.name.trim(),
      displayOrder: parseInt(formData.displayOrder, 10)
    };
    
    onUpdateCategory(updatedCategory);
  };
  
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Edit Category</Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Category Name <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              isInvalid={!!nameError}
              placeholder="Enter category name"
              required
            />
            <Form.Control.Feedback type="invalid">
              {nameError}
            </Form.Control.Feedback>
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Display Order <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="number"
              name="displayOrder"
              value={formData.displayOrder}
              onChange={handleChange}
              isInvalid={!!displayOrderError}
              placeholder="Enter display order (0, 1, 2, etc.)"
              required
            />
            <Form.Control.Feedback type="invalid">
              {displayOrderError}
            </Form.Control.Feedback>
            <Form.Text className="text-muted">
              Categories are displayed in ascending order (0 first, then 1, 2, etc.)
            </Form.Text>
          </Form.Group>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Updating...
              </>
            ) : (
              'Update Category'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default EditCategoryModal; 