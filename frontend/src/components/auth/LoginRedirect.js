import React, { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import Login from './Login';

const LoginRedirect = () => {
  const { currentUser } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) {
      // Redirect based on user role
      switch (currentUser.role) {
        case 'CUSTOMER':
          navigate('/restaurant-selection');
          break;
        case 'COURIER':
          navigate('/courier-dashboard');
          break;
        case 'RESTAURANT_OWNER':
          navigate('/menu-management');
          break;
        case 'ADMIN':
          navigate('/admin-dashboard');
          break;
        default:
          navigate('/admin-dashboard');
      }
    }
  }, [currentUser, navigate]);

  // If no user is logged in, render the Login component
  return <Login />;
};

export default LoginRedirect; 