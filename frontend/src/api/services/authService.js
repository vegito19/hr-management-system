import api from '../axios';

/**
 * Authentication Service
 * 
 * Handles all authentication-related API calls:
 * - Login
 * - Register
 * - Logout
 * - Token refresh
 * - Get current user
 */

export const authService = {
    /**
     * Login user
     */
    login: async(email, password) => {
        const response = await api.post('/auth/login/', { email, password });
        return response.data;
    },

    /**
     * Register new user
     */
    register: async(userData) => {
        const response = await api.post('/auth/register/', userData);
        return response.data;
    },

    /**
     * Refresh access token
     */
    refreshToken: async(refreshToken) => {
        const response = await api.post('/auth/refresh/', { refresh: refreshToken });
        return response.data;
    },

    /**
     * Get current user data
     */
    getCurrentUser: async() => {
        const response = await api.get('/employees/me/');
        return response.data;
    },

    /**
     * Logout user
     */
    logout: async() => {
        try {
            await api.post('/auth/logout/');
        } catch (error) {
            console.error('Logout error:', error);
        }
    },

    /**
     * Change password
     */
    changePassword: async(currentPassword, newPassword) => {
        const response = await api.post('/auth/change-password/', {
            current_password: currentPassword,
            new_password: newPassword,
        });
        return response.data;
    },

    /**
     * Request password reset
     */
    requestPasswordReset: async(email) => {
        const response = await api.post('/auth/password-reset/', { email });
        return response.data;
    },

    /**
     * Reset password with token
     */
    resetPassword: async(token, newPassword) => {
        const response = await api.post('/auth/password-reset-confirm/', {
            token,
            new_password: newPassword,
        });
        return response.data;
    },
};