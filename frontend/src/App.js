import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import { clearRestaurantId } from './utils/restaurantUtils';

// Context Providers
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';

// Components
import Header from './components/Header';
import CourierDashboard from './components/courier/courier-dashboard';
import AdminCourierManagement from './components/admin/admin-courier-management';
import CartSidebar from './components/cart/CartSidebar';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Pages / Views
import UseCaseSelection from './components/UseCaseSelection';
import MenuManagement from './components/menu/MenuManagement';
import RestaurantSelection from './components/restaurant/RestaurantSelection';
import RestaurantMenu from './components/restaurant/RestaurantMenu';
// Add others when implemented:
// import OrderConfirmation from './components/restaurant/OrderConfirmation';
// import OrderHistory from './components/restaurant/OrderHistory';

function App() {
  // Clear restaurantId from localStorage when app loads
  useEffect(() => {
    // This ensures we start with the default restaurant ID (1)
    clearRestaurantId();
    console.log('Cleared restaurant ID, will use default ID: 1');
  }, []);

  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="app">
            <Header />
            <main className="app-content">
              <Routes>
                <Route path="/" element={<UseCaseSelection />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                
                {/* Protected routes */}
                <Route 
                  path="/menu-management" 
                  element={
                    <ProtectedRoute 
                      element={<MenuManagement />} 
                      allowedRoles={['RESTAURANT_OWNER', 'ADMIN']} 
                    />
                  } 
                />
                
                <Route 
                  path="/restaurant-selection" 
                  element={
                    <ProtectedRoute 
                      element={<RestaurantSelection />} 
                      allowedRoles={['CUSTOMER', 'ADMIN']} 
                    />
                  } 
                />
                
                <Route 
                  path="/restaurant/:id" 
                  element={
                    <ProtectedRoute 
                      element={<RestaurantMenu />} 
                      allowedRoles={['CUSTOMER', 'ADMIN']} 
                    />
                  } 
                />
                
                <Route 
                  path="/courier-dashboard" 
                  element={
                    <ProtectedRoute 
                      element={<CourierDashboard />} 
                      allowedRoles={['COURIER', 'ADMIN']} 
                    />
                  } 
                />
                
                <Route 
                  path="/admin/courier-management" 
                  element={
                    <ProtectedRoute 
                      element={<AdminCourierManagement />} 
                      allowedRoles={['ADMIN']} 
                    />
                  } 
                />
                
                {/* Add these once implemented */}
                {/* <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} /> */}
                {/* <Route path="/order-history" element={<OrderHistory />} /> */}
              </Routes>
            </main>
            <CartSidebar />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
