/**
 * Authentication Context
 * Manages user authentication state and provides auth functions
 */
import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, employeeAPI } from '../utils/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const userResponse = await authAPI.getCurrentUser();
        setUser(userResponse.data);
        
        // Try to get employee profile
        try {
          const employeeResponse = await employeeAPI.getMe();
          setEmployee(employeeResponse.data);
        } catch (error) {
          // User might not have employee profile
          console.log('No employee profile found');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        logout();
      }
    }
    setLoading(false);
  };

  const login = async (username, password) => {
    try {
      const response = await authAPI.login({ username, password });
      const { access, refresh } = response.data;
      
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      
      await checkAuth();
      navigate('/dashboard');
      return { success: true };
    } catch (error) {
      console.error('Login failed:', error);
      return {
        success: false,
        error: error.response?.data?.detail || 'Login failed. Please try again.',
      };
    }
  };

  const logout = () => {
    authAPI.logout();
    setUser(null);
    setEmployee(null);
    navigate('/login');
  };

  const value = {
    user,
    employee,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    isHR: user?.role === 'ADMIN' || user?.role === 'HR',
    isManager: user?.role === 'ADMIN' || user?.role === 'HR' || user?.role === 'MANAGER',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
