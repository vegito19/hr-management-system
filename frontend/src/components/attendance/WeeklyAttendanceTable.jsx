import React from 'react';
import { StatusBadge } from './StatusBadge';
import './WeeklyAttendanceTable.css';

/**
 * WeeklyAttendanceTable Component
 * 
 * Displays weekly attendance in a table format
 */
export const WeeklyAttendanceTable = ({ records, showEmployee = false }) => {
  const formatTime = (timeString) => {
    if (!timeString) return '--:--';
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const isToday = (dateString) => {
    const today = new Date().toISOString().split('T')[0];
    return dateString === today;
  };

  return (
    <div className="weekly-attendance-table-container">
      <table className="weekly-attendance-table">
        <thead>
          <tr>
            <th>Day</th>
            <th>Date</th>
            {showEmployee && <th>Employee</th>}
            <th>Check In</th>
            <th>Check Out</th>
            <th>Hours</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record, index) => {
            const today = isToday(record.date);
            
            return (
              <tr key={index} className={today ? 'today-row' : ''}>
                <td className="day-cell">
                  <span className="day-name">{record.dayName || record.day}</span>
                  {today && <span className="today-badge">Today</span>}
                </td>
                <td className="date-cell">{formatDate(record.date)}</td>
                {showEmployee && (
                  <td className="employee-cell">
                    <div className="employee-info">
                      <span className="employee-name">
                        {record.employee?.first_name} {record.employee?.last_name}
                      </span>
                      {record.employee?.department && (
                        <span className="employee-dept">
                          {record.employee.department}
                        </span>
                      )}
                    </div>
                  </td>
                )}
                <td className="time-cell">
                  {record.check_in_time ? (
                    <span className="time-value">
                      {formatTime(record.check_in_time)}
                      {record.is_late && (
                        <span className="late-indicator" title="Late">⚠️</span>
                      )}
                    </span>
                  ) : (
                    <span className="no-data">--</span>
                  )}
                </td>
                <td className="time-cell">
                  {record.check_out_time ? (
                    <span className="time-value">{formatTime(record.check_out_time)}</span>
                  ) : (
                    <span className="no-data">--</span>
                  )}
                </td>
                <td className="hours-cell">
                  {record.work_hours !== null && record.work_hours !== undefined ? (
                    <div className="hours-info">
                      <span className="hours-value">{record.work_hours.toFixed(1)}h</span>
                      {record.overtime_hours > 0 && (
                        <span className="overtime-tag">
                          +{record.overtime_hours.toFixed(1)}h
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="no-data">--</span>
                  )}
                </td>
                <td className="status-cell">
                  {record.status ? (
                    <StatusBadge status={record.status} />
                  ) : (
                    <span className="no-data">--</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {records.length === 0 && (
        <div className="empty-table">
          <p>No attendance records for this week</p>
        </div>
      )}
    </div>
  );
};

export default WeeklyAttendanceTable;
