import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { employeeService } from '../../api/services/employeeService';
import { Spinner } from '../../components/common/Spinner';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { ToastContainer } from '../../components/common/ToastContainer';
import { useToast } from '../../hooks/useToast';
import { validateProfile } from '../../utils/validation';
import { handleApiError, handleSuccess } from '../../utils/errorHandler';
import './Profile.css';

/**
 * EmployeeProfile Component
 * 
 * Employee profile page with view/edit modes
 */
const EmployeeProfile = () => {
  const { user } = useAuth();
  const toast = useToast();

  // State management
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({});

  // Fields that employees cannot edit
  const restrictedFields = [
    'employee_id',
    'email',
    'role',
    'department',
    'position',
    'salary',
    'date_joined',
    'is_active',
  ];

  // Editable fields for employees
  const editableFields = [
    'first_name',
    'last_name',
    'phone_number',
    'emergency_contact',
    'address',
  ];

  /**
   * Fetch profile data on mount
   */
  useEffect(() => {
    fetchProfile();
  }, []);

  /**
   * Fetch employee profile
   */
  const fetchProfile = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await employeeService.getMyProfile();
      setProfile(data);
      setFormData(data);
    } catch (err) {
      console.error('Profile fetch error:', err);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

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
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    // Client-side validation
    const validationErrors = validateProfile(formData);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      toast.error(
        'Validation Error',
        'Please fix the errors in the form before submitting.'
      );
      return;
    }

    setSaving(true);

    try {
      // Only send editable fields
      const updateData = {};
      editableFields.forEach((field) => {
        if (formData[field] !== undefined) {
          updateData[field] = formData[field];
        }
      });

      const updatedProfile = await employeeService.updateMyProfile(updateData);
      setProfile(updatedProfile);
      setFormData(updatedProfile);
      setIsEditing(false);

      handleSuccess(
        toast,
        'Success!',
        'Your profile has been updated successfully.'
      );
    } catch (err) {
      console.error('Profile update error:', err);
      const errors = handleApiError(err, toast, 'Failed to update profile');
      setFieldErrors(errors);
    } finally {
      setSaving(false);
    }
  };

  /**
   * Cancel editing
   */
  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
    setError('');
    setFieldErrors({});
  };

  /**
   * Format date for display
   */
  const formatDate = (dateString) => {
    if (!dateString) return '--';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  /**
   * Loading state
   */
  if (loading) {
    return (
      <div className="page-loading">
        <Spinner size="lg" />
        <p>Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="page-error">
        <Alert variant="error">Failed to load profile</Alert>
      </div>
    );
  }

  return (
    <>
      <ToastContainer toasts={toast.toasts} onClose={toast.hideToast} />
      <div className="profile-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">View and manage your personal information</p>
        </div>

        {/* Edit Button */}
        {!isEditing && (
          <Button variant="primary" onClick={() => setIsEditing(true)}>
            Edit Profile
          </Button>
        )}
      </div>

      {/* Alerts */}
      {error && (
        <Alert variant="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Profile Content */}
      <div className="profile-content">
        {/* Profile Header Card */}
        <div className="profile-header-card">
          <div className="profile-avatar">
            {profile.first_name?.charAt(0)}{profile.last_name?.charAt(0)}
          </div>
          <div className="profile-header-info">
            <h2 className="profile-name">
              {profile.first_name} {profile.last_name}
            </h2>
            <p className="profile-position">{profile.position || 'Employee'}</p>
            <p className="profile-department">{profile.department || '--'}</p>
          </div>
          <div className="profile-status">
            <span className={`status-badge ${profile.is_active ? 'active' : 'inactive'}`}>
              {profile.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSubmit} className="profile-form">
          {/* Personal Information Section */}
          <div className="form-section">
            <h3 className="section-title">Personal Information</h3>
            <div className="form-grid">
              {/* First Name */}
              <div className="form-group">
                <label className="form-label">
                  First Name
                  {isEditing && <span className="required">*</span>}
                </label>
                <Input
                  type="text"
                  name="first_name"
                  value={formData.first_name || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                  error={fieldErrors.first_name}
                />
                {fieldErrors.first_name && (
                  <span className="field-error">{fieldErrors.first_name}</span>
                )}
              </div>

              {/* Last Name */}
              <div className="form-group">
                <label className="form-label">
                  Last Name
                  {isEditing && <span className="required">*</span>}
                </label>
                <Input
                  type="text"
                  name="last_name"
                  value={formData.last_name || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                  error={fieldErrors.last_name}
                />
                {fieldErrors.last_name && (
                  <span className="field-error">{fieldErrors.last_name}</span>
                )}
              </div>

              {/* Email (Read-only) */}
              <div className="form-group">
                <label className="form-label">
                  Email
                  <span className="read-only-badge">Read-only</span>
                </label>
                <Input
                  type="email"
                  name="email"
                  value={formData.email || ''}
                  disabled
                  className="read-only-field"
                />
              </div>

              {/* Phone Number */}
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <Input
                  type="tel"
                  name="phone_number"
                  value={formData.phone_number || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="+1 (555) 123-4567"
                  error={fieldErrors.phone_number}
                />
                {fieldErrors.phone_number && (
                  <span className="field-error">{fieldErrors.phone_number}</span>
                )}
              </div>

              {/* Address */}
              <div className="form-group full-width">
                <label className="form-label">Address</label>
                <Input
                  type="text"
                  name="address"
                  value={formData.address || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="123 Main St, City, State, ZIP"
                />
              </div>

              {/* Emergency Contact */}
              <div className="form-group full-width">
                <label className="form-label">Emergency Contact</label>
                <Input
                  type="text"
                  name="emergency_contact"
                  value={formData.emergency_contact || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Name: John Doe, Phone: +1 (555) 987-6543"
                />
              </div>
            </div>
          </div>

          {/* Employment Information Section (Read-only) */}
          <div className="form-section">
            <h3 className="section-title">
              Employment Information
              <span className="read-only-badge">Read-only</span>
            </h3>
            <div className="form-grid">
              {/* Employee ID */}
              <div className="form-group">
                <label className="form-label">Employee ID</label>
                <Input
                  type="text"
                  value={formData.employee_id || '--'}
                  disabled
                  className="read-only-field"
                />
              </div>

              {/* Department */}
              <div className="form-group">
                <label className="form-label">Department</label>
                <Input
                  type="text"
                  value={formData.department || '--'}
                  disabled
                  className="read-only-field"
                />
              </div>

              {/* Position */}
              <div className="form-group">
                <label className="form-label">Position</label>
                <Input
                  type="text"
                  value={formData.position || '--'}
                  disabled
                  className="read-only-field"
                />
              </div>

              {/* Role */}
              <div className="form-group">
                <label className="form-label">Role</label>
                <Input
                  type="text"
                  value={formData.role || '--'}
                  disabled
                  className="read-only-field"
                />
              </div>

              {/* Date Joined */}
              <div className="form-group">
                <label className="form-label">Date Joined</label>
                <Input
                  type="text"
                  value={formatDate(formData.date_joined)}
                  disabled
                  className="read-only-field"
                />
              </div>

              {/* Status */}
              <div className="form-group">
                <label className="form-label">Status</label>
                <Input
                  type="text"
                  value={formData.is_active ? 'Active' : 'Inactive'}
                  disabled
                  className="read-only-field"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          {isEditing && (
            <div className="form-actions">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={saving}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          )}
        </form>
      </div>
      </div>
    </>
  );
};

export default EmployeeProfile;
