import React, { useState, useEffect } from 'react';
import { leaveService } from '../../api/services/leaveService';
import { Spinner } from '../../components/common/Spinner';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { LeaveApprovalPanel } from '../../components/leaves/LeaveApprovalPanel';
import { LeaveRequestCard } from '../../components/leaves/LeaveRequestCard';
import { LeaveStats } from '../../components/leaves/LeaveStats';
import './Leaves.css';

/**
 * LeavesApprovals Component
 * 
 * Admin panel for leave approvals
 */
const LeavesApprovals = () => {
  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [allLeaves, setAllLeaves] = useState([]);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('PENDING');
  const [filters, setFilters] = useState({
    status: '',
    employee: '',
    leave_type: '',
    start_date: '',
    end_date: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalRecords: 0,
  });

  /**
   * Fetch leave data on mount and filter changes
   */
  useEffect(() => {
    fetchLeaveData();
  }, [activeTab, filters, pagination.page]);

  /**
   * Fetch all leave data
   */
  const fetchLeaveData = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {
        page: pagination.page,
        limit: 10,
      };

      // Apply filters
      if (activeTab === 'PENDING') {
        params.status = 'PENDING';
      } else if (filters.status) {
        params.status = filters.status;
      }
      if (filters.employee) params.employee = filters.employee;
      if (filters.leave_type) params.leave_type = filters.leave_type;
      if (filters.start_date) params.start_date_after = filters.start_date;
      if (filters.end_date) params.end_date_before = filters.end_date;

      // Fetch data in parallel
      const [leavesRes, statsRes] = await Promise.allSettled([
        leaveService.getAllLeaves(params),
        leaveService.getLeaveStats(),
      ]);

      // Process leaves
      if (leavesRes.status === 'fulfilled') {
        const data = leavesRes.value;
        const leaves = data.results || [];
        
        if (activeTab === 'PENDING') {
          setPendingLeaves(leaves);
        } else {
          setAllLeaves(leaves);
        }

        setPagination({
          page: pagination.page,
          totalPages: Math.ceil((data.count || 0) / 10),
          totalRecords: data.count || 0,
        });
      }

      // Process stats
      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value);
      }
    } catch (err) {
      console.error('Leave fetch error:', err);
      setError('Failed to load leave data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle leave approval
   */
  const handleApprove = async (leaveId, comments = '') => {
    try {
      await leaveService.approveLeave(leaveId, { comments });
      setSuccess('Leave request approved successfully');
      
      // Refresh data
      setTimeout(() => {
        fetchLeaveData();
        setSuccess('');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to approve leave request');
    }
  };

  /**
   * Handle leave rejection
   */
  const handleReject = async (leaveId, comments) => {
    if (!comments || comments.trim() === '') {
      setError('Please provide a reason for rejection');
      return;
    }

    try {
      await leaveService.rejectLeave(leaveId, { comments });
      setSuccess('Leave request rejected');
      
      // Refresh data
      setTimeout(() => {
        fetchLeaveData();
        setSuccess('');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to reject leave request');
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
    setPagination({ ...pagination, page: 1 });
  };

  /**
   * Reset filters
   */
  const handleResetFilters = () => {
    setFilters({
      status: '',
      employee: '',
      leave_type: '',
      start_date: '',
      end_date: '',
    });
    setPagination({ ...pagination, page: 1 });
  };

  /**
   * Handle page change
   */
  const handlePageChange = (newPage) => {
    setPagination({ ...pagination, page: newPage });
  };

  /**
   * Loading state
   */
  if (loading && pagination.page === 1) {
    return (
      <div className="page-loading">
        <Spinner size="lg" />
        <p>Loading leave approvals...</p>
      </div>
    );
  }

  const displayLeaves = activeTab === 'PENDING' ? pendingLeaves : allLeaves;

  return (
    <div className="leaves-page approvals-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Leave Approvals</h1>
          <p className="page-subtitle">Review and manage team leave requests</p>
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

      {/* Leave Stats */}
      {stats && <LeaveStats stats={stats} />}

      {/* Tab Navigation */}
      <div className="tab-navigation">
        <button
          className={`tab-button ${activeTab === 'PENDING' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('PENDING');
            setPagination({ ...pagination, page: 1 });
          }}
        >
          Pending Approvals
          {stats && stats.pending_count > 0 && (
            <span className="tab-badge">{stats.pending_count}</span>
          )}
        </button>
        <button
          className={`tab-button ${activeTab === 'ALL' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('ALL');
            setPagination({ ...pagination, page: 1 });
          }}
        >
          All Leave Requests
        </button>
      </div>

      {/* Filters (All tab only) */}
      {activeTab === 'ALL' && (
        <div className="leave-filters">
          <div className="filter-grid">
            <div className="filter-group">
              <label>Status</label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="filter-select"
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Leave Type</label>
              <select
                value={filters.leave_type}
                onChange={(e) => handleFilterChange('leave_type', e.target.value)}
                className="filter-select"
              >
                <option value="">All Types</option>
                <option value="SICK">Sick Leave</option>
                <option value="CASUAL">Casual Leave</option>
                <option value="ANNUAL">Annual Leave</option>
                <option value="UNPAID">Unpaid Leave</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Start Date After</label>
              <input
                type="date"
                value={filters.start_date}
                onChange={(e) => handleFilterChange('start_date', e.target.value)}
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label>End Date Before</label>
              <input
                type="date"
                value={filters.end_date}
                onChange={(e) => handleFilterChange('end_date', e.target.value)}
                className="filter-input"
              />
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={handleResetFilters}>
            Reset Filters
          </Button>
        </div>
      )}

      {/* Leave Requests */}
      <div className="leave-requests-section">
        {loading && pagination.page > 1 ? (
          <div className="inline-loading">
            <Spinner size="sm" />
            <span>Loading...</span>
          </div>
        ) : displayLeaves.length > 0 ? (
          <>
            {activeTab === 'PENDING' ? (
              <div className="approval-panels-grid">
                {displayLeaves.map((request) => (
                  <LeaveApprovalPanel
                    key={request.id}
                    request={request}
                    onApprove={handleApprove}
                    onReject={handleReject}
                  />
                ))}
              </div>
            ) : (
              <div className="leave-requests-grid">
                {displayLeaves.map((request) => (
                  <LeaveRequestCard
                    key={request.id}
                    request={request}
                    showActions={false}
                    showEmployee={true}
                  />
                ))}
              </div>
            )}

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
            <p className="empty-state-icon">✅</p>
            <p className="empty-state-text">
              {activeTab === 'PENDING'
                ? 'No pending leave requests'
                : 'No leave requests found'}
            </p>
            <p className="empty-state-subtext">
              {activeTab === 'PENDING'
                ? 'All caught up! No leave requests need your attention.'
                : 'Try adjusting your filters to see more results'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeavesApprovals;
