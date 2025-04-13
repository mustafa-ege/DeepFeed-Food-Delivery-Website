/**
 * Utility functions for restaurant-related operations
 */

// Default restaurant ID to use if none is set
const DEFAULT_RESTAURANT_ID = 174;

/**
 * Get the current restaurant ID from localStorage or use default
 * In a production app, this would come from user authentication
 */
export const getRestaurantId = () => {
  return parseInt(localStorage.getItem('restaurantId')) || DEFAULT_RESTAURANT_ID;
};

/**
 * Set the current restaurant ID in localStorage
 * @param {number} id - The restaurant ID to set
 */
export const setRestaurantId = (id) => {
  if (id) {
    localStorage.setItem('restaurantId', id.toString());
  }
};

/**
 * Clear the restaurant ID from localStorage (reset to default)
 */
export const clearRestaurantId = () => {
  localStorage.removeItem('restaurantId');
};

export default {
  getRestaurantId,
  setRestaurantId,
  clearRestaurantId
}; 