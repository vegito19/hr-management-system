import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { attendanceService } from '../../api/services/attendanceService';
import { leaveService } from '../../api/services/leaveService';
import { payrollService } from '../../api/services/payrollService';
import { Spinner } from '../../components/common/Spinner';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { QuickActionCard } from '../../components/dashboard/QuickActionCard';
import { StatCard } from '../../components/dashboard/StatCard';
import { AttendanceCard } from '../../components/dashboard/AttendanceCard';
import { LeaveBalanceCard } from '../../components/dashboard/LeaveBalanceCard';
import { RecentActivityCard } from '../../components/dashboard/RecentActivityCard';
import './Dashboard.css';

/**
 * Employee Dashboard
 * 
 * Shows:
 * - Quick actions (check-in/out, apply leave)
 * - Today's attendance status
 * - Leave balance
 * - Recent attendance
 * - Latest payroll
 */
const EmployeeDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [leaveBalance, setLeaveBalance] = useState(null);
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [latestPayroll, setLatestPayroll] = useState(null);
  const [checkingIn, setCheckingIn] = useState(false);

  /**
   * Fetch dashboard data on mount
   */
  useEffect(() => {
    fetchDashboardData();
  }, []);

  /**
   * Fetch all dashboard data
   */
  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');

    try {
      // Fetch data in parallel
      const [attendanceRes, leaveRes, payrollRes] = await Promise.allSettled([
        attendanceService.getMyAttendance({ limit: 5 }),
        leaveService.getLeaveBalance(),
        payrollService.getMyPayroll({ limit: 1 }),
      ]);

      // Process attendance data
      if (attendanceRes.status === 'fulfilled') {
        const today = new Date().toISOString().split('T')[0];
        const todayRecord = attendanceRes.value.results?.find(
          (record) => record.date === today
        );
        setTodayAttendance(todayRecord || null);
        setRecentAttendance(attendanceRes.value.results || []);
      }

      // Process leave balance
      if (leaveRes.status === 'fulfilled') {
        setLeaveBalance(leaveRes.value);
      }

      // Process payroll data
      if (payrollRes.status === 'fulfilled') {
        setLatestPayroll(payrollRes.value.results?.[0] || null);
      }
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle check-in
   */
  const handleCheckIn = async () => {
    setCheckingIn(true);
    setError('');

    try {
      const response = await attendanceService.checkIn();
      setTodayAttendance(response);
      // Refresh dashboard data
      await fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to check in');
    } finally {
      setCheckingIn(false);
    }
  };

  /**
   * Handle check-out
   */
  const handleCheckOut = async () => {
    setCheckingIn(true);
    setError('');

    try {
      const response = await attendanceService.checkOut();
      setTodayAttendance(response);
      // Refresh dashboard data
      await fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to check out');
    } finally {
      setCheckingIn(false);
    }
  };

  /**
   * Loading state
   */
  if (loading) {
    return (
      <div className="dashboard-loading">
        <Spinner size="lg" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  /**
   * Calculate stats
   */
  const stats = {
    totalLeaves: leaveBalance?.annual_leave || 0,
    usedLeaves: leaveBalance?.used_leave || 0,
    remainingLeaves: leaveBalance?.remaining_leave || 0,
    presentDays: recentAttendance.filter((a) => a.status === 'PRESENT').length,
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">
            Welcome back, {user?.first_name}! 👋
          </h1>
          <p className="dashboard-subtitle">
            Here's what's happening with your work today
          </p>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Quick Actions */}
      <div className="quick-actions-grid">
        <QuickActionCard
          title="Attendance"
          description={
            todayAttendance
              ? todayAttendance.check_out_time
                ? 'Checked out for the day'
                : 'Currently checked in'
              : 'Check in to start your day'
          }
          icon="clock"
          action={
            todayAttendance ? (
              todayAttendance.check_out_time ? (
                <Button variant="ghost" disabled>
                  Checked Out
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={handleCheckOut}
                  loading={checkingIn}
                >
                  Check Out
                </Button>
              )
            ) : (
              <Button
                variant="primary"
                onClick={handleCheckIn}
                loading={checkingIn}
              >
                Check In
              </Button>
            )
          }
        />

        <QuickActionCard
          title="Apply Leave"
          description="Request time off"
          icon="calendar"
          action={
            <Button variant="outline" onClick={() => navigate('/leaves/apply')}>
              Apply Leave
            </Button>
          }
        />

        <QuickActionCard
          title="View Payslips"
          description="Check your salary details"
          icon="dollar"
          action={
            <Button variant="outline" onClick={() => navigate('/payroll/my')}>
              View Payroll
            </Button>
          }
        />

        <QuickActionCard
          title="My Profile"
          description="Update your information"
          icon="user"
          action={
            <Button variant="outline" onClick={() => navigate('/profile')}>
              View Profile
            </Button>
          }
        />
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard
          title="Total Leave Balance"
          value={stats.totalLeaves}
          subtitle="days available"
          variant="primary"
          icon="calendar"
        />
        <StatCard
          title="Used Leaves"
          value={stats.usedLeaves}
          subtitle="days taken"
          variant="warning"
          icon="check"
        />
        <StatCard
          title="Remaining Leaves"
          value={stats.remainingLeaves}
          subtitle="days left"
          variant="success"
          icon="star"
        />
        <StatCard
          title="Present (Last 5 Days)"
          value={stats.presentDays}
          subtitle="days"
          variant="info"
          icon="users"
        />
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Today's Attendance */}
        <div className="dashboard-card">
          <h2 className="card-title">Today's Attendance</h2>
          {todayAttendance ? (
            <AttendanceCard attendance={todayAttendance} />
          ) : (
            <div className="empty-state">
              <p className="empty-state-icon">📅</p>
              <p className="empty-state-text">No attendance recorded today</p>
              <Button variant="primary" onClick={handleCheckIn}>
                Check In Now
              </Button>
            </div>
          )}
        </div>

        {/* Leave Balance */}
        <div className="dashboard-card">
          <h2 className="card-title">Leave Balance</h2>
          {leaveBalance ? (
            <LeaveBalanceCard balance={leaveBalance} />
          ) : (
            <div className="empty-state">
              <p className="empty-state-icon">🏖️</p>
              <p className="empty-state-text">No leave data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="dashboard-card full-width">
        <div className="card-header">
          <h2 className="card-title">Recent Attendance</h2>
          <Button variant="ghost" onClick={() => navigate('/attendance/my')}>
            View All
          </Button>
        </div>
        {recentAttendance.length > 0 ? (
          <RecentActivityCard
            activities={recentAttendance}
            type="attendance"
          />
        ) : (
          <div className="empty-state">
            <p className="empty-state-icon">📊</p>
            <p className="empty-state-text">No recent attendance records</p>
          </div>
        )}
      </div>

      {/* Latest Payroll */}
      {latestPayroll && (
        <div className="dashboard-card full-width">
          <div className="card-header">
            <h2 className="card-title">Latest Payslip</h2>
            <Button variant="ghost" onClick={() => navigate('/payroll/my')}>
              View All
            </Button>
          </div>
          <div className="payroll-summary">
            <div className="payroll-item">
              <span className="payroll-label">Month</span>
              <span className="payroll-value">
                {new Date(latestPayroll.month).toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>
            <div className="payroll-item">
              <span className="payroll-label">Gross Salary</span>
              <span className="payroll-value">
                ${latestPayroll.gross_salary?.toLocaleString()}
              </span>
            </div>
            <div className="payroll-item">
              <span className="payroll-label">Net Salary</span>
              <span className="payroll-value highlight">
                ${latestPayroll.net_salary?.toLocaleString()}
              </span>
            </div>
            <div className="payroll-item">
              <span className="payroll-label">Status</span>
              <span className={`status-badge status-${latestPayroll.status?.toLowerCase()}`}>
                {latestPayroll.status}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;
