import React from 'react';
import './LeaveStatusBadge.css';

/**
 * LeaveStatusBadge Component
 * 
 * Color-coded status badge for leave requests
 */
export const LeaveStatusBadge = ({ status, size = 'md' }) => {
  const getStatusConfig = (status) => {
    const configs = {
      PENDING: {
        label: 'Pending',
        variant: 'warning',
        icon: '⏳',
      },
      APPROVED: {
        label: 'Approved',
        variant: 'success',
        icon: '✓',
      },
      REJECTED: {
        label: 'Rejected',
        variant: 'error',
        icon: '✗',
      },
      CANCELLED: {
        label: 'Cancelled',
        variant: 'default',
        icon: '⊘',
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
    <span className={`leave-status-badge status-${config.variant} status-${size}`}>
      <span className="status-icon">{config.icon}</span>
      <span className="status-label">{config.label}</span>
    </span>
  );
};

export default LeaveStatusBadge;
