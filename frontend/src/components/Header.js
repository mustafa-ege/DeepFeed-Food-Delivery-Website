import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Container, Row, Col, Button, NavDropdown } from 'react-bootstrap';
import { useCart } from '../context/CartContext';
// import '../styles/Header.css'; // Uncomment if needed

const Header = () => {
  const location = useLocation();
  const { cart, toggleCart } = useCart();

  const showCartButton =
      location.pathname.includes('/restaurant/') ||
      location.pathname.includes('/order');

  const totalItemsInCart =
      cart?.cartItems?.reduce((total, item) => total + item.quantity, 0) || 0;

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
                <Link
                    to="/"
                    className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
                >
                  Dashboard
                </Link>
                <Link
                    to="/menu-management"
                    className={`nav-link ${
                        location.pathname === '/menu-management' ? 'active' : ''
                    }`}
                >
                  Menu
                </Link>
                <Link
                    to="/courier-dashboard"
                    className={`nav-link ${
                        location.pathname === '/courier-dashboard' ? 'active' : ''
                    }`}
                >
                  Courier
                </Link>
                <NavDropdown title="Admin" id="admin-nav-dropdown">
                  <NavDropdown.Item as={Link} to="/admin/courier-management">
                    Courier Management
                  </NavDropdown.Item>
                </NavDropdown>
              </div>
            </Col>

            <Col md="auto" className="d-flex align-items-center gap-3">
              {showCartButton && (
                  <Button variant="outline-primary" onClick={toggleCart}>
                    🛒 Cart
                    {totalItemsInCart > 0 && (
                        <span className="cart-counter ms-2">{totalItemsInCart}</span>
                    )}
                  </Button>
              )}
              <div className="user-info">
                <span className="restaurant-name">Default User</span>
              </div>
            </Col>
          </Row>
        </Container>
      </header>
  );
};

export default Header;
