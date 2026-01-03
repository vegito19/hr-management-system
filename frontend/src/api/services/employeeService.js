import api from '../axios';

/**
 * Employee Service
 * 
 * API calls for employee management
 */
const employeeService = {
    /**
     * Get current user's profile
     */
    getMyProfile: async() => {
        const response = await api.get('/api/employees/me/');
        return response.data;
    },

    /**
     * Update current user's profile
     */
    updateMyProfile: async(data) => {
        const response = await api.patch('/api/employees/me/', data);
        return response.data;
    },

    /**
     * Get all employees (admin only)
     */
    getAllEmployees: async(params = {}) => {
        const response = await api.get('/api/employees/', { params });
        return response.data;
    },

    /**
     * Get employee by ID (admin only)
     */
    getEmployeeById: async(id) => {
        const response = await api.get(`/api/employees/${id}/`);
        return response.data;
    },

    /**
     * Create employee (admin only)
     */
    createEmployee: async(data) => {
        const response = await api.post('/api/employees/', data);
        return response.data;
    },

    /**
     * Update employee (admin only)
     */
    updateEmployee: async(id, data) => {
        const response = await api.patch(`/api/employees/${id}/`, data);
        return response.data;
    },

    /**
     * Delete employee (admin only)
     */
    deleteEmployee: async(id) => {
        const response = await api.delete(`/api/employees/${id}/`);
        return response.data;
    },
};

export { employeeService };
