import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { validateResetToken, resetPassword } from '../../services/authService';
import '../../styles/auth.css';
import { Form, Button, Alert } from 'react-bootstrap';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');

    const [formData, setFormData] = useState({
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [tokenValid, setTokenValid] = useState(false);
    const [validating, setValidating] = useState(true);

    useEffect(() => {
        const validateToken = async () => {
            if (!token) {
                setError('Invalid reset link');
                setValidating(false);
                return;
            }

            try {
                const response = await validateResetToken(token);
                setTokenValid(response.success);
                if (!response.success) {
                    setError(response.message || 'Invalid or expired reset link');
                }
            } catch (err) {
                setError('Failed to validate reset link');
            } finally {
                setValidating(false);
            }
        };

        validateToken();
    }, [token]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (formData.newPassword !== formData.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        try {
            const response = await resetPassword(token, formData.newPassword, formData.confirmPassword);
            if (response.success) {
                setSuccess(true);
                // Redirect to login after 3 seconds
                setTimeout(() => navigate('/login'), 3000);
            } else {
                setError(response.message || 'Failed to reset password');
            }
        } catch (err) {
            setError('An error occurred. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    if (validating) {
        return (
            <div className="auth-container">
                <div className="auth-box">
                    <h2>Validating Reset Link</h2>
                    <p>Please wait while we validate your reset link...</p>
                </div>
            </div>
        );
    }

    if (!tokenValid) {
        return (
            <div className="auth-container">
                <div className="auth-box">
                    <h2>Invalid Reset Link</h2>
                    <p>{error}</p>
                    <button 
                        className="auth-button"
                        onClick={() => navigate('/forgot-password')}
                    >
                        Request New Reset Link
                    </button>
                </div>
            </div>
        );
    }

    if (success) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f7f7' }}>
                <div style={{ background: '#fff', borderRadius: 18, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: '2.5rem 2.5rem 2rem 2.5rem', maxWidth: 400, width: '100%' }}>
                    <h2 style={{ fontWeight: 700, fontSize: 28, marginBottom: 12 }}>Password Reset Successful</h2>
                    <p style={{ color: '#555', fontSize: 16, marginBottom: 24 }}>Your password has been reset. You can now log in with your new password.</p>
                    <Button 
                        style={{ background: '#4caf50', border: 'none', borderRadius: 8, padding: '10px 0', width: '100%', fontWeight: 600, fontSize: 16 }}
                        onClick={() => navigate('/login')}
                    >
                        Go to Login
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f7f7' }}>
            <div style={{ background: '#fff', borderRadius: 18, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: '2.5rem 2.5rem 2rem 2.5rem', maxWidth: 400, width: '100%' }}>
                <h2 style={{ fontWeight: 700, fontSize: 28, marginBottom: 8, textAlign: 'center' }}>Reset Password</h2>
                <p style={{ color: '#555', fontSize: 16, marginBottom: 24, textAlign: 'center' }}>Please enter your new password.</p>
                {error && <Alert variant="danger" style={{ fontSize: 15, marginBottom: 18 }}>{error}</Alert>}
                {tokenValid === false && (
                    <Alert variant="danger" style={{ fontSize: 15, marginBottom: 18 }}>This password reset link is invalid or has expired.</Alert>
                )}
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label style={{ fontWeight: 600, fontSize: 15 }}>New Password</Form.Label>
                        <Form.Control
                            type="password"
                            name="newPassword"
                            value={formData.newPassword}
                            onChange={handleChange}
                            required
                            minLength={6}
                            placeholder="Enter new password"
                            style={{ borderRadius: 8, fontSize: 15, padding: '10px 12px', marginBottom: 8, border: '1px solid #d0d7de' }}
                        />
                        <div style={{ fontSize: 14, color: '#888', marginTop: 4, background: '#f7f7f7', borderRadius: 6, padding: '4px 10px', display: 'inline-block', marginBottom: 0 }}>
                            Password must be at least 6 characters long
                        </div>
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label style={{ fontWeight: 600, fontSize: 15 }}>Confirm Password</Form.Label>
                        <Form.Control
                            type="password"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                            minLength={6}
                            placeholder="Confirm new password"
                            style={{ borderRadius: 8, fontSize: 15, padding: '10px 12px', marginBottom: 8, border: '1px solid #d0d7de' }}
                        />
                    </Form.Group>
                    <Button 
                        type="submit" 
                        style={{ background: '#4caf50', border: 'none', borderRadius: 8, padding: '12px 0', width: '100%', fontWeight: 600, fontSize: 16, marginTop: 8 }}
                        disabled={loading}
                    >
                        {loading ? 'Resetting...' : 'Reset Password'}
                    </Button>
                </Form>
                <div style={{ textAlign: 'center', marginTop: 24 }}>
                    <Button 
                        variant="link" 
                        style={{ color: '#388e3c', fontWeight: 600, fontSize: 15, textDecoration: 'underline', padding: 0 }}
                        onClick={() => navigate('/login')}
                    >
                        Back to Login
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword; 