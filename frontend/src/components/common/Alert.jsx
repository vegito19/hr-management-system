import React from 'react';
import './Alert.css';

/**
 * Alert Component
 * 
 * Displays contextual feedback messages
 */
export const Alert = ({
  children,
  variant = 'info',
  onClose,
  className = '',
}) => {
  const alertClasses = ['alert', `alert-${variant}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={alertClasses} role="alert">
      <div className="alert-content">{children}</div>
      {onClose && (
        <button
          onClick={onClose}
          className="alert-close"
          aria-label="Close alert"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 4L4 12M4 4L12 12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
};

export default Alert;
