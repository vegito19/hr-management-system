import { PERMISSIONS, VALIDATION_PATTERNS, ENCRYPTION_CONFIG } from '../config/security';

/**
 * Security Utilities
 * 
 * Helper functions for security operations
 */

/**
 * Check if user has permission
 * 
 * @param {String} permission - Permission to check
 * @param {String} userRole - User's role
 * @returns {Boolean}
 */
export const hasPermission = (permission, userRole) => {
    if (!permission || !userRole) return false;

    const allowedRoles = PERMISSIONS[permission];
    if (!allowedRoles) return false;

    return allowedRoles.includes(userRole);
};

/**
 * Sanitize input to prevent XSS attacks
 * 
 * @param {String} input - User input
 * @returns {String} Sanitized input
 */
export const sanitizeInput = (input) => {
    if (typeof input !== 'string') return input;

    // Remove script tags and dangerous patterns
    let sanitized = input
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/onerror=/gi, '')
        .replace(/onload=/gi, '')
        .replace(/onclick=/gi, '')
        .replace(/on\w+=/gi, '');

    // Encode HTML entities
    const div = document.createElement('div');
    div.textContent = sanitized;
    sanitized = div.innerHTML;

    return sanitized;
};

/**
 * Validate input against dangerous patterns
 * 
 * @param {String} input - User input
 * @returns {Boolean}
 */
export const isInputSafe = (input) => {
    if (typeof input !== 'string') return true;

    // Check for script tags
    if (VALIDATION_PATTERNS.NO_SCRIPT.test(input)) {
        return false;
    }

    // Check for SQL injection patterns
    if (VALIDATION_PATTERNS.SQL_INJECTION.test(input)) {
        return false;
    }

    return true;
};

/**
 * Sanitize object (recursively sanitize all string values)
 * 
 * @param {Object} obj - Object to sanitize
 * @returns {Object} Sanitized object
 */
export const sanitizeObject = (obj) => {
    if (!obj || typeof obj !== 'object') return obj;

    const sanitized = Array.isArray(obj) ? [] : {};

    for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
            const value = obj[key];

            if (typeof value === 'string') {
                sanitized[key] = sanitizeInput(value);
            } else if (typeof value === 'object') {
                sanitized[key] = sanitizeObject(value);
            } else {
                sanitized[key] = value;
            }
        }
    }

    return sanitized;
};

/**
 * Mask sensitive data for logging
 * 
 * @param {String} field - Field name
 * @param {String} value - Field value
 * @returns {String} Masked value
 */
export const maskSensitiveData = (field, value) => {
    if (!value) return value;

    if (ENCRYPTION_CONFIG.MASKED_FIELDS.includes(field)) {
        return '***REDACTED***';
    }

    // Mask SSN (show last 4 digits)
    if (field === 'ssn' || field === 'national_id') {
        return `***-**-${value.slice(-4)}`;
    }

    // Mask email (show first char and domain)
    if (field === 'email' && typeof value === 'string' && value.includes('@')) {
        const [username, domain] = value.split('@');
        return `${username[0]}***@${domain}`;
    }

    return value;
};

/**
 * Generate secure random token
 * 
 * @param {Number} length - Token length
 * @returns {String} Random token
 */
