import React, { useState } from 'react';
import { ListGroup, Button, Badge, Modal, Form, Row, Col, Spinner } from 'react-bootstrap';

const CategoryList = ({ 
  categories, 
  selectedCategory, 
  onSelectCategory, 
  onAddCategory, 
  onUpdateCategory, 
  onDeleteCategory,
  menuItems,
  operationLoading
}) => {
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editCategoryId, setEditCategoryId] = useState(null);
  const [editCategoryName, setEditCategoryName] = useState('');
  const [editCategoryDescription, setEditCategoryDescription] = useState('');
  const [editCategoryDisplayOrder, setEditCategoryDisplayOrder] = useState(0);
  const [deleteCategoryId, setDeleteCategoryId] = useState(null);
  const [deleteCategoryName, setDeleteCategoryName] = useState('');
  
  // Calculate uncategorized items count
  const uncategorizedCount = menuItems ? menuItems.filter(item => !item.categoryId).length : 0;
  
  // Create virtual "uncategorized" category for selection
  const uncategorizedCategory = {
    id: 'uncategorized',
    name: 'Uncategorized',
    itemCount: uncategorizedCount,
    isVirtual: true
  };

  // Sort categories by display order
  const sortedCategories = [...categories].sort((a, b) => {
    return (a.displayOrder || 0) - (b.displayOrder || 0);
  });

  const handleUpdateCategory = () => {
    if (editCategoryName.trim()) {
      onUpdateCategory(editCategoryId, { 
        name: editCategoryName.trim(),
        description: editCategoryDescription,
        displayOrder: parseInt(editCategoryDisplayOrder) || 0
      });
      resetEditState();
    }
  };

  const handleDeleteCategory = () => {
    onDeleteCategory(deleteCategoryId, deleteCategoryName);
    resetDeleteState();
  };

  const openEditModal = (category) => {
    setEditCategoryId(category.id);
    setEditCategoryName(category.name || '');
    setEditCategoryDescription(category.description || '');
    setEditCategoryDisplayOrder(category.displayOrder || 0);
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
    setEditCategoryDescription('');
    setEditCategoryDisplayOrder(0);
    setShowEditModal(false);
  };

  const resetDeleteState = () => {
    setDeleteCategoryId(null);
    setDeleteCategoryName('');
    setShowDeleteModal(false);
  };

  // Function to render item count badge with appropriate styling
  const renderItemCountBadge = (count) => {
    const badgeVariant = count > 0 ? "primary" : "secondary";
    const badgeClass = count > 0 ? "count-badge" : "count-badge empty-count";
    
    return (
      <Badge bg={badgeVariant} pill className={badgeClass}>
        {count}
      </Badge>
    );
  };

  // Check if the selected category is the uncategorized one
  const isUncategorizedSelected = selectedCategory && selectedCategory.id === 'uncategorized';

  return (
    <div className="category-list">
      <div className="category-actions mb-3">
        {selectedCategory && !selectedCategory.isVirtual && (
          <div className="d-flex justify-content-end">
            <Button 
              variant="outline-primary" 
              size="sm" 
              className="me-2"
              onClick={() => openEditModal(selectedCategory)}
              disabled={operationLoading}
            >
              {operationLoading === `update-category-${selectedCategory.id}` ? (
                <>
                  <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" />
                  Updating...
                </>
              ) : 'Update Category'}
            </Button>
            <Button 
              variant="outline-danger" 
              size="sm"
              onClick={() => openDeleteModal(selectedCategory)}
              disabled={operationLoading}
            >
              {operationLoading === `delete-category-${selectedCategory.id}` ? (
                <>
                  <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" />
                  Deleting...
                </>
              ) : 'Delete Category'}
            </Button>
          </div>
        )}
      </div>

      <ListGroup>
        <ListGroup.Item 
          action 
          active={selectedCategory === null} 
          onClick={() => onSelectCategory(null)}
          className="d-flex justify-content-between align-items-center"
        >
          All Categories
          {renderItemCountBadge(
            // Get the total count of all menu items
            menuItems ? menuItems.length : 0
          )}
        </ListGroup.Item>
        
        {/* Uncategorized items list item */}
        <ListGroup.Item 
          action 
          active={isUncategorizedSelected}
          onClick={() => onSelectCategory(uncategorizedCategory)}
          className="d-flex justify-content-between align-items-center uncategorized-item"
        >
          <span><i className="bi bi-tag-fill me-1"></i> Uncategorized</span>
          {renderItemCountBadge(uncategorizedCount)}
        </ListGroup.Item>
        
        {sortedCategories.map(category => (
          <ListGroup.Item 
            key={category.id} 
            action 
            active={selectedCategory && selectedCategory.id === category.id}
            onClick={() => onSelectCategory(category)}
            className="d-flex justify-content-between align-items-center"
          >
            <span>{category.name}</span>
            {renderItemCountBadge(category.itemCount || 0)}
          </ListGroup.Item>
        ))}
      </ListGroup>

      {/* Edit Category Modal */}
      <Modal show={showEditModal} onHide={resetEditState} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Category</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Category Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter category name"
                value={editCategoryName}
                onChange={(e) => setEditCategoryName(e.target.value)}
                autoFocus
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                placeholder="Enter category description"
                value={editCategoryDescription}
                onChange={(e) => setEditCategoryDescription(e.target.value)}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Display Order</Form.Label>
              <Form.Control
                type="number"
                min="0"
                placeholder="Enter display order"
                value={editCategoryDisplayOrder}
                onChange={(e) => setEditCategoryDisplayOrder(e.target.value)}
              />
              <Form.Text className="text-muted">
                Categories are sorted by this value (lower numbers appear first)
              </Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={resetEditState} disabled={operationLoading === `update-category-${editCategoryId}`}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleUpdateCategory}
            disabled={operationLoading === `update-category-${editCategoryId}`}
          >
            {operationLoading === `update-category-${editCategoryId}` ? (
              <>
                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" />
                Updating...
              </>
            ) : 'Update'}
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
          <Button variant="secondary" onClick={resetDeleteState} disabled={operationLoading === `delete-category-${deleteCategoryId}`}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleDeleteCategory}
            disabled={operationLoading === `delete-category-${deleteCategoryId}`}
          >
            {operationLoading === `delete-category-${deleteCategoryId}` ? (
              <>
                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" />
                Deleting...
              </>
            ) : 'Delete'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default CategoryList; 