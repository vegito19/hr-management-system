import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Alert } from '../components/common/Alert';

/**
 * RoleRoute Component
 * 
 * Protects routes based on user roles.
 * Only allows access if user has one of the allowed roles.
 * 
 * Usage:
 * <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
 *   <Route path="/admin" element={<AdminPanel />} />
 * </Route>
 */
export const RoleRoute = ({ allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();

  // Show loading while checking auth
  if (loading) {
    return null;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check if user has required role
  const hasRequiredRole = allowedRoles.includes(user?.role);

  if (!hasRequiredRole) {
    return (
      <div className="unauthorized-container">
        <Alert variant="error">
          <h3>Access Denied</h3>
          <p>You don't have permission to access this page.</p>
        </Alert>
      </div>
    );
  }

  // Render child routes
  return <Outlet />;
};

export default RoleRoute;
