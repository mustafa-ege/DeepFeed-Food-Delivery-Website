import React, { useState, useContext } from 'react';
import { Form, Button, Alert, Card, Container, Row, Col } from 'react-bootstrap';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, loginAsDefault } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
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
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={6}>
          <Card>
            <Card.Header as="h5" className="text-center">Login</Card.Header>
            <Card.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="formUsername">
                  <Form.Label>Username</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </Form.Group>
                
                <Form.Group className="mb-3" controlId="formPassword">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </Form.Group>
                
                <div className="d-grid gap-2">
                  <Button variant="primary" type="submit" disabled={isLoading}>
                    {isLoading ? 'Logging in...' : 'Login'}
                  </Button>
                </div>
              </Form>
              
              <hr />
              
              <h6 className="text-center mb-3">Or login as:</h6>
              <div className="d-grid gap-2">
                <Button variant="outline-primary" onClick={() => handleDefaultLogin('CUSTOMER')} disabled={isLoading}>
                  Default Customer
                </Button>
                <Button variant="outline-success" onClick={() => handleDefaultLogin('RESTAURANT_OWNER')} disabled={isLoading}>
                  Default Restaurant Owner
                </Button>
                <Button variant="outline-info" onClick={() => handleDefaultLogin('COURIER')} disabled={isLoading}>
                  Default Courier
                </Button>
                <Button variant="outline-dark" onClick={() => handleDefaultLogin('ADMIN')} disabled={isLoading}>
                  Default Admin
                </Button>
              </div>
              
              <div className="text-center mt-3">
                <p>
                  Don't have an account?{' '}
                  <Button variant="link" className="p-0" onClick={() => navigate('/signup')}>
                    Sign Up
                  </Button>
                </p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Login; 