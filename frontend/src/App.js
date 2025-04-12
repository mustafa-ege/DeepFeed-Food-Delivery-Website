import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './App.css';

import { CartProvider } from './CartContext';
import Header from './Header';
import MenuManagement from './MenuManagement';
import UseCaseSelection from './UseCaseSelection';
import RestaurantSelection from './RestaurantSelection';
import Restaurant from './Restaurant';
import CartSidebar from './CartSidebar';
import OrderConfirmation from './OrderConfirmation';
import OrderHistory from './OrderHistory';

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
                <Route path="/restaurant/:id" element={<Restaurant />} />
                <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
                <Route path="/order-history" element={<OrderHistory />} />
              </Routes>
            </main>
            <CartSidebar />
          </div>
        </Router>
      </CartProvider>
  );
}

export default App;