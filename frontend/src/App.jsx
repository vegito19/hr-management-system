import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PrivateRoute } from './routes/PrivateRoute';
import { PublicRoute } from './routes/PublicRoute';
import { RoleRoute } from './routes/RoleRoute';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Lazy load other pages
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const AttendanceMy = React.lazy(() => import('./pages/attendance/AttendanceMy'));
const AttendanceTeam = React.lazy(() => import('./pages/attendance/AttendanceTeam'));
const LeavesMy = React.lazy(() => import('./pages/leaves/LeavesMy'));
// const LeavesApply = React.lazy(() => import('./pages/leaves/LeavesApply'));
const LeavesApprovals = React.lazy(() => import('./pages/leaves/LeavesApprovals'));
const PayrollMy = React.lazy(() => import('./pages/payroll/PayrollMy'));
const PayrollAll = React.lazy(() => import('./pages/payroll/PayrollAll'));
// const Employees = React.lazy(() => import('./pages/employees/Employees'));
const EmployeeProfile = React.lazy(() => import('./pages/profile/EmployeeProfile'));

// Layout
import MainLayout from './components/layout/MainLayout';

/**
 * App Component with Complete Routing
 */
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <React.Suspense fallback={<div className="loading-screen">Loading...</div>}>
          <Routes>
            {/* Public Routes - Accessible only when NOT authenticated */}
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            {/* Private Routes - Require Authentication */}
            <Route element={<PrivateRoute />}>
              <Route element={<MainLayout />}>
                {/* Dashboard - All Users */}
                <Route path="/dashboard" element={<Dashboard />} />

                {/* Attendance Routes */}
                <Route path="/attendance/my" element={<AttendanceMy />} />
                <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
                  <Route path="/attendance/team" element={<AttendanceTeam />} />
                </Route>

                {/* Leave Routes */}
                <Route path="/leaves/my" element={<LeavesMy />} />
                {/* <Route path="/leaves/apply" element={<LeavesApply />} /> */}
                <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
                  <Route path="/leaves/approvals" element={<LeavesApprovals />} />
                </Route>

                {/* Payroll Routes */}
                <Route path="/payroll/my" element={<PayrollMy />} />
                <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
                  <Route path="/payroll/all" element={<PayrollAll />} />
                </Route>

                {/* Profile Route */}
                <Route path="/profile" element={<EmployeeProfile />} />

                {/* Admin Only Routes */}
                {/* <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
                  <Route path="/employees" element={<Employees />} />
                </Route> */}
              </Route>
            </Route>

            {/* Redirect root to dashboard */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* 404 - Not Found */}
            <Route path="*" element={<div>404 - Page Not Found</div>} />
          </Routes>
        </React.Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
