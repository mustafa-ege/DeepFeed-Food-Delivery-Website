import React, { useState } from 'react';
import { Modal, Button, Form, Spinner } from 'react-bootstrap';

const AddCategoryModal = ({ show, onHide, onAddCategory, isLoading }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [validated, setValidated] = useState(false);
  const [error, setError] = useState('');
  const [nameError, setNameError] = useState('');
  const [displayOrderError, setDisplayOrderError] = useState('');

  const validateForm = () => {
    let isValid = true;
    
    // Validate name (required, length, no special characters)
    if (!name.trim()) {
      setNameError('Category name is required');
      isValid = false;
    } else if (name.trim().length < 2) {
      setNameError('Category name must be at least 2 characters');
      isValid = false;
    } else if (name.trim().length > 50) {
      setNameError('Category name cannot exceed 50 characters');
      isValid = false;
    } else if (!/^[a-zA-Z0-9\s&\-']+$/.test(name.trim())) {
      setNameError('Category name can only contain letters, numbers, spaces, and &, -, \'');
      isValid = false;
    } else {
      setNameError('');
    }

    // Validate display order (must be a number >= 0)
    const displayOrderNum = parseInt(displayOrder, 10);
    if (isNaN(displayOrderNum) || displayOrderNum < 0) {
      setDisplayOrderError('Display order must be a non-negative number');
      isValid = false;
    } else {
      setDisplayOrderError('');
    }

    return isValid;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    
    // Clear previous errors
    setError('');
    
    // Custom validation
    if (!validateForm()) {
      return;
    }

    // Create category object
    const category = {
      name: name.trim(),
      description: description.trim(),
      displayOrder: parseInt(displayOrder, 10) || 0
    };

    try {
      onAddCategory(category);
      resetForm();
    } catch (err) {
      setError('Failed to add category. Please try again.');
      console.error('Error in AddCategoryModal:', err);
    }
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setDisplayOrder(0);
    setValidated(false);
    setError('');
    setNameError('');
    setDisplayOrderError('');
  };

  const handleClose = () => {
    resetForm();
    onHide();
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Add Category</Modal.Title>
      </Modal.Header>
      
      <Form noValidate onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <div className="alert alert-danger">{error}</div>}
          
          <Form.Group className="mb-3">
            <Form.Label>Name <span className="text-danger">*</span></Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter category name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              isInvalid={!!nameError}
              required
              autoFocus
            />
            <Form.Control.Feedback type="invalid">
              {nameError}
            </Form.Control.Feedback>
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              placeholder="Enter category description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={200}
            />
            <Form.Text className="text-muted">
              Maximum 200 characters
            </Form.Text>
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Display Order</Form.Label>
            <Form.Control
              type="number"
              min="0"
              placeholder="Enter display order"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              isInvalid={!!displayOrderError}
            />
            <Form.Control.Feedback type="invalid">
              {displayOrderError}
            </Form.Control.Feedback>
            <Form.Text className="text-muted">
              Lower numbers appear first in the menu
            </Form.Text>
          </Form.Group>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" />
                Adding...
              </>
            ) : 'Add Category'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default AddCategoryModal; 