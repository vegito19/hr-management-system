import React from 'react';
import './RecentActivityCard.css';

/**
 * RecentActivityCard Component
 * 
 * Displays recent attendance or activity records
 */
export const RecentActivityCard = ({ activities, type = 'attendance', showEmployee = false }) => {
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

  return (
    <div className="recent-activity-list">
      {activities.map((activity) => (
        <div key={activity.id} className="activity-item">
          <div className="activity-date">
            <span className="activity-day">
              {new Date(activity.date).toLocaleDateString('en-US', {
                weekday: 'short',
              })}
            </span>
            <span className="activity-date-num">
              {new Date(activity.date).getDate()}
            </span>
          </div>

          <div className="activity-content">
            {showEmployee && (
              <p className="activity-employee">
                {activity.employee?.first_name} {activity.employee?.last_name}
              </p>
            )}
            <div className="activity-times">
              <span className="activity-time">
                ⏰ {formatTime(activity.check_in_time)}
              </span>
              {activity.check_out_time && (
                <>
                  <span className="activity-separator">•</span>
                  <span className="activity-time">
                    {formatTime(activity.check_out_time)}
                  </span>
                </>
              )}
              <span className="activity-separator">•</span>
              <span className="activity-hours">
                {activity.work_hours?.toFixed(1) || 0}h
              </span>
            </div>
          </div>

          <div className="activity-status">
            <span className={`status-badge-mini status-${getStatusColor(activity.status)}`}>
              {activity.status}
            </span>
            {activity.is_late && (
              <span className="late-badge">LATE</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default RecentActivityCard;
