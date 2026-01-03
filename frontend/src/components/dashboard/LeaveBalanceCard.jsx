import React from 'react';
import './LeaveBalanceCard.css';

/**
 * LeaveBalanceCard Component
 * 
 * Displays leave balance with visual progress
 */
export const LeaveBalanceCard = ({ balance }) => {
  const {
    annual_leave = 0,
    used_leave = 0,
    remaining_leave = 0,
  } = balance;

  const usedPercentage = annual_leave ? (used_leave / annual_leave) * 100 : 0;

  return (
    <div className="leave-balance-content">
      <div className="leave-balance-summary">
        <div className="balance-item primary">
          <span className="balance-value">{annual_leave}</span>
          <span className="balance-label">Total Days</span>
        </div>
        <div className="balance-item used">
          <span className="balance-value">{used_leave}</span>
          <span className="balance-label">Used</span>
        </div>
        <div className="balance-item remaining">
          <span className="balance-value">{remaining_leave}</span>
          <span className="balance-label">Remaining</span>
        </div>
      </div>

      <div className="leave-progress">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${usedPercentage}%` }}
          />
        </div>
        <div className="progress-labels">
          <span className="progress-label">
            {usedPercentage.toFixed(0)}% used
          </span>
          <span className="progress-label">
            {(100 - usedPercentage).toFixed(0)}% available
          </span>
        </div>
      </div>

      <div className="leave-types">
        <div className="leave-type-item">
          <span className="leave-type-icon">🏖️</span>
          <span className="leave-type-name">Annual Leave</span>
          <span className="leave-type-days">{annual_leave} days</span>
        </div>
      </div>
    </div>
  );
};

export default LeaveBalanceCard;
