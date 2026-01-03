import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { hasPermission as checkPermission } from '../../utils/security';
import { logSecurityEvent } from '../../utils/security';

/**
 * RoleRoute Component
 * 
 * Protects routes based on user roles and permissions.
 * Redirects unauthorized users to appropriate pages.
 * 
 * Usage:
 * <RoleRoute allowedRoles={['ADMIN']} requiredPermission="MANAGE_PAYROLL">
 *   <PayrollAll />
 * </RoleRoute>
 */
const RoleRoute = ({ 
  children, 
  allowedRoles = [], 
  requiredPermission = null,
  redirectTo = '/unauthorized' 
}) => {
  const { user, loading } = useAuth();

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    logSecurityEvent('UNAUTHENTICATED_ACCESS_ATTEMPT', {
      attemptedRoute: window.location.pathname,
    });
    return <Navigate to="/login" replace />;
  }

  // Check role-based access
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    logSecurityEvent('UNAUTHORIZED_ACCESS_ATTEMPT', {
      userId: user.id,
      userRole: user.role,
      requiredRoles: allowedRoles,
      attemptedRoute: window.location.pathname,
    });
    return <Navigate to={redirectTo} replace />;
  }

  // Check permission-based access
  if (requiredPermission && !checkPermission(requiredPermission, user.role)) {
    logSecurityEvent('PERMISSION_DENIED', {
      userId: user.id,
      userRole: user.role,
      requiredPermission: requiredPermission,
      attemptedRoute: window.location.pathname,
    });
    return <Navigate to={redirectTo} replace />;
  }

  // User is authorized
  return children;
};

export default RoleRoute;
