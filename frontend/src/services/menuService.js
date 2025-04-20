import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

// Helper function to handle errors with more specific information
const handleError = (error) => {
  console.log('Full error object:', error);
  
  if (error.response) {
    // The request was made and the server responded with a status code outside of 2xx
    const status = error.response.status;
    const data = error.response.data;
    
    console.log('Error response status:', status);
    console.log('Error response data:', data);
    
    if (status === 400) {
      return { 
        message: 'Invalid data provided. Please check your input.', 
        details: data.error || data.message || 'Validation error',
        type: 'validation'
      };
    } else if (status === 404) {
      return { 
        message: 'The requested resource was not found.', 
        details: data.error || data.message || 'Not found',
        type: 'not_found'
      };
    } else if (status === 401 || status === 403) {
      return { 
        message: 'You do not have permission to perform this action.', 
        details: data.error || data.message || 'Authentication error',
        type: 'permission'
      };
    } else if (status >= 500) {
      return { 
        message: 'A server error occurred. Please try again later.', 
        details: data.error || data.message || 'Server error',
        type: 'server'
      };
    }
    
    return { 
      message: `Error: ${status} - ${data.message || data.error || 'Unknown error'}`, 
      details: data,
      type: 'api'
    };
  } else if (error.request) {
    // The request was made but no response was received
    console.log('No response received from server');
    return { 
      message: 'No response from server. Please check your internet connection.', 
      details: 'Network error',
      type: 'network'
    };
  } else {
    // Something happened in setting up the request
    console.log('Error setting up request:', error.message);
    return { 
      message: 'An error occurred while processing your request.', 
      details: error.message || 'Unknown error',
      type: 'unknown'
    };
  }
};

const menuService = {
  // Check if a restaurant exists
  checkRestaurantExists: async (restaurantId) => {
    try {
      console.log('Checking if restaurant exists with ID:', restaurantId);
      const response = await axios.get(`${API_URL}/restaurants/${restaurantId}`);
      console.log('Restaurant exists:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error checking restaurant:', error);
      throw handleError(error);
    }
  },

  // Get all menu items for a restaurant
  getMenuItems: async (restaurantId) => {
    try {
      const response = await axios.get(`${API_URL}/restaurants/${restaurantId}/menu-items`);
      return response.data;
    } catch (error) {
      console.error('Error fetching menu items:', error);
      throw handleError(error);
    }
  },

  // Add a new menu item
  addMenuItem: async (restaurantId, menuItem) => {
    try {
      console.log('Adding menu item with restaurant ID:', restaurantId);
      console.log('Menu item data being sent:', menuItem);
      console.log('Request URL:', `${API_URL}/restaurants/${restaurantId}/menu-items`);
      
      const response = await axios.post(`${API_URL}/restaurants/${restaurantId}/menu-items`, menuItem);
      console.log('Response received:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error adding menu item:', error);
      throw handleError(error);
    }
  },

  // Update an existing menu item
  updateMenuItem: async (restaurantId, menuItemId, menuItem) => {
    try {
      const response = await axios.put(`${API_URL}/restaurants/${restaurantId}/menu-items/${menuItemId}`, menuItem);
      return response.data;
    } catch (error) {
      console.error('Error updating menu item:', error);
      throw handleError(error);
    }
  },

  // Delete a menu item
  deleteMenuItem: async (restaurantId, menuItemId) => {
    try {
      const response = await axios.delete(`${API_URL}/restaurants/${restaurantId}/menu-items/${menuItemId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting menu item:', error);
      throw handleError(error);
    }
  },

  // Get all categories for a restaurant
  getCategories: async (restaurantId) => {
    try {
      const response = await axios.get(`${API_URL}/restaurants/${restaurantId}/categories`);
      return response.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw handleError(error);
    }
  },

  // Add a new category
  addCategory: async (restaurantId, category) => {
    try {
      // Ensure we're sending all required fields
      const categoryData = {
        name: category.name,
        description: category.description || '',
        displayOrder: category.displayOrder || 0,
        restaurantId: restaurantId
      };
      
      const response = await axios.post(`${API_URL}/restaurants/${restaurantId}/categories`, categoryData);
      return response.data;
    } catch (error) {
      console.error('Error adding category:', error);
      throw handleError(error);
    }
  },

  // Update a category
  updateCategory: async (restaurantId, categoryId, category) => {
    try {
      // Ensure we're sending all required fields
      const categoryData = {
        name: category.name,
        description: category.description || '',
        displayOrder: category.displayOrder || 0,
        restaurantId: restaurantId
      };
      
      const response = await axios.put(`${API_URL}/restaurants/${restaurantId}/categories/${categoryId}`, categoryData);
      return response.data;
    } catch (error) {
      console.error('Error updating category:', error);
      throw handleError(error);
    }
  },

  // Delete a category
  deleteCategory: async (restaurantId, categoryId) => {
    try {
      const response = await axios.delete(`${API_URL}/restaurants/${restaurantId}/categories/${categoryId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting category:', error);
      throw handleError(error);
    }
  }
};

export default menuService; 