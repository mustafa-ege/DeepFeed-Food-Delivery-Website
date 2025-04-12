import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Container, Row, Col } from 'react-bootstrap';

const Header = () => {
  const location = useLocation();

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