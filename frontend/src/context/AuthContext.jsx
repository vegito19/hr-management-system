import React, { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../api/services/authService';
import { tokenStorage } from '../utils/storage';

export const AuthContext = createContext(null);

/**
 * AuthProvider Component
 * 
 * Manages authentication state and provides auth methods to the app.
 * Handles token storage, user session, and automatic token refresh.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  /**
   * Initialize auth state from storage
   */
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const storedUser = tokenStorage.getUser();
        const token = tokenStorage.getAccessToken();

        if (storedUser && token && !tokenStorage.isTokenExpired()) {
          setUser(storedUser);
          setIsAuthenticated(true);
        } else {
          // Clear invalid tokens
          tokenStorage.clearTokens();
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        tokenStorage.clearTokens();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * Login user
   */
  const login = useCallback(async (email, password) => {
    try {
      const data = await authService.login(email, password);

      // Store tokens and user data
      tokenStorage.setTokens({
        access: data.access,
        refresh: data.refresh,
        user: data.user,
      });

      setUser(data.user);
      setIsAuthenticated(true);

      return data.user;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }, []);

  /**
   * Register new user
   */
  const register = useCallback(async (userData) => {
    try {
      const data = await authService.register(userData);
      return data;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }, []);

  /**
   * Logout user
   */
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear tokens and state regardless of API call result
      tokenStorage.clearTokens();
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  /**
   * Check if user has specific role
   */
  const hasRole = useCallback(
    (role) => {
      return user?.role === role;
    },
    [user]
  );

  /**
   * Check if user is admin
   */
  const isAdmin = useCallback(() => {
    return user?.role === 'ADMIN';
  }, [user]);

  /**
   * Update user data
   */
  const updateUser = useCallback((updatedData) => {
    setUser((prevUser) => {
      const newUser = { ...prevUser, ...updatedData };
      tokenStorage.setUser(newUser);
      return newUser;
    });
  }, []);

  /**
   * Refresh access token
   */
  const refreshToken = useCallback(async () => {
    try {
      const refreshToken = tokenStorage.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      // This will be handled by axios interceptor
      // Just validate we have the token
      return true;
    } catch (error) {
      console.error('Token refresh error:', error);
      await logout();
      return false;
    }
  }, [logout]);

  /**
   * Check if token needs refresh
   */
  useEffect(() => {
    if (!isAuthenticated) return;

    // Check token expiry every minute
    const interval = setInterval(() => {
      if (tokenStorage.isTokenExpired()) {
        refreshToken();
      }
    }, 60000); // 1 minute

    return () => clearInterval(interval);
  }, [isAuthenticated, refreshToken]);

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    hasRole,
    isAdmin,
    updateUser,
    refreshToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
