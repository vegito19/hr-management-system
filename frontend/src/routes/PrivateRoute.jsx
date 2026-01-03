import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Spinner } from '../components/common/Spinner';

/**
 * PrivateRoute Component
 * 
 * Protects routes that require authentication.
 * Redirects to login if user is not authenticated.
 * Preserves the intended destination for post-login redirect.
 */
export const PrivateRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="loading-screen">
        <Spinner size="lg" />
        <p className="loading-text">Loading...</p>
      </div>
    );
  }

  // If not authenticated, redirect to login
  // Save current location to redirect back after login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Render child routes
  return <Outlet />;
};

export default PrivateRoute;
