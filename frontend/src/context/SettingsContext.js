import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

export const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    siteName: 'DeepFeed',
    contactEmail: 'admin@deepfeed.com',
    supportPhone: '+1 (555) 123-4567',
    deliveryFee: '4.99',
    minOrderAmount: '10.00',
    maintenanceMode: false,
    ratingTimeWindow: '24',
    refundTimeWindow: '60'
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load settings from backend when component mounts
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      // In a real application, this would call the API to get settings
      // const response = await axios.get('/api/settings');
      // setSettings(response.data);
      
      // For now, we just use the default settings
      setLoading(false);
    } catch (err) {
      console.error('Error fetching settings:', err);
      setError('Failed to load application settings');
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings) => {
    setLoading(true);
    setError(null);
    try {
      // In a real application, this would call the API to update settings
      // const response = await axios.post('/api/settings', newSettings);
      // setSettings(response.data);
      
      // For now, we just update the local state
      setSettings(newSettings);
      setLoading(false);
      return true;
    } catch (err) {
      console.error('Error updating settings:', err);
      setError('Failed to update application settings');
      setLoading(false);
      return false;
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        loading,
        error,
        updateSettings,
        fetchSettings
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export default SettingsContext; 