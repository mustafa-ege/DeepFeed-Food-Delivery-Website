import React, { useState, useContext } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaLock, FaSignInAlt } from 'react-icons/fa';
import '../../styles/auth.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [pendingApproval, setPendingApproval] = useState(false);
  
  const { login, loginAsDefault } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setPendingApproval(false);
    setIsLoading(true);
    
    try {
      const result = await login(username, password);
      if (result.success) {
        // Redirect based on user role
        switch (result.role) {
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
      } else {
        // Check if registration is pending approval
        if (result.pendingApproval) {
          setPendingApproval(true);
        }
        setError(result.message);
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDefaultLogin = async (role) => {
    setError('');
    setPendingApproval(false);
    setIsLoading(true);
    
    try {
      const result = await loginAsDefault(role);
      if (result.success) {
        // Redirect based on user role
        switch (result.role) {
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
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError(`Default ${role} login failed. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="auth-container">
      <div className="auth-card auth-card-split">
        <div className="auth-card-left">
          <div className="auth-brand">
            <h2>Welcome to DeepFeed</h2>
            <p>Sign in to continue</p>
          </div>
        </div>
        <div className="auth-card-right">
          {error && (
            <Alert variant={pendingApproval ? "info" : "danger"} className="auth-alert">
              {error}
            </Alert>
          )}
          <Form onSubmit={handleSubmit} className="auth-form">
            <Form.Group className="mb-3">
              <Form.Label>
                <FaUser className="me-2" /> Username
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="auth-input"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>
                <FaLock className="me-2" /> Password
              </Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="auth-input"
              />
              <div className="text-end mt-1">
                <Button 
                  variant="link" 
                  className="auth-link p-0" 
                  onClick={() => navigate('/forgot-password')}
                >
                  Forgot Password?
                </Button>
              </div>
            </Form.Group>
            <div className="d-grid gap-2 mb-2">
              <Button 
                variant="primary" 
                type="submit" 
                disabled={isLoading}
                className="auth-submit-btn"
              >
                {isLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Signing in...
                  </>
                ) : (
                  <>
                    <FaSignInAlt className="me-2" /> Sign In
                  </>
                )}
              </Button>
            </div>
          </Form>
          <div className="auth-divider"><span>or</span></div>
          <div className="default-login-section">
            <div className="d-grid gap-2 mb-2">
              <Button variant="outline-primary" onClick={() => handleDefaultLogin('CUSTOMER')} disabled={isLoading} className="default-login-btn">Customer Demo</Button>
              <Button variant="outline-success" onClick={() => handleDefaultLogin('RESTAURANT_OWNER')} disabled={isLoading} className="default-login-btn">Restaurant Owner Demo</Button>
              <Button variant="outline-info" onClick={() => handleDefaultLogin('COURIER')} disabled={isLoading} className="default-login-btn">Courier Demo</Button>
              <Button variant="outline-dark" onClick={() => handleDefaultLogin('ADMIN')} disabled={isLoading} className="default-login-btn">Admin Demo</Button>
            </div>
          </div>
          <div className="text-center mt-2">
            <p className="mb-0">
              Don't have an account?{' '}
              <Button variant="link" className="auth-link p-0" onClick={() => navigate('/signup')}>
                Create Account
              </Button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;