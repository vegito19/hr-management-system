import React from 'react';
import { Toast } from './Toast';
import './ToastContainer.css';

/**
 * ToastContainer Component
 * 
 * Container for rendering multiple toast notifications
 * 
 * @param {Array} toasts - Array of toast objects
 * @param {Function} onClose - Close callback
 */
const ToastContainer = ({ toasts, onClose }) => {
  // Group toasts by position
  const groupedToasts = toasts.reduce((acc, toast) => {
    const position = toast.position || 'top-right';
    if (!acc[position]) {
      acc[position] = [];
    }
    acc[position].push(toast);
    return acc;
  }, {});

  return (
    <>
      {Object.entries(groupedToasts).map(([position, positionToasts]) => (
        <div key={position} className={`toast-container toast-container-${position}`}>
          {positionToasts.map((toast) => (
            <Toast
              key={toast.id}
              variant={toast.variant}
              title={toast.title}
              message={toast.message}
              duration={0} // Container handles duration
              onClose={() => onClose(toast.id)}
              position={position}
            />
          ))}
        </div>
      ))}
    </>
  );
};

export { ToastContainer };
