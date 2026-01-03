/**
 * Main Layout Component
 * Includes navigation sidebar and header
 */
import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Layout.css';

const Layout = () => {
  const { user, employee, logout, isHR, isManager } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const navigation = [
    { name: 'Dashboard', path: '/dashboard', icon: '📊', roles: ['ALL'] },
    { name: 'Employees', path: '/employees', icon: '👥', roles: ['ADMIN', 'HR'] },
    { name: 'Departments', path: '/departments', icon: '🏢', roles: ['ADMIN', 'HR'] },
    { name: 'Attendance', path: '/attendance', icon: '📅', roles: ['ALL'] },
    { name: 'Leaves', path: '/leaves', icon: '✈️', roles: ['ALL'] },
    { name: 'Payroll', path: '/payroll', icon: '💰', roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
    { name: 'Appraisals', path: '/appraisals', icon: '⭐', roles: ['ALL'] },
  ];

  const canAccessRoute = (route) => {
    if (route.roles.includes('ALL')) return true;
    if (route.roles.includes('ADMIN') && user?.role === 'ADMIN') return true;
    if (route.roles.includes('HR') && isHR) return true;
    if (route.roles.includes('MANAGER') && isManager) return true;
    if (route.roles.includes('EMPLOYEE')) return true;
    return false;
  };

  return (
    <div className="layout">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <div className="sidebar-header">
          <h1 className="sidebar-logo">Dayflow</h1>
          <button className="sidebar-toggle" onClick={toggleSidebar}>
            {sidebarOpen ? '◁' : '▷'}
          </button>
        </div>
        
        <nav className="sidebar-nav">
          {navigation.filter(canAccessRoute).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
              }
            >
              <span className="sidebar-icon">{item.icon}</span>
              {sidebarOpen && <span>{item.name}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
            }
          >
            <span className="sidebar-icon">👤</span>
            {sidebarOpen && <span>Profile</span>}
          </NavLink>
        </div>
      </aside>

      <div className="main-content">
        <header className="header">
          <div className="header-left">
            <h2 className="header-title">
              Welcome, {user?.first_name || user?.username}!
            </h2>
            {employee && (
              <span className="header-subtitle">
                {employee.position} • {employee.department_name}
              </span>
            )}
          </div>
          <div className="header-right">
            <span className="header-role">{user?.role}</span>
            <button onClick={logout} className="btn-logout">
              Logout
            </button>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
