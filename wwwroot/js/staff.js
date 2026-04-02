// API Base URL
const API_URL = window.location.origin + '/api';

// Display user name and check authentication
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication and authorization first
    checkAuth();
    checkStaffRole();
    
    const userName = localStorage.getItem('userName');
    const userNameElement = document.getElementById('userName');
    const welcomeNameElement = document.getElementById('welcomeName');
    
    if (userNameElement) {
        userNameElement.textContent = userName || 'Staff';
    }
    if (welcomeNameElement) {
        welcomeNameElement.textContent = userName || 'Staff';
    }

    loadAppointments();
    loadServiceCount();
    
    // Logout button handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
});

function checkStaffRole() {
    const role = localStorage.getItem('userRole');
    // Check for 'employee' since auth.js normalizes 'Staff' to 'employee'
    if (role !== 'employee') {
        window.location.href = 'login.html';
    }
}

// Load service count
async function loadServiceCount() {
    try {
        const response = await fetch(`${API_URL}/services`);
        const services = await response.json();
        
        const servicesCount = document.getElementById('servicesCount');
        if (servicesCount) {
            servicesCount.textContent = `${services.length} services`;
        }
    } catch (error) {
        console.error('Error loading services:', error);
    }
}

// Load staff appointments
async function loadAppointments() {
    try {
        const response = await fetch(`${API_URL}/appointments/staff`, {
            headers: getAuthHeader()
        });
        const appointments = await response.json();

        const appointmentsList = document.getElementById('appointmentsList');
        
        if (appointments.length === 0) {
            appointmentsList.innerHTML = '<p class="no-appointments">No appointments assigned yet.</p>';
            updateCounts([], [], []);
            return;
        }

        // Calculate counts
        const today = new Date().toDateString();
        const todayAppointments = appointments.filter(a => 
            new Date(a.bookingDate).toDateString() === today
        );
        const upcomingAppointments = appointments.filter(a => 
            (a.status === 'Pending' || a.status === 'Confirmed') && 
            new Date(a.bookingDate) >= new Date()
        );
        const completedAppointments = appointments.filter(a => 
            a.status === 'Completed'
        );
        
        updateCounts(todayAppointments, upcomingAppointments, completedAppointments);

        appointmentsList.innerHTML = appointments.map(a => {
            const appointmentDate = new Date(a.bookingDate);
            const day = appointmentDate.getDate();
            const month = appointmentDate.toLocaleDateString('en-US', { month: 'short' });
            const time = appointmentDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
            const statusEmoji = formatStatus(a.status);
            
            return `
                <div class="appointment-item">
                    <div class="appointment-date">
                        <span class="day">${day}</span>
                        <span class="month">${month}</span>
                    </div>
                    <div class="appointment-details">
                        <h4>${a.service}</h4>
                        <p><strong>Customer:</strong> ${a.customer?.name || 'Unknown'}</p>
                        <p>📅 ${appointmentDate.toLocaleDateString()} at ${time}</p>
                        ${a.notes ? `<p style="font-size: 0.875rem; color: #666; margin-top: 0.5rem;">📝 ${a.notes}</p>` : ''}
                    </div>
                    <div class="appointment-status status-${a.status.toLowerCase()}">${statusEmoji}</div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading appointments:', error);
        document.getElementById('appointmentsList').innerHTML = 
            '<p class="no-appointments" style="color: red;">Error loading appointments. Please try again.</p>';
    }
}

// Format status with emoji
function formatStatus(status) {
    switch(status) {
        case 'Pending': return '🟡 Pending';
        case 'Confirmed': return '🟢 Confirmed';
        case 'Completed': return '✅ Completed';
        case 'Cancelled': return '🔴 Cancelled';
        default: return status;
    }
}

function updateCounts(today, upcoming, completed) {
    const todayCount = document.getElementById('todayCount');
    const upcomingCount = document.getElementById('upcomingCount');
    const completedCount = document.getElementById('completedCount');
    
    if (todayCount) {
        todayCount.textContent = `${today.length} appointments`;
    }
    if (upcomingCount) {
        upcomingCount.textContent = `${upcoming.length} appointments`;
    }
    if (completedCount) {
        completedCount.textContent = `${completed.length} appointments`;
    }
}

// Update appointment status
async function updateStatus(appointmentId, status) {
    try {
        const response = await fetch(`${API_URL}/appointments/${appointmentId}/status`, {
            method: 'PUT',
            headers: getAuthHeader(),
            body: JSON.stringify({ status: status })
        });

        if (response.ok) {
            alert(`Appointment ${status.toLowerCase()} successfully`);
            loadAppointments();
        } else {
            alert('Failed to update appointment status');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred');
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
