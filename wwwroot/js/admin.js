// API Base URL
const API_URL = window.location.origin + '/api';

// Display user name and check authentication
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication and authorization first
    checkAuth();
    checkAdminRole();
    
    const userName = localStorage.getItem('userName');
    const userNameElement = document.getElementById('userName');
    if (userNameElement) {
        userNameElement.textContent = userName || 'Admin';
    }

    loadServices();
    loadAppointments();
    loadFAQs();
    loadFeedback();
    loadUsers();
    
    // Logout button handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
});

function checkAdminRole() {
    const role = localStorage.getItem('userRole');
    // Check for lowercase 'admin' since auth.js normalizes roles to lowercase
    if (role !== 'admin') {
        window.location.href = 'login.html';
    }
}

// Smooth scroll to section
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Services Management
async function loadServices() {
    try {
        const response = await fetch(`${API_URL}/services`);
        const services = await response.json();

        // Update count
        const servicesCount = document.getElementById('servicesCount');
        if (servicesCount) {
            servicesCount.textContent = `${services.length} services`;
        }

        const servicesList = document.getElementById('servicesList');
        servicesList.innerHTML = `
            <table class="elegant-table">
                <thead>
                    <tr>
                        <th>Service Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Duration</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${services.map(s => `
                        <tr>
                            <td>${s.serviceName}</td>
                            <td>${s.category}</td>
                            <td>Rs. ${s.price}</td>
                            <td>${s.durationMinutes} min</td>
                            <td>
                                <button class="btn btn-secondary btn-sm" onclick="deleteService(${s.serviceId})">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading services:', error);
    }
}

function showAddServiceForm() {
    document.getElementById('addServiceForm').style.display = 'block';
}

function hideAddServiceForm() {
    document.getElementById('addServiceForm').style.display = 'none';
    document.getElementById('serviceForm').reset();
}

const serviceForm = document.getElementById('serviceForm');
serviceForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const serviceData = {
        serviceName: document.getElementById('serviceName').value,
        description: document.getElementById('description').value,
        price: parseFloat(document.getElementById('price').value),
        durationMinutes: parseInt(document.getElementById('duration').value),
        category: document.getElementById('category').value,
        isActive: true
    };

    try {
        const response = await fetch(`${API_URL}/services`, {
            method: 'POST',
            headers: getAuthHeader(),
            body: JSON.stringify(serviceData)
        });

        if (response.ok) {
            alert('Service added successfully!');
            hideAddServiceForm();
            loadServices();
        } else {
            alert('Failed to add service');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred');
    }
});

async function deleteService(serviceId) {
    if (!confirm('Are you sure you want to delete this service?')) return;

    try {
        const response = await fetch(`${API_URL}/services/${serviceId}`, {
            method: 'DELETE',
            headers: getAuthHeader()
        });

        if (response.ok) {
            alert('Service deleted successfully');
            loadServices();
        } else {
            alert('Failed to delete service');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// Appointments Management
async function loadAppointments() {
    try {
        const response = await fetch(`${API_URL}/appointments/all`, {
            headers: getAuthHeader()
        });
        const appointments = await response.json();

        const appointmentsList = document.getElementById('appointmentsList');
        appointmentsList.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Customer</th>
                        <th>Service</th>
                        <th>Staff</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${appointments.map(a => `
                        <tr>
                            <td>${a.customer?.name || 'Unknown'}</td>
                            <td>${a.service}</td>
                            <td>-</td>
                            <td>${new Date(a.bookingDate).toLocaleDateString()}</td>
                            <td>${new Date(a.bookingDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</td>
                            <td><span class="appointment-status status-${a.status.toLowerCase()}">${a.status}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading appointments:', error);
    }
}

// FAQs Management
async function loadFAQs() {
    try {
        const response = await fetch(`${API_URL}/faq`);
        const faqs = await response.json();

        const faqsList = document.getElementById('faqsList');
        faqsList.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Question</th>
                        <th>Answer</th>
                        <th>Category</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${faqs.map(f => `
                        <tr>
                            <td>${f.question}</td>
                            <td>${f.answer.substring(0, 100)}...</td>
                            <td>${f.category}</td>
                            <td>
                                <button class="btn" onclick="deleteFAQ(${f.faqId})">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading FAQs:', error);
    }
}

function showAddFAQForm() {
    document.getElementById('addFAQForm').style.display = 'block';
}

function hideAddFAQForm() {
    document.getElementById('addFAQForm').style.display = 'none';
    document.getElementById('faqForm').reset();
}

const faqForm = document.getElementById('faqForm');
faqForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const faqData = {
        question: document.getElementById('question').value,
        answer: document.getElementById('answer').value,
        category: document.getElementById('faqCategory').value,
        status: 'Active',
        displayOrder: 0
    };

    try {
        const response = await fetch(`${API_URL}/faq`, {
            method: 'POST',
            headers: getAuthHeader(),
            body: JSON.stringify(faqData)
        });

        if (response.ok) {
            alert('FAQ added successfully!');
            hideAddFAQForm();
            loadFAQs();
        } else {
            alert('Failed to add FAQ');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred');
    }
});

async function deleteFAQ(faqId) {
    if (!confirm('Are you sure you want to delete this FAQ?')) return;

    try {
        const response = await fetch(`${API_URL}/faq/${faqId}`, {
            method: 'DELETE',
            headers: getAuthHeader()
        });

        if (response.ok) {
            alert('FAQ deleted successfully');
            loadFAQs();
        } else {
            alert('Failed to delete FAQ');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// Feedback Management
async function loadFeedback() {
    try {
        const response = await fetch(`${API_URL}/feedback`, {
            headers: getAuthHeader()
        });
        const feedbacks = await response.json();

        const feedbackList = document.getElementById('feedbackList');
        feedbackList.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Customer</th>
                        <th>Service</th>
                        <th>Rating</th>
                        <th>Comments</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
                    ${feedbacks.map(f => `
                        <tr>
                            <td>${f.customerName}</td>
                            <td>${f.serviceName || 'General'}</td>
                            <td>${'⭐'.repeat(f.rating)}</td>
                            <td>${f.comments || '-'}</td>
                            <td>${new Date(f.createdDate).toLocaleDateString()}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading feedback:', error);
    }
}

// Users Management
async function loadUsers() {
    try {
        const response = await fetch(`${API_URL}/users`, {
            headers: getAuthHeader()
        });
        const users = await response.json();

        const usersList = document.getElementById('usersList');
        usersList.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${users.map(u => `
                        <tr>
                            <td>${u.fullName}</td>
                            <td>${u.email}</td>
                            <td>${u.phone}</td>
                            <td>${u.role}</td>
                            <td>${u.isActive ? 'Active' : 'Inactive'}</td>
                            <td>
                                ${u.role !== 'Admin' ? `<button class="btn" onclick="deleteUser(${u.userId})">Delete</button>` : ''}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
        const response = await fetch(`${API_URL}/users/${userId}`, {
            method: 'DELETE',
            headers: getAuthHeader()
        });

        if (response.ok) {
            alert('User deleted successfully');
            loadUsers();
        } else {
            alert('Failed to delete user');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// Helper functions
function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}

function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
    }
}

function getAuthHeader() {
    return {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
    };
}
