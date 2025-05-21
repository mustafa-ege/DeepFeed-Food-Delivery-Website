/**
 * Utility functions for handling time-related operations
 */

/**
 * Check if a rating can be left based on the order delivery time and rating time window
 * @param {Date|string} deliveryTime - The time the order was delivered
 * @param {number} timeWindow - The time window in hours
 * @returns {boolean} - Whether the rating can be left
 */
export const canLeaveRating = (deliveryTime, timeWindow) => {
  if (!deliveryTime) return false;
  
  const delivery = new Date(deliveryTime);
  const now = new Date();
  
  // Convert timeWindow from hours to milliseconds
  const timeWindowMs = timeWindow * 60 * 60 * 1000;
  
  // Check if current time is within the rating window
  return now.getTime() - delivery.getTime() <= timeWindowMs;
};

/**
 * Check if a refund can be requested based on the order time and refund time window
 * @param {Date|string} orderTime - The time the order was placed
 * @param {number} timeWindow - The time window in minutes
 * @returns {boolean} - Whether a refund can be requested
 */
export const canRequestRefund = (orderTime, timeWindow) => {
  if (!orderTime) return false;
  
  const order = new Date(orderTime);
  const now = new Date();
  
  // Convert timeWindow from minutes to milliseconds
  const timeWindowMs = timeWindow * 60 * 1000;
  
  // Check if current time is within the refund window
  return now.getTime() - order.getTime() <= timeWindowMs;
};

/**
 * Check if a delivery is late based on order time and max delivery time
 * @param {Date|string} orderTime - The time the order was placed
 * @param {number} maxDeliveryTime - Maximum delivery time in minutes
 * @returns {boolean} - Whether the delivery is late
 */
export const isDeliveryLate = (orderTime, maxDeliveryTime) => {
  if (!orderTime) return false;
  
  const order = new Date(orderTime);
  const now = new Date();
  
  // Convert maxDeliveryTime from minutes to milliseconds
  const maxDeliveryTimeMs = maxDeliveryTime * 60 * 1000;
  
  // Check if current time exceeds the maximum delivery time
  return now.getTime() - order.getTime() > maxDeliveryTimeMs;
};

/**
 * Calculate the time remaining before a time window expires
 * @param {Date|string} startTime - The start time
 * @param {number} timeWindow - The time window in minutes
 * @returns {Object} - The time remaining in a readable format
 */
export const getTimeRemaining = (startTime, timeWindow) => {
  if (!startTime) return { minutes: 0, seconds: 0 };
  
  const start = new Date(startTime);
  const now = new Date();
  
  // Convert timeWindow from minutes to milliseconds
  const timeWindowMs = timeWindow * 60 * 1000;
  
  // Calculate time remaining in milliseconds
  const remainingMs = Math.max(0, (start.getTime() + timeWindowMs) - now.getTime());
  
  // Convert to minutes and seconds
  const minutes = Math.floor(remainingMs / (60 * 1000));
  const seconds = Math.floor((remainingMs % (60 * 1000)) / 1000);
  
  return { minutes, seconds };
};

export default {
  canLeaveRating,
  canRequestRefund,
  isDeliveryLate,
  getTimeRemaining
}; 