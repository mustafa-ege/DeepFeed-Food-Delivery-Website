import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

const menuService = {
  // Get all menu items for a restaurant
  getMenuItems: async (restaurantId) => {
    try {
      const response = await axios.get(`${API_URL}/menu-management/restaurants/${restaurantId}/menu-items`);
      return response.data;
    } catch (error) {
      console.error('Error fetching menu items:', error);
      throw error;
    }
  },

  // Add a new menu item
  addMenuItem: async (restaurantId, menuItem) => {
    try {
      const response = await axios.post(`${API_URL}/menu-management/restaurants/${restaurantId}/menu-items`, menuItem);
      return response.data;
    } catch (error) {
      console.error('Error adding menu item:', error);
      throw error;
    }
  },

  // Update an existing menu item
  updateMenuItem: async (restaurantId, menuItemId, menuItem) => {
    try {
      const response = await axios.put(`${API_URL}/menu-management/restaurants/${restaurantId}/menu-items/${menuItemId}`, menuItem);
      return response.data;
    } catch (error) {
      console.error('Error updating menu item:', error);
      throw error;
    }
  },

  // Delete a menu item
  deleteMenuItem: async (restaurantId, menuItemId) => {
    try {
      const response = await axios.delete(`${API_URL}/menu-management/restaurants/${restaurantId}/menu-items/${menuItemId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting menu item:', error);
      throw error;
    }
  },

  // Get all categories for a restaurant
  getCategories: async (restaurantId) => {
    try {
      const response = await axios.get(`${API_URL}/restaurants/${restaurantId}/categories`);
      return response.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },

  // Add a new category
  addCategory: async (restaurantId, category) => {
    try {
      const response = await axios.post(`${API_URL}/restaurants/${restaurantId}/categories`, category);
      return response.data;
    } catch (error) {
      console.error('Error adding category:', error);
      throw error;
    }
  },

  // Update a category
  updateCategory: async (restaurantId, categoryId, category) => {
    try {
      const response = await axios.put(`${API_URL}/restaurants/${restaurantId}/categories/${categoryId}`, category);
      return response.data;
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  },

  // Delete a category
  deleteCategory: async (restaurantId, categoryId) => {
    try {
      const response = await axios.delete(`${API_URL}/restaurants/${restaurantId}/categories/${categoryId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  }
};

export default menuService; 