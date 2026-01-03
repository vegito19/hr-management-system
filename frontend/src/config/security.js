/**
 * Security Configuration
 * 
 * Security settings and constants for Dayflow HRMS
 */

/**
 * Token Configuration
 */
export const TOKEN_CONFIG = {
    // Access token storage key
    ACCESS_TOKEN_KEY: 'dayflow_access_token',

    // Refresh token storage key
    REFRESH_TOKEN_KEY: 'dayflow_refresh_token',

    // Token expiration buffer (5 minutes before actual expiration)
    EXPIRATION_BUFFER: 5 * 60 * 1000,

    // Max token age (15 minutes for access token)
    MAX_ACCESS_TOKEN_AGE: 15 * 60 * 1000,

    // Max refresh token age (7 days)
    MAX_REFRESH_TOKEN_AGE: 7 * 24 * 60 * 60 * 1000,

    // Token refresh threshold (2 minutes before expiration)
    REFRESH_THRESHOLD: 2 * 60 * 1000,
};

/**
 * Role-Based Access Control (RBAC)
 */
export const ROLES = {
    ADMIN: 'ADMIN',
    EMPLOYEE: 'EMPLOYEE',
};

export const PERMISSIONS = {
    // Employee Management
    VIEW_OWN_PROFILE: ['ADMIN', 'EMPLOYEE'],
    EDIT_OWN_PROFILE: ['ADMIN', 'EMPLOYEE'],
    VIEW_ALL_EMPLOYEES: ['ADMIN'],
    MANAGE_EMPLOYEES: ['ADMIN'],

    // Attendance
    VIEW_OWN_ATTENDANCE: ['ADMIN', 'EMPLOYEE'],
    MANAGE_OWN_ATTENDANCE: ['ADMIN', 'EMPLOYEE'],
    VIEW_TEAM_ATTENDANCE: ['ADMIN'],
    MANAGE_TEAM_ATTENDANCE: ['ADMIN'],

    // Leave Management
    VIEW_OWN_LEAVES: ['ADMIN', 'EMPLOYEE'],
    APPLY_LEAVE: ['ADMIN', 'EMPLOYEE'],
    CANCEL_OWN_LEAVE: ['ADMIN', 'EMPLOYEE'],
    VIEW_ALL_LEAVES: ['ADMIN'],
    APPROVE_REJECT_LEAVES: ['ADMIN'],

    // Payroll
    VIEW_OWN_PAYROLL: ['ADMIN', 'EMPLOYEE'],
    VIEW_ALL_PAYROLL: ['ADMIN'],
    MANAGE_PAYROLL: ['ADMIN'],

    // Reports
    VIEW_BASIC_REPORTS: ['ADMIN', 'EMPLOYEE'],
    VIEW_ADMIN_REPORTS: ['ADMIN'],
    EXPORT_REPORTS: ['ADMIN'],
};

/**
 * Security Headers
 */
export const SECURITY_HEADERS = {
    // Content Security Policy
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';",

    // Prevent clickjacking
    'X-Frame-Options': 'DENY',

    // XSS Protection
    'X-XSS-Protection': '1; mode=block',

    // Content Type Options
    'X-Content-Type-Options': 'nosniff',

    // Referrer Policy
    'Referrer-Policy': 'strict-origin-when-cross-origin',

    // Permissions Policy
    'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
};

/**
 * Input Validation Patterns
 */
export const VALIDATION_PATTERNS = {
    // Email pattern
    EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,

    // Phone pattern (international)
    PHONE: /^[\d\s\-\(\)\+]+$/,

    // Alphanumeric with spaces
    ALPHANUMERIC: /^[a-zA-Z0-9\s]+$/,

    // Letters only
    LETTERS: /^[a-zA-Z\s]+$/,

    // Numbers only
    NUMBERS: /^\d+$/,

    // No script tags (XSS prevention)
    NO_SCRIPT: /<script|<\/script|javascript:|onerror=|onload=/i,

    // SQL injection patterns
    SQL_INJECTION: /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)|(-{2})|(\/{2})|(\*\/)|(\bOR\b.*=.*)/i,
};

/**
 * Rate Limiting Configuration
 */
export const RATE_LIMIT = {
    // Max login attempts
    MAX_LOGIN_ATTEMPTS: 5,

    // Login attempt window (15 minutes)
    LOGIN_ATTEMPT_WINDOW: 15 * 60 * 1000,

    // Lockout duration (30 minutes)
    LOCKOUT_DURATION: 30 * 60 * 1000,

    // Max API requests per minute
    MAX_REQUESTS_PER_MINUTE: 60,
};

/**
 * Data Encryption Configuration
 */
export const ENCRYPTION_CONFIG = {
    // Fields that should be encrypted in transit
    SENSITIVE_FIELDS: [
        'salary',
        'basic_salary',
        'allowances',
        'bonus',
        'tax',
        'insurance',
        'bank_account',
        'ssn',
        'national_id',
    ],

    // Fields that should be masked in logs
    MASKED_FIELDS: [
        'password',
        'token',
        'refresh_token',
        'access_token',
        'ssn',
        'national_id',
    ],
};

/**
 * Session Management
 */
export const SESSION_CONFIG = {
    // Session timeout (30 minutes of inactivity)
    TIMEOUT: 30 * 60 * 1000,

    // Warning before timeout (5 minutes)
    TIMEOUT_WARNING: 5 * 60 * 1000,

    // Check interval (1 minute)
    CHECK_INTERVAL: 60 * 1000,
};

/**
 * Audit Logging Configuration
 */
export const AUDIT_CONFIG = {
    // Actions that require audit logging
    AUDITED_ACTIONS: [
        'LOGIN',
        'LOGOUT',
        'FAILED_LOGIN',
        'PASSWORD_CHANGE',
        'PROFILE_UPDATE',
        'ROLE_CHANGE',
        'EMPLOYEE_CREATE',
        'EMPLOYEE_DELETE',
        'PAYROLL_CREATE',
        'PAYROLL_UPDATE',
        'LEAVE_APPROVE',
        'LEAVE_REJECT',
        'DATA_EXPORT',
    ],

    // Retention period (90 days)
    RETENTION_DAYS: 90,
};

/**
 * Password Policy
 */
export const PASSWORD_POLICY = {
    // Minimum length
    MIN_LENGTH: 8,

    // Maximum length
    MAX_LENGTH: 128,

    // Require uppercase
    REQUIRE_UPPERCASE: true,

    // Require lowercase
    REQUIRE_LOWERCASE: true,

    // Require numbers
    REQUIRE_NUMBERS: true,

    // Require special characters
    REQUIRE_SPECIAL: true,

    // Special characters allowed
    SPECIAL_CHARS: '!@#$%^&*()_+-=[]{}|;:,.<>?',

    // Password history (prevent reuse of last 5 passwords)
    HISTORY_COUNT: 5,

    // Password expiration (90 days)
    EXPIRATION_DAYS: 90,
};
