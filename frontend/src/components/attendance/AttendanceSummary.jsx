import React from 'react';
import './AttendanceSummary.css';

/**
 * AttendanceSummary Component
 * 
 * Displays monthly attendance statistics
 */
export const AttendanceSummary = ({ summary, month }) => {
  const formatMonth = (monthString) => {
    const [year, month] = monthString.split('-');
    const date = new Date(year, parseInt(month) - 1);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  };

  const calculateAttendanceRate = () => {
    if (!summary.total_working_days) return 0;
    return Math.round((summary.present_days / summary.total_working_days) * 100);
  };

  const stats = [
    {
      label: 'Total Working Days',
      value: summary.total_working_days || 0,
      icon: '📅',
      variant: 'default',
    },
    {
      label: 'Present Days',
      value: summary.present_days || 0,
      icon: '✓',
      variant: 'success',
    },
    {
      label: 'Absent Days',
      value: summary.absent_days || 0,
      icon: '✗',
      variant: 'error',
    },
    {
      label: 'Half Days',
      value: summary.half_days || 0,
      icon: '◐',
      variant: 'warning',
    },
    {
      label: 'Late Check-ins',
      value: summary.late_checkins || 0,
      icon: '⚠',
      variant: 'info',
    },
    {
      label: 'Total Hours',
      value: summary.total_hours ? `${summary.total_hours.toFixed(1)}h` : '0h',
      icon: '⏱',
      variant: 'purple',
    },
  ];

  const attendanceRate = calculateAttendanceRate();

  return (
    <div className="attendance-summary">
      <div className="summary-header">
        <h3 className="summary-title">Monthly Summary</h3>
        <span className="summary-month">{formatMonth(month)}</span>
      </div>

      {/* Attendance Rate */}
      <div className="attendance-rate-card">
        <div className="rate-info">
          <span className="rate-label">Attendance Rate</span>
          <span className="rate-value">{attendanceRate}%</span>
        </div>
        <div className="rate-bar">
          <div
            className="rate-progress"
            style={{ width: `${attendanceRate}%` }}
          />
        </div>
        <p className="rate-text">
          {summary.present_days || 0} out of {summary.total_working_days || 0} days
        </p>
      </div>

      {/* Stats Grid */}
      <div className="summary-stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className={`summary-stat-card stat-${stat.variant}`}>
            <span className="stat-icon">{stat.icon}</span>
            <div className="stat-content">
              <span className="stat-label">{stat.label}</span>
              <span className="stat-value">{stat.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Overtime Info */}
      {summary.overtime_hours > 0 && (
        <div className="overtime-info">
          <span className="overtime-icon">⭐</span>
          <span className="overtime-text">
            You have worked <strong>{summary.overtime_hours.toFixed(1)} hours</strong> of overtime this month
          </span>
        </div>
      )}
    </div>
  );
};

export default AttendanceSummary;
