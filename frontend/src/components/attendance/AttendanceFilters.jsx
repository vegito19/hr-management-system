import React from 'react';
import { Input } from '../common/Input';
import './AttendanceFilters.css';

/**
 * AttendanceFilters Component
 * 
 * Filter controls for admin attendance view
 */
export const AttendanceFilters = ({ filters, onFilterChange, onSearch }) => {
  const [searchTerm, setSearchTerm] = React.useState(filters.search || '');

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onSearch(searchTerm);
  };

  return (
    <div className="attendance-filters">
      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="search-form">
        <Input
          type="text"
          placeholder="Search by employee name or ID..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="search-input"
        />
        <button type="submit" className="search-button">
          🔍
        </button>
      </form>

      {/* Filter Controls */}
      <div className="filter-controls">
        {/* Date Filter */}
        <div className="filter-group">
          <label htmlFor="date-filter">Date</label>
          <input
            type="date"
            id="date-filter"
            value={filters.date}
            onChange={(e) => onFilterChange('date', e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className="filter-input"
          />
        </div>

        {/* Department Filter */}
        <div className="filter-group">
          <label htmlFor="department-filter">Department</label>
          <select
            id="department-filter"
            value={filters.department}
            onChange={(e) => onFilterChange('department', e.target.value)}
            className="filter-select"
          >
            <option value="">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Sales">Sales</option>
            <option value="Marketing">Marketing</option>
            <option value="HR">Human Resources</option>
            <option value="Finance">Finance</option>
            <option value="Operations">Operations</option>
          </select>
        </div>

        {/* Status Filter */}
        <div className="filter-group">
          <label htmlFor="status-filter">Status</label>
          <select
            id="status-filter"
            value={filters.status}
            onChange={(e) => onFilterChange('status', e.target.value)}
            className="filter-select"
          >
            <option value="">All Statuses</option>
            <option value="PRESENT">Present</option>
            <option value="ABSENT">Absent</option>
            <option value="HALF_DAY">Half Day</option>
            <option value="LATE">Late</option>
            <option value="LEAVE">On Leave</option>
          </select>
        </div>

        {/* Reset Filters */}
        <button
          type="button"
          onClick={() => {
            setSearchTerm('');
            onFilterChange('department', '');
            onFilterChange('status', '');
            onSearch('');
          }}
          className="reset-button"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );
};

export default AttendanceFilters;
