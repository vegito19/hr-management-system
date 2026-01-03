import React from 'react';
import './AttendanceCard.css';

/**
 * AttendanceCard Component
 * 
 * Displays today's attendance details
 */
export const AttendanceCard = ({ attendance }) => {
  const formatTime = (timeString) => {
    if (!timeString) return '--:--';
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      PRESENT: 'success',
      HALF_DAY: 'warning',
      ABSENT: 'error',
      LATE: 'info',
    };
    return colors[status] || 'default';
  };

  const workHours = attendance.work_hours || 0;
  const overtimeHours = attendance.overtime_hours || 0;

  return (
    <div className="attendance-card-content">
      <div className="attendance-status">
        <span className={`status-indicator status-${getStatusColor(attendance.status)}`}>
          {attendance.status}
        </span>
        <span className="attendance-date">
          {new Date(attendance.date).toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </span>
      </div>

      <div className="attendance-times">
        <div className="time-item">
          <span className="time-label">Check In</span>
          <span className="time-value">{formatTime(attendance.check_in_time)}</span>
        </div>
        <div className="time-divider">→</div>
        <div className="time-item">
          <span className="time-label">Check Out</span>
          <span className="time-value">
            {attendance.check_out_time ? formatTime(attendance.check_out_time) : 'Not yet'}
          </span>
        </div>
      </div>

      <div className="attendance-stats">
        <div className="stat-item">
          <span className="stat-label">Work Hours</span>
          <span className="stat-value">{workHours.toFixed(1)}h</span>
        </div>
        {overtimeHours > 0 && (
          <div className="stat-item">
            <span className="stat-label">Overtime</span>
            <span className="stat-value overtime">{overtimeHours.toFixed(1)}h</span>
          </div>
        )}
        {attendance.is_late && (
          <div className="late-indicator">
            ⚠️ Late Check-in
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceCard;
