import React, { useState } from 'react';
import { Card, Row, Col, Button, Form, InputGroup, Badge, Modal, Spinner } from 'react-bootstrap';
import EditMenuItemModal from './EditMenuItemModal';

const MenuItemList = ({ menuItems, onUpdateMenuItem, onDeleteMenuItem, categories, operationLoading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Filter menu items based on search term
  const filteredItems = menuItems.filter(item => 
    (item && item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (item && item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleEditClick = (item) => {
    setEditingItem(item);
    setShowEditModal(true);
  };

  const handleUpdateItem = (updatedItem) => {
    onUpdateMenuItem(editingItem.id, updatedItem);
    setShowEditModal(false);
  };

  const confirmDelete = (item) => {
    setItemToDelete(item);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirmed = () => {
    onDeleteMenuItem(itemToDelete.id, itemToDelete.name);
    setShowDeleteModal(false);
    setItemToDelete(null);
  };

  return (
    <div className="menu-item-list">
      <InputGroup className="mb-3">
        <InputGroup.Text>
          <i className="bi bi-search"></i>
        </InputGroup.Text>
        <Form.Control
          placeholder="Search menu items..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </InputGroup>

      {filteredItems.length === 0 ? (
        <div className="text-center my-5 p-5 bg-light rounded">
          <i className="bi bi-folder2-open display-4 text-muted"></i>
          <p className="mt-3">No menu items found. Add your first menu item!</p>
        </div>
      ) : (
        <Row xs={1} md={2} className="g-4">
          {filteredItems.map(item => (
            <Col key={item.id}>
              <Card className="menu-item-card h-100">
                <Row className="g-0">
                  <Col xs={4} className="menu-item-image-col">
                    {item.imageUrl ? (
                      <div className="item-image">
                        <img 
                          src={`http://localhost:8080/${item.imageUrl}`}
                          alt={item.name}
                          onError={(e) => {
                            // Replace with placeholder if image fails to load
                            e.target.onerror = null; // Prevent infinite error loops
                            e.target.src = 'https://via.placeholder.com/100x100?text=No+Image';
                            console.log(`Failed to load image for item: ${item.name}, URL: ${item.imageUrl}`);
                          }}
                        />
                      </div>
                    ) : (
                      <div className="item-image-placeholder">
                        <i className="bi bi-card-image"></i>
                      </div>
                    )}
                  </Col>
                  <Col xs={8}>
                    <Card.Body>
                      <div className="d-flex justify-content-between">
                        <Card.Title>{item.name}</Card.Title>
                        <Badge 
                          bg={item.isAvailable ? "success" : "secondary"} 
                          className="status-badge"
                        >
                          {item.isAvailable ? 'Available' : 'Unavailable'}
                        </Badge>
                      </div>
                      <Card.Text className="price">${parseFloat(item.price).toFixed(2)}</Card.Text>
                      {item.description && (
                        <Card.Text className="description">{item.description}</Card.Text>
                      )}
                      
                      <div className="additional-info">
                        {item.categoryId ? (
                          <span className="category me-3">
                            <i className="bi bi-tag me-1"></i> 
                            {categories.find(cat => cat.id === item.categoryId)?.name || 'Uncategorized'}
                          </span>
                        ) : (
                          <span className="category me-3 uncategorized">
                            <i className="bi bi-tag-fill me-1"></i> Uncategorized
                          </span>
                        )}
                        
                        {item.calories && (
                          <span className="calories me-3">
                            <i className="bi bi-fire me-1"></i> {item.calories} cal
                          </span>
                        )}
                        
                        {item.allergens && (
                          <span className="allergens">
                            <i className="bi bi-exclamation-triangle me-1"></i> {item.allergens}
                          </span>
                        )}
                      </div>
                      
                      <div className="mt-3 d-flex justify-content-end">
                        <Button 
                          variant="outline-primary" 
                          size="sm" 
                          className="me-2"
                          onClick={() => handleEditClick(item)}
                          disabled={operationLoading}
                        >
                          {operationLoading === `update-menu-item-${item.id}` ? (
                            <>
                              <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" />
                              Updating...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-pencil me-1"></i> Edit
                            </>
                          )}
                        </Button>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => confirmDelete(item)}
                          disabled={operationLoading}
                        >
                          {operationLoading === `delete-menu-item-${item.id}` ? (
                            <>
                              <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" />
                              Deleting...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-trash me-1"></i> Delete
                            </>
                          )}
                        </Button>
                      </div>
                    </Card.Body>
                  </Col>
                </Row>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <EditMenuItemModal
          show={showEditModal}
          menuItem={editingItem}
          onHide={() => setShowEditModal(false)}
          onUpdateMenuItem={handleUpdateItem}
          categories={categories}
          isLoading={operationLoading === `update-menu-item-${editingItem.id}`}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete <strong>{itemToDelete?.name}</strong>? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setShowDeleteModal(false)}
            disabled={itemToDelete && operationLoading === `delete-menu-item-${itemToDelete.id}`}
          >
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleDeleteConfirmed}
            disabled={itemToDelete && operationLoading === `delete-menu-item-${itemToDelete.id}`}
          >
            {itemToDelete && operationLoading === `delete-menu-item-${itemToDelete.id}` ? (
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

export default MenuItemList; 