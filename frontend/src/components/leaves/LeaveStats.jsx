import React from 'react';
import { StatCard } from '../dashboard/StatCard';
import './LeaveStats.css';

/**
 * LeaveStats Component
 * 
 * Statistics dashboard for leave management
 */
export const LeaveStats = ({ stats }) => {
  const statCards = [
    {
      title: 'Pending Approvals',
      value: stats.pending_count || 0,
      icon: 'clock',
      variant: 'warning',
    },
    {
      title: 'Approved This Month',
      value: stats.approved_this_month || 0,
      icon: 'check',
      variant: 'success',
    },
    {
      title: 'Rejected This Month',
      value: stats.rejected_this_month || 0,
      icon: 'x',
      variant: 'error',
    },
    {
      title: 'Employees on Leave Today',
      value: stats.on_leave_today || 0,
      icon: 'calendar',
      variant: 'info',
    },
  ];

  return (
    <div className="leave-stats-section">
      <div className="stats-grid">
        {statCards.map((stat, index) => (
          <StatCard
            key={index}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            variant={stat.variant}
          />
        ))}
      </div>
    </div>
  );
};

export default LeaveStats;
