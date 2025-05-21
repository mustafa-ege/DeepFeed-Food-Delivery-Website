import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => { // ✅
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const response = await axios.post('/api/auth/login', { username, password });

      if (response.data.success) {
        localStorage.setItem('user', JSON.stringify(response.data));
        setCurrentUser(response.data);
        return { success: true };
      } else {
        // Check if the registration is pending approval
        if (response.data.pendingApproval) {
          return { 
            success: false, 
            message: response.data.message,
            pendingApproval: true 
          };
        }
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  };

  const signup = async (userData) => {
    try {
      const response = await axios.post('/api/auth/signup', userData);

      if (response.data) {
        // For non-customer roles, show pending approval message instead of auto-login
        if (userData.role !== 'CUSTOMER') {
          return { 
            success: true, 
            message: 'Registration successful! Your account is pending approval by an administrator.',
            pendingApproval: true
          };
        }
        
        // For customers, proceed with auto-login
        localStorage.setItem('user', JSON.stringify(response.data));
        setCurrentUser(response.data);
        return { success: true };
      }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Registration failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  const loginAsDefault = async (role) => {
    try {
      const route = `/api/auth/login/default-${role.toLowerCase().replace('_', '-')}`;
      const response = await axios.post(route);

      if (response.data.success) {
        localStorage.setItem('user', JSON.stringify(response.data));
        setCurrentUser(response.data);
        return { success: true };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Default login failed' };
    }
  };

  const hasRole = (requiredRole) => {
    if (!currentUser) return false;
    return currentUser.role === requiredRole;
  };

  // Add a method to check if the user is banned
  const checkUserBanStatus = async () => {
    if (!currentUser?.userId) return false;
    
    try {
      const response = await axios.get(`/api/users/${currentUser.userId}`);
      const userData = response.data;
      
      if (userData.banned) {
        // User is banned, log them out
        let banMessage = "Your account has been banned";
        
        if (userData.banReason) {
          banMessage += `. Reason: ${userData.banReason}`;
        }
        
        if (userData.bannedUntil) {
          const banEndDate = new Date(userData.bannedUntil);
          const now = new Date();
          
          if (banEndDate > now) {
            banMessage += `. Ban will expire on ${banEndDate.toLocaleDateString()}`;
          } else {
            // Ban expired, but user still marked as banned - should be handled on server
            // For user experience, we'll just log them out anyway
          }
        }
        
        logout();
        return true;
      }
      
      return false;
    } catch (error) {
      console.error("Error checking ban status:", error);
      return false;
    }
  };
  
  // Hook to check ban status periodically
  useEffect(() => {
    if (currentUser) {
      // Check once when user loads
      checkUserBanStatus();
      
      // Then check periodically (every 5 minutes)
      const banCheckInterval = setInterval(() => {
        checkUserBanStatus();
      }, 5 * 60 * 1000);
      
      return () => clearInterval(banCheckInterval);
    }
  }, [currentUser]);

  return (
      <AuthContext.Provider value={{
        currentUser,
        login,
        signup,
        logout,
        loginAsDefault,
        hasRole,
        loading,
        checkUserBanStatus
      }}>
        {children}
      </AuthContext.Provider>
  );
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};