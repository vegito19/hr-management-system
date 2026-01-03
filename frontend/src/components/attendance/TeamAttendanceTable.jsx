import React from 'react';
import { StatusBadge } from './StatusBadge';
import { Button } from '../common/Button';
import './TeamAttendanceTable.css';

/**
 * TeamAttendanceTable Component
 * 
 * Admin table showing team attendance with actions
 */
export const TeamAttendanceTable = ({ records, onRefresh }) => {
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
      year: 'numeric',
    });
  };

  return (
    <div className="team-attendance-table-container">
      <table className="team-attendance-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Department</th>
            <th>Date</th>
            <th>Check In</th>
            <th>Check Out</th>
            <th>Hours</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              <td className="employee-cell">
                <div className="employee-info">
                  <span className="employee-name">
                    {record.employee?.first_name} {record.employee?.last_name}
                  </span>
                  <span className="employee-id">
                    ID: {record.employee?.employee_id || record.employee?.id}
                  </span>
                </div>
              </td>
              <td className="department-cell">
                {record.employee?.department || '--'}
              </td>
              <td className="date-cell">{formatDate(record.date)}</td>
              <td className="time-cell">
                {record.check_in_time ? (
                  <span className="time-value">
                    {formatTime(record.check_in_time)}
                    {record.is_late && (
                      <span className="late-badge" title="Late Check-in">
                        Late
                      </span>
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
                      <span className="overtime-badge">
                        +{record.overtime_hours.toFixed(1)}h OT
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="no-data">--</span>
                )}
              </td>
              <td className="status-cell">
                <StatusBadge status={record.status} size="sm" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TeamAttendanceTable;
