import React from 'react';
import './QuickActionCard.css';

/**
 * QuickActionCard Component
 * 
 * Displays a quick action card with title, description, and action button
 */
export const QuickActionCard = ({
  title,
  description,
  icon,
  action,
  variant = 'default',
}) => {
  const iconMap = {
    clock: '🕐',
    calendar: '📅',
    dollar: '💰',
    user: '👤',
    check: '✓',
    chart: '📊',
  };

  return (
    <div className={`quick-action-card quick-action-${variant}`}>
      <div className="quick-action-icon">
        {iconMap[icon] || '📋'}
      </div>
      <div className="quick-action-content">
        <h3 className="quick-action-title">{title}</h3>
        <p className="quick-action-description">{description}</p>
      </div>
      <div className="quick-action-button">
        {action}
      </div>
    </div>
  );
};

export default QuickActionCard;
