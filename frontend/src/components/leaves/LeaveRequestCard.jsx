import React from 'react';
import { LeaveStatusBadge } from './LeaveStatusBadge';
import { Button } from '../common/Button';
import './LeaveRequestCard.css';

/**
 * LeaveRequestCard Component
 * 
 * Displays individual leave request
 */
export const LeaveRequestCard = ({ request, onCancel, showActions = true, showEmployee = false }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const calculateDuration = () => {
    const start = new Date(request.start_date);
    const end = new Date(request.end_date);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    
    return request.half_day ? 0.5 : diffDays;
  };

  const getLeaveTypeLabel = (type) => {
    const labels = {
      SICK: 'Sick Leave',
      CASUAL: 'Casual Leave',
      ANNUAL: 'Annual Leave',
      UNPAID: 'Unpaid Leave',
    };
    return labels[type] || type;
  };

  const getLeaveTypeIcon = (type) => {
    const icons = {
      SICK: '🤒',
      CASUAL: '🏖',
      ANNUAL: '✈️',
      UNPAID: '📋',
    };
    return icons[type] || '📄';
  };

  const duration = calculateDuration();
  const canCancel = request.status === 'PENDING';

  return (
    <div className={`leave-request-card status-${request.status.toLowerCase()}`}>
      {/* Header */}
      <div className="card-header">
        <div className="leave-type-badge">
          <span className="type-icon">{getLeaveTypeIcon(request.leave_type)}</span>
          <span className="type-label">{getLeaveTypeLabel(request.leave_type)}</span>
        </div>
        <LeaveStatusBadge status={request.status} />
      </div>

      {/* Employee Info (Admin view) */}
      {showEmployee && request.employee && (
        <div className="employee-info">
          <span className="employee-name">
            {request.employee.first_name} {request.employee.last_name}
          </span>
          {request.employee.department && (
            <span className="employee-department">{request.employee.department}</span>
          )}
        </div>
      )}

      {/* Date Range */}
      <div className="date-range">
        <div className="date-item">
          <span className="date-label">From</span>
          <span className="date-value">{formatDate(request.start_date)}</span>
        </div>
        <div className="date-divider">→</div>
        <div className="date-item">
          <span className="date-label">To</span>
          <span className="date-value">{formatDate(request.end_date)}</span>
        </div>
      </div>

      {/* Duration */}
      <div className="duration-info">
        <span className="duration-label">Duration:</span>
        <span className="duration-value">
          {duration} {duration === 1 ? 'day' : 'days'}
          {request.half_day && ' (Half Day)'}
        </span>
      </div>

      {/* Reason */}
      <div className="reason-section">
        <span className="reason-label">Reason:</span>
        <p className="reason-text">{request.reason}</p>
      </div>

      {/* Admin Comments */}
      {request.admin_comments && (
        <div className="comments-section">
          <span className="comments-label">Admin Comments:</span>
          <p className="comments-text">{request.admin_comments}</p>
        </div>
      )}

      {/* Timestamps */}
      <div className="timestamps">
        <span className="timestamp-text">
          Applied: {new Date(request.created_at).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
        {request.approved_at && (
          <span className="timestamp-text">
            {request.status === 'APPROVED' ? 'Approved' : 'Rejected'}: {new Date(request.approved_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })}
          </span>
        )}
      </div>

      {/* Actions */}
      {showActions && canCancel && (
        <div className="card-actions">
          <Button
            variant="error"
            size="sm"
            onClick={() => onCancel(request.id)}
          >
            Cancel Request
          </Button>
        </div>
      )}
    </div>
  );
};

export default LeaveRequestCard;
