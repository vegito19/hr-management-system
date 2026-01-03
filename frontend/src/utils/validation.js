/**
 * Validation Utilities
 * 
 * Common validation functions for forms
 */

/**
 * Validate email format
 */
export const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate phone number
 */
export const isValidPhone = (phone) => {
    if (!phone) return true; // Optional field
    // Accept formats: +1234567890, (123) 456-7890, 123-456-7890, etc.
    const phoneRegex = /^[\d\s\-\(\)\+]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

/**
 * Validate required field
 */
export const isRequired = (value) => {
    if (typeof value === 'string') {
        return value.trim().length > 0;
    }
    return value !== null && value !== undefined && value !== '';
};

/**
 * Validate minimum length
 */
export const minLength = (value, min) => {
    if (!value) return false;
    return value.toString().trim().length >= min;
};

/**
 * Validate maximum length
 */
export const maxLength = (value, max) => {
    if (!value) return true;
    return value.toString().trim().length <= max;
};

/**
 * Validate number range
 */
export const isInRange = (value, min, max) => {
    const num = parseFloat(value);
    if (isNaN(num)) return false;
    return num >= min && num <= max;
};

/**
 * Validate positive number
 */
export const isPositiveNumber = (value) => {
    const num = parseFloat(value);
    return !isNaN(num) && num >= 0;
};

/**
 * Validate date format (YYYY-MM-DD)
 */
export const isValidDate = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
};

/**
 * Validate date is not in the past
 */
export const isNotPastDate = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today;
};

/**
 * Validate date range
 */
export const isValidDateRange = (startDate, endDate) => {
    if (!startDate || !endDate) return false;
    const start = new Date(startDate);
    const end = new Date(endDate);
    return end >= start;
};

/**
 * Profile validation
 */
export const validateProfile = (data) => {
    const errors = {};

    if (!isRequired(data.first_name)) {
        errors.first_name = 'First name is required';
    } else if (!minLength(data.first_name, 2)) {
        errors.first_name = 'First name must be at least 2 characters';
    } else if (!maxLength(data.first_name, 50)) {
        errors.first_name = 'First name must not exceed 50 characters';
    }

    if (!isRequired(data.last_name)) {
        errors.last_name = 'Last name is required';
    } else if (!minLength(data.last_name, 2)) {
        errors.last_name = 'Last name must be at least 2 characters';
    } else if (!maxLength(data.last_name, 50)) {
        errors.last_name = 'Last name must not exceed 50 characters';
    }

    if (data.phone_number && !isValidPhone(data.phone_number)) {
        errors.phone_number = 'Please enter a valid phone number';
    }

    if (data.address && !maxLength(data.address, 200)) {
        errors.address = 'Address must not exceed 200 characters';
    }

    if (data.emergency_contact && !maxLength(data.emergency_contact, 200)) {
        errors.emergency_contact = 'Emergency contact must not exceed 200 characters';
    }

    return errors;
};

/**
 * Payroll validation
 */
export const validatePayroll = (data) => {
    const errors = {};

    if (!isRequired(data.employee)) {
        errors.employee = 'Please select an employee';
    }

    if (!isRequired(data.month)) {
        errors.month = 'Month is required';
    } else if (!isInRange(data.month, 1, 12)) {
        errors.month = 'Invalid month';
    }

    if (!isRequired(data.year)) {
        errors.year = 'Year is required';
    } else if (!isInRange(data.year, 2000, 2100)) {
        errors.year = 'Invalid year';
    }

    if (!isRequired(data.basic_salary)) {
        errors.basic_salary = 'Basic salary is required';
    } else if (!isPositiveNumber(data.basic_salary)) {
        errors.basic_salary = 'Basic salary must be a positive number';
    } else if (parseFloat(data.basic_salary) <= 0) {
        errors.basic_salary = 'Basic salary must be greater than 0';
    }

    // Validate allowances
    if (data.allowances && !isPositiveNumber(data.allowances)) {
        errors.allowances = 'Allowances must be a positive number';
    }

    // Validate bonus
    if (data.bonus && !isPositiveNumber(data.bonus)) {
        errors.bonus = 'Bonus must be a positive number';
    }

    // Validate tax
    if (data.tax && !isPositiveNumber(data.tax)) {
        errors.tax = 'Tax must be a positive number';
    }

    // Validate insurance
    if (data.insurance && !isPositiveNumber(data.insurance)) {
        errors.insurance = 'Insurance must be a positive number';
    }

    // Validate other deductions
    if (data.other_deductions && !isPositiveNumber(data.other_deductions)) {
        errors.other_deductions = 'Other deductions must be a positive number';
    }

    // Validate payment date if status is PAID
    if (data.status === 'PAID') {
        if (!isRequired(data.payment_date)) {
            errors.payment_date = 'Payment date is required for paid status';
        } else if (!isValidDate(data.payment_date)) {
            errors.payment_date = 'Invalid payment date';
        }
    }

    // Validate net salary is positive
    const basicSalary = parseFloat(data.basic_salary) || 0;
    const allowances = parseFloat(data.allowances) || 0;
    const bonus = parseFloat(data.bonus) || 0;
    const tax = parseFloat(data.tax) || 0;
    const insurance = parseFloat(data.insurance) || 0;
    const otherDeductions = parseFloat(data.other_deductions) || 0;

    const grossSalary = basicSalary + allowances + bonus;
    const totalDeductions = tax + insurance + otherDeductions;
    const netSalary = grossSalary - totalDeductions;

    if (netSalary < 0) {
        errors.net_salary = 'Net salary cannot be negative. Reduce deductions or increase earnings.';
    }

    return errors;
};
