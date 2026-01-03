import api from '../axios';

/**
 * Payroll Service
 * 
 * API calls for payroll management
 */
const payrollService = {
    /**
     * Get current user's payroll records
     */
    getMyPayroll: async(params = {}) => {
        const response = await api.get('/api/payroll/my/', { params });
        return response.data;
    },

    /**
     * Get payslip by ID (employee can view their own, admin can view all)
     */
    getPayslipById: async(id) => {
        const response = await api.get(`/api/payroll/${id}/`);
        return response.data;
    },

    /**
     * Get all payroll records (admin only)
     */
    getAllPayroll: async(params = {}) => {
        const response = await api.get('/api/payroll/', { params });
        return response.data;
    },

    /**
     * Create payroll (admin only)
     */
    createPayroll: async(data) => {
        const response = await api.post('/api/payroll/', data);
        return response.data;
    },

    /**
     * Update payroll (admin only)
     */
    updatePayroll: async(id, data) => {
        const response = await api.patch(`/api/payroll/${id}/`, data);
        return response.data;
    },

    /**
     * Delete payroll (admin only)
     */
    deletePayroll: async(id) => {
        const response = await api.delete(`/api/payroll/${id}/`);
        return response.data;
    },

    /**
     * Download payslip PDF
     */
    downloadPayslip: async(id) => {
        const response = await api.get(`/api/payroll/${id}/download/`, {
            responseType: 'blob',
        });
        return response.data;
    },
};

export { payrollService };
