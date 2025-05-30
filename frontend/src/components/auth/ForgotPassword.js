import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { requestPasswordReset } from '../../services/authService';
import '../../styles/auth.css';
import { Form, Button, Alert } from 'react-bootstrap';

const ForgotPassword = () => {
    const [formData, setFormData] = useState({ username: '', email: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess(false);
        setLoading(true);

        try {
            const response = await requestPasswordReset(formData.username, formData.email);
            if (response.success) {
                setSuccess(true);
                setFormData({ username: '', email: '' });
            } else {
                setError(response.message);
            }
        } catch (err) {
            setError(err.message || 'An error occurred while requesting password reset');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f7f7' }}>
                <div style={{ background: '#fff', borderRadius: 18, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: '2.5rem 2.5rem 2rem 2.5rem', maxWidth: 400, width: '100%', textAlign: 'center' }}>
                    <h2 style={{ fontWeight: 700, fontSize: 28, marginBottom: 12 }}>Check Your Email</h2>
                    <p style={{ color: '#555', fontSize: 16, marginBottom: 24 }}>If an account exists with this email address, you will receive a password reset link.</p>
                    <Button 
                        style={{ background: '#4caf50', border: 'none', borderRadius: 8, padding: '10px 0', width: '100%', fontWeight: 600, fontSize: 16 }}
                        onClick={() => navigate('/login')}
                    >
                        Return to Login
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f7f7' }}>
            <div style={{ background: '#fff', borderRadius: 18, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: '2.5rem 2.5rem 2rem 2.5rem', maxWidth: 400, width: '100%' }}>
                <h2 style={{ fontWeight: 700, fontSize: 28, marginBottom: 8, textAlign: 'center' }}>Reset Password</h2>
                <p style={{ color: '#555', fontSize: 16, marginBottom: 24, textAlign: 'center' }}>Enter your username and email to reset your password</p>
                {error && <Alert variant="danger" style={{ fontSize: 15, marginBottom: 18 }}>{error}</Alert>}
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label style={{ fontWeight: 600, fontSize: 15 }}>Username</Form.Label>
                        <Form.Control
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            required
                            minLength={3}
                            maxLength={50}
                            placeholder="Enter your username"
                            style={{ borderRadius: 8, fontSize: 15, padding: '10px 12px', marginBottom: 8, border: '1px solid #d0d7de' }}
                        />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label style={{ fontWeight: 600, fontSize: 15 }}>Email</Form.Label>
                        <Form.Control
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            placeholder="Enter your email"
                            style={{ borderRadius: 8, fontSize: 15, padding: '10px 12px', marginBottom: 8, border: '1px solid #d0d7de' }}
                        />
                    </Form.Group>
                    <Button 
                        type="submit" 
                        style={{ background: '#4caf50', border: 'none', borderRadius: 8, padding: '12px 0', width: '100%', fontWeight: 600, fontSize: 16, marginTop: 8 }}
                        disabled={loading}
                    >
                        {loading ? 'Sending...' : 'Reset Password'}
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

export default ForgotPassword; 