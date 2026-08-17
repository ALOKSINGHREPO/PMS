import React, { createContext, useContext, useState, useEffect } from 'react';
import { PMS_BL_URL } from '../Constant';

const SystemPropertiesContext = createContext();

export const useSystemProperties = () => {
  const context = useContext(SystemPropertiesContext);
  if (!context) {
    throw new Error('useSystemProperties must be used within a SystemPropertiesProvider');
  }
  return context;
};

export const SystemPropertiesProvider = ({ children }) => {
  const [properties, setProperties] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load system properties on component mount
  useEffect(() => {
    loadSystemProperties();
  }, []);

  const loadSystemProperties = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load all properties as key-value map
      const response = await fetch(`${PMS_BL_URL}/api/system-properties/map`);
      
      if (!response.ok) {
        throw new Error(`Failed to load system properties: ${response.status}`);
      }

      const data = await response.json();
      setProperties(data);
    } catch (err) {
      console.error('Error loading system properties:', err);
      setError(err.message);
      
      // Set default fallback values
      setProperties({
        'security.auto_lock_minutes': '15',
        'security.failed_attempts_limit': '3',
        'security.password_min_length': '6',
        'security.session_timeout_hours': '8',
        'app.name': 'Petrol Pump Management System',
        'app.version': '1.0.0',
        'ui.items_per_page': '25',
        'ui.theme': 'light',
        'ui.language': 'en',
        'ui.date_format': 'dd/MM/yyyy',
        'business.fuel_price_decimal_places': '2',
        'business.tax_rate': '18.0',
        'business.low_stock_threshold': '100'
      });
    } finally {
      setLoading(false);
    }
  };

  // Update property value
  const updateProperty = async (key, value) => {
    try {
      const response = await fetch(`${PMS_BL_URL}/api/system-properties/bulk`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ [key]: value }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update property: ${response.status}`);
      }

      // Update local state
      setProperties(prev => ({
        ...prev,
        [key]: value
      }));

      return true;
    } catch (err) {
      console.error('Error updating property:', err);
      return false;
    }
  };

  // Update multiple properties
  const updateProperties = async (updates) => {
    try {
      const response = await fetch(`${PMS_BL_URL}/api/system-properties/bulk`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error(`Failed to update properties: ${response.status}`);
      }

      // Update local state
      setProperties(prev => ({
        ...prev,
        ...updates
      }));

      return true;
    } catch (err) {
      console.error('Error updating properties:', err);
      return false;
    }
  };

  // Get property value with type conversion
  const getString = (key, defaultValue = '') => {
    return properties[key] || defaultValue;
  };

  const getInt = (key, defaultValue = 0) => {
    const value = properties[key];
    if (value === undefined || value === null) return defaultValue;
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? defaultValue : parsed;
  };

  const getFloat = (key, defaultValue = 0) => {
    const value = properties[key];
    if (value === undefined || value === null) return defaultValue;
    const parsed = parseFloat(value);
    return isNaN(parsed) ? defaultValue : parsed;
  };

  const getBoolean = (key, defaultValue = false) => {
    const value = properties[key];
    if (value === undefined || value === null) return defaultValue;
    return value === 'true' || value === true;
  };

  // Get properties by category
  const getSecurityProperties = () => {
    return {
      autoLockMinutes: getInt('security.auto_lock_minutes', 15),
      failedAttemptsLimit: getInt('security.failed_attempts_limit', 3),
      passwordMinLength: getInt('security.password_min_length', 6),
      sessionTimeoutHours: getInt('security.session_timeout_hours', 8),
    };
  };

  const getUIProperties = () => {
    return {
      itemsPerPage: getInt('ui.items_per_page', 25),
      theme: getString('ui.theme', 'light'),
      language: getString('ui.language', 'en'),
      dateFormat: getString('ui.date_format', 'dd/MM/yyyy'),
    };
  };

  const getAppProperties = () => {
    return {
      name: getString('app.name', 'Petrol Pump Management System'),
      version: getString('app.version', '1.0.0'),
      companyName: getString('app.company_name', 'Your Company Name'),
      defaultCurrency: getString('app.default_currency', 'INR'),
    };
  };

  const getBusinessProperties = () => {
    return {
      fuelPriceDecimalPlaces: getInt('business.fuel_price_decimal_places', 2),
      taxRate: getFloat('business.tax_rate', 18.0),
      lowStockThreshold: getInt('business.low_stock_threshold', 100),
    };
  };

  const value = {
    properties,
    loading,
    error,
    loadSystemProperties,
    updateProperty,
    updateProperties,
    getString,
    getInt,
    getFloat,
    getBoolean,
    getSecurityProperties,
    getUIProperties,
    getAppProperties,
    getBusinessProperties,
  };

  return (
    <SystemPropertiesContext.Provider value={value}>
      {children}
    </SystemPropertiesContext.Provider>
  );
};

export default SystemPropertiesContext;
