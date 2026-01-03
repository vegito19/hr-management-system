import React from 'react';
import { useAuth } from '../hooks/useAuth';
import EmployeeDashboard from './dashboard/EmployeeDashboard';
import AdminDashboard from './dashboard/AdminDashboard';

/**
 * Dashboard Component
 * 
 * Routes to appropriate dashboard based on user role
 */
const Dashboard = () => {
  const { user, isAdmin } = useAuth();

  // Render admin dashboard for ADMIN role
  if (isAdmin()) {
    return <AdminDashboard />;
  }

  // Render employee dashboard for EMPLOYEE role
  return <EmployeeDashboard />;
};

export default Dashboard;
