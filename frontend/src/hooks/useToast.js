import { useState, useCallback } from 'react';

/**
 * useToast Hook
 * 
 * Hook for managing toast notifications
 * 
 * @returns {Object} { toasts, showToast, hideToast, clearToasts }
 */
const useToast = () => {
    const [toasts, setToasts] = useState([]);

    /**
     * Show toast notification
     * 
     * @param {Object} options - Toast options
     * @param {String} options.variant - Toast variant (success, error, warning, info)
     * @param {String} options.title - Toast title
     * @param {String} options.message - Toast message
     * @param {Number} options.duration - Auto-dismiss duration in ms
     * @param {String} options.position - Toast position
     */
    const showToast = useCallback((options) => {
        const id = Date.now() + Math.random();
        const toast = {
            id,
            variant: options.variant || 'info',
            title: options.title,
            message: options.message,
            duration: options.duration !== undefined ? options.duration : 5000,
            position: options.position || 'top-right',
        };

        setToasts((prev) => [...prev, toast]);

        // Auto-remove after duration
        if (toast.duration > 0) {
            setTimeout(() => {
                hideToast(id);
            }, toast.duration);
        }

        return id;
    }, []);

    /**
     * Hide specific toast
     */
    const hideToast = useCallback((id) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    /**
     * Clear all toasts
     */
    const clearToasts = useCallback(() => {
        setToasts([]);
    }, []);

    /**
     * Show success toast
     */
    const success = useCallback((title, message, duration) => {
        return showToast({ variant: 'success', title, message, duration });
    }, [showToast]);

    /**
     * Show error toast
     */
    const error = useCallback((title, message, duration) => {
        return showToast({ variant: 'error', title, message, duration });
    }, [showToast]);

    /**
     * Show warning toast
     */
    const warning = useCallback((title, message, duration) => {
        return showToast({ variant: 'warning', title, message, duration });
    }, [showToast]);

    /**
     * Show info toast
     */
    const info = useCallback((title, message, duration) => {
        return showToast({ variant: 'info', title, message, duration });
    }, [showToast]);

    return {
        toasts,
        showToast,
        hideToast,
        clearToasts,
        success,
        error,
        warning,
        info,
    };
};

export { useToast };
