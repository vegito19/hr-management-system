import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { leaveService } from '../../api/services/leaveService';
import { Spinner } from '../../components/common/Spinner';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { LeaveApplicationForm } from '../../components/leaves/LeaveApplicationForm';
import { LeaveRequestCard } from '../../components/leaves/LeaveRequestCard';
import { LeaveBalanceCard } from '../../components/dashboard/LeaveBalanceCard';
import './Leaves.css';

/**
 * LeavesMy Component
 * 
 * Employee's leave management page
 */
const LeavesMy = () => {
  const { user } = useAuth();

  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [leaveBalance, setLeaveBalance] = useState(null);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');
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
  }, [filterStatus, pagination.page]);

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

      if (filterStatus !== 'ALL') {
        params.status = filterStatus;
      }

      // Fetch data in parallel
      const [balanceRes, requestsRes] = await Promise.allSettled([
        leaveService.getLeaveBalance(),
        leaveService.getMyLeaves(params),
      ]);

      // Process balance
      if (balanceRes.status === 'fulfilled') {
        setLeaveBalance(balanceRes.value);
      }

      // Process requests
      if (requestsRes.status === 'fulfilled') {
        const data = requestsRes.value;
        setLeaveRequests(data.results || []);
        setPagination({
          page: pagination.page,
          totalPages: Math.ceil((data.count || 0) / 10),
          totalRecords: data.count || 0,
        });
      }
    } catch (err) {
      console.error('Leave fetch error:', err);
      setError('Failed to load leave data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle leave application submit
   */
  const handleLeaveSubmit = async (leaveData) => {
    try {
      await leaveService.applyLeave(leaveData);
      setSuccess('Leave application submitted successfully!');
      setShowForm(false);
      
      // Refresh data
      setTimeout(() => {
        fetchLeaveData();
        setSuccess('');
      }, 2000);
    } catch (err) {
      throw err; // Let form handle the error
    }
  };

  /**
   * Handle leave cancellation
   */
  const handleCancelLeave = async (leaveId) => {
    if (!confirm('Are you sure you want to cancel this leave request?')) {
      return;
    }

    try {
      await leaveService.cancelLeave(leaveId);
      setSuccess('Leave request cancelled successfully');
      
      // Refresh data
      setTimeout(() => {
        fetchLeaveData();
        setSuccess('');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to cancel leave request');
    }
  };

  /**
   * Handle filter change
   */
  const handleFilterChange = (status) => {
    setFilterStatus(status);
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
        <p>Loading leave data...</p>
      </div>
    );
  }

  return (
    <div className="leaves-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">My Leaves</h1>
          <p className="page-subtitle">Apply for leave and track your requests</p>
        </div>

        {/* Apply Leave Button */}
        <Button
          variant="primary"
          onClick={() => setShowForm(true)}
          disabled={showForm}
        >
          + Apply for Leave
        </Button>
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

      {/* Leave Application Form */}
      {showForm && (
        <div className="leave-form-section">
          <LeaveApplicationForm
            onSubmit={handleLeaveSubmit}
            onCancel={() => setShowForm(false)}
            leaveBalance={leaveBalance}
          />
        </div>
      )}

      {/* Leave Balance */}
      {leaveBalance && (
        <div className="leave-balance-section">
          <LeaveBalanceCard balance={leaveBalance} />
        </div>
      )}

      {/* Leave Requests */}
      <div className="leave-requests-section">
        <div className="section-header">
          <h2 className="section-title">My Leave Requests</h2>

          {/* Filter Tabs */}
          <div className="filter-tabs">
            {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((status) => (
              <button
                key={status}
                className={`filter-tab ${filterStatus === status ? 'active' : ''}`}
                onClick={() => handleFilterChange(status)}
              >
                {status === 'ALL' ? 'All' : status.charAt(0) + status.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Leave Request Cards */}
        {loading && pagination.page > 1 ? (
          <div className="inline-loading">
            <Spinner size="sm" />
            <span>Loading...</span>
          </div>
        ) : leaveRequests.length > 0 ? (
          <>
            <div className="leave-requests-grid">
              {leaveRequests.map((request) => (
                <LeaveRequestCard
                  key={request.id}
                  request={request}
                  onCancel={handleCancelLeave}
                  showActions={true}
                />
              ))}
            </div>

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
            <p className="empty-state-icon">📝</p>
            <p className="empty-state-text">No leave requests found</p>
            <p className="empty-state-subtext">
              {filterStatus === 'ALL'
                ? 'Apply for your first leave using the button above'
                : `No ${filterStatus.toLowerCase()} leave requests`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeavesMy;
