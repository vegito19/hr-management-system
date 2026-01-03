import React, { useState } from 'react';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Alert } from '../common/Alert';
import './LeaveApplicationForm.css';

/**
 * LeaveApplicationForm Component
 * 
 * Form for applying for leave
 */
export const LeaveApplicationForm = ({ onSubmit, onCancel, leaveBalance }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    leave_type: 'CASUAL',
    start_date: '',
    end_date: '',
    reason: '',
    half_day: false,
  });

  /**
   * Calculate number of days
   */
  const calculateDays = () => {
    if (!formData.start_date || !formData.end_date) return 0;
    
    const start = new Date(formData.start_date);
    const end = new Date(formData.end_date);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    
    return formData.half_day ? 0.5 : diffDays;
  };

  /**
   * Get available balance for selected leave type
   */
  const getAvailableBalance = () => {
    if (!leaveBalance) return 0;
    
    const typeMap = {
      'SICK': leaveBalance.sick_leave_remaining,
      'CASUAL': leaveBalance.casual_leave_remaining,
      'ANNUAL': leaveBalance.annual_leave_remaining,
      'UNPAID': Infinity,
    };
    
    return typeMap[formData.leave_type] || 0;
  };

  /**
   * Validate form
   */
  const validateForm = () => {
    if (!formData.start_date) {
      setError('Please select a start date');
      return false;
    }

    if (!formData.end_date) {
      setError('Please select an end date');
      return false;
    }

    const start = new Date(formData.start_date);
    const end = new Date(formData.end_date);
    
    if (end < start) {
      setError('End date must be after start date');
      return false;
    }

    if (!formData.reason || formData.reason.trim().length < 10) {
      setError('Please provide a reason (minimum 10 characters)');
      return false;
    }

    const days = calculateDays();
    const available = getAvailableBalance();
    
    if (formData.leave_type !== 'UNPAID' && days > available) {
      setError(`Insufficient ${formData.leave_type.toLowerCase()} leave balance. Available: ${available} days`);
      return false;
    }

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
      await onSubmit(formData);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit leave application');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle input change
   */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const days = calculateDays();
  const available = getAvailableBalance();

  return (
    <div className="leave-application-form-container">
      <div className="form-header">
        <h3 className="form-title">Apply for Leave</h3>
        <button className="close-button" onClick={onCancel} type="button">
          ✕
        </button>
      </div>

      {error && (
        <Alert variant="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="leave-form">
        {/* Leave Type */}
        <div className="form-group">
          <label htmlFor="leave_type" className="form-label">
            Leave Type <span className="required">*</span>
          </label>
          <select
            id="leave_type"
            name="leave_type"
            value={formData.leave_type}
            onChange={handleChange}
            className="form-select"
            required
          >
            <option value="SICK">Sick Leave</option>
            <option value="CASUAL">Casual Leave</option>
            <option value="ANNUAL">Annual Leave</option>
            <option value="UNPAID">Unpaid Leave</option>
          </select>
          {formData.leave_type !== 'UNPAID' && (
            <span className="form-hint">
              Available: {available} days
            </span>
          )}
        </div>

        {/* Date Range */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="start_date" className="form-label">
              Start Date <span className="required">*</span>
            </label>
            <input
              type="date"
              id="start_date"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="end_date" className="form-label">
              End Date <span className="required">*</span>
            </label>
            <input
              type="date"
              id="end_date"
              name="end_date"
              value={formData.end_date}
              onChange={handleChange}
              min={formData.start_date || new Date().toISOString().split('T')[0]}
              className="form-input"
              required
            />
          </div>
        </div>

        {/* Half Day Checkbox */}
        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="half_day"
              checked={formData.half_day}
              onChange={handleChange}
              disabled={formData.start_date !== formData.end_date}
              className="form-checkbox"
            />
            <span>Half Day Leave</span>
          </label>
          {formData.start_date !== formData.end_date && (
            <span className="form-hint">
              Half day option available only for single day leave
            </span>
          )}
        </div>

        {/* Duration Display */}
        {days > 0 && (
          <div className="duration-display">
            <span className="duration-label">Duration:</span>
            <span className="duration-value">{days} {days === 1 ? 'day' : 'days'}</span>
            {days > available && formData.leave_type !== 'UNPAID' && (
              <span className="duration-warning">
                ⚠️ Exceeds available balance
              </span>
            )}
          </div>
        )}

        {/* Reason */}
        <div className="form-group">
          <label htmlFor="reason" className="form-label">
            Reason <span className="required">*</span>
          </label>
          <textarea
            id="reason"
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            rows={4}
            placeholder="Please provide a detailed reason for your leave request..."
            className="form-textarea"
            required
            minLength={10}
          />
          <span className="form-hint">
            {formData.reason.length}/500 characters (min 10)
          </span>
        </div>

        {/* Form Actions */}
        <div className="form-actions">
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
            {loading ? 'Submitting...' : 'Submit Application'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default LeaveApplicationForm;
