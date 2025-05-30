import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import { clearRestaurantId } from './utils/restaurantUtils';

// Context Providers
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import { SettingsContext } from './context/SettingsContext';

// Maintenance Mode
import MaintenanceMode from './components/MaintenanceMode';

// Components
import Header from './components/Header';
import CourierDashboard from './components/courier/courier-dashboard';
import RestaurantRegistrationScreen from './components/courier/RestaurantRegistrationScreen';
import AdminCourierManagement from './components/admin/admin-courier-management';
import CartSidebar from './components/cart/CartSidebar';
import Signup from './components/auth/Signup';
import ProtectedRoute from './components/auth/ProtectedRoute';
import LoginRedirect from './components/auth/LoginRedirect';
import ChatScreen from './components/chat/ChatScreen';
import DiscountManagement from './components/admin/DiscountManagement';
import UserManagement from './components/admin/UserManagement';
import Dashboard from './components/admin/Dashboard';
import Settings from './components/admin/Settings';
import RestaurantReviewsManagement from './components/restaurant/RestaurantReviewsManagement';
import CourierReviewsManagement from './components/courier/CourierReviewsManagement';
import CourierProfile from './components/courier/CourierProfile';
import PaymentError from './components/cart/PaymentError';

import CustomerPage from './components/customer/CustomerPage';

// Pages / Views
import UseCaseSelection from './components/UseCaseSelection';
import MenuManagement from './components/menu/MenuManagement';
import RestaurantSelection from './components/restaurant/RestaurantSelection';
import RestaurantMenu from './components/restaurant/RestaurantMenu';
import OrderManagement from './components/restaurant/OrderManagement';
import CheckoutPage from './components/cart/CheckoutPage';
import OrderHistory from './components/customer/OrderHistory';
import OrderConfirmation from './components/cart/OrderConfirmation';
import ForgotPassword from './components/auth/ForgotPassword';
import ResetPassword from './components/auth/ResetPassword';

function AppContent() {
    const { loading, hasRole } = useContext(AuthContext);
    const { settings } = useContext(SettingsContext);

    useEffect(() => {
        // Clear restaurantId from localStorage when app loads
        clearRestaurantId();
        console.log('Cleared restaurant ID, will use default ID: 1');
    }, []);

    if (loading) {
        return <div className="text-center p-5">Loading user...</div>; // ⬅️ simple loading message
    }

    // We'll handle maintenance mode differently inside the router
    // This allows login page to be accessible even in maintenance mode

  return (
      <CartProvider>
        <Router>
          <div className="app">
            {/* Background Bubbles */}
            <div className="bubble"></div>
            <div className="bubble"></div>
            <div className="bubble"></div>
            <div className="bubble"></div>
            <div className="bubble"></div>

            <Header />
            <main className="app-content">
              <Routes>
                {/* Make login the default route */}
                <Route path="/" element={<LoginRedirect />} />
                
                {/* Redirect /login to the root path (which will show LoginRedirect) */}
                <Route path="/login" element={<LoginRedirect />} />
                
                <Route path="/signup" element={<Signup />} />
                
                {/* Maintenance mode screen - will be shown for all routes except login/signup when maintenance mode is on */}
                <Route path="/maintenance" element={<MaintenanceMode />} />
                
                {/* Protected routes */}
                <Route 
                  path="/admin-dashboard" 
                  element={
                    <ProtectedRoute
                      element={<Dashboard />}
                      allowedRoles={['ADMIN']}
                    />
                  }
                />

                {/* Keep the old UseCaseSelection route for testing purposes */}
                <Route
                  path="/use-case-selection"
                  element={
                    <ProtectedRoute 
                      element={<UseCaseSelection />} 
                      allowedRoles={['ADMIN']} 
                    />
                  } 
                />
                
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
                  path="/order-management"
                  element={
                    <ProtectedRoute
                      element={<OrderManagement />}
                      allowedRoles={['RESTAURANT_OWNER', 'ADMIN']}
                    />
                  }
                />

                <Route
                  path="/chat"
                  element={
                    <ProtectedRoute
                      element={<ChatScreen />}
                      allowedRoles={['CUSTOMER', 'RESTAURANT_OWNER', 'COURIER', 'ADMIN']}
                    />
                  }
                />

                <Route
                  path="/courier-dashboard"
                  element={
                    <ProtectedRoute
                      element={<CourierDashboard />}
                      allowedRoles={['COURIER']}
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
                  path="/restaurant-selection"
                  element={
                    <ProtectedRoute
                      element={<RestaurantSelection />}
                      allowedRoles={['CUSTOMER']}
                    />
                  }
                />

                <Route
                  path="/restaurant/:id"
                  element={
                    <ProtectedRoute 
                      element={<RestaurantMenu />} 
                      allowedRoles={['CUSTOMER']}
                    />
                  }
                />

                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute
                      element={<CheckoutPage />}
                      allowedRoles={['CUSTOMER']}
                    />
                  }
                />

                <Route
                    path="/order-history"
                    element={
                    <ProtectedRoute
                        element={<OrderHistory />}
                        allowedRoles={['CUSTOMER', 'ADMIN']}
                    />
                }
                />

                <Route
                    path="/admin/discount-management"
                    element={
                        <ProtectedRoute
                            element={<DiscountManagement />}
                            allowedRoles={['ADMIN']}
                        />
                    }
                />

                <Route
                    path="/admin/user-management"
                    element={
                        <ProtectedRoute
                            element={<UserManagement />}
                            allowedRoles={['ADMIN']}
                        />
                    }
                />

                <Route
                    path="/restaurant-reviews"
                    element={
                        <ProtectedRoute
                            element={<RestaurantReviewsManagement />}
                            allowedRoles={['RESTAURANT_OWNER', 'ADMIN']}
                        />
                    }
                />

                <Route
                    path="/courier-reviews"
                    element={
                        <ProtectedRoute
                            element={<CourierReviewsManagement />}
                            allowedRoles={['COURIER', 'ADMIN']}
                        />
                    }
                />
                
                <Route
                    path="/courier/:id"
                    element={
                        <ProtectedRoute
                            element={<CourierProfile />}
                            allowedRoles={['CUSTOMER', 'COURIER', 'ADMIN']}
                        />
                    }
                />
                
                <Route
                    path="/admin/settings"
                    element={
                        <ProtectedRoute
                            element={<Settings />}
                            allowedRoles={['ADMIN']}
                        />
                    }
                />
                <Route
                      path="/order-confirmation/:id"
                      element={
                          <ProtectedRoute
                              element={<OrderConfirmation />}
                              allowedRoles={['CUSTOMER']}
                          />
                      }
                />

                <Route
                    path="/customer-page"
                    element={
                        <ProtectedRoute
                            element={<CustomerPage />}
                            allowedRoles={['CUSTOMER']}
                        />
                    }
                />
                <Route
                      path="/payment-error"
                      element={
                          <ProtectedRoute
                              element={<PaymentError />}
                              allowedRoles={['CUSTOMER']}
                          />
                      }
                />


                {/* Password Reset Routes */}
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

              </Routes>
            </main>
            <CartSidebar />
          </div>
        </Router>
      </CartProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <AppContent />
      </SettingsProvider>
    </AuthProvider>
  );
}

export default App;

