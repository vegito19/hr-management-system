import React from 'react';
import { Button } from '../common/Button';
import './PayslipCard.css';

/**
 * PayslipCard Component
 * 
 * Display payslip with salary breakdown
 * 
 * @param {Object} payslip - Payslip data
 * @param {Function} onEdit - Edit callback (admin only)
 * @param {Function} onDownload - Download callback
 * @param {Boolean} readOnly - Read-only mode
 * @param {Boolean} showEmployee - Show employee info
 */
const PayslipCard = ({
  payslip,
  onEdit,
  onDownload,
  readOnly = false,
  showEmployee = false,
}) => {
  /**
   * Format currency
   */
  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return '$0.00';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  /**
   * Format date
   */
  const formatDate = (dateString) => {
    if (!dateString) return '--';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  /**
   * Get month name
   */
  const getMonthName = (monthNum) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];
    return months[monthNum - 1] || '--';
  };

  /**
   * Get status badge class
   */
  const getStatusClass = (status) => {
    switch (status) {
      case 'PAID':
        return 'status-paid';
      case 'APPROVED':
        return 'status-approved';
      case 'DRAFT':
        return 'status-draft';
      default:
        return '';
    }
  };

  return (
    <div className={`payslip-card ${readOnly ? 'read-only' : ''}`}>
      {/* Card Header */}
      <div className="payslip-header">
        <div className="payslip-period">
          <h3 className="period-text">
            {getMonthName(payslip.month)} {payslip.year}
          </h3>
          <span className={`status-badge ${getStatusClass(payslip.status)}`}>
            {payslip.status || 'DRAFT'}
          </span>
        </div>

        {/* Employee Info (Admin view) */}
        {showEmployee && payslip.employee && (
          <div className="employee-info">
            <p className="employee-name">
              {payslip.employee.first_name} {payslip.employee.last_name}
            </p>
            <p className="employee-id">{payslip.employee.employee_id}</p>
          </div>
        )}
      </div>

      {/* Salary Summary */}
      <div className="salary-summary">
        <div className="summary-item total">
          <span className="summary-label">Net Salary</span>
          <span className="summary-value">
            {formatCurrency(payslip.net_salary)}
          </span>
        </div>
      </div>

      {/* Salary Breakdown */}
      <div className="salary-breakdown">
        <h4 className="breakdown-title">Earnings</h4>
        <div className="breakdown-items">
          <div className="breakdown-item">
            <span className="item-label">Basic Salary</span>
            <span className="item-value">
              {formatCurrency(payslip.basic_salary)}
            </span>
          </div>
          {payslip.allowances > 0 && (
            <div className="breakdown-item">
              <span className="item-label">Allowances</span>
              <span className="item-value">
                {formatCurrency(payslip.allowances)}
              </span>
            </div>
          )}
          {payslip.bonus > 0 && (
            <div className="breakdown-item">
              <span className="item-label">Bonus</span>
              <span className="item-value">
                {formatCurrency(payslip.bonus)}
              </span>
            </div>
          )}
          <div className="breakdown-item subtotal">
            <span className="item-label">Gross Salary</span>
            <span className="item-value">
              {formatCurrency(payslip.gross_salary)}
            </span>
          </div>
        </div>

        <h4 className="breakdown-title">Deductions</h4>
        <div className="breakdown-items">
          {payslip.tax > 0 && (
            <div className="breakdown-item">
              <span className="item-label">Tax</span>
              <span className="item-value deduction">
                -{formatCurrency(payslip.tax)}
              </span>
            </div>
          )}
          {payslip.insurance > 0 && (
            <div className="breakdown-item">
              <span className="item-label">Insurance</span>
              <span className="item-value deduction">
                -{formatCurrency(payslip.insurance)}
              </span>
            </div>
          )}
          {payslip.other_deductions > 0 && (
            <div className="breakdown-item">
              <span className="item-label">Other Deductions</span>
              <span className="item-value deduction">
                -{formatCurrency(payslip.other_deductions)}
              </span>
            </div>
          )}
          <div className="breakdown-item subtotal">
            <span className="item-label">Total Deductions</span>
            <span className="item-value deduction">
              -{formatCurrency(payslip.total_deductions)}
            </span>
          </div>
        </div>
      </div>

      {/* Payment Info */}
      {payslip.payment_date && (
        <div className="payment-info">
          <span className="payment-label">Payment Date:</span>
          <span className="payment-date">{formatDate(payslip.payment_date)}</span>
        </div>
      )}

      {/* Card Actions */}
      <div className="payslip-actions">
        {!readOnly && onEdit && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(payslip)}
          >
            Edit
          </Button>
        )}
        {onDownload && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => onDownload(payslip.id)}
          >
            Download PDF
          </Button>
        )}
      </div>
    </div>
  );
};

export { PayslipCard };
