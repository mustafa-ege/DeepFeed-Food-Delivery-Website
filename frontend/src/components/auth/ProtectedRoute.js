import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { SettingsContext } from '../../context/SettingsContext';
import { Alert, Spinner } from 'react-bootstrap';

const ProtectedRoute = ({ element, allowedRoles }) => {
  const { currentUser, loading, hasRole } = useContext(AuthContext);
  const { settings } = useContext(SettingsContext);
  
  // Show loading spinner while checking auth state
  if (loading) {
    return (
      <div className="text-center p-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }
  
  // If no user is logged in, redirect to login
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  
  // Check for maintenance mode - only show site if user is admin or maintenance mode is off
  if (settings?.maintenanceMode && !hasRole('ADMIN')) {
    return <Navigate to="/maintenance" replace />;
  }
  
  // If allowedRoles is provided, check if the current user has one of the allowed roles
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return (
      <div className="container mt-5">
        <Alert variant="danger">
          <Alert.Heading>Access Denied</Alert.Heading>
          <p>
            You don't have permission to access this page. This page is only available for
            {' '}{allowedRoles.map(role => role.toLowerCase().replace('_', ' ')).join(', ')} users.
          </p>
        </Alert>
      </div>
    );
  }
  
  // If user is logged in and has required role (if specified), render the protected component
  return element;
};

export default ProtectedRoute; 