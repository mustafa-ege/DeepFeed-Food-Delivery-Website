import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
// Remove bootstrap-icons import if not installed
// import 'bootstrap-icons/font/bootstrap-icons.css';
import './App.css';

// Updated import paths to match your project structure
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import MenuManagement from './components/menu/MenuManagement';
import UseCaseSelection from './components/UseCaseSelection';
import RestaurantSelection from './components/restaurant/RestaurantSelection';
// You'll need to create these components or adjust the routes
// import Restaurant from './components/restaurant/Restaurant';
import CartSidebar from './components/cart/CartSidebar';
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
                {/* Comment out routes that don't have components yet */}
                {/* <Route path="/restaurant/:id" element={<Restaurant />} /> */}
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