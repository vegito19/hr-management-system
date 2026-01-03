import React, { useState } from 'react';
import { LeaveStatusBadge } from './LeaveStatusBadge';
import { Button } from '../common/Button';
import './LeaveApprovalPanel.css';

/**
 * LeaveApprovalPanel Component
 * 
 * Admin panel for approving/rejecting leave requests
 */
export const LeaveApprovalPanel = ({ request, onApprove, onReject }) => {
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState(null);
  const [comments, setComments] = useState('');
  const [showComments, setShowComments] = useState(false);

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

  const handleApprove = async () => {
    setAction('approve');
    setLoading(true);
    
    try {
      await onApprove(request.id, comments);
      setComments('');
      setShowComments(false);
    } catch (err) {
      console.error('Approval error:', err);
    } finally {
      setLoading(false);
      setAction(null);
    }
  };

  const handleReject = async () => {
    if (!comments.trim()) {
      alert('Please provide comments for rejection');
      return;
    }

    setAction('reject');
    setLoading(true);
    
    try {
      await onReject(request.id, comments);
      setComments('');
      setShowComments(false);
    } catch (err) {
      console.error('Rejection error:', err);
    } finally {
      setLoading(false);
      setAction(null);
    }
  };

  const duration = calculateDuration();

  return (
    <div className="leave-approval-panel">
      {/* Employee Header */}
      <div className="panel-header">
        <div className="employee-details">
          <div className="employee-avatar">
            {request.employee?.first_name?.charAt(0)}{request.employee?.last_name?.charAt(0)}
          </div>
          <div className="employee-info">
            <h3 className="employee-name">
              {request.employee?.first_name} {request.employee?.last_name}
            </h3>
            <span className="employee-meta">
              {request.employee?.department || 'N/A'} • ID: {request.employee?.employee_id || request.employee?.id}
            </span>
          </div>
        </div>
        <LeaveStatusBadge status={request.status} />
      </div>

      {/* Leave Details */}
      <div className="leave-details">
        <div className="detail-row">
          <span className="detail-label">Leave Type</span>
          <div className="leave-type-info">
            <span className="type-icon">{getLeaveTypeIcon(request.leave_type)}</span>
            <span className="type-name">{getLeaveTypeLabel(request.leave_type)}</span>
          </div>
        </div>

        <div className="detail-row">
          <span className="detail-label">Duration</span>
          <span className="detail-value">
            {duration} {duration === 1 ? 'day' : 'days'}
            {request.half_day && <span className="half-day-badge">Half Day</span>}
          </span>
        </div>

        <div className="detail-row">
          <span className="detail-label">Date Range</span>
          <div className="date-range-compact">
            <span>{formatDate(request.start_date)}</span>
            <span className="arrow">→</span>
            <span>{formatDate(request.end_date)}</span>
          </div>
        </div>

        <div className="detail-row">
          <span className="detail-label">Applied On</span>
          <span className="detail-value">
            {new Date(request.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
      </div>

      {/* Reason */}
      <div className="reason-box">
        <h4 className="reason-title">Reason</h4>
        <p className="reason-text">{request.reason}</p>
      </div>

      {/* Comments Section */}
      {(showComments || action) && (
        <div className="comments-box">
          <label htmlFor={`comments-${request.id}`} className="comments-label">
            Comments {action === 'reject' && <span className="required">*</span>}
          </label>
          <textarea
            id={`comments-${request.id}`}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder={action === 'reject' 
              ? 'Please provide a reason for rejection...' 
              : 'Add optional comments...'
            }
            rows={3}
            className="comments-textarea"
            disabled={loading}
          />
        </div>
      )}

      {/* Actions */}
      <div className="panel-actions">
        {!showComments && !action ? (
          <>
            <Button
              variant="success"
              onClick={() => {
                setAction('approve');
                setShowComments(true);
              }}
              disabled={loading}
              className="approve-button"
            >
              ✓ Approve
            </Button>
            <Button
              variant="error"
              onClick={() => {
                setAction('reject');
                setShowComments(true);
              }}
              disabled={loading}
              className="reject-button"
            >
              ✗ Reject
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              onClick={() => {
                setAction(null);
                setShowComments(false);
                setComments('');
              }}
              disabled={loading}
            >
              Cancel
            </Button>
            {action === 'approve' ? (
              <Button
                variant="success"
                onClick={handleApprove}
                loading={loading}
                disabled={loading}
              >
                {loading ? 'Approving...' : 'Confirm Approval'}
              </Button>
            ) : (
              <Button
                variant="error"
                onClick={handleReject}
                loading={loading}
                disabled={loading || !comments.trim()}
              >
                {loading ? 'Rejecting...' : 'Confirm Rejection'}
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default LeaveApprovalPanel;
