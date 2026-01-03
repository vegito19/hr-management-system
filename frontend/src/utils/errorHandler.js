/**
 * Error Handler Utilities
 * 
 * Utilities for handling API errors and generating user-friendly messages
 */

/**
 * Extract error message from API response
 */
export const extractErrorMessage = (error) => {
    // Network error
    if (!error.response) {
        return 'Network error. Please check your internet connection.';
    }

    const { status, data } = error.response;

    // Handle specific status codes
    switch (status) {
        case 400:
            // Bad Request - extract field-specific errors
            if (data && typeof data === 'object') {
                if (data.detail) {
                    return data.detail;
                }
                if (data.message) {
                    return data.message;
                }
                // Extract first field error
                const firstError = Object.values(data)[0];
                if (Array.isArray(firstError)) {
                    return firstError[0];
                }
                if (typeof firstError === 'string') {
                    return firstError;
                }
            }
            return 'Invalid request. Please check your input.';

        case 401:
            return 'Session expired. Please log in again.';

        case 403:
            return 'You do not have permission to perform this action.';

        case 404:
            return 'The requested resource was not found.';

        case 409:
            return data?.detail || 'A conflict occurred. This resource may already exist.';

        case 422:
            return data?.detail || 'Validation error. Please check your input.';

        case 429:
            return 'Too many requests. Please try again later.';

        case 500:
            return 'Server error. Please try again later.';

        case 502:
            return 'Bad gateway. The server is temporarily unavailable.';

        case 503:
            return 'Service unavailable. Please try again later.';

        default:
            return data?.detail || data?.message || 'An unexpected error occurred.';
    }
};

/**
 * Extract field-specific errors from API response
 */
export const extractFieldErrors = (error) => {
    if (!error.response || !error.response.data) {
        return {};
    }

    const { data } = error.response;
    const fieldErrors = {};

    // Check if data is an object with field errors
    if (typeof data === 'object' && !data.detail && !data.message) {
        Object.keys(data).forEach((field) => {
            const fieldError = data[field];
            if (Array.isArray(fieldError)) {
                fieldErrors[field] = fieldError[0];
            } else if (typeof fieldError === 'string') {
                fieldErrors[field] = fieldError;
            }
        });
    }

    return fieldErrors;
};

/**
 * Format validation errors for display
 */
export const formatValidationErrors = (errors) => {
    if (!errors || Object.keys(errors).length === 0) {
        return null;
    }

    const errorMessages = Object.entries(errors).map(([field, message]) => {
        const fieldName = field
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase());
        return `${fieldName}: ${message}`;
    });

    return errorMessages.join('\n');
};

/**
 * Handle API error with toast notification
 */
export const handleApiError = (error, toast, customMessage = null) => {
    const message = customMessage || extractErrorMessage(error);
    const fieldErrors = extractFieldErrors(error);

    if (Object.keys(fieldErrors).length > 0) {
        const formattedErrors = formatValidationErrors(fieldErrors);
        toast.error('Validation Error', formattedErrors);
        return fieldErrors;
    }

    toast.error('Error', message);
    return {};
};

/**
 * Success handler with toast notification
 */
export const handleSuccess = (toast, title, message, duration = 3000) => {
    toast.success(title, message, duration);
};

/**
 * Warning handler with toast notification
 */
export const handleWarning = (toast, title, message, duration = 4000) => {
    toast.warning(title, message, duration);
};

/**
 * Info handler with toast notification
 */
export const handleInfo = (toast, title, message, duration = 4000) => {
    toast.info(title, message, duration);
};

/**
 * Retry handler for failed requests
 */
export const createRetryHandler = (maxRetries = 3, delay = 1000) => {
    return async(fn, ...args) => {
        let lastError;

        for (let i = 0; i < maxRetries; i++) {
            try {
                return await fn(...args);
            } catch (error) {
                lastError = error;

                // Don't retry on client errors (4xx)
                if (error.response && error.response.status >= 400 && error.response.status < 500) {
                    throw error;
                }

                // Wait before retrying
                if (i < maxRetries - 1) {
                    await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
                }
            }
        }

        throw lastError;
    };
};

