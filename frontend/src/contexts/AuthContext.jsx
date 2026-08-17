import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { PMS_BL_URL } from '../Constant';
import { useSystemProperties } from './SystemPropertiesContext';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTime, setLockTime] = useState(null);
  const userRef = useRef(user);
  const isLockedRef = useRef(isLocked);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [branches, setBranches] = useState([]);
  
  // Get system properties
  const { getSecurityProperties } = useSystemProperties();
  const securityProps = getSecurityProperties();

  useEffect(() => {
    // Check if user is logged in on app start
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    const storedBranch = localStorage.getItem('selectedBranch');
    
    if (storedUser && token) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        // Don't restore selectedBranch yet - wait for branches to load
        // Fetch branches for the tenant first
        fetchBranches(token, userData.tenantId, storedBranch);
      } catch (error) {
        console.error('Error parsing user data:', error);
        logout();
      }
    }
    setLoading(false);
  }, []);

  const fetchBranches = async (token, tenantId, storedBranchJson = null) => {
    try {
      const response = await fetch(`${PMS_BL_URL}/api/branch/getAllBranch`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Branches API response:', data);
        const branchList = Array.isArray(data) ? data : (data?.content || []);
        console.log('Branches list:', branchList);
        setBranches(branchList);
        
        // Auto-select if only one branch exists and none selected
        if (branchList.length === 1) {
          const onlyBranch = branchList[0];
          setSelectedBranch(onlyBranch);
          localStorage.setItem('selectedBranch', JSON.stringify(onlyBranch));
        } else {
          // Restore selectedBranch only if it exists in the loaded branches
          if (storedBranchJson) {
            try {
              const storedBranch = JSON.parse(storedBranchJson);
              const branchExists = branchList.some(b => b.id === storedBranch.id);
              if (branchExists) {
                setSelectedBranch(storedBranch);
              } else {
                // Clear invalid selected branch
                localStorage.removeItem('selectedBranch');
              }
            } catch (e) {
              console.error('Error parsing stored branch:', e);
              localStorage.removeItem('selectedBranch');
            }
          }
        }
      } else {
        console.error('Failed to fetch branches:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', userData.token);
    if (userData.tenantId) {
      localStorage.setItem('tenantId', userData.tenantId);
    }
    // Fetch branches after login
    fetchBranches(userData.token, userData.tenantId);
  };

  const selectBranch = (branch) => {
    setSelectedBranch(branch);
    localStorage.setItem('selectedBranch', JSON.stringify(branch));
  };

  const logout = async () => {
    const token = localStorage.getItem('token');
    
    // Call backend logout API
    if (token) {
      try {
        await fetch(`${PMS_BL_URL}/api/auth/logout?token=${token}`, {
          method: 'POST',
        });
      } catch (error) {
        console.error('Logout API call failed:', error);
      }
    }
    
    // Clear local storage and state
    setUser(null);
    setSelectedBranch(null);
    setBranches([]);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('tenantId');
    localStorage.removeItem('selectedBranch');
  };

  const isAuthenticated = () => {
    return !!user && !!localStorage.getItem('token');
  };

  const hasRole = (role) => {
    return user && user.role === role;
  };

  // Lock screen functionality
  const inactivityTimerRef = useRef(null);
  const autoLockMinutesRef = useRef(securityProps.autoLockMinutes);
  const lockScreenRef = useRef(null);

  const clearInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
  }, []);

  const lockScreen = useCallback(() => {
    setIsLocked(true);
    setLockTime(new Date());
    setFailedAttempts(0);
    clearInactivityTimer();
  }, [clearInactivityTimer]);

  // Keep refs in sync with the latest state
  useEffect(() => { userRef.current = user; }, [user]);
  useEffect(() => { isLockedRef.current = isLocked; }, [isLocked]);
  useEffect(() => { autoLockMinutesRef.current = securityProps.autoLockMinutes; }, [securityProps.autoLockMinutes]);
  useEffect(() => { lockScreenRef.current = lockScreen; }, [lockScreen]);

  const resetInactivityTimer = useCallback(() => {
    clearInactivityTimer();
    inactivityTimerRef.current = setTimeout(() => {
      if (!isLockedRef.current && userRef.current) {
        lockScreenRef.current();
      }
    }, autoLockMinutesRef.current * 60 * 1000);
  }, [clearInactivityTimer]);

  const unlockScreen = async (password) => {
    if (!userRef.current) return false;

    try {
      // Verify current user's password
      const response = await fetch(`${PMS_BL_URL}/api/auth/verify-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          username: userRef.current.username,
          password: password
        }),
      });

      if (response.ok) {
        setIsLocked(false);
        setLockTime(null);
        setFailedAttempts(0);
        resetInactivityTimer();
        return true;
      } else {
        setFailedAttempts(prev => prev + 1);
        if (failedAttempts >= securityProps.failedAttemptsLimit - 1) {
          // Lock out after configured failed attempts
          logout();
        }
        return false;
      }
    } catch (error) {
      console.error('Unlock error:', error);
      setFailedAttempts(prev => prev + 1);
      return false;
    }
  };

  // Auto-lock on user inactivity
  useEffect(() => {
    if (user && !isLocked) {
      resetInactivityTimer();
    }

    return () => {
      clearInactivityTimer();
    };
  }, [user, isLocked, resetInactivityTimer]);

  // Activity listeners
  useEffect(() => {
    const handleActivity = () => {
      if (userRef.current && !isLockedRef.current) {
        resetInactivityTimer();
      }
    };

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('click', handleActivity);
    window.addEventListener('scroll', handleActivity);

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('scroll', handleActivity);
    };
  }, [resetInactivityTimer]);

  const value = {
    user,
    login,
    logout,
    isAuthenticated,
    hasRole,
    loading,
    isLocked,
    lockScreen,
    unlockScreen,
    lockTime,
    failedAttempts,
    selectedBranch,
    selectBranch,
    branches,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
