import React, { useState, useEffect } from 'react';
import { attendanceService } from '../../api/services/attendanceService';
import { employeeService } from '../../api/services/employeeService';
import { Spinner } from '../../components/common/Spinner';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { TeamAttendanceTable } from '../../components/attendance/TeamAttendanceTable';
import { AttendanceFilters } from '../../components/attendance/AttendanceFilters';
import { AttendanceStats } from '../../components/attendance/AttendanceStats';
import './Attendance.css';

/**
 * AttendanceTeam Component
 * 
 * Admin view for team attendance with:
 * - Today's attendance overview
 * - Filters (department, date, status)
 * - Team attendance table
 * - Export functionality
 */
const AttendanceTeam = () => {
  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [todayStats, setTodayStats] = useState(null);
  const [filters, setFilters] = useState({
    date: new Date().toISOString().split('T')[0],
    department: '',
    status: '',
    search: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalRecords: 0,
  });

  /**
   * Fetch attendance data on mount and when filters change
   */
  useEffect(() => {
    fetchTeamAttendance();
  }, [filters.date, filters.department, filters.status, pagination.page]);

  /**
   * Fetch team attendance data
   */
  const fetchTeamAttendance = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {
        date: filters.date,
        page: pagination.page,
        limit: 20,
      };

      if (filters.department) params.department = filters.department;
      if (filters.status) params.status = filters.status;
      if (filters.search) params.search = filters.search;

      // Fetch attendance records and today's stats
      const [attendanceRes, statsRes] = await Promise.allSettled([
        attendanceService.getTeamAttendance(params),
        attendanceService.getTeamSummary({ date: filters.date }),
      ]);

      // Process attendance records
      if (attendanceRes.status === 'fulfilled') {
        const data = attendanceRes.value;
        setAttendanceRecords(data.results || []);
        setPagination({
          page: pagination.page,
          totalPages: Math.ceil((data.count || 0) / 20),
          totalRecords: data.count || 0,
        });
      }

      // Process stats
      if (statsRes.status === 'fulfilled') {
        setTodayStats(statsRes.value);
      }
    } catch (err) {
      console.error('Team attendance fetch error:', err);
      setError('Failed to load team attendance');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle filter change
   */
  const handleFilterChange = (name, value) => {
    setFilters({
      ...filters,
      [name]: value,
    });
    setPagination({ ...pagination, page: 1 }); // Reset to first page
  };

  /**
   * Handle search
   */
  const handleSearch = (searchTerm) => {
    setFilters({
      ...filters,
      search: searchTerm,
    });
    setPagination({ ...pagination, page: 1 });
  };

  /**
   * Handle page change
   */
  const handlePageChange = (newPage) => {
    setPagination({
      ...pagination,
      page: newPage,
    });
  };

  /**
   * Export attendance data
   */
  const handleExport = async () => {
    try {
      // TODO: Implement export functionality
      alert('Export functionality coming soon!');
    } catch (err) {
      setError('Failed to export data');
    }
  };

  /**
   * Loading state
   */
  if (loading && pagination.page === 1) {
    return (
      <div className="page-loading">
        <Spinner size="lg" />
        <p>Loading team attendance...</p>
      </div>
    );
  }

  return (
    <div className="attendance-page team-attendance">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Team Attendance</h1>
          <p className="page-subtitle">Monitor and manage team attendance</p>
        </div>

        {/* Export Button */}
        <Button variant="primary" onClick={handleExport}>
          Export to CSV
        </Button>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Today's Stats */}
      {todayStats && (
        <AttendanceStats
          stats={todayStats}
          date={filters.date}
        />
      )}

      {/* Filters */}
      <AttendanceFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
      />

      {/* Team Attendance Table */}
      <div className="attendance-card">
        <div className="card-header">
          <h2 className="card-title">
            Attendance Records
            {pagination.totalRecords > 0 && (
              <span className="record-count">
                ({pagination.totalRecords} records)
              </span>
            )}
          </h2>
          {loading && <Spinner size="sm" />}
        </div>

        {attendanceRecords.length > 0 ? (
          <>
            <TeamAttendanceTable
              records={attendanceRecords}
              onRefresh={fetchTeamAttendance}
            />

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="pagination">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                >
                  Previous
                </Button>
                <span className="page-info">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <p className="empty-state-icon">📊</p>
            <p className="empty-state-text">No attendance records found</p>
            <p className="empty-state-subtext">
              Try adjusting your filters or select a different date
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceTeam;
