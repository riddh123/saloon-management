// ============================================
// API Service for Salon Management System
// Connects frontend to backend API endpoints
// ============================================

const API_BASE_URL = window.location.origin + '/api/salon';

// API Service Object
const SalonAPI = {
    // ==================== CUSTOMER ENDPOINTS ====================
    
    /**
     * Get all customers from the backend
     * @returns {Promise<Array>} List of customers
     */
    async getAllCustomers() {
        try {
            const response = await fetch(`${API_BASE_URL}/customers`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error fetching customers:', error);
            throw error;
        }
    },

    /**
     * Get customer by ID
     * @param {number} customerId - Customer ID
     * @returns {Promise<Object>} Customer details
     */
    async getCustomerById(customerId) {
        try {
            const response = await fetch(`${API_BASE_URL}/customers/${customerId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error fetching customer:', error);
            throw error;
        }
    },

    /**
     * Add a new customer
     * @param {Object} customerData - Customer data {name, phone, email}
     * @returns {Promise<Object>} Created customer
     */
    async addCustomer(customerData) {
        try {
            const response = await fetch(`${API_BASE_URL}/addCustomer`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(customerData)
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error adding customer:', error);
            throw error;
        }
    },

    /**
     * Delete a customer
     * @param {number} customerId - Customer ID to delete
     * @returns {Promise<Object>} Deletion result
     */
    async deleteCustomer(customerId) {
        try {
            const response = await fetch(`${API_BASE_URL}/deleteCustomer/${customerId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error deleting customer:', error);
            throw error;
        }
    },

    // ==================== BOOKING ENDPOINTS ====================

    /**
     * Get all bookings
     * @returns {Promise<Array>} List of bookings
     */
    async getAllBookings() {
        try {
            const response = await fetch(`${API_BASE_URL}/bookings`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error fetching bookings:', error);
            throw error;
        }
    },

    /**
     * Add a new booking/appointment
     * @param {Object} bookingData - Booking data {customerId, service, bookingDate, status, notes}
     * @returns {Promise<Object>} Created booking
     */
    async addBooking(bookingData) {
        try {
            const response = await fetch(`${API_BASE_URL}/addBooking`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(bookingData)
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error adding booking:', error);
            throw error;
        }
    },

    /**
     * Update booking status or details
     * @param {number} bookingId - Booking ID
     * @param {Object} updateData - Data to update {service, status, notes, bookingDate}
     * @returns {Promise<Object>} Updated booking
     */
    async updateBooking(bookingId, updateData) {
        try {
            const response = await fetch(`${API_BASE_URL}/updateBooking/${bookingId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updateData)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error updating booking:', error);
            throw error;
        }
    },

    // ==================== HELPER FUNCTIONS ====================

    /**
     * Format date for API (ISO 8601 format)
     * @param {Date} date - JavaScript Date object
     * @returns {string} Formatted date string
     */
    formatDateForAPI(date) {
        return date.toISOString();
    },

    /**
     * Format date for display
     * @param {string} isoDate - ISO date string
     * @returns {string} Formatted date for display
     */
    formatDateForDisplay(isoDate) {
        const date = new Date(isoDate);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SalonAPI;
}
