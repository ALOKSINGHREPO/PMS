import { useState, useEffect } from 'react';
import axios from 'axios';
import { PMS_BL_URL } from 'Constant';

export const useSystemProperties = () => {
  const [properties, setProperties] = useState({
    itemsPerPage: 10,
    theme: 'light',
    language: 'en',
    dateFormat: 'dd/MM/yyyy',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUIProperties();
  }, []);

  const fetchUIProperties = async () => {
    try {
      const response = await axios.get(`${PMS_BL_URL}/api/system-properties/ui`);
      setProperties(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching system properties:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  return { properties, loading, error, refetch: fetchUIProperties };
};
