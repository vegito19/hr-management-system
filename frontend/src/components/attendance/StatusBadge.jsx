import React from 'react';
import './StatusBadge.css';

/**
 * StatusBadge Component
 * 
 * Displays attendance status with color coding
 */
export const StatusBadge = ({ status, size = 'md' }) => {
  const getStatusConfig = (status) => {
    const configs = {
      PRESENT: {
        label: 'Present',
        variant: 'success',
        icon: '✓',
      },
      HALF_DAY: {
        label: 'Half Day',
        variant: 'warning',
        icon: '◐',
      },
      ABSENT: {
        label: 'Absent',
        variant: 'error',
        icon: '✗',
      },
      LATE: {
        label: 'Late',
        variant: 'info',
        icon: '⚠',
      },
      LEAVE: {
        label: 'On Leave',
        variant: 'purple',
        icon: '🏖',
      },
      HOLIDAY: {
        label: 'Holiday',
        variant: 'default',
        icon: '🎉',
      },
    };

    return configs[status] || {
      label: status,
      variant: 'default',
      icon: '•',
    };
  };

  const config = getStatusConfig(status);

  return (
    <span className={`status-badge status-${config.variant} status-${size}`}>
      <span className="status-icon">{config.icon}</span>
      <span className="status-label">{config.label}</span>
    </span>
  );
};

export default StatusBadge;
