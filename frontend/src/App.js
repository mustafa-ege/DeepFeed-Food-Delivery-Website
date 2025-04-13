import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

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
                <Route path="/restaurant/:id" element={<RestaurantMenu />} /> {/* Added Route */}

                <Route path="/courier/dash-board" element={<CourierDashboard />} />
                  <Route path= "admin/courier-management" element={<AdminCourierManagement />} />
                {/* Add these once implemented */}
                {/* <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} /> */}
                {/* <Route path="/order-history" element={<OrderHistory />} /> */}
              </Routes>
            </main>
            <CartSidebar />
          </div>
        </Router>
      </CartProvider>
      <Router>
        <div className="app">
          <Header />
          <main className="app-content">
            <Routes>
              <Route path="/" element={<UseCaseSelection />} />
              <Route path="/menu-management" element={<MenuManagement />} />
              <Route path="/courier-dashboard" element={<CourierDashboard />} />
              <Route path="/admin/courier-management" element={<AdminCourierManagement />} />
            </Routes>
          </main>
        </div>
      </Router>
  );
}

export default App;
