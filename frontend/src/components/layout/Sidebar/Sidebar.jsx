import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import {
  HomeIcon,
  UsersIcon,
  CalendarIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  CogIcon,
  LogoutIcon,
} from '../../common/Icons';
import './Sidebar.css';

/**
 * Sidebar Component with Role-Based Navigation
 * 
 * Displays navigation items based on user role:
 * - ADMIN: See all menu items
 * - EMPLOYEE: See only relevant menu items
 */
export const Sidebar = () => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Navigation items with role-based visibility
  const navigationItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: HomeIcon,
      roles: ['ADMIN', 'EMPLOYEE'],
    },
    {
      name: 'Employees',
      path: '/employees',
      icon: UsersIcon,
      roles: ['ADMIN'], // Admin only
    },
    {
      name: 'Attendance',
      path: '/attendance',
      icon: CalendarIcon,
      roles: ['ADMIN', 'EMPLOYEE'],
      children: [
        {
          name: 'My Attendance',
          path: '/attendance/my',
          roles: ['ADMIN', 'EMPLOYEE'],
        },
        {
          name: 'Team Attendance',
          path: '/attendance/team',
          roles: ['ADMIN'],
        },
      ],
    },
    {
      name: 'Leaves',
      path: '/leaves',
      icon: DocumentTextIcon,
      roles: ['ADMIN', 'EMPLOYEE'],
      children: [
        {
          name: 'My Leaves',
          path: '/leaves/my',
          roles: ['ADMIN', 'EMPLOYEE'],
        },
        {
          name: 'Apply Leave',
          path: '/leaves/apply',
          roles: ['ADMIN', 'EMPLOYEE'],
        },
        {
          name: 'Pending Approvals',
          path: '/leaves/approvals',
          roles: ['ADMIN'],
        },
      ],
    },
    {
      name: 'Payroll',
      path: '/payroll',
      icon: CurrencyDollarIcon,
      roles: ['ADMIN', 'EMPLOYEE'],
      children: [
        {
          name: 'My Payroll',
          path: '/payroll/my',
          roles: ['ADMIN', 'EMPLOYEE'],
        },
        {
          name: 'All Payrolls',
          path: '/payroll/all',
          roles: ['ADMIN'],
        },
        {
          name: 'Generate Payroll',
          path: '/payroll/generate',
          roles: ['ADMIN'],
        },
      ],
    },
    {
      name: 'Reports',
      path: '/reports',
      icon: ChartBarIcon,
      roles: ['ADMIN'],
    },
    {
      name: 'Settings',
      path: '/settings',
      icon: CogIcon,
      roles: ['ADMIN'],
    },
  ];

  // Filter navigation items based on user role
  const visibleNavItems = navigationItems.filter((item) =>
    item.roles.includes(user?.role)
  );

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-header">
        <h1 className="sidebar-logo">Dayflow HRMS</h1>
        <p className="sidebar-subtitle">Human Resource Management</p>
      </div>

      {/* User Info */}
      <div className="sidebar-user">
        <div className="user-avatar">
          {user?.first_name?.[0]}{user?.last_name?.[0]}
        </div>
        <div className="user-info">
          <p className="user-name">
            {user?.first_name} {user?.last_name}
          </p>
          <p className="user-role">{user?.role}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {visibleNavItems.map((item) => (
          <div key={item.path} className="nav-group">
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                isActive ? 'nav-item active' : 'nav-item'
              }
            >
              <item.icon className="nav-icon" />
              <span className="nav-label">{item.name}</span>
            </NavLink>

            {/* Sub-navigation */}
            {item.children && (
              <div className="nav-submenu">
                {item.children
                  .filter((child) => child.roles.includes(user?.role))
                  .map((child) => (
                    <NavLink
                      key={child.path}
                      to={child.path}
                      className={({ isActive }) =>
                        isActive ? 'nav-subitem active' : 'nav-subitem'
                      }
                    >
                      {child.name}
                    </NavLink>
                  ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* Logout Button */}
      <div className="sidebar-footer">
        <button onClick={handleLogout} className="logout-btn">
          <LogoutIcon className="nav-icon" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
