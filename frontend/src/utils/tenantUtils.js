import { useAuth } from '../contexts/AuthContext.jsx';

// Hook to get tenant context for API calls
export const useTenantContext = () => {
  const { user } = useAuth();
  
  if (!user || !user.tenant) {
    throw new Error('User not authenticated or tenant information not available');
  }
  
  return {
    tenantId: user.tenantId,
    branchId: user.branchId,
    tenant: user.tenant
  };
};

// Utility to add tenant context to API requests
export const addTenantContext = (url, tenantId, branchId) => {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}tenantId=${tenantId}&branchId=${branchId}`;
};

// Utility to add tenant context to request headers
export const getTenantHeaders = (tenantId, branchId) => {
  return {
    'X-Tenant-ID': tenantId.toString(),
    'X-Branch-ID': branchId.toString()
  };
};

// Enhanced fetch with tenant context
export const tenantFetch = async (url, options = {}, tenantId, branchId) => {
  const enhancedUrl = addTenantContext(url, tenantId, branchId);
  const enhancedOptions = {
    ...options,
    headers: {
      ...options.headers,
      ...getTenantHeaders(tenantId, branchId)
    }
  };
  
  return fetch(enhancedUrl, enhancedOptions);
};
