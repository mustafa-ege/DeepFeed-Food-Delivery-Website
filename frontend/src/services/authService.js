// API Base URL for authentication endpoints
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

// Password Reset API calls
export const requestPasswordReset = async (username, email) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Failed to request password reset');
        }
        return data;
    } catch (error) {
        throw new Error(error.message || 'An error occurred while requesting password reset');
    }
};

export const validateResetToken = async (token) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/validate-reset-token/${token}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });
        return await response.json();
    } catch (error) {
        console.error('Error validating reset token:', error);
        throw error;
    }
};

export const resetPassword = async (token, newPassword, confirmPassword) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ token, newPassword, confirmPassword }),
        });
        return await response.json();
    } catch (error) {
        console.error('Error resetting password:', error);
        throw error;
    }
}; 