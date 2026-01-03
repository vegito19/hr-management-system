import React, { useState } from 'react';
import { attendanceService } from '../../api/services/attendanceService';
import { Button } from '../common/Button';
import './CheckInOutButton.css';

/**
 * CheckInOutButton Component
 * 
 * Displays check-in/out button with current status
 */
export const CheckInOutButton = ({ attendance, onUpdate, onError }) => {
  const [loading, setLoading] = useState(false);

  const formatTime = (timeString) => {
    if (!timeString) return '--:--';
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleCheckIn = async () => {
    setLoading(true);
    try {
      const response = await attendanceService.checkIn();
      onUpdate(response);
    } catch (err) {
      onError(err.response?.data?.detail || 'Failed to check in');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setLoading(true);
    try {
      const response = await attendanceService.checkOut();
      onUpdate(response);
    } catch (err) {
      onError(err.response?.data?.detail || 'Failed to check out');
    } finally {
      setLoading(false);
    }
  };

  // Current time display
  const [currentTime, setCurrentTime] = useState(new Date());
  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="check-in-out-container">
      {/* Current Time */}
      <div className="current-time">
        <p className="time-label">Current Time</p>
        <p className="time-value">
          {currentTime.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })}
        </p>
        <p className="date-value">
          {currentTime.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}
        </p>
      </div>

      {/* Attendance Status */}
      {attendance ? (
        <div className="attendance-status-section">
          <div className="status-grid">
            <div className="status-item">
              <span className="status-label">Check In</span>
              <span className="status-time checked-in">
                {formatTime(attendance.check_in_time)}
              </span>
            </div>
            <div className="status-divider">→</div>
            <div className="status-item">
              <span className="status-label">Check Out</span>
              <span className="status-time">
                {attendance.check_out_time
                  ? formatTime(attendance.check_out_time)
                  : 'Not yet'}
              </span>
            </div>
          </div>

          {attendance.work_hours !== null && attendance.work_hours !== undefined && (
            <div className="work-hours-display">
              <span className="work-hours-label">Work Hours:</span>
              <span className="work-hours-value">
                {attendance.work_hours.toFixed(1)} hours
              </span>
              {attendance.overtime_hours > 0 && (
                <span className="overtime-badge">
                  +{attendance.overtime_hours.toFixed(1)}h OT
                </span>
              )}
            </div>
          )}

          {attendance.is_late && (
            <div className="late-warning">
              ⚠️ Late Check-in
            </div>
          )}
        </div>
      ) : (
        <div className="no-attendance-message">
          <p>You haven't checked in today</p>
        </div>
      )}

      {/* Action Button */}
      <div className="action-button-container">
        {!attendance ? (
          <Button
            variant="primary"
            size="lg"
            onClick={handleCheckIn}
            loading={loading}
            disabled={loading}
            className="check-in-button"
          >
            {loading ? 'Checking In...' : '🕐 Check In'}
          </Button>
        ) : attendance.check_out_time ? (
          <div className="completed-status">
            <span className="completed-icon">✓</span>
            <span className="completed-text">Work day completed</span>
          </div>
        ) : (
          <Button
            variant="error"
            size="lg"
            onClick={handleCheckOut}
            loading={loading}
            disabled={loading}
            className="check-out-button"
          >
            {loading ? 'Checking Out...' : '🏁 Check Out'}
          </Button>
        )}
      </div>
    </div>
  );
};

export default CheckInOutButton;
