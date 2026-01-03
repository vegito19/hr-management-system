import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { attendanceService } from '../../api/services/attendanceService';
import { leaveService } from '../../api/services/leaveService';
import { employeeService } from '../../api/services/employeeService';
import { Spinner } from '../../components/common/Spinner';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { StatCard } from '../../components/dashboard/StatCard';
import { QuickActionCard } from '../../components/dashboard/QuickActionCard';
import { RecentActivityCard } from '../../components/dashboard/RecentActivityCard';
import { DepartmentChart } from '../../components/dashboard/DepartmentChart';
import { AttendanceSummaryChart } from '../../components/dashboard/AttendanceSummaryChart';
import './Dashboard.css';

/**
 * Admin Dashboard
 * 
 * Shows:
 * - Overview stats (total employees, present, absent, on leave)
 * - Pending leave approvals
 * - Recent attendance
 * - Department-wise breakdown
 * - Attendance trends
 * - Quick admin actions
 */
const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    absentToday: 0,
    onLeaveToday: 0,
    pendingLeaves: 0,
    lateCheckIns: 0,
  });
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [departmentData, setDepartmentData] = useState([]);
  const [attendanceTrends, setAttendanceTrends] = useState([]);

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
      const today = new Date().toISOString().split('T')[0];

      // Fetch data in parallel
      const [
        employeesRes,
        todayAttendanceRes,
        leavesRes,
        recentAttendanceRes,
        departmentsRes,
      ] = await Promise.allSettled([
        employeeService.getAllEmployees(),
        attendanceService.getTeamSummary({ date: today }),
        leaveService.getPendingApprovals(),
        attendanceService.getTeamAttendance({ limit: 10 }),
        employeeService.getDepartmentStats(),
      ]);

      // Process employees data
      let totalEmployees = 0;
      if (employeesRes.status === 'fulfilled') {
        totalEmployees = employeesRes.value.count || employeesRes.value.results?.length || 0;
      }

      // Process today's attendance
      let presentToday = 0;
      let absentToday = 0;
      let lateCheckIns = 0;
      if (todayAttendanceRes.status === 'fulfilled') {
        const summary = todayAttendanceRes.value;
        presentToday = summary.present || 0;
        absentToday = summary.absent || 0;
        lateCheckIns = summary.late || 0;
      }

      // Process leaves data
      let pendingLeaveCount = 0;
      let onLeaveToday = 0;
      if (leavesRes.status === 'fulfilled') {
        const leaves = leavesRes.value.results || [];
        pendingLeaveCount = leaves.length;
        setPendingLeaves(leaves.slice(0, 5)); // Top 5 pending leaves
        
        // Count employees on leave today
        onLeaveToday = leaves.filter((leave) => {
          const startDate = new Date(leave.start_date);
          const endDate = new Date(leave.end_date);
          const todayDate = new Date(today);
          return (
            leave.status === 'APPROVED' &&
            startDate <= todayDate &&
            endDate >= todayDate
          );
        }).length;
      }

      // Process recent attendance
      if (recentAttendanceRes.status === 'fulfilled') {
        setRecentAttendance(recentAttendanceRes.value.results || []);
      }

      // Process department data
      if (departmentsRes.status === 'fulfilled') {
        setDepartmentData(departmentsRes.value || []);
      }

      // Update stats
      setStats({
        totalEmployees,
        presentToday,
        absentToday,
        onLeaveToday,
        pendingLeaves: pendingLeaveCount,
        lateCheckIns,
      });

      // Mock attendance trends (last 7 days)
      // In production, fetch from backend
      setAttendanceTrends(generateMockTrends());
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Generate mock attendance trends
   * Replace with real API call
   */
  const generateMockTrends = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day) => ({
      day,
      present: Math.floor(Math.random() * 50) + 100,
      absent: Math.floor(Math.random() * 20) + 5,
      late: Math.floor(Math.random() * 15) + 2,
    }));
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
   * Calculate percentages
   */
  const presentPercentage = stats.totalEmployees
    ? Math.round((stats.presentToday / stats.totalEmployees) * 100)
    : 0;

  const absentPercentage = stats.totalEmployees
    ? Math.round((stats.absentToday / stats.totalEmployees) * 100)
    : 0;

  return (
    <div className="dashboard-container admin-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Admin Dashboard 📊</h1>
          <p className="dashboard-subtitle">
            Welcome back, {user?.first_name}. Here's your organization overview
          </p>
        </div>
        <Button variant="primary" onClick={() => navigate('/employees')}>
          Manage Employees
        </Button>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Key Stats */}
      <div className="stats-grid large">
        <StatCard
          title="Total Employees"
          value={stats.totalEmployees}
          subtitle="active employees"
          variant="primary"
          icon="users"
          trend={null}
        />
        <StatCard
          title="Present Today"
          value={stats.presentToday}
          subtitle={`${presentPercentage}% attendance`}
          variant="success"
          icon="check"
          trend={{ value: presentPercentage, isPositive: true }}
        />
        <StatCard
          title="Absent Today"
          value={stats.absentToday}
          subtitle={`${absentPercentage}% absent`}
          variant="error"
          icon="x"
          trend={{ value: absentPercentage, isPositive: false }}
        />
        <StatCard
          title="On Leave"
          value={stats.onLeaveToday}
          subtitle="employees"
          variant="warning"
          icon="calendar"
          trend={null}
        />
        <StatCard
          title="Late Check-ins"
          value={stats.lateCheckIns}
          subtitle="today"
          variant="info"
          icon="clock"
          trend={null}
        />
        <StatCard
          title="Pending Approvals"
          value={stats.pendingLeaves}
          subtitle="leave requests"
          variant="purple"
          icon="bell"
          trend={null}
        />
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-grid admin">
        <QuickActionCard
          title="Approve Leaves"
          description={`${stats.pendingLeaves} pending requests`}
          icon="check"
          variant="primary"
          action={
            <Button
              variant="primary"
              onClick={() => navigate('/leaves/approvals')}
            >
              Review Requests
            </Button>
          }
        />
        <QuickActionCard
          title="View Attendance"
          description="Team attendance overview"
          icon="calendar"
          variant="info"
          action={
            <Button
              variant="outline"
              onClick={() => navigate('/attendance/team')}
            >
              View Details
            </Button>
          }
        />
        <QuickActionCard
          title="Generate Payroll"
          description="Process monthly payroll"
          icon="dollar"
          variant="success"
          action={
            <Button
              variant="outline"
              onClick={() => navigate('/payroll/generate')}
            >
              Generate
            </Button>
          }
        />
        <QuickActionCard
          title="View Reports"
          description="Analytics and insights"
          icon="chart"
          variant="purple"
          action={
            <Button variant="outline" onClick={() => navigate('/reports')}>
              View Reports
            </Button>
          }
        />
      </div>

      {/* Charts and Data Grid */}
      <div className="dashboard-grid admin">
        {/* Attendance Trends */}
        <div className="dashboard-card span-2">
          <h2 className="card-title">Attendance Trends (Last 7 Days)</h2>
          {attendanceTrends.length > 0 ? (
            <AttendanceSummaryChart data={attendanceTrends} />
          ) : (
            <div className="empty-state">
              <p className="empty-state-icon">📈</p>
              <p className="empty-state-text">No trend data available</p>
            </div>
          )}
        </div>

        {/* Department Breakdown */}
        <div className="dashboard-card">
          <h2 className="card-title">Department Overview</h2>
          {departmentData.length > 0 ? (
            <DepartmentChart data={departmentData} />
          ) : (
            <div className="empty-state">
              <p className="empty-state-icon">🏢</p>
              <p className="empty-state-text">No department data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Pending Leave Approvals */}
      <div className="dashboard-card full-width">
        <div className="card-header">
          <h2 className="card-title">Pending Leave Approvals</h2>
          <Button
            variant="ghost"
            onClick={() => navigate('/leaves/approvals')}
          >
            View All ({stats.pendingLeaves})
          </Button>
        </div>
        {pendingLeaves.length > 0 ? (
          <div className="leave-requests-list">
            {pendingLeaves.map((leave) => (
              <div key={leave.id} className="leave-request-item">
                <div className="leave-info">
                  <p className="employee-name">
                    {leave.employee?.first_name} {leave.employee?.last_name}
                  </p>
                  <p className="leave-details">
                    {leave.leave_type} • {leave.start_date} to {leave.end_date}{' '}
                    ({leave.days} days)
                  </p>
                  <p className="leave-reason">{leave.reason}</p>
                </div>
                <div className="leave-actions">
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => navigate(`/leaves/approvals`)}
                  >
                    Approve
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/leaves/approvals`)}
                  >
                    Review
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p className="empty-state-icon">✅</p>
            <p className="empty-state-text">No pending leave approvals</p>
            <p className="empty-state-subtext">All leave requests are processed</p>
          </div>
        )}
      </div>

      {/* Recent Attendance */}
      <div className="dashboard-card full-width">
        <div className="card-header">
          <h2 className="card-title">Recent Attendance Activity</h2>
          <Button
            variant="ghost"
            onClick={() => navigate('/attendance/team')}
          >
            View All
          </Button>
        </div>
        {recentAttendance.length > 0 ? (
          <RecentActivityCard
            activities={recentAttendance}
            type="attendance"
            showEmployee
          />
        ) : (
          <div className="empty-state">
            <p className="empty-state-icon">📊</p>
            <p className="empty-state-text">No recent attendance data</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
