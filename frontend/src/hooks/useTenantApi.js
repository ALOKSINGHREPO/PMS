import { useState, useEffect, useCallback } from 'react';
import apiService from '../services/apiService';
import { useTenantContext } from '../utils/tenantUtils';

// Custom hook for API calls with tenant context
export const useTenantApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  try {
    const { tenantId, branchId } = useTenantContext();
  } catch (e) {
    // User not authenticated
    return {
      loading: false,
      error: 'User not authenticated',
      executeApiCall: async () => {
        throw new Error('User not authenticated');
      }
    };
  }

  const executeApiCall = useCallback(async (apiCall, ...args) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await apiCall(...args);
      return result;
    } catch (err) {
      setError(err.message || 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    executeApiCall
  };
};

// Specific hooks for different API calls
export const useFuelSales = () => {
  const { loading, error, executeApiCall } = useTenantApi();
  const [sales, setSales] = useState([]);

  const fetchSales = useCallback(async () => {
    const result = await executeApiCall(apiService.getFuelSales);
    setSales(result);
  }, [executeApiCall]);

  const recordSale = useCallback(async (saleData) => {
    const result = await executeApiCall(apiService.recordFuelSale, saleData);
    setSales(prev => [...prev, result]);
    return result;
  }, [executeApiCall]);

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

  return {
    sales,
    loading,
    error,
    fetchSales,
    recordSale
  };
};

export const useExpenses = () => {
  const { loading, error, executeApiCall } = useTenantApi();
  const [expenses, setExpenses] = useState([]);

  const fetchExpenses = useCallback(async () => {
    const result = await executeApiCall(apiService.getExpenses);
    setExpenses(result);
  }, [executeApiCall]);

  const recordExpense = useCallback(async (expenseData) => {
    const result = await executeApiCall(apiService.recordExpense, expenseData);
    setExpenses(prev => [...prev, result]);
    return result;
  }, [executeApiCall]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  return {
    expenses,
    loading,
    error,
    fetchExpenses,
    recordExpense
  };
};

export const useCashRegister = () => {
  const { loading, error, executeApiCall } = useTenantApi();
  const [cashRegister, setCashRegister] = useState(null);

  const fetchCashRegister = useCallback(async () => {
    const result = await executeApiCall(apiService.getCashRegister);
    setCashRegister(result);
  }, [executeApiCall]);

  const updateCashRegister = useCallback(async (data) => {
    const result = await executeApiCall(apiService.updateCashRegister, data);
    setCashRegister(result);
    return result;
  }, [executeApiCall]);

  useEffect(() => {
    fetchCashRegister();
  }, [fetchCashRegister]);

  return {
    cashRegister,
    loading,
    error,
    fetchCashRegister,
    updateCashRegister
  };
};
