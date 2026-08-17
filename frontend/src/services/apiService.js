import { PMS_BL_URL } from 'Constant';
import { useTenantContext } from '../utils/tenantUtils';

// Enhanced API service with tenant context
class ApiService {
  constructor() {
    this.baseURL = PMS_BL_URL;
  }

  // Get auth headers with token
  getAuthHeaders() {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  }

  // Enhanced fetch with tenant context
  async fetchWithTenant(endpoint, options = {}) {
    try {
      const { tenantId, branchId } = useTenantContext();
      
      // Add tenant headers
      const headers = {
        ...this.getAuthHeaders(),
        'X-Tenant-ID': tenantId.toString(),
        'X-Branch-ID': branchId.toString(),
        ...options.headers
      };

      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API call failed:', error);
      throw error;
    }
  }

  // GET request with tenant context
  async get(endpoint) {
    return this.fetchWithTenant(endpoint, { method: 'GET' });
  }

  // POST request with tenant context
  async post(endpoint, data) {
    return this.fetchWithTenant(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // PUT request with tenant context
  async put(endpoint, data) {
    return this.fetchWithTenant(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  // DELETE request with tenant context
  async delete(endpoint) {
    return this.fetchWithTenant(endpoint, { method: 'DELETE' });
  }

  // Fuel Sales API
  async getFuelSales() {
    return this.get('/api/fuel-sales');
  }

  async recordFuelSale(saleData) {
    return this.post('/api/fuel-sales', saleData);
  }

  async getFuelSalesByBranch(branchId) {
    return this.get(`/api/fuel-sales/branch/${branchId}`);
  }

  async getFuelSalesByDateRange(fromDate, toDate) {
    return this.get(`/api/fuel-sales/date-range?from=${fromDate}&to=${toDate}`);
  }

  // Product Sales API
  async getProductSales() {
    return this.get('/api/product-sales');
  }

  async recordProductSale(saleData) {
    return this.post('/api/product-sales', saleData);
  }

  // Expense API
  async getExpenses() {
    return this.get('/api/expenses');
  }

  async recordExpense(expenseData) {
    return this.post('/api/expenses', expenseData);
  }

  // Cash Register API
  async getCashRegister() {
    return this.get('/api/cash-register');
  }

  async updateCashRegister(data) {
    return this.put('/api/cash-register', data);
  }

  // Reports API
  async getSalesReport(fromDate, toDate) {
    return this.get(`/api/reports/sales?from=${fromDate}&to=${toDate}`);
  }

  async getInventoryReport() {
    return this.get('/api/reports/inventory');
  }
}

export default new ApiService();
