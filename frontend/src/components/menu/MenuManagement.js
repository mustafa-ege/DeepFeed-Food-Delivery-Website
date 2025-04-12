import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Alert } from 'react-bootstrap';
import menuService from '../../services/menuService';
import CategoryList from './CategoryList';
import MenuItemList from './MenuItemList';
import AddCategoryModal from './AddCategoryModal';
import AddMenuItemModal from './AddMenuItemModal';
import '../../styles/MenuManagement.css';

const MenuManagement = () => {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddMenuItem, setShowAddMenuItem] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  
  // For demo purposes, we'll use a fixed restaurant ID
  const restaurantId = 1;

  const showSuccess = (message) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  useEffect(() => {
    // Fetch categories and menu items when component mounts
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Get categories
        const categoriesData = await menuService.getCategories(restaurantId);
        setCategories(categoriesData);
        
        // Get menu items
        const menuItemsData = await menuService.getMenuItems(restaurantId);
        setMenuItems(menuItemsData);
        
        setLoading(false);
      } catch (err) {
        setError('Failed to load menu data. Please try again later.');
        setLoading(false);
        console.error('Error fetching menu data:', err);
      }
    };

    fetchData();
  }, []);

  // Handler for adding a new category
  const handleAddCategory = async (category) => {
    try {
      setError(null);
      const newCategory = await menuService.addCategory(restaurantId, category);
      setCategories([...categories, newCategory]);
      setShowAddCategory(false);
      showSuccess(`Category "${category.name}" added successfully!`);
    } catch (err) {
      setError('Failed to add category. Please try again.');
      console.error('Error adding category:', err);
    }
  };

  // Handler for adding a new menu item
  const handleAddMenuItem = async (menuItem) => {
    try {
      setError(null);
      const newMenuItem = await menuService.addMenuItem(restaurantId, menuItem);
      setMenuItems([...menuItems, newMenuItem]);
      setShowAddMenuItem(false);
      showSuccess(`Menu item "${menuItem.name}" added successfully!`);
    } catch (err) {
      setError('Failed to add menu item. Please try again.');
      console.error('Error adding menu item:', err);
    }
  };

  // Handler for updating a menu item
  const handleUpdateMenuItem = async (menuItemId, updatedMenuItem) => {
    try {
      setError(null);
      const updated = await menuService.updateMenuItem(restaurantId, menuItemId, updatedMenuItem);
      setMenuItems(menuItems.map(item => item.id === menuItemId ? updated : item));
      showSuccess(`Menu item "${updatedMenuItem.name}" updated successfully!`);
    } catch (err) {
      setError('Failed to update menu item. Please try again.');
      console.error('Error updating menu item:', err);
    }
  };

  // Handler for deleting a menu item
  const handleDeleteMenuItem = async (menuItemId, itemName) => {
    try {
      setError(null);
      await menuService.deleteMenuItem(restaurantId, menuItemId);
      setMenuItems(menuItems.filter(item => item.id !== menuItemId));
      showSuccess(`Menu item "${itemName}" deleted successfully!`);
    } catch (err) {
      setError('Failed to delete menu item. Please try again.');
      console.error('Error deleting menu item:', err);
    }
  };

  // Filter menu items by selected category
  const filteredMenuItems = selectedCategory 
    ? menuItems.filter(item => item.categoryId === selectedCategory.id)
    : menuItems;

  if (loading) return (
    <Container className="py-5 text-center">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
      <p className="mt-3">Loading menu data...</p>
    </Container>
  );
  
  return (
    <Container fluid className="menu-management">
      <div className="page-title-wrapper mb-4">
        <h2 className="page-title">Menu Management</h2>
        <p className="text-muted">UC-DF-04: Manage menu items and categories</p>
      </div>
      
      {error && (
        <Alert variant="danger" className="mb-4">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error}
        </Alert>
      )}
      
      {successMessage && (
        <Alert variant="success" className="mb-4">
          <i className="bi bi-check-circle-fill me-2"></i>
          {successMessage}
        </Alert>
      )}
      
      <Row>
        <Col md={3}>
          <div className="categories-section">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3>Categories</h3>
              <Button 
                variant="outline-success" 
                size="sm"
                onClick={() => setShowAddCategory(true)}
              >
                Add Category
              </Button>
            </div>
            <p className="text-muted">Organize your menu items</p>
            <CategoryList 
              categories={categories} 
              selectedCategory={selectedCategory}
              onSelectCategory={(category) => setSelectedCategory(category)}
              onAddCategory={handleAddCategory}
              onUpdateCategory={(categoryId, category) => {
                // Handle update category
                console.log('Update category', categoryId, category);
                // TODO: Implement updateCategory in the future
              }}
              onDeleteCategory={(categoryId, categoryName) => {
                // Handle delete category
                console.log('Delete category', categoryId, categoryName);
                // TODO: Implement deleteCategory in the future
              }}
            />
          </div>
        </Col>
        
        <Col md={9}>
          <div className="menu-items-section">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3>Menu Items</h3>
              <Button 
                variant="success"
                onClick={() => setShowAddMenuItem(true)}
              >
                Add Menu Item
              </Button>
            </div>
            <p className="text-muted">
              {selectedCategory 
                ? `Showing items in: ${selectedCategory.name}` 
                : 'Showing all menu items'}
            </p>
            <MenuItemList 
              menuItems={filteredMenuItems} 
              onUpdateMenuItem={handleUpdateMenuItem}
              onDeleteMenuItem={handleDeleteMenuItem}
              categories={categories}
            />
          </div>
        </Col>
      </Row>
      
      {/* Modals */}
      <AddCategoryModal 
        show={showAddCategory}
        onHide={() => setShowAddCategory(false)}
        onAddCategory={handleAddCategory}
      />
      
      <AddMenuItemModal 
        show={showAddMenuItem}
        onHide={() => setShowAddMenuItem(false)}
        onAddMenuItem={handleAddMenuItem}
        categories={categories}
      />
    </Container>
  );
};

export default MenuManagement; 