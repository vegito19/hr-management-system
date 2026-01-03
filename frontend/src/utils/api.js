/**
 * API Configuration and Axios Instance
 */
import axios from 'axios';

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
    (response) => response,
    async(error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refresh_token');
                const response = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
                    refresh: refreshToken,
                });

                const { access } = response.data;
                localStorage.setItem('access_token', access);

                originalRequest.headers.Authorization = `Bearer ${access}`;
                return api(originalRequest);
            } catch (refreshError) {
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                localStorage.removeItem('user');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;

// Auth API
export const authAPI = {
    login: (credentials) => api.post('/auth/login/', credentials),
    logout: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
    },
    getCurrentUser: () => api.get('/employees/users/me/'),
};

// Employee API
export const employeeAPI = {
    getAll: (params) => api.get('/employees/', { params }),
    getById: (id) => api.get(`/employees/${id}/`),
    getMe: () => api.get('/employees/me/'),
    create: (data) => api.post('/employees/', data),
    update: (id, data) => api.patch(`/employees/${id}/`, data),
    delete: (id) => api.delete(`/employees/${id}/`),
    activate: (id) => api.post(`/employees/${id}/activate/`),
    deactivate: (id) => api.post(`/employees/${id}/deactivate/`),
    getSubordinates: () => api.get('/employees/subordinates/'),
};

// Department API
export const departmentAPI = {
    getAll: (params) => api.get('/departments/', { params }),
    getById: (id) => api.get(`/departments/${id}/`),
    create: (data) => api.post('/departments/', data),
    update: (id, data) => api.patch(`/departments/${id}/`, data),
    delete: (id) => api.delete(`/departments/${id}/`),
    getEmployees: (id) => api.get(`/departments/${id}/employees/`),
};

// Attendance API
export const attendanceAPI = {
    getAll: (params) => api.get('/attendance/', { params }),
    getById: (id) => api.get(`/attendance/${id}/`),
    getMyAttendance: (params) => api.get('/attendance/my_attendance/', { params }),
    create: (data) => api.post('/attendance/', data),
    update: (id, data) => api.patch(`/attendance/${id}/`, data),
    checkIn: () => api.post('/attendance/check_in/'),
    checkOut: () => api.post('/attendance/check_out/'),
};

// Leave API
export const leaveAPI = {
    getTypes: () => api.get('/leaves/types/'),
    getAllRequests: (params) => api.get('/leaves/requests/', { params }),
    getMyLeaves: () => api.get('/leaves/requests/my_leaves/'),
    createRequest: (data) => api.post('/leaves/requests/', data),
    updateRequest: (id, data) => api.patch(`/leaves/requests/${id}/`, data),
    approveRequest: (id) => api.post(`/leaves/requests/${id}/approve/`),
    rejectRequest: (id, data) => api.post(`/leaves/requests/${id}/reject/`, data),
    getBalances: (params) => api.get('/leaves/balances/', { params }),
    getMyBalance: (params) => api.get('/leaves/balances/my_balance/', { params }),
};

// Payroll API
export const payrollAPI = {
    getAll: (params) => api.get('/payroll/', { params }),
    getById: (id) => api.get(`/payroll/${id}/`),
    getMyPayroll: () => api.get('/payroll/my_payroll/'),
    create: (data) => api.post('/payroll/', data),
    update: (id, data) => api.patch(`/payroll/${id}/`, data),
    markPaid: (id) => api.post(`/payroll/${id}/mark_paid/`),
};

// Appraisal API
export const appraisalAPI = {
    getCycles: () => api.get('/appraisals/cycles/'),
    getAll: (params) => api.get('/appraisals/', { params }),
    getById: (id) => api.get(`/appraisals/${id}/`),
    getMyAppraisals: () => api.get('/appraisals/my_appraisals/'),
    create: (data) => api.post('/appraisals/', data),
    update: (id, data) => api.patch(`/appraisals/${id}/`, data),
    submit: (id) => api.post(`/appraisals/${id}/submit/`),
    review: (id) => api.post(`/appraisals/${id}/review/`),
    complete: (id) => api.post(`/appraisals/${id}/complete/`),
    getGoals: (params) => api.get('/appraisals/goals/', { params }),
    createGoal: (data) => api.post('/appraisals/goals/', data),
    updateGoal: (id, data) => api.patch(`/appraisals/goals/${id}/`, data),
};
