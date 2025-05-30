import React, { useContext, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button, NavDropdown } from 'react-bootstrap';
import { useCart } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import ChatIcon from './chat/ChatIcon';
// import '../styles/Header.css'; // Uncomment if needed

export const chatIconRef = React.createRef();

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { cart, toggleCart } = useCart();
  const { currentUser, logout } = useContext(AuthContext);

  const showCartButton =
      location.pathname.includes('/restaurant/') ||
      location.pathname.includes('/order');

  const totalItemsInCart =
      cart?.cartItems?.reduce((total, item) => total + item.quantity, 0) || 0;
      
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
      <header className="app-header">
        <Container fluid>
          <Row className="align-items-center">
            <Col>
              <Link to="/" className="text-decoration-none">
                <h1 className="app-title">DeepFeed</h1>
              </Link>
            </Col>

            <Col md="auto">
              <div className="nav-links d-flex align-items-center gap-3">
                {!currentUser && (
                  <Link
                      to="/"
                      className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
                  >
                    Dashboard
                  </Link>
                )}
                
                {currentUser && (
                  <>
                    {currentUser.role === 'RESTAURANT_OWNER' && (
                      <>
                        <Link
                          to="/menu-management"
                          className={`nav-link ${
                              location.pathname === '/menu-management' ? 'active' : ''
                          }`}
                        >
                          Menu
                        </Link>
                        <Link
                          to="/order-management"
                          className={`nav-link ${
                              location.pathname === '/order-management' ? 'active' : ''
                          }`}
                        >
                          Orders
                        </Link>
                        <Link
                          to="/restaurant-reviews"
                          className={`nav-link ${
                              location.pathname === '/restaurant-reviews' ? 'active' : ''
                          }`}
                        >
                          Reviews
                        </Link>
                      </>
                    )}
                    
                    {currentUser.role === 'COURIER' && (
                      <>
                        <Link
                          to="/courier-dashboard"
                          className={`nav-link ${
                              location.pathname === '/courier-dashboard' ? 'active' : ''
                          }`}
                        >
                          Courier
                        </Link>
                        <Link
                          to="/courier-reviews"
                          className={`nav-link ${
                              location.pathname === '/courier-reviews' ? 'active' : ''
                          }`}
                        >
                          Reviews
                        </Link>
                      </>
                    )}
                    
                    {currentUser.role === 'ADMIN' && (
                      <Link
                        to="/admin-dashboard"
                        className={`nav-link ${
                            location.pathname.startsWith('/admin') ? 'active' : ''
                        }`}
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    
                    {currentUser.role === 'CUSTOMER' && (
                      <>
                        <Link
                          to="/restaurant-selection"
                          className={`nav-link ${
                              location.pathname === '/restaurant-selection' ? 'active' : ''
                          }`}
                        >
                          Order Food
                        </Link>
                        <Link
                          to="/customer-page"
                          className={`nav-link ${
                              location.pathname === '/customer-page' ? 'active' : ''
                          }`}
                        >
                          My Profile
                        </Link>
                        <Link
                          to="/order-history"
                          className={`nav-link ${
                              location.pathname === '/order-history' ? 'active' : ''
                          }`}
                        >
                          Order History
                        </Link>
                      </>
                    )}
                  </>
                )}

                {currentUser && (
                  <ChatIcon ref={chatIconRef} />
                )}
              </div>
            </Col>

            <Col md="auto" className="d-flex align-items-center gap-3">
              {showCartButton && currentUser && currentUser.role === 'CUSTOMER' && (
                  <Button variant="outline-primary" onClick={toggleCart}>
                    🛒 Cart
                    {totalItemsInCart > 0 && (
                        <span className="cart-counter ms-2">{totalItemsInCart}</span>
                    )}
                  </Button>
              )}
              
              {currentUser ? (
                <NavDropdown
                  title={
                    <div className="user-info d-inline-flex align-items-center">
                      <span className="user-name me-2">{currentUser.name}</span>
                      <span className="badge bg-secondary">{currentUser.role.toLowerCase().replace('_', ' ')}</span>
                    </div>
                  }
                  id="user-dropdown"
                >
                  <NavDropdown.Item disabled>
                    <small className="text-muted">@{currentUser.username}</small>
                  </NavDropdown.Item>
                  <NavDropdown.Divider />
                  <NavDropdown.Item onClick={handleLogout}>Logout</NavDropdown.Item>
                </NavDropdown>
              ) : (
                <div>
                  <Button variant="outline-primary" className="me-2" onClick={() => navigate('/login')}>
                    Login
                  </Button>
                  <Button variant="primary" onClick={() => navigate('/signup')}>
                    Sign Up
                  </Button>
                </div>
              )}
            </Col>
          </Row>
        </Container>
      </header>
  );
};

export default Header;
