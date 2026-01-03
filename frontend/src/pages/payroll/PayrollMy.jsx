import React, { useState, useEffect } from 'react';
import { payrollService } from '../../api/services/payrollService';
import { Spinner } from '../../components/common/Spinner';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { PayslipCard } from '../../components/payroll/PayslipCard';
import { ToastContainer } from '../../components/common/ToastContainer';
import { useToast } from '../../hooks/useToast';
import { handleApiError, handleInfo } from '../../utils/errorHandler';
import './Payroll.css';

/**
 * PayrollMy Component
 * 
 * Employee's read-only payroll view
 */
const PayrollMy = () => {
  const toast = useToast();
  
  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [payslips, setPayslips] = useState([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalRecords: 0,
  });

  /**
   * Fetch payroll data on mount and filter changes
   */
  useEffect(() => {
    fetchPayrollData();
  }, [selectedYear, pagination.page]);

  /**
   * Fetch employee's payroll data
   */
  const fetchPayrollData = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {
        year: selectedYear,
        page: pagination.page,
        limit: 12,
      };

      const data = await payrollService.getMyPayroll(params);
      setPayslips(data.results || []);
      setPagination({
        page: pagination.page,
        totalPages: Math.ceil((data.count || 0) / 12),
        totalRecords: data.count || 0,
      });
    } catch (err) {
      console.error('Payroll fetch error:', err);
      handleApiError(err, toast, 'Failed to load payroll data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle year change
   */
  const handleYearChange = (year) => {
    setSelectedYear(year);
    setPagination({ ...pagination, page: 1 });
  };

  /**
   * Handle page change
   */
  const handlePageChange = (newPage) => {
    setPagination({ ...pagination, page: newPage });
  };

  /**
   * Download payslip
   */
  const handleDownload = async (payslipId) => {
    try {
      // TODO: Implement PDF download
      handleInfo(toast, 'Coming Soon', 'PDF download functionality will be available soon!');
    } catch (err) {
      handleApiError(err, toast, 'Failed to download payslip');
    }
  };

  /**
   * Get available years
   */
  const getAvailableYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = 0; i < 5; i++) {
      years.push(currentYear - i);
    }
    return years;
  };

  /**
   * Loading state
   */
  if (loading && pagination.page === 1) {
    return (
      <div className="page-loading">
        <Spinner size="lg" />
        <p>Loading payroll data...</p>
      </div>
    );
  }

  return (
    <>
      <ToastContainer toasts={toast.toasts} onClose={toast.hideToast} />
      <div className="payroll-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">My Payroll</h1>
          <p className="page-subtitle">View your salary and payment history</p>
        </div>

        {/* Year Selector */}
        <div className="year-selector">
          <label htmlFor="year">Year:</label>
          <select
            id="year"
            value={selectedYear}
            onChange={(e) => handleYearChange(parseInt(e.target.value))}
            className="year-select"
          >
            {getAvailableYears().map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Notice */}
      <div className="payroll-notice">
        <div className="notice-icon">🔒</div>
        <div className="notice-content">
          <h3 className="notice-title">Read-Only View</h3>
          <p className="notice-text">
            Payroll information is read-only. Contact HR for any questions or discrepancies.
          </p>
        </div>
      </div>

      {/* Payslips */}
      <div className="payslips-section">
        {loading && pagination.page > 1 ? (
          <div className="inline-loading">
            <Spinner size="sm" />
            <span>Loading...</span>
          </div>
        ) : payslips.length > 0 ? (
          <>
            <div className="payslips-grid">
              {payslips.map((payslip) => (
                <PayslipCard
                  key={payslip.id}
                  payslip={payslip}
                  onDownload={handleDownload}
                  readOnly={true}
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
            <p className="empty-state-icon">💰</p>
            <p className="empty-state-text">No payslips found</p>
            <p className="empty-state-subtext">
              No payroll records available for {selectedYear}
            </p>
          </div>
        )}
      </div>
      </div>
    </>
  );
};

export default PayrollMy;
