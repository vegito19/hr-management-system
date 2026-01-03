import React, { useEffect } from 'react';
import './Toast.css';

/**
 * Toast Component
 * 
 * Notification toast for success/error/warning/info messages
 * 
 * @param {String} variant - Toast variant (success, error, warning, info)
 * @param {String} title - Toast title
 * @param {String} message - Toast message
 * @param {Number} duration - Auto-dismiss duration in ms (0 = no auto-dismiss)
 * @param {Function} onClose - Close callback
 * @param {String} position - Toast position (top-right, top-left, bottom-right, bottom-left)
 */
const Toast = ({
  variant = 'info',
  title,
  message,
  duration = 5000,
  onClose,
  position = 'top-right',
}) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose?.();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const getIcon = () => {
    switch (variant) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'info':
        return 'ℹ';
      default:
        return 'ℹ';
    }
  };

  return (
    <div className={`toast toast-${variant} toast-${position}`}>
      <div className="toast-icon">{getIcon()}</div>
      <div className="toast-content">
        {title && <div className="toast-title">{title}</div>}
        {message && <div className="toast-message">{message}</div>}
      </div>
      {onClose && (
        <button
          type="button"
          className="toast-close"
          onClick={onClose}
          aria-label="Close notification"
        >
          ✕
        </button>
      )}
    </div>
  );
};

export { Toast };
