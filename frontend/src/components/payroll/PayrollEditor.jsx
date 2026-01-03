import React, { useState, useEffect } from 'react';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Alert } from '../common/Alert';
import { validatePayroll } from '../../utils/validation';
import './PayrollEditor.css';

/**
 * PayrollEditor Component
 * 
 * Admin component for creating/editing payroll
 * 
 * @param {Object} payslip - Payslip to edit (null for new)
 * @param {Array} employees - List of employees
 * @param {Function} onSave - Save callback
 * @param {Function} onCancel - Cancel callback
 */
const PayrollEditor = ({ payslip, employees, onSave, onCancel }) => {
  // State management
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formData, setFormData] = useState({
    employee: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    basic_salary: '',
    allowances: '0',
    bonus: '0',
    tax: '0',
    insurance: '0',
    other_deductions: '0',
    status: 'DRAFT',
    payment_date: '',
  });

  /**
   * Initialize form data
   */
  useEffect(() => {
    if (payslip) {
      setFormData({
        employee: payslip.employee?.id || '',
        month: payslip.month || new Date().getMonth() + 1,
        year: payslip.year || new Date().getFullYear(),
        basic_salary: payslip.basic_salary?.toString() || '',
        allowances: payslip.allowances?.toString() || '0',
        bonus: payslip.bonus?.toString() || '0',
        tax: payslip.tax?.toString() || '0',
        insurance: payslip.insurance?.toString() || '0',
        other_deductions: payslip.other_deductions?.toString() || '0',
        status: payslip.status || 'DRAFT',
        payment_date: payslip.payment_date || '',
      });
    }
  }, [payslip]);

  /**
   * Handle input change
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  /**
   * Calculate gross salary
   */
  const calculateGrossSalary = () => {
    const basic = parseFloat(formData.basic_salary) || 0;
    const allowances = parseFloat(formData.allowances) || 0;
    const bonus = parseFloat(formData.bonus) || 0;
    return basic + allowances + bonus;
  };

  /**
   * Calculate total deductions
   */
  const calculateTotalDeductions = () => {
    const tax = parseFloat(formData.tax) || 0;
    const insurance = parseFloat(formData.insurance) || 0;
    const other = parseFloat(formData.other_deductions) || 0;
    return tax + insurance + other;
  };

  /**
   * Calculate net salary
   */
  const calculateNetSalary = () => {
    return calculateGrossSalary() - calculateTotalDeductions();
  };

  /**
   * Format currency for display
   */
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  /**
   * Validate form using validation utility
   */
  const validateForm = () => {
    const errors = validatePayroll(formData);
    setFieldErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      setError(firstError);
      return false;
    }
    
    setError('');
    return true;
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const payslipData = {
        employee: formData.employee,
        month: parseInt(formData.month),
        year: parseInt(formData.year),
        basic_salary: parseFloat(formData.basic_salary),
        allowances: parseFloat(formData.allowances) || 0,
        bonus: parseFloat(formData.bonus) || 0,
        tax: parseFloat(formData.tax) || 0,
        insurance: parseFloat(formData.insurance) || 0,
        other_deductions: parseFloat(formData.other_deductions) || 0,
        status: formData.status,
      };

      if (formData.payment_date) {
        payslipData.payment_date = formData.payment_date;
      }

      await onSave(payslipData);
    } catch (err) {
      console.error('Save error:', err);
      setError(err.response?.data?.detail || 'Failed to save payslip');
      setLoading(false);
    }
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

  return (
    <div className="payroll-editor">
      <div className="editor-header">
        <h2 className="editor-title">
          {payslip ? 'Edit Payslip' : 'Generate Payslip'}
        </h2>
        <button
          type="button"
          className="close-button"
          onClick={onCancel}
          disabled={loading}
        >
          ✕
        </button>
      </div>

      {error && (
        <Alert variant="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="editor-form">
        {/* Basic Information */}
        <div className="form-section">
          <h3 className="section-title">Basic Information</h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                Employee <span className="required">*</span>
              </label>
              <select
                name="employee"
                value={formData.employee}
                onChange={handleChange}
                className={`form-select ${fieldErrors.employee ? 'error' : ''}`}
                required
                disabled={!!payslip}
              >
                <option value="">Select Employee</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.first_name} {emp.last_name} ({emp.employee_id})
                  </option>
                ))}
              </select>
              {fieldErrors.employee && (
                <span className="field-error">{fieldErrors.employee}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Month <span className="required">*</span>
              </label>
              <select
                name="month"
                value={formData.month}
                onChange={handleChange}
                className="form-select"
                required
              >
                {getMonths().map((month) => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                Year <span className="required">*</span>
              </label>
              <select
                name="year"
                value={formData.year}
                onChange={handleChange}
                className="form-select"
                required
              >
                {getYears().map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="form-select"
              >
                <option value="DRAFT">Draft</option>
                <option value="APPROVED">Approved</option>
                <option value="PAID">Paid</option>
              </select>
            </div>
          </div>
        </div>

        {/* Earnings */}
        <div className="form-section">
          <h3 className="section-title">Earnings</h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                Basic Salary <span className="required">*</span>
              </label>
              <Input
                type="number"
                name="basic_salary"
                value={formData.basic_salary}
                onChange={handleChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                required
                error={fieldErrors.basic_salary}
              />
              {fieldErrors.basic_salary && (
                <span className="field-error">{fieldErrors.basic_salary}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Allowances</label>
              <Input
                type="number"
                name="allowances"
                value={formData.allowances}
                onChange={handleChange}
                placeholder="0.00"
                step="0.01"
                min="0"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Bonus</label>
              <Input
                type="number"
                name="bonus"
                value={formData.bonus}
                onChange={handleChange}
                placeholder="0.00"
                step="0.01"
                min="0"
              />
            </div>

            <div className="form-group calculated">
              <label className="form-label">Gross Salary</label>
              <div className="calculated-value">
                {formatCurrency(calculateGrossSalary())}
              </div>
            </div>
          </div>
        </div>

        {/* Deductions */}
        <div className="form-section">
          <h3 className="section-title">Deductions</h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Tax</label>
              <Input
                type="number"
                name="tax"
                value={formData.tax}
                onChange={handleChange}
                placeholder="0.00"
                step="0.01"
                min="0"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Insurance</label>
              <Input
                type="number"
                name="insurance"
                value={formData.insurance}
                onChange={handleChange}
                placeholder="0.00"
                step="0.01"
                min="0"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Other Deductions</label>
              <Input
                type="number"
                name="other_deductions"
                value={formData.other_deductions}
                onChange={handleChange}
                placeholder="0.00"
                step="0.01"
                min="0"
              />
            </div>

            <div className="form-group calculated">
              <label className="form-label">Total Deductions</label>
              <div className="calculated-value deduction">
                {formatCurrency(calculateTotalDeductions())}
              </div>
            </div>
          </div>
        </div>

        {/* Net Salary */}
        <div className="net-salary-section">
          <span className="net-salary-label">Net Salary:</span>
          <span className={`net-salary-value ${calculateNetSalary() < 0 ? 'negative' : ''}`}>
            {formatCurrency(calculateNetSalary())}
          </span>
        </div>
        {fieldErrors.net_salary && (
          <Alert variant="error">
            {fieldErrors.net_salary}
          </Alert>
        )}

        {/* Payment Date (if paid) */}
        {formData.status === 'PAID' && (
          <div className="form-section">
            <h3 className="section-title">Payment Information</h3>
            <div className="form-group">
              <label className="form-label">
                Payment Date <span className="required">*</span>
              </label>
              <Input
                type="date"
                name="payment_date"
                value={formData.payment_date}
                onChange={handleChange}
                required
                error={fieldErrors.payment_date}
              />
              {fieldErrors.payment_date && (
                <span className="field-error">{fieldErrors.payment_date}</span>
              )}
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="editor-actions">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            disabled={loading}
          >
            {loading ? 'Saving...' : payslip ? 'Update Payslip' : 'Create Payslip'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export { PayrollEditor };
