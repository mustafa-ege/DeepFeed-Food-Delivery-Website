import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Alert, Form, Spinner } from 'react-bootstrap';
import menuService from '../../services/menuService';
import { getRestaurantId, setRestaurantId } from '../../utils/restaurantUtils';
import CategoryList from './CategoryList';
import MenuItemList from './MenuItemList';
import AddCategoryModal from './AddCategoryModal';
import EditCategoryModal from './EditCategoryModal';
import AddMenuItemModal from './AddMenuItemModal';
import EditMenuItemModal from './EditMenuItemModal';
import { deleteFile } from '../../services/fileService';
import '../../styles/MenuManagement.css';
import axios from 'axios';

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
  const [availableRestaurants, setAvailableRestaurants] = useState([
    { id: 1, name: "Default Restaurant" }
  ]);
  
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
    if (typeof err === 'string') {
      setError(err);
      setErrorDetails(null);
    } else if (err && err.message) {
      setError(err.message);
      setErrorDetails(err.details || null);
    } else {
      setError('An unexpected error occurred');
      setErrorDetails(null);
    }
    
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

  // Function to list all restaurants and update state accordingly
  const listAllRestaurants = async () => {
    try {
      console.log('Listing all restaurants...');
      
      // Get the current user from localStorage
      const userJson = localStorage.getItem('user');
      if (!userJson) {
        throw new Error('User not authenticated');
      }
      
      const user = JSON.parse(userJson);
      const currentUserId = user.userId;
      
      console.log('Current user ID:', currentUserId);
      
      if (!currentUserId) {
        throw new Error('User ID not found');
      }

      // Make an API call to get restaurants owned by the current user
      const response = await axios.get(`http://localhost:8080/api/restaurants/owner/${currentUserId}`);
      const allRestaurants = response.data;
      console.log('All restaurants:', allRestaurants);
      
      if (allRestaurants && allRestaurants.length > 0) {
        // Update the available restaurants list
        const updatedRestaurants = allRestaurants.map(r => ({
          id: r.id,
          name: r.name || `Restaurant ${r.id}`
        }));
        console.log('Updated restaurant list:', updatedRestaurants);
        setAvailableRestaurants(updatedRestaurants);
        
        // If our current restaurant is not in the list, switch to the first available
        const currentRestaurantExists = updatedRestaurants.some(r => r.id === restaurantId);
        if (!currentRestaurantExists && updatedRestaurants.length > 0) {
          console.log(`Current restaurant ID ${restaurantId} not found in database, switching to ${updatedRestaurants[0].id}`);
          setCurrentRestaurantId(updatedRestaurants[0].id);
          setRestaurantId(updatedRestaurants[0].id);
          return updatedRestaurants[0].id; // Return the new ID
        }
        return restaurantId; // Return the current ID
      } else {
        console.log('No restaurants found for this owner');
        showError({
          message: 'No restaurants available',
          details: 'You do not own any restaurants. Please create a restaurant or contact an administrator to assign restaurants to your account.'
        });
        // Clear the menu items and categories if the user has no restaurants
        setMenuItems([]);
        setCategories([]);
        setAvailableRestaurants([]);
        return null; // Return null to indicate no valid restaurant ID
      }
    } catch (err) {
      console.error('Error listing restaurants:', err);
      showError({
        message: 'Failed to load restaurants',
        details: 'Could not retrieve restaurant list from the server.'
      });
      // Clear the menu items and categories in case of an error
      setMenuItems([]);
      setCategories([]);
      setAvailableRestaurants([]);
      return null; // Return null to indicate no valid restaurant ID
    }
  };

  useEffect(() => {
    // Fetch categories and menu items when component mounts
    const fetchData = async () => {
      try {
        console.log(`Fetching data for restaurant ID: ${restaurantId}`);
        setLoading(true);
        setError(null);
        setErrorDetails(null);
        
        // First get all restaurants and make sure we're using a valid restaurant ID
        console.log('Checking available restaurants...');
        const validRestaurantId = await listAllRestaurants();
        console.log('Using restaurant ID:', validRestaurantId);
        
        // If no valid restaurant ID was returned, stop loading and don't try to fetch menu data
        if (validRestaurantId === null) {
          console.log('No valid restaurant ID available, skipping menu data fetch');
          setLoading(false);
          return;
        }
        
        // First check if the restaurant exists
        try {
          console.log('Checking if restaurant exists...');
          await menuService.checkRestaurantExists(validRestaurantId);
          console.log('Restaurant exists, continuing to fetch data');
        } catch (err) {
          console.error('Restaurant does not exist:', err);
          setLoading(false);
          showError({
            message: 'Restaurant not found',
            details: 'The restaurant ID does not exist in the database. Make sure you are using a valid restaurant ID.'
          });
          return; // Stop execution if restaurant doesn't exist
        }
        
        // Get menu items first
        console.log('Fetching menu items...');
        const menuItemsData = await menuService.getMenuItems(validRestaurantId);
        console.log('Menu items received:', menuItemsData);
        
        // Ensure all menu items have required properties
        const validatedMenuItems = Array.isArray(menuItemsData) ? menuItemsData.map(item => ({
          ...item,
          name: item.name || 'Unnamed Item',
          description: item.description || '',
          price: item.price || 0,
          isAvailable: item.isAvailable !== undefined ? item.isAvailable : true
        })) : [];
        
        console.log('Validated menu items:', validatedMenuItems);
        setMenuItems(validatedMenuItems);
        
        // Get categories
        console.log('Fetching categories...');
        const categoriesData = await menuService.getCategories(validRestaurantId);
        console.log('Categories received:', categoriesData);
        
        // Calculate item counts for each category
        const categoriesWithCounts = calculateCategoryCounts(
          Array.isArray(categoriesData) ? categoriesData : [], 
          validatedMenuItems
        );
        console.log('Categories with counts:', categoriesWithCounts);
        setCategories(categoriesWithCounts);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setLoading(false);
        // Provide more detailed error message
        if (err.type === 'not_found') {
          showError({
            message: 'Could not find restaurant data',
            details: 'Please check if the restaurant exists in the database'
          });
        } else if (err.type === 'network') {
          showError({
            message: 'Network error',
            details: 'Please check your internet connection and try again'
          });
        } else {
          showError(err);
        }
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
      console.log('Adding menu item:', menuItem);
      console.log('Restaurant ID:', restaurantId);
      setError(null);
      setErrorDetails(null);
      setOperationLoading('add-menu-item');
      
      // Ensure userId is set
      if (!menuItem.userId) {
        console.log('Setting default userId to 1');
        menuItem.userId = 1;
      }
      
      const newMenuItem = await menuService.addMenuItem(restaurantId, menuItem);
      console.log('New menu item created:', newMenuItem);
      
      // Ensure the new menu item has all required fields for rendering
      const validatedMenuItem = {
        ...newMenuItem,
        name: newMenuItem.name || 'Unnamed Item',
        description: newMenuItem.description || '',
        price: newMenuItem.price || 0,
        isAvailable: newMenuItem.isAvailable !== undefined ? newMenuItem.isAvailable : true
      };
      
      setMenuItems([...menuItems, validatedMenuItem]);
      
      // Update category item counts if the new item has a category
      if (validatedMenuItem.categoryId) {
        const updatedCategories = categories.map(category => {
          if (category.id === validatedMenuItem.categoryId) {
            return { ...category, itemCount: (category.itemCount || 0) + 1 };
          }
          return category;
        });
        setCategories(updatedCategories);
      }
      
      // If the menu item is selected into a category via create and that category is currently selected,
      // make sure the item shows up in the filtered list
      if (selectedCategory && selectedCategory.id === validatedMenuItem.categoryId) {
        // The item will show up automatically due to the filter based on selectedCategory
      }
      
      setShowAddMenuItem(false);
      showSuccess(`Menu item "${menuItem.name}" added successfully!`);
      setOperationLoading(null);
    } catch (err) {
      console.error('Error adding menu item:', err);
      setOperationLoading(null);
      
      // Provide more detailed error message
      if (err.type === 'not_found') {
        showError({
          message: 'Could not add menu item: Restaurant not found',
          details: 'The restaurant ID may be invalid or the restaurant does not exist.'
        });
      } else if (err.type === 'validation') {
        showError({
          message: 'Invalid menu item data',
          details: err.details || 'Please check all required fields are filled correctly.'
        });
      } else {
        showError(err);
      }
    }
  };

  // Handler for updating a menu item
  const handleUpdateMenuItem = async (itemId, updatedItem) => {
    try {
      setOperationLoading(`update-menu-item-${itemId}`);
      
      // First check if we have a valid item ID
      if (!itemId) {
        showError({message: 'Invalid menu item ID'});
        setOperationLoading(null);
        return;
      }
      
      // Get the original menu item to check for category changes
      const originalItem = menuItems.find(item => item.id === itemId);
      if (!originalItem) {
        showError({message: 'Menu item not found'});
        setOperationLoading(null);
        return;
      }
      
      // Debug original and updated values
      console.log('Original item categoryId:', originalItem.categoryId, 'Type:', typeof originalItem.categoryId);
      console.log('Updated item categoryId:', updatedItem.categoryId, 'Type:', typeof updatedItem.categoryId);
      
      // Process the category ID to ensure proper type conversion
      let processedCategoryId = null;
      
      if (updatedItem.categoryId !== undefined && updatedItem.categoryId !== null) {
        // Only try to convert if it's not null or undefined
        if (updatedItem.categoryId !== '') {
          try {
            processedCategoryId = parseInt(updatedItem.categoryId, 10);
            // If parsing resulted in NaN, explicitly set to null
            if (isNaN(processedCategoryId)) {
              processedCategoryId = null;
            }
          } catch (e) {
            // If parseInt fails, set to null explicitly
            processedCategoryId = null;
          }
        }
      }
      
      // Track if the category has changed
      const oldCategoryId = originalItem.categoryId;
      const newCategoryId = processedCategoryId;
      const categoryChanged = oldCategoryId !== newCategoryId;
      
      console.log('Category changed:', categoryChanged);
      console.log('Old categoryId:', oldCategoryId, 'Type:', typeof oldCategoryId);
      console.log('New categoryId:', newCategoryId, 'Type:', typeof newCategoryId);

      // Prepare update data with explicit category ID handling
      const updateData = {
        ...updatedItem,
        categoryId: processedCategoryId // Use the processed value
      };
      
      console.log('Sending update data:', updateData);
      
      // Update the menu item in the database
      const updatedMenuItem = await menuService.updateMenuItem(restaurantId, itemId, updateData);
      
      console.log('Response from server:', updatedMenuItem);
      
      if (updatedMenuItem) {
        // Update state with the updated menu item
        setMenuItems(
          menuItems.map(item => 
            item.id === itemId ? updatedMenuItem : item
          )
        );
        
        // Update category counts if the category changed
        if (categoryChanged) {
          const updatedCategories = categories.map(category => {
            // If this was the old category, decrement count
            if (oldCategoryId && category.id === oldCategoryId) {
              return { ...category, itemCount: Math.max(0, (category.itemCount || 1) - 1) };
            }
            // If this is the new category, increment count
            if (newCategoryId && category.id === newCategoryId) {
              return { ...category, itemCount: (category.itemCount || 0) + 1 };
            }
            return category;
          });
          
          setCategories(updatedCategories);
        }
        
        showSuccess('Menu item updated successfully');
      } else {
        // Handle case where update might return null (e.g., item not found)
        showError({message: 'Failed to update menu item. Item might not exist.'});
      }
    } catch (error) {
      console.error('Error updating menu item:', error);
      showError({message: 'Failed to update menu item', details: error.message || 'Please try again'});
    } finally {
      setOperationLoading(null);
    }
  };

  // Handler for deleting a menu item
  const handleDeleteMenuItem = async (itemId) => {
    try {
      setOperationLoading(`delete-menu-item-${itemId}`);
      
      // First check if we have a valid item ID
      if (!itemId) {
        showError({message: 'Invalid menu item ID'});
        setOperationLoading(null);
        return;
      }
      
      // Get the menu item details first
      const itemToDelete = menuItems.find(item => item.id === itemId);
      if (!itemToDelete) {
        showError({message: 'Menu item not found'});
        setOperationLoading(null);
        return;
      }
      
      // Remember the category ID before deletion for count updating
      const categoryId = itemToDelete.categoryId;
      
      // Call the backend to delete the menu item (backend handles file deletion)
      // If this await completes without throwing, assume success (axios throws for non-2xx status)
      await menuService.deleteMenuItem(restaurantId, itemId); 
      
      // Update menu items state to remove the deleted item
      setMenuItems(menuItems.filter(item => item.id !== itemId));
      
      // Update category count if the item belonged to a category
      if (categoryId) {
        setCategories(categories.map(category => {
          if (category.id === categoryId) {
            return { 
              ...category, 
              itemCount: Math.max(0, (category.itemCount || 1) - 1) 
            };
          }
          return category;
        }));
      }
      
      showSuccess('Menu item deleted successfully');

    } catch (error) {
      console.error('Error deleting menu item:', error);
      // Check if the error response status indicates 'Not Found' (e.g., 404)
      if (error.response && error.response.status === 404) {
         showError({message: 'Failed to delete menu item. Item might not exist on the server.'});
      } else {
         showError({message: 'Failed to delete menu item', details: error.message || 'Please try again'});
      }
    } finally {
      setOperationLoading(null);
    }
  };

  // Filter menu items by selected category
  const filteredMenuItems = selectedCategory 
    ? selectedCategory.id === 'uncategorized' 
      ? menuItems.filter(item => !item.categoryId) // Filter uncategorized items
      : menuItems.filter(item => item.categoryId === selectedCategory.id) // Filter by selected category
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
          {availableRestaurants.length > 0 ? (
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
          ) : null}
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
      
      {/* Only render the categories and menu items sections if the user has restaurants */}
      {availableRestaurants.length > 0 ? (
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
                  : 'Showing all menu items'
                }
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
      ) : (
        <div className="text-center py-5">
          <div className="empty-state">
            <i className="bi bi-shop fs-1 text-muted mb-3"></i>
            <h4>No Restaurants Available</h4>
            <p className="text-muted">
              You don't have any restaurants to manage. <br />
              Please create a restaurant or contact an administrator to assign restaurants to your account.
            </p>
          </div>
        </div>
      )}
      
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