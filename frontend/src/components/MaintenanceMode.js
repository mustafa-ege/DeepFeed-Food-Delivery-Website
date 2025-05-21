import React, { useContext } from 'react';
import { Container, Alert, Button, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const MaintenanceMode = () => {
  const { currentUser, hasRole } = useAuth();
  const isAdmin = currentUser && hasRole('ADMIN');
  const isLoggedIn = !!currentUser;

  return (
    <Container className="d-flex flex-column align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
      <div className="text-center" style={{ maxWidth: '600px' }}>
        <h1 className="mb-4">Site Maintenance</h1>
        
        <Alert variant="warning" className="mb-4">
          <i className="fas fa-tools me-2"></i>
          We're currently performing maintenance on our site. Please check back soon.
        </Alert>
        
        <p className="text-muted mb-4">
          Our team is working hard to improve your experience. We apologize for any inconvenience this may cause.
        </p>
        
        {isAdmin ? (
          <div className="mt-4">
            <Alert variant="info">
              You're seeing this page because maintenance mode is enabled. As an admin, you can continue to access the site.
            </Alert>
            <Button variant="primary" as={Link} to="/admin/settings">
              Go to Admin Settings
            </Button>
          </div>
        ) : (
          <div className="mt-4">
            {!isLoggedIn && (
              <div>
                <Alert variant="info">
                  Administrators can still access the site during maintenance.
                </Alert>
                <Row className="justify-content-center">
                  <Col xs={12} md={6}>
                    <Button variant="primary" as={Link} to="/login" className="w-100">
                      Admin Login
                    </Button>
                  </Col>
                </Row>
              </div>
            )}
          </div>
        )}
      </div>
    </Container>
  );
};

export default MaintenanceMode; 