import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { attendanceService } from '../../api/services/attendanceService';
import { Spinner } from '../../components/common/Spinner';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { CheckInOutButton } from '../../components/attendance/CheckInOutButton';
import { WeeklyAttendanceTable } from '../../components/attendance/WeeklyAttendanceTable';
import { AttendanceSummary } from '../../components/attendance/AttendanceSummary';
import './Attendance.css';

/**
 * AttendanceMy Component
 * 
 * Employee's personal attendance page with:
 * - Check-in/out functionality
 * - Weekly attendance view
 * - Monthly summary
 */
const AttendanceMy = () => {
  const { user } = useAuth();

  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [weeklyAttendance, setWeeklyAttendance] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  /**
   * Fetch attendance data on mount and when month changes
   */
  useEffect(() => {
    fetchAttendanceData();
  }, [selectedMonth]);

  /**
   * Fetch all attendance data
   */
  const fetchAttendanceData = async () => {
    setLoading(true);
    setError('');

    try {
      const today = new Date().toISOString().split('T')[0];
      const [year, month] = selectedMonth.split('-');

      // Fetch data in parallel
      const [attendanceRes, summaryRes] = await Promise.allSettled([
        attendanceService.getMyAttendance({
          month: parseInt(month),
          year: parseInt(year),
        }),
        attendanceService.getMySummary({
          month: parseInt(month),
          year: parseInt(year),
        }),
      ]);

      // Process attendance data
      if (attendanceRes.status === 'fulfilled') {
        const records = attendanceRes.value.results || [];
        
        // Find today's attendance
        const todayRecord = records.find((r) => r.date === today);
        setTodayAttendance(todayRecord || null);

        // Get current week's attendance
        const weeklyRecords = getCurrentWeekRecords(records);
        setWeeklyAttendance(weeklyRecords);
      }

      // Process summary
      if (summaryRes.status === 'fulfilled') {
        setMonthlySummary(summaryRes.value);
      }
    } catch (err) {
      console.error('Attendance fetch error:', err);
      setError('Failed to load attendance data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get current week's attendance records
   */
  const getCurrentWeekRecords = (records) => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));

    const weekRecords = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      
      const record = records.find((r) => r.date === dateStr);
      weekRecords.push({
        date: dateStr,
        dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
        ...record,
      });
    }

    return weekRecords;
  };

  /**
   * Handle successful check-in/out
   */
  const handleAttendanceUpdate = (updatedRecord) => {
    setTodayAttendance(updatedRecord);
    setSuccess('Attendance updated successfully!');
    
    // Refresh data after a short delay
    setTimeout(() => {
      fetchAttendanceData();
      setSuccess('');
    }, 2000);
  };

  /**
   * Handle month change
   */
  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
  };

  /**
   * Loading state
   */
  if (loading) {
    return (
      <div className="page-loading">
        <Spinner size="lg" />
        <p>Loading attendance...</p>
      </div>
    );
  }

  return (
    <div className="attendance-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">My Attendance</h1>
          <p className="page-subtitle">Track your daily attendance and work hours</p>
        </div>

        {/* Month Selector */}
        <div className="month-selector">
          <label htmlFor="month">Select Month:</label>
          <input
            type="month"
            id="month"
            value={selectedMonth}
            onChange={handleMonthChange}
            max={new Date().toISOString().slice(0, 7)}
            className="month-input"
          />
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <Alert variant="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* Check-in/out Section */}
      <div className="attendance-card">
        <h2 className="card-title">Today's Attendance</h2>
        <CheckInOutButton
          attendance={todayAttendance}
          onUpdate={handleAttendanceUpdate}
          onError={setError}
        />
      </div>

      {/* Monthly Summary */}
      {monthlySummary && (
        <AttendanceSummary
          summary={monthlySummary}
          month={selectedMonth}
        />
      )}

      {/* Weekly View */}
      <div className="attendance-card">
        <h2 className="card-title">This Week</h2>
        <WeeklyAttendanceTable
          records={weeklyAttendance}
          showEmployee={false}
        />
      </div>

      {/* View All Link */}
      <div className="attendance-actions">
        <Button
          variant="outline"
          onClick={() => {
            /* Navigate to full calendar view */
          }}
        >
          View Full Calendar
        </Button>
      </div>
    </div>
  );
};

export default AttendanceMy;
