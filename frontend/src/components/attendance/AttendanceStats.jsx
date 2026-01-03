import React from 'react';
import { StatCard } from '../dashboard/StatCard';
import './AttendanceStats.css';

/**
 * AttendanceStats Component
 * 
 * Displays today's attendance statistics for admin
 */
export const AttendanceStats = ({ stats, date }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const calculatePercentage = (value, total) => {
    if (!total) return 0;
    return Math.round((value / total) * 100);
  };

  const totalEmployees = stats.total_employees || 0;
  const presentCount = stats.present_today || 0;
  const absentCount = stats.absent_today || 0;
  const lateCount = stats.late_today || 0;
  const onLeaveCount = stats.on_leave_today || 0;

  const presentPercentage = calculatePercentage(presentCount, totalEmployees);

  const statCards = [
    {
      title: 'Total Employees',
      value: totalEmployees,
      icon: 'users',
      variant: 'primary',
    },
    {
      title: 'Present Today',
      value: presentCount,
      subtitle: `${presentPercentage}%`,
      icon: 'check',
      variant: 'success',
    },
    {
      title: 'Absent',
      value: absentCount,
      icon: 'x',
      variant: 'error',
    },
    {
      title: 'Late Check-ins',
      value: lateCount,
      icon: 'clock',
      variant: 'warning',
    },
    {
      title: 'On Leave',
      value: onLeaveCount,
      icon: 'calendar',
      variant: 'info',
    },
  ];

  return (
    <div className="attendance-stats-section">
      <div className="stats-header">
        <h2 className="stats-title">Today's Overview</h2>
        <p className="stats-date">{formatDate(date)}</p>
      </div>

      <div className="stats-grid">
        {statCards.map((stat, index) => (
          <StatCard
            key={index}
            title={stat.title}
            value={stat.value}
            subtitle={stat.subtitle}
            icon={stat.icon}
            variant={stat.variant}
          />
        ))}
      </div>
    </div>
  );
};

export default AttendanceStats;
