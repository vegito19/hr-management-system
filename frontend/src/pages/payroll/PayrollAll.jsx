import React, { useState, useEffect } from 'react';
import { payrollService } from '../../api/services/payrollService';
import { employeeService } from '../../api/services/employeeService';
import { Spinner } from '../../components/common/Spinner';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { PayslipCard } from '../../components/payroll/PayslipCard';
import { PayrollEditor } from '../../components/payroll/PayrollEditor';
import { ToastContainer } from '../../components/common/ToastContainer';
import { useToast } from '../../hooks/useToast';
import { handleApiError, handleSuccess } from '../../utils/errorHandler';
import './Payroll.css';

/**
 * PayrollAll Component
 * 
 * Admin payroll management with editing capabilities
 */
const PayrollAll = () => {
  const toast = useToast();
  
  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [payslips, setPayslips] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showEditor, setShowEditor] = useState(false);
  const [editingPayslip, setEditingPayslip] = useState(null);
  const [filters, setFilters] = useState({
    employee: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    status: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalRecords: 0,
  });

  /**
   * Fetch data on mount and filter changes
   */
  useEffect(() => {
    fetchEmployees();
    fetchPayrollData();
  }, [filters, pagination.page]);

  /**
   * Fetch employees list
   */
  const fetchEmployees = async () => {
    try {
      const data = await employeeService.getAllEmployees();
      setEmployees(data.results || []);
    } catch (err) {
      console.error('Employees fetch error:', err);
      handleApiError(err, toast, 'Failed to load employees list');
    }
  };

  /**
   * Fetch all payroll data
   */
  const fetchPayrollData = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {
        page: pagination.page,
        limit: 12,
      };

      if (filters.employee) params.employee = filters.employee;
      if (filters.month) params.month = filters.month;
      if (filters.year) params.year = filters.year;
      if (filters.status) params.status = filters.status;

      const data = await payrollService.getAllPayroll(params);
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
   * Handle create new payslip
   */
  const handleCreateNew = () => {
    setEditingPayslip(null);
    setShowEditor(true);
  };

  /**
   * Handle edit payslip
   */
  const handleEdit = (payslip) => {
    setEditingPayslip(payslip);
    setShowEditor(true);
  };

  /**
   * Handle payslip save
   */
  const handleSave = async (payslipData) => {
    try {
      if (editingPayslip) {
        await payrollService.updatePayroll(editingPayslip.id, payslipData);
        handleSuccess(toast, 'Success!', 'Payslip updated successfully.');
      } else {
        await payrollService.createPayroll(payslipData);
        handleSuccess(toast, 'Success!', 'Payslip created successfully.');
      }

      setShowEditor(false);
      setEditingPayslip(null);

      // Refresh data after short delay
      setTimeout(() => {
        fetchPayrollData();
      }, 1500);
    } catch (err) {
      console.error('Payslip save error:', err);
      // Re-throw to let editor handle the error
      throw err;
    }
  };

  /**
   * Handle page change
   */
  const handlePageChange = (newPage) => {
    setPagination({ ...pagination, page: newPage });
  };

  /**
   * Get months for dropdown
   */
  const getMonths = () => {
    return [
      { value: 1, label: 'January' },
      { value: 2, label: 'February' },
      { value: 3, label: 'March' },
      { value: 4, label: 'April' },
      { value: 5, label: 'May' },
      { value: 6, label: 'June' },
      { value: 7, label: 'July' },
      { value: 8, label: 'August' },
      { value: 9, label: 'September' },
      { value: 10, label: 'October' },
      { value: 11, label: 'November' },
      { value: 12, label: 'December' },
    ];
  };

  /**
   * Get years for dropdown
   */
  const getYears = () => {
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
      <div className="payroll-page admin-payroll">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Payroll Management</h1>
          <p className="page-subtitle">Create and manage employee payslips</p>
        </div>

        {/* Create Button */}
        <Button variant="primary" onClick={handleCreateNew}>
          + Generate Payslip
        </Button>
      </div>

      {/* Alerts */}
      {error && (
        <Alert variant="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Payroll Editor */}
      {showEditor && (
        <div className="editor-section">
          <PayrollEditor
            payslip={editingPayslip}
            employees={employees}
            onSave={handleSave}
            onCancel={() => {
              setShowEditor(false);
              setEditingPayslip(null);
            }}
          />
        </div>
      )}

      {/* Filters */}
      <div className="payroll-filters">
        <div className="filter-grid">
          <div className="filter-group">
            <label>Employee</label>
            <select
              value={filters.employee}
              onChange={(e) => handleFilterChange('employee', e.target.value)}
              className="filter-select"
            >
              <option value="">All Employees</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.first_name} {emp.last_name} ({emp.employee_id})
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Month</label>
            <select
              value={filters.month}
              onChange={(e) => handleFilterChange('month', parseInt(e.target.value))}
              className="filter-select"
            >
              {getMonths().map((month) => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Year</label>
            <select
              value={filters.year}
              onChange={(e) => handleFilterChange('year', parseInt(e.target.value))}
              className="filter-select"
            >
              {getYears().map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="filter-select"
            >
              <option value="">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="APPROVED">Approved</option>
              <option value="PAID">Paid</option>
            </select>
          </div>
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
                  onEdit={handleEdit}
                  readOnly={false}
                  showEmployee={true}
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
              Try adjusting your filters or create a new payslip
            </p>
          </div>
        )}
      </div>
      </div>
    </>
  );
};

export default PayrollAll;
