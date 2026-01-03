/**
 * JWT Token Storage Strategy
 * 
 * Implements secure token storage with fallback mechanisms
 * and automatic token refresh handling
 */

// Storage keys
const STORAGE_KEYS = {
    ACCESS_TOKEN: 'dayflow_access_token',
    REFRESH_TOKEN: 'dayflow_refresh_token',
    USER: 'dayflow_user',
    TOKEN_EXPIRY: 'dayflow_token_expiry',
};

/**
 * Token Storage Class
 * Handles JWT token storage with localStorage and sessionStorage fallback
 */
class TokenStorage {
    constructor() {
        this.storage = this.getStorage();
    }

    /**
     * Detect available storage mechanism
     */
    getStorage() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return localStorage;
        } catch (e) {
            console.warn('localStorage not available, using sessionStorage');
            return sessionStorage;
        }
    }

    /**
     * Save access token
     */
    setAccessToken(token) {
        if (!token) return;
        this.storage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);

        // Decode and store expiry time
        const payload = this.decodeToken(token);
        if (payload?.exp) {
            this.storage.setItem(STORAGE_KEYS.TOKEN_EXPIRY, payload.exp.toString());
        }
    }

    /**
     * Get access token
     */
    getAccessToken() {
        return this.storage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    }

    /**
     * Save refresh token
     */
    setRefreshToken(token) {
        if (!token) return;
        this.storage.setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
    }

    /**
     * Get refresh token
     */
    getRefreshToken() {
        return this.storage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    }

    /**
     * Save user data
     */
    setUser(user) {
        if (!user) return;
        this.storage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    }

    /**
     * Get user data
     */
    getUser() {
        const user = this.storage.getItem(STORAGE_KEYS.USER);
        return user ? JSON.parse(user) : null;
    }

    /**
     * Save both tokens and user data
     */
    setTokens({ access, refresh, user }) {
        if (access) this.setAccessToken(access);
        if (refresh) this.setRefreshToken(refresh);
        if (user) this.setUser(user);
    }

    /**
     * Clear all auth data
     */
    clearTokens() {
        Object.values(STORAGE_KEYS).forEach((key) => {
            this.storage.removeItem(key);
        });
    }

    /**
     * Check if access token is expired
     */
    isTokenExpired() {
        const expiry = this.storage.getItem(STORAGE_KEYS.TOKEN_EXPIRY);
        if (!expiry) return true;

        const expiryTime = parseInt(expiry, 10);
        const currentTime = Math.floor(Date.now() / 1000);

        // Consider token expired 30 seconds before actual expiry
        return currentTime >= expiryTime - 30;
    }

    /**
     * Decode JWT token
     */
    decodeToken(token) {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(
                atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
            );
            return JSON.parse(jsonPayload);
        } catch (error) {
            console.error('Error decoding token:', error);
            return null;
        }
    }

    /**
     * Get token payload
     */
    getTokenPayload() {
        const token = this.getAccessToken();
        if (!token) return null;
        return this.decodeToken(token);
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        const token = this.getAccessToken();
        if (!token) return false;
        return !this.isTokenExpired();
    }

    /**
     * Get user role from token
     */
    getUserRole() {
        const user = this.getUser();
        return user?.role || null;
    }

    /**
     * Check if user has specific role
     */
    hasRole(role) {
        const userRole = this.getUserRole();
        return userRole === role;
    }

    /**
     * Check if user is admin
     */
    isAdmin() {
        return this.hasRole('ADMIN');
    }

    /**
     * Get authorization header
     */
    getAuthHeader() {
        const token = this.getAccessToken();
        return token ? `Bearer ${token}` : null;
    }
}

// Export singleton instance
export const tokenStorage = new TokenStorage();

// Export individual functions for convenience
export const {
    setAccessToken,
    getAccessToken,
    setRefreshToken,
    getRefreshToken,
    setUser,
    getUser,
    setTokens,
    clearTokens,
    isTokenExpired,
    isAuthenticated,
    getUserRole,
    hasRole,
    isAdmin,
    getAuthHeader,
} = tokenStorage;

export default tokenStorage;