export const generateSecureToken = (length = 32) => {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * Validate password strength
 * 
 * @param {String} password - Password to validate
 * @returns {Object} { isValid, errors }
 */
export const validatePasswordStrength = (password) => {
    const errors = [];

    if (!password) {
        errors.push('Password is required');
        return { isValid: false, errors };
    }

    if (password.length < 8) {
        errors.push('Password must be at least 8 characters long');
    }

    if (!/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
    }

    if (!/\d/.test(password)) {
        errors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
        errors.push('Password must contain at least one special character');
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
};

/**
 * Check if token is expired
 * 
 * @param {String} token - JWT token
 * @returns {Boolean}
 */
export const isTokenExpired = (token) => {
    if (!token) return true;

    try {
        // Decode JWT payload (without verification - just for expiration check)
        const payload = JSON.parse(atob(token.split('.')[1]));
        const expirationTime = payload.exp * 1000; // Convert to milliseconds
        const currentTime = Date.now();

        // Add 5-minute buffer
        return currentTime >= (expirationTime - 5 * 60 * 1000);
    } catch (error) {
        console.error('Token decode error:', error);
        return true;
    }
};

/**
 * Get token expiration time
 * 
 * @param {String} token - JWT token
 * @returns {Number|null} Expiration timestamp
 */
export const getTokenExpiration = (token) => {
    if (!token) return null;

    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp * 1000;
    } catch (error) {
        console.error('Token decode error:', error);
        return null;
    }
};

/**
 * Encrypt sensitive data (base64 encoding for demo - use proper encryption in production)
 * 
 * @param {String} data - Data to encrypt
 * @returns {String} Encrypted data
 */
export const encryptData = (data) => {
    if (!data) return data;

    try {
        // In production, use proper encryption algorithm (AES-256, etc.)
        // This is a simple base64 encoding for demonstration
        return btoa(data);
    } catch (error) {
        console.error('Encryption error:', error);
        return data;
    }
};

/**
 * Decrypt sensitive data
 * 
 * @param {String} encryptedData - Encrypted data
 * @returns {String} Decrypted data
 */
export const decryptData = (encryptedData) => {
    if (!encryptedData) return encryptedData;

    try {
        // In production, use proper decryption algorithm
        return atob(encryptedData);
    } catch (error) {
        console.error('Decryption error:', error);
        return encryptedData;
    }
};

/**
 * Create secure headers for API requests
 * 
 * @param {String} token - Access token
 * @returns {Object} Headers object
 */
export const createSecureHeaders = (token) => {
    const headers = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    // Add CSRF token if available
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (csrfToken) {
        headers['X-CSRF-Token'] = csrfToken;
    }

    return headers;
};

/**
 * Log security event (for audit trail)
 * 
 * @param {String} action - Action performed
 * @param {Object} details - Additional details
 */
export const logSecurityEvent = (action, details = {}) => {
    const event = {
        action,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        ...details,
    };

    // In production, send to audit logging service
    console.log('[SECURITY EVENT]', event);

    // Store in localStorage for demo (use proper audit logging in production)
    try {
        const auditLog = JSON.parse(localStorage.getItem('audit_log') || '[]');
        auditLog.push(event);

        // Keep only last 100 events
        if (auditLog.length > 100) {
            auditLog.shift();
        }

        localStorage.setItem('audit_log', JSON.stringify(auditLog));
    } catch (error) {
        console.error('Audit log error:', error);
    }
};

/**
 * Clear all security-sensitive data
 */
export const clearSecurityData = () => {
    try {
        // Clear tokens
        localStorage.removeItem('dayflow_access_token');
        localStorage.removeItem('dayflow_refresh_token');
        sessionStorage.clear();

        // Clear cookies (if any)
        document.cookie.split(";").forEach((c) => {
            document.cookie = c
                .replace(/^ +/, "")
                .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
        });

        logSecurityEvent('SECURITY_DATA_CLEARED');
    } catch (error) {
        console.error('Clear security data error:', error);
    }
};

/**
 * Rate limiting check (client-side)
 * 
 * @param {String} key - Rate limit key (e.g., 'login_attempts')
 * @param {Number} maxAttempts - Maximum attempts allowed
 * @param {Number} windowMs - Time window in milliseconds
 * @returns {Boolean} true if rate limit exceeded
 */
export const isRateLimited = (key, maxAttempts, windowMs) => {
    try {
        const now = Date.now();
        const attemptsKey = `rate_limit_${key}`;
        const attempts = JSON.parse(localStorage.getItem(attemptsKey) || '[]');

        // Filter attempts within time window
        const recentAttempts = attempts.filter(timestamp => now - timestamp < windowMs);

        // Update attempts
        localStorage.setItem(attemptsKey, JSON.stringify([...recentAttempts, now]));

        return recentAttempts.length >= maxAttempts;
    } catch (error) {
        console.error('Rate limit check error:', error);
        return false;
    }
};

/**
 * Clear rate limit data
 * 
 * @param {String} key - Rate limit key
 */
export const clearRateLimit = (key) => {
    try {
        localStorage.removeItem(`rate_limit_${key}`);
    } catch (error) {
        console.error('Clear rate limit error:', error);
    }
};
