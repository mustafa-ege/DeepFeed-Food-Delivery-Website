import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';

const AddCategoryModal = ({ show, onHide, onAddCategory }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [validated, setValidated] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    
    // Form validation
    if (!form.checkValidity()) {
      event.stopPropagation();
      setValidated(true);
      return;
    }

    // Create category object
    const category = {
      name,
      description,
      displayOrder: parseInt(displayOrder, 10)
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
      
      <Form noValidate validated={validated} onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <div className="alert alert-danger">{error}</div>}
          
          <Form.Group className="mb-3">
            <Form.Label>Name</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter category name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Form.Control.Feedback type="invalid">
              Category name is required.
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
            />
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Display Order</Form.Label>
            <Form.Control
              type="number"
              min="0"
              placeholder="Enter display order"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
            />
            <Form.Text className="text-muted">
              Lower numbers appear first in the menu
            </Form.Text>
          </Form.Group>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            Add Category
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default AddCategoryModal; 