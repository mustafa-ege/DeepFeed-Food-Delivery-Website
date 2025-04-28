import axios from 'axios';

const API_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';

// Get all orders for a restaurant owner
export const getOrdersForOwner = async (ownerId) => {
    try {
        const response = await axios.get(`${API_URL}/restaurant-owners/${ownerId}/orders`);
        return response.data;
    } catch (error) {
        console.error('Error fetching orders for owner:', error);
        throw error;
    }
};

// Update order status
export const updateOrderStatus = async (orderId, newStatus, rejectionReason = null) => {
    try {
        let url = `${API_URL}/restaurant-owners/orders/${orderId}/status?newStatus=${newStatus}`;
        
        if (rejectionReason) {
            url += `&rejectionReason=${encodeURIComponent(rejectionReason)}`;
        }
        
        const response = await axios.patch(url);
        return response.data;
    } catch (error) {
        console.error('Error updating order status:', error);
        throw error;
    }
};

// Get order details by ID
export const getOrderById = async (orderId) => {
    try {
        const response = await axios.get(`${API_URL}/orders/${orderId}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching order details:', error);
        throw error;
    }
};

// Format status for display
export const formatOrderStatus = (status) => {
    if (!status) return '';
    
    // Replace underscores with spaces and capitalize each word
    return status.toLowerCase()
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

// Get background color based on order status
export const getStatusColor = (status) => {
    switch(status) {
        case 'PENDING':
            return '#FFF9C4'; // Light yellow
        case 'CONFIRMED':
            return '#C8E6C9'; // Light green
        case 'PREPARING':
            return '#BBDEFB'; // Light blue
        case 'READY_FOR_PICKUP':
            return '#D1C4E9'; // Light purple
        case 'ASSIGNED_TO_COURIER':
            return '#B3E5FC'; // Light blue
        case 'PICKED_UP':
            return '#B2DFDB'; // Light teal
        case 'DELIVERED':
            return '#A5D6A7'; // Green
        case 'CANCELLED':
            return '#FFCDD2'; // Light red
        default:
            return '#F5F5F5'; // Light grey
    }
};

// Get text color based on order status
export const getStatusTextColor = (status) => {
    switch(status) {
        case 'CANCELLED':
            return '#B71C1C'; // Dark red
        case 'DELIVERED':
            return '#1B5E20'; // Dark green
        default:
            return '#212121'; // Dark grey
    }
};

// Get next available status options based on current status
export const getNextStatusOptions = (currentStatus) => {
    switch(currentStatus) {
        case 'PENDING':
            return [
                { value: 'CONFIRMED', label: 'Confirm Order' },
                { value: 'CANCELLED', label: 'Reject Order' }
            ];
        case 'CONFIRMED':
            return [
                { value: 'PREPARING', label: 'Start Preparation' }
            ];
        case 'PREPARING':
            return [
                { value: 'READY_FOR_PICKUP', label: 'Ready for Pickup' }
            ];
        case 'READY_FOR_PICKUP':
            return [];  // Courier will mark as picked up
        case 'ASSIGNED_TO_COURIER':
            return [];  // Courier will update next status
        case 'PICKED_UP':
            return [];  // Courier will mark as delivered
        case 'DELIVERED':
        case 'CANCELLED':
            return [];  // Terminal states
        default:
            return [];
    }
}; 