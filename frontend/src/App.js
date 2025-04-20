import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import { clearRestaurantId } from './utils/restaurantUtils';

// Context
import { CartProvider } from './context/CartContext';

// Components
import Header from './components/Header';
import CourierDashboard from './components/courier/courier-dashboard';
import AdminCourierManagement from './components/admin/admin-courier-management';
import CartSidebar from './components/cart/CartSidebar';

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
      <CartProvider>
        <Router>
          <div className="app">
            <Header />
            <main className="app-content">
              <Routes>
                <Route path="/" element={<UseCaseSelection />} />
                <Route path="/menu-management" element={<MenuManagement />} />
                <Route path="/restaurant-selection" element={<RestaurantSelection />} />
                <Route path="/restaurant/:id" element={<RestaurantMenu />} />
                <Route path="/courier-dashboard" element={<CourierDashboard />} />
                <Route path="/admin/courier-management" element={<AdminCourierManagement />} />

                {/* Add these once implemented */}
                {/* <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} /> */}
                {/* <Route path="/order-history" element={<OrderHistory />} /> */}
              </Routes>
            </main>
            <CartSidebar />
          </div>
        </Router>
      </CartProvider>
  );
}

export default App;
