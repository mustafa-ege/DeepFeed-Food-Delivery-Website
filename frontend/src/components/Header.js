import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { useCart } from './CartContext';
import './Header.css';

const Header = () => {
  const location = useLocation();
  const { cart, toggleCart } = useCart();

  // Only show cart button on restaurant pages and order pages
  const showCartButton = location.pathname.includes('/restaurant/') ||
      location.pathname.includes('/order');

  const totalItemsInCart = cart?.cartItems?.reduce(
      (total, item) => total + item.quantity,
      0
  ) || 0;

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
              <div className="nav-links">
                <Link
                    to="/"
                    className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
                >
                  Dashboard
                </Link>
                <Link
                    to="/menu-management"
                    className={`nav-link ${location.pathname === '/menu-management' ? 'active' : ''}`}
                >
                  Menu
                </Link>
              </div>
            </Col>
            <Col md="auto">
              {showCartButton && (
                  <Button
                      className="cart-button"
                      variant="outline-primary"
                      onClick={toggleCart}
                  >
                    <i className="bi bi-cart"></i> Cart
                    {totalItemsInCart > 0 && (
                        <span className="cart-counter">{totalItemsInCart}</span>
                    )}
                  </Button>
              )}
              <div className="user-info ml-3">
                <span className="restaurant-name">Default User</span>
              </div>
            </Col>
          </Row>
        </Container>
      </header>
  );
};

export default Header;