import React from 'react';
import './StatCard.css';

/**
 * StatCard Component
 * 
 * Displays a metric card with icon, value, and optional trend
 */
export const StatCard = ({
  title,
  value,
  subtitle,
  variant = 'primary',
  icon,
  trend = null,
}) => {
  const iconMap = {
    users: '👥',
    calendar: '📅',
    check: '✓',
    star: '⭐',
    clock: '🕐',
    dollar: '💰',
    x: '✗',
    bell: '🔔',
    chart: '📊',
  };

  return (
    <div className={`stat-card stat-card-${variant}`}>
      <div className="stat-header">
        <span className="stat-icon">{iconMap[icon] || '📊'}</span>
        {trend && (
          <span
            className={`stat-trend ${trend.isPositive ? 'trend-up' : 'trend-down'}`}
          >
            {trend.isPositive ? '↑' : '↓'} {trend.value}%
          </span>
        )}
      </div>
      <div className="stat-content">
        <h3 className="stat-value">{value}</h3>
        <p className="stat-title">{title}</p>
        {subtitle && <p className="stat-subtitle">{subtitle}</p>}
      </div>
    </div>
  );
};

export default StatCard;
