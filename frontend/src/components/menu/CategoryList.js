import React, { useState } from 'react';
import { ListGroup, Button, Badge, Modal, Form } from 'react-bootstrap';

const CategoryList = ({ categories, selectedCategory, onSelectCategory, onAddCategory, onUpdateCategory, onDeleteCategory }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editCategoryId, setEditCategoryId] = useState(null);
  const [editCategoryName, setEditCategoryName] = useState('');
  const [deleteCategoryId, setDeleteCategoryId] = useState(null);
  const [deleteCategoryName, setDeleteCategoryName] = useState('');

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      onAddCategory({ name: newCategoryName.trim() });
      setNewCategoryName('');
      setShowAddModal(false);
    }
  };

  const handleUpdateCategory = () => {
    if (editCategoryName.trim()) {
      onUpdateCategory(editCategoryId, { name: editCategoryName.trim() });
      resetEditState();
    }
  };

  const handleDeleteCategory = () => {
    onDeleteCategory(deleteCategoryId, deleteCategoryName);
    resetDeleteState();
  };

  const openEditModal = (category) => {
    setEditCategoryId(category.id);
    setEditCategoryName(category.name);
    setShowEditModal(true);
  };

  const openDeleteModal = (category) => {
    setDeleteCategoryId(category.id);
    setDeleteCategoryName(category.name);
    setShowDeleteModal(true);
  };

  const resetEditState = () => {
    setEditCategoryId(null);
    setEditCategoryName('');
    setShowEditModal(false);
  };

  const resetDeleteState = () => {
    setDeleteCategoryId(null);
    setDeleteCategoryName('');
    setShowDeleteModal(false);
  };

  return (
    <div className="category-list">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">Categories</h5>
        <Button 
          variant="primary" 
          size="sm" 
          onClick={() => setShowAddModal(true)}
        >
          <i className="bi bi-plus-circle me-1"></i> Add Category
        </Button>
      </div>

      <ListGroup>
        <ListGroup.Item 
          action 
          active={selectedCategory === null} 
          onClick={() => onSelectCategory(null)}
          className="d-flex justify-content-between align-items-center"
        >
          All Categories
          <Badge bg="secondary" pill>
            {categories.reduce((count, category) => count + (category.itemCount || 0), 0)}
          </Badge>
        </ListGroup.Item>
        
        {categories.map(category => (
          <ListGroup.Item 
            key={category.id} 
            action 
            active={selectedCategory && selectedCategory.id === category.id}
            onClick={() => onSelectCategory(category)}
            className="d-flex justify-content-between align-items-center"
          >
            <span>{category.name}</span>
            <div>
              <Badge bg="secondary" pill className="me-2">
                {category.itemCount || 0}
              </Badge>
              <Button 
                variant="link" 
                size="sm" 
                className="p-0 me-2" 
                onClick={(e) => {
                  e.stopPropagation();
                  openEditModal(category);
                }}
              >
                <i className="bi bi-pencil text-primary"></i>
              </Button>
              <Button 
                variant="link" 
                size="sm" 
                className="p-0" 
                onClick={(e) => {
                  e.stopPropagation();
                  openDeleteModal(category);
                }}
              >
                <i className="bi bi-trash text-danger"></i>
              </Button>
            </div>
          </ListGroup.Item>
        ))}
      </ListGroup>

      {/* Add Category Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Category</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>Category Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter category name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                autoFocus
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddCategory}>
            Add
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Category Modal */}
      <Modal show={showEditModal} onHide={resetEditState} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Category</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>Category Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter category name"
                value={editCategoryName}
                onChange={(e) => setEditCategoryName(e.target.value)}
                autoFocus
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={resetEditState}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateCategory}>
            Update
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Category Modal */}
      <Modal show={showDeleteModal} onHide={resetDeleteState} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete <strong>{deleteCategoryName}</strong>? This will not delete menu items in this category.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={resetDeleteState}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteCategory}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default CategoryList; 