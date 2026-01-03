import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * PublicRoute Component
 * 
 * Routes that are only accessible when NOT authenticated.
 * Redirects to dashboard if user is already logged in.
 * Used for login, register, forgot password pages.
 */
export const PublicRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  // Don't redirect while checking authentication
  if (loading) {
    return <Outlet />;
  }

  // If authenticated, redirect to dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  // Render child routes (login, register, etc.)
  return <Outlet />;
};

export default PublicRoute;
