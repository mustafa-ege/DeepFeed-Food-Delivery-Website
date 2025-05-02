import axios from 'axios';

// Base configuration for admin API endpoints
const API_URL = '/api/admin';

// Mock data for development when API is not available
const MOCK_DASHBOARD_DATA = {
  users: 1254,
  usersByRole: {
    CUSTOMER: 1128,
    RESTAURANT_OWNER: 87,
    COURIER: 35,
    ADMIN: 4
  },
  restaurants: 87,
  orders: 7985,
  activeOrders: 43,
  couriers: 35,
  activeCouriers: 18,
  revenue: {
    daily: 4528.50,
    weekly: 31792.75,
    monthly: 136540.25
  },
  popularRestaurants: [
    { name: "Pasta Palace", orders: 145, rating: 4.8 },
    { name: "Burger Haven", orders: 132, rating: 4.6 },
    { name: "Sushi World", orders: 118, rating: 4.9 },
    { name: "Taco Paradise", orders: 98, rating: 4.5 }
  ],
  ordersByStatus: {
    PENDING: 15,
    PREPARING: 12,
    IN_TRANSIT: 16,
    DELIVERED: 7942
  },
  discounts: 12,
  activeDiscounts: 5,
  recentOrders: [
    { id: 8043, customer: 'Emily Chen', restaurant: 'Pasta Palace', total: 42.99, status: 'DELIVERED', date: '2023-08-01T14:32:00' },
    { id: 8042, customer: 'Michael Rodriguez', restaurant: 'Burger Haven', total: 28.50, status: 'IN_TRANSIT', date: '2023-08-01T13:45:00' },
    { id: 8041, customer: 'Sarah Johnson', restaurant: 'Sushi World', total: 55.75, status: 'PREPARING', date: '2023-08-01T13:15:00' },
    { id: 8040, customer: 'David Lee', restaurant: 'Taco Paradise', total: 32.10, status: 'PENDING', date: '2023-08-01T12:50:00' },
    { id: 8039, customer: 'Jessica Wong', restaurant: 'Pizza Express', total: 45.20, status: 'DELIVERED', date: '2023-08-01T11:20:00' }
  ],
  systemAlerts: [
    { id: 1, type: 'warning', message: '5 restaurants reported delayed deliveries in the downtown area due to traffic', date: '2023-08-01T10:15:00' },
    { id: 2, type: 'info', message: 'System maintenance scheduled for August 5th at 2:00 AM', date: '2023-07-31T16:30:00' },
    { id: 3, type: 'danger', message: '3 user reports of payment processing issues in the last hour', date: '2023-08-01T09:45:00' }
  ]
};

// Flag to control using mock data (true during development, should be false in production)
const USE_MOCK_DATA = false; 

// Get admin dashboard statistics
const getDashboardStats = async () => {
  try {
    // Use real API data
    const response = await axios.get(`${API_URL}/dashboard/stats`);
    return response.data;
  } catch (error) {
    console.error('Error fetching admin dashboard stats:', error);
    
    // Only use mock data as a fallback in extreme circumstances
    console.warn('Falling back to empty data structure. The dashboard may not display correctly.');
    return {
      users: 0,
      usersByRole: {
        CUSTOMER: 0,
        RESTAURANT_OWNER: 0,
        COURIER: 0,
        ADMIN: 0
      },
      restaurants: 0,
      orders: 0,
      activeOrders: 0,
      couriers: 0,
      activeCouriers: 0,
      revenue: {
        daily: 0,
        weekly: 0,
        monthly: 0
      },
      popularRestaurants: [],
      ordersByStatus: { 
        PENDING: 0, 
        PREPARING: 0, 
        IN_TRANSIT: 0, 
        DELIVERED: 0 
      },
      discounts: 0,
      activeDiscounts: 0,
      recentOrders: [],
      systemAlerts: [],
    };
  }
};

// Get user management data
const getUsers = async (page = 1, limit = 10, filter = '') => {
  try {
    // Use real API data
    const response = await axios.get(`${API_URL}/users`, {
      params: { page, limit, filter }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    // Return empty data structure instead of throwing error
    return {
      users: [],
      totalCount: 0,
      currentPage: page,
      totalPages: 0
    };
  }
};

// Admin service object with all admin-related API functions
const adminService = {
  getDashboardStats,
  getUsers
  // Add more admin API functions as needed
};

export default adminService; 