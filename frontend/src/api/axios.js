import axios from 'axios';
import { createSecureHeaders, logSecurityEvent, isTokenExpired } from '../utils/security';

/**
 * Axios Instance with Security Configuration
 * 
 * Centralized API client with security features:
 * - Automatic token injection
 * - Token refresh on expiration
 * - Request/response interceptors
 * - Security headers
 * - Error handling
 */

// Base URL from environment variable
const BASE_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Create axios instance
const api = axios.create({
    baseURL: BASE_URL,
    timeout: 30000, // 30 second timeout
    headers: {
        'Content-Type': 'application/json',
    },
    // Credentials for CORS
    withCredentials: true,
});

/**
 * Request Interceptor
 * 
 * - Add authentication token
 * - Add security headers
 * - Log request (for audit)
 */
api.interceptors.request.use(
    async(config) => {
        try {
            // Get access token from localStorage
            const accessToken = localStorage.getItem('dayflow_access_token');

            // Check if token is expired
            if (accessToken && isTokenExpired(accessToken)) {
                // Token is expired, attempt refresh
                const refreshToken = localStorage.getItem('dayflow_refresh_token');

                if (refreshToken) {
                    try {
                        // Call refresh endpoint
                        const response = await axios.post(`${BASE_URL}/api/auth/refresh/`, {
                            refresh: refreshToken,
                        });

                        // Update access token
                        const newAccessToken = response.data.access;
                        localStorage.setItem('dayflow_access_token', newAccessToken);

                        // Use new token for this request
                        config.headers['Authorization'] = `Bearer ${newAccessToken}`;

                        logSecurityEvent('TOKEN_REFRESHED');
                    } catch (refreshError) {
                        // Refresh failed, clear tokens and redirect to login
                        console.error('Token refresh failed:', refreshError);
                        localStorage.removeItem('dayflow_access_token');
                        localStorage.removeItem('dayflow_refresh_token');

                        logSecurityEvent('TOKEN_REFRESH_FAILED');

                        // Redirect to login
                        window.location.href = '/login';
                        return Promise.reject(refreshError);
                    }
                } else {
                    // No refresh token, redirect to login
                    window.location.href = '/login';
                    return Promise.reject(new Error('No refresh token available'));
                }
            } else if (accessToken) {
                // Token is valid, add to request
                config.headers['Authorization'] = `Bearer ${accessToken}`;
            }

            // Add security headers
            config.headers['X-Requested-With'] = 'XMLHttpRequest';

            // Add CSRF token if available
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            if (csrfToken) {
                config.headers['X-CSRF-Token'] = csrfToken;
            }

            // Add request timestamp
            config.metadata = { startTime: new Date().getTime() };

            return config;
        } catch (error) {
            console.error('Request interceptor error:', error);
            return Promise.reject(error);
        }
    },
    (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
    }
);

/**
 * Response Interceptor
 * 
 * - Handle authentication errors
 * - Log response time
 * - Handle rate limiting
 */
api.interceptors.response.use(
    (response) => {
        // Calculate response time
        if (response.config.metadata) {
            const responseTime = new Date().getTime() - response.config.metadata.startTime;
            console.log(`[API] ${response.config.method?.toUpperCase()} ${response.config.url} - ${responseTime}ms`);
        }

        return response;
    },
    async(error) => {
        const originalRequest = error.config;

        // Handle 401 Unauthorized
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            const refreshToken = localStorage.getItem('dayflow_refresh_token');

            if (refreshToken) {
                try {
                    // Attempt token refresh
                    const response = await axios.post(`${BASE_URL}/api/auth/refresh/`, {
                        refresh: refreshToken,
                    });

                    const newAccessToken = response.data.access;
                    localStorage.setItem('dayflow_access_token', newAccessToken);

                    // Retry original request with new token
                    originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
                    return api(originalRequest);
                } catch (refreshError) {
                    // Refresh failed, clear tokens and redirect to login
                    localStorage.removeItem('dayflow_access_token');
                    localStorage.removeItem('dayflow_refresh_token');

                    logSecurityEvent('SESSION_EXPIRED');

                    window.location.href = '/login';
                    return Promise.reject(refreshError);
                }
            } else {
                // No refresh token, redirect to login
                logSecurityEvent('UNAUTHORIZED_ACCESS_ATTEMPT');
                window.location.href = '/login';
            }
        }

        // Handle 403 Forbidden
        if (error.response?.status === 403) {
            logSecurityEvent('FORBIDDEN_ACCESS_ATTEMPT', {
                url: originalRequest.url,
                method: originalRequest.method,
            });
        }

        // Handle 429 Too Many Requests
        if (error.response?.status === 429) {
            logSecurityEvent('RATE_LIMIT_EXCEEDED', {
                url: originalRequest.url,
            });
        }

        return Promise.reject(error);
    }
);

export default api;

