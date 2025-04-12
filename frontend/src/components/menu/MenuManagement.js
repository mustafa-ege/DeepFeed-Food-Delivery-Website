import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Alert, Form, Spinner } from 'react-bootstrap';
import menuService from '../../services/menuService';
import { getRestaurantId, setRestaurantId } from '../../utils/restaurantUtils';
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
  const [operationLoading, setOperationLoading] = useState(null);
  const [error, setError] = useState(null);
  const [errorDetails, setErrorDetails] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [restaurantId, setCurrentRestaurantId] = useState(getRestaurantId());
  
  // For now, we only have Restaurant 1 available
  const availableRestaurants = [
    { id: 1, name: "Restaurant 1" }
  ];

  const handleRestaurantChange = (e) => {
    const newRestaurantId = parseInt(e.target.value);
    setCurrentRestaurantId(newRestaurantId);
    setRestaurantId(newRestaurantId);
    // Clear selected category when switching restaurants
    setSelectedCategory(null);
  };

  const showSuccess = (message) => {
    setSuccessMessage(message);
    // Clear any existing errors when showing success
    setError(null);
    setErrorDetails(null);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const showError = (err) => {
    setError(err.message || 'An error occurred');
    setErrorDetails(err.details || null);
    setTimeout(() => {
      setError(null);
      setErrorDetails(null);
    }, 5000); // Clear error after 5 seconds
  };

  // Calculate the number of items in each category
  const calculateCategoryCounts = (categories, menuItems) => {
    // Count how many items have no category
    const uncategorizedCount = menuItems.filter(item => !item.categoryId).length;
    
    // Add itemCount to each category
    const categoriesWithCounts = categories.map(category => {
      const itemCount = menuItems.filter(item => item.categoryId === category.id).length;
      return { ...category, itemCount };
    });
    
    return categoriesWithCounts;
  };

  useEffect(() => {
    // Fetch categories and menu items when component mounts
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        setErrorDetails(null);
        
        // Get menu items first
        const menuItemsData = await menuService.getMenuItems(restaurantId);
        setMenuItems(menuItemsData);
        
        // Get categories
        const categoriesData = await menuService.getCategories(restaurantId);
        
        // Calculate item counts for each category
        const categoriesWithCounts = calculateCategoryCounts(categoriesData, menuItemsData);
        setCategories(categoriesWithCounts);
        
        setLoading(false);
      } catch (err) {
        setLoading(false);
        showError(err);
      }
    };

    fetchData();
  }, [restaurantId]);

  // Handler for adding a new category
  const handleAddCategory = async (category) => {
    try {
      setError(null);
      setErrorDetails(null);
      setOperationLoading('add-category');
      const newCategory = await menuService.addCategory(restaurantId, category);
      
      // Add the itemCount property with initial value 0
      const newCategoryWithCount = { ...newCategory, itemCount: 0 };
      
      setCategories([...categories, newCategoryWithCount]);
      setShowAddCategory(false);
      showSuccess(`Category "${category.name}" added successfully!`);
      setOperationLoading(null);
    } catch (err) {
      setOperationLoading(null);
      showError(err);
    }
  };

  // Handler for updating a category
  const handleUpdateCategory = async (categoryId, updatedCategory) => {
    try {
      setError(null);
      setErrorDetails(null);
      setOperationLoading(`update-category-${categoryId}`);
      const updated = await menuService.updateCategory(restaurantId, categoryId, updatedCategory);
      
      // Preserve the item count when updating
      const categoryToUpdate = categories.find(cat => cat.id === categoryId);
      const updatedWithCount = { ...updated, itemCount: categoryToUpdate?.itemCount || 0 };
      
      setCategories(categories.map(cat => cat.id === categoryId ? updatedWithCount : cat));
      
      // If the updated category is currently selected, update selectedCategory
      if (selectedCategory && selectedCategory.id === categoryId) {
        setSelectedCategory(updatedWithCount);
      }
      
      showSuccess(`Category "${updatedCategory.name}" updated successfully!`);
      setOperationLoading(null);
    } catch (err) {
      setOperationLoading(null);
      showError(err);
    }
  };

  // Handler for deleting a category
  const handleDeleteCategory = async (categoryId, categoryName) => {
    try {
      setError(null);
      setErrorDetails(null);
      setOperationLoading(`delete-category-${categoryId}`);
      
      // Find all menu items in this category before deletion
      const itemsInCategory = menuItems.filter(item => item.categoryId === categoryId);
      
      await menuService.deleteCategory(restaurantId, categoryId);
      
      // Update the categories list
      setCategories(categories.filter(cat => cat.id !== categoryId));
      
      // If the deleted category is currently selected, deselect it
      if (selectedCategory && selectedCategory.id === categoryId) {
        setSelectedCategory(null);
      }
      
      // Update menu items to reset categoryId for items in this category
      const updatedMenuItems = menuItems.map(item => {
        if (item.categoryId === categoryId) {
          // Set category to null for items in the deleted category
          return { ...item, categoryId: null };
        }
        return item;
      });
      
      setMenuItems(updatedMenuItems);
      
      showSuccess(`Category "${categoryName}" deleted successfully! ${itemsInCategory.length} items were moved to uncategorized.`);
      setOperationLoading(null);
    } catch (err) {
      setOperationLoading(null);
      showError(err);
    }
  };

  // Handler for adding a new menu item
  const handleAddMenuItem = async (menuItem) => {
    try {
      setError(null);
      setErrorDetails(null);
      setOperationLoading('add-menu-item');
      const newMenuItem = await menuService.addMenuItem(restaurantId, menuItem);
      setMenuItems([...menuItems, newMenuItem]);
      
      // Update category item counts if the new item belongs to a category
      if (newMenuItem.categoryId) {
        const updatedCategories = categories.map(category => {
          if (category.id === newMenuItem.categoryId) {
            return { ...category, itemCount: (category.itemCount || 0) + 1 };
          }
          return category;
        });
        setCategories(updatedCategories);
      }
      
      setShowAddMenuItem(false);
      showSuccess(`Menu item "${menuItem.name}" added successfully!`);
      setOperationLoading(null);
    } catch (err) {
      setOperationLoading(null);
      showError(err);
    }
  };

  // Handler for updating a menu item
  const handleUpdateMenuItem = async (menuItemId, updatedMenuItem) => {
    try {
      setError(null);
      setErrorDetails(null);
      setOperationLoading(`update-menu-item-${menuItemId}`);
      const originalItem = menuItems.find(item => item.id === menuItemId);
      const updated = await menuService.updateMenuItem(restaurantId, menuItemId, updatedMenuItem);
      
      // Update menuItems state
      setMenuItems(menuItems.map(item => item.id === menuItemId ? updated : item));
      
      // Update category counts if the category has changed
      if (originalItem && originalItem.categoryId !== updated.categoryId) {
        const updatedCategories = categories.map(category => {
          if (category.id === originalItem.categoryId) {
            // Decrease count for old category
            return { ...category, itemCount: Math.max(0, (category.itemCount || 0) - 1) };
          }
          if (category.id === updated.categoryId) {
            // Increase count for new category
            return { ...category, itemCount: (category.itemCount || 0) + 1 };
          }
          return category;
        });
        setCategories(updatedCategories);
      }
      
      showSuccess(`Menu item "${updatedMenuItem.name}" updated successfully!`);
      setOperationLoading(null);
    } catch (err) {
      setOperationLoading(null);
      showError(err);
    }
  };

  // Handler for deleting a menu item
  const handleDeleteMenuItem = async (menuItemId, itemName) => {
    try {
      setError(null);
      setErrorDetails(null);
      setOperationLoading(`delete-menu-item-${menuItemId}`);
      // Find the item before deleting to know its category
      const itemToDelete = menuItems.find(item => item.id === menuItemId);
      
      await menuService.deleteMenuItem(restaurantId, menuItemId);
      setMenuItems(menuItems.filter(item => item.id !== menuItemId));
      
      // Update category counts if the deleted item had a category
      if (itemToDelete && itemToDelete.categoryId) {
        const updatedCategories = categories.map(category => {
          if (category.id === itemToDelete.categoryId) {
            return { ...category, itemCount: Math.max(0, (category.itemCount || 0) - 1) };
          }
          return category;
        });
        setCategories(updatedCategories);
      }
      
      showSuccess(`Menu item "${itemName}" deleted successfully!`);
      setOperationLoading(null);
    } catch (err) {
      setOperationLoading(null);
      showError(err);
    }
  };

  // Filter menu items by selected category
  const filteredMenuItems = selectedCategory 
    ? menuItems.filter(item => item.categoryId === selectedCategory.id)
    : menuItems; // Show all menu items when no category is selected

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
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h2 className="page-title">Menu Management</h2>
            <p className="text-muted">UC-DF-04: Manage menu items and categories</p>
          </div>
          <Form.Group className="restaurant-selector">
            <Form.Label>Select Restaurant:</Form.Label>
            <Form.Select 
              value={restaurantId} 
              onChange={handleRestaurantChange}
              className="ms-2"
              style={{ width: "200px" }}
              disabled={loading || operationLoading}
            >
              {availableRestaurants.map(restaurant => (
                <option key={restaurant.id} value={restaurant.id}>
                  {restaurant.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </div>
      </div>
      
      {error && (
        <Alert variant="danger" className="mb-4">
          <div className="d-flex align-items-center">
            <i className="bi bi-exclamation-triangle-fill me-2 fs-4"></i>
            <div>
              <div className="fw-bold">{error}</div>
              {errorDetails && <div className="small mt-1">{errorDetails}</div>}
            </div>
          </div>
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
                variant="success"
                onClick={() => setShowAddCategory(true)}
                disabled={loading || operationLoading === 'add-category'}
              >
                {operationLoading === 'add-category' ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" />
                    Adding...
                  </>
                ) : 'Add Category'}
              </Button>
            </div>
            <p className="text-muted">Organize your menu items</p>
            <CategoryList 
              categories={categories} 
              selectedCategory={selectedCategory}
              onSelectCategory={(category) => setSelectedCategory(category)}
              onAddCategory={handleAddCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
              menuItems={menuItems}
              operationLoading={operationLoading}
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
                disabled={loading || operationLoading === 'add-menu-item'}
              >
                {operationLoading === 'add-menu-item' ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" />
                    Adding...
                  </>
                ) : 'Add Menu Item'}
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
              operationLoading={operationLoading}
            />
          </div>
        </Col>
      </Row>
      
      {/* Modals */}
      <AddCategoryModal 
        show={showAddCategory}
        onHide={() => setShowAddCategory(false)}
        onAddCategory={handleAddCategory}
        isLoading={operationLoading === 'add-category'}
      />
      
      <AddMenuItemModal 
        show={showAddMenuItem}
        onHide={() => setShowAddMenuItem(false)}
        onAddMenuItem={handleAddMenuItem}
        categories={categories}
        isLoading={operationLoading === 'add-menu-item'}
      />
    </Container>
  );
};

export default MenuManagement; 