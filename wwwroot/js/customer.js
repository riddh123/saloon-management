// API Base URL
const API_URL = window.location.origin + '/api';

// Display user name and check authentication
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication first
    checkAuth();
    
    const userName = localStorage.getItem('userName') || 'Guest';
    const welcomeElement = document.getElementById('welcomeName');
    if (welcomeElement) {
        welcomeElement.textContent = userName;
    }

    loadServices();
    loadAppointments();
    loadServicesForFeedback();
    initializeChatbot();
    
    // Logout button handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
    
    // Chatbot button handlers
    const chatbotButton = document.getElementById('chatbotButton');
    const closeChatbot = document.getElementById('closeChatbot');
    const sendMessageBtn = document.getElementById('sendMessage');
    const chatInput = document.getElementById('chatInput');
    
    if (chatbotButton) {
        chatbotButton.addEventListener('click', toggleChatbot);
    }
    
    if (closeChatbot) {
        closeChatbot.addEventListener('click', toggleChatbot);
    }
    
    if (sendMessageBtn) {
        sendMessageBtn.addEventListener('click', sendMessage);
    }
    
    if (chatInput) {
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
});

// Load services for appointment booking
async function loadServices() {
    try {
        const response = await fetch(`${API_URL}/services`);
        const services = await response.json();

        const serviceSelect = document.getElementById('serviceId');
        if (serviceSelect) {
            serviceSelect.innerHTML = '<option value="">Choose a service...</option>' +
                services.map(s => `<option value="${s.serviceId}">${s.serviceName} - Rs. ${s.price}</option>`).join('');
        }
        
        // Update service count
        const serviceCount = document.getElementById('serviceCount');
        if (serviceCount) {
            serviceCount.textContent = `${services.length} services`;
        }
    } catch (error) {
        console.error('Error loading services:', error);
    }
}

// Smooth scroll to section
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Book appointment
const appointmentForm = document.getElementById('appointmentForm');
if (appointmentForm) {
    appointmentForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const appointmentData = {
            serviceId: parseInt(document.getElementById('serviceId').value),
            staffId: null,
            appointmentDate: document.getElementById('appointmentDate').value,
            appointmentTime: document.getElementById('appointmentTime').value,
            notes: document.getElementById('notes').value
        };

        try {
            const response = await fetch(`${API_URL}/appointments`, {
                method: 'POST',
                headers: getAuthHeader(),
                body: JSON.stringify(appointmentData)
            });

            if (response.ok) {
                showMessage('appointmentMessage', 'Appointment booked successfully!', 'success');
                appointmentForm.reset();
                loadAppointments();
            } else {
                const error = await response.json();
                showMessage('appointmentMessage', error.message || 'Failed to book appointment', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showMessage('appointmentMessage', 'An error occurred. Please try again.', 'error');
        }
    });
}

// Load customer appointments
async function loadAppointments() {
    try {
        const response = await fetch(`${API_URL}/appointments/customer`, {
            headers: getAuthHeader()
        });
        const appointments = await response.json();

        const appointmentsList = document.getElementById('appointmentsList');
        
        if (appointments.length === 0) {
            appointmentsList.innerHTML = '<p class="no-appointments">No appointments yet. Book your first appointment above!</p>';
            updateAppointmentCount(0);
            return;
        }

        // Count upcoming appointments
        const upcomingCount = appointments.filter(a => 
            a.status === 'Pending' || a.status === 'Confirmed'
        ).length;
        updateAppointmentCount(upcomingCount);

        appointmentsList.innerHTML = appointments.map(a => {
            const appointmentDate = new Date(a.bookingDate);
            const day = appointmentDate.getDate();
            const month = appointmentDate.toLocaleDateString('en-US', { month: 'short' });
            const time = appointmentDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
            
            return `
                <div class="appointment-item">
                    <div class="appointment-date">
                        <span class="day">${day}</span>
                        <span class="month">${month}</span>
                    </div>
                    <div class="appointment-details">
                        <h4>${a.service}</h4>
                        <p>${time} • Booking #${a.bookingId}</p>
                        ${a.notes ? `<p style="font-size: 0.875rem; color: var(--charcoal-light);">${a.notes}</p>` : ''}
                    </div>
                    <div class="appointment-status status-${a.status.toLowerCase()}">${a.status}</div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading appointments:', error);
    }
}

function updateAppointmentCount(count) {
    const appointmentCount = document.getElementById('appointmentCount');
    if (appointmentCount) {
        appointmentCount.textContent = `${count} upcoming`;
    }
}
        console.error('Error loading appointments:', error);
    }
}

// Cancel appointment
async function cancelAppointment(appointmentId) {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;

    try {
        const response = await fetch(`${API_URL}/appointments/${appointmentId}/cancel`, {
            method: 'PUT',
            headers: getAuthHeader()
        });

        if (response.ok) {
            alert('Appointment cancelled successfully');
            loadAppointments();
        } else {
            alert('Failed to cancel appointment');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    }
}

// Load services for feedback dropdown
async function loadServicesForFeedback() {
    try {
        const response = await fetch(`${API_URL}/services`);
        const services = await response.json();

        const feedbackServiceSelect = document.getElementById('feedbackService');
        feedbackServiceSelect.innerHTML = '<option value="">-- Select Service --</option>' +
            services.map(s => `<option value="${s.serviceId}">${s.serviceName}</option>`).join('');
    } catch (error) {
        console.error('Error loading services:', error);
    }
}

// Submit feedback
const feedbackForm = document.getElementById('feedbackForm');
if (feedbackForm) {
    feedbackForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const feedbackData = {
            serviceId: document.getElementById('feedbackService').value ? parseInt(document.getElementById('feedbackService').value) : null,
            rating: parseInt(document.getElementById('rating').value),
            comments: document.getElementById('comments').value
        };

        try {
            const response = await fetch(`${API_URL}/feedback`, {
                method: 'POST',
                headers: getAuthHeader(),
                body: JSON.stringify(feedbackData)
            });

            if (response.ok) {
                showMessage('feedbackMessage', 'Feedback submitted successfully!', 'success');
                feedbackForm.reset();
            } else {
                showMessage('feedbackMessage', 'Failed to submit feedback', 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showMessage('feedbackMessage', 'An error occurred. Please try again.', 'error');
        }
    });
}

// Chatbot functionality
let chatSessionId = generateSessionId();

function generateSessionId() {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function initializeChatbot() {
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages && chatMessages.children.length === 0) {
        addMessageToChat('Hello! 👋 How can I help you today? Ask me about our services, timings, or booking.', 'bot');
    }
}

function toggleChatbot() {
    const chatbotModal = document.getElementById('chatbotModal');
    if (chatbotModal) {
        chatbotModal.classList.toggle('active');
    }
}

async function sendMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();

    if (!message) return;

    addMessageToChat(message, 'user');
    chatInput.value = '';

    try {
        const userId = localStorage.getItem('userId');
        const response = await fetch(`${API_URL}/chatbot/message`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: message,
                userId: parseInt(userId),
                sessionId: chatSessionId
            })
        });

        const data = await response.json();
        addMessageToChat(data.response, 'bot');
    } catch (error) {
        console.error('Error sending message:', error);
        addMessageToChat('Sorry, I encountered an error. Please try again.', 'bot');
    }
}

function addMessageToChat(message, type) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message' + (type === 'user' ? ' user-message' : ' bot-message');
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-bubble';
    contentDiv.textContent = message;
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Virtual Try-On (placeholder demo)
function handleTryOnUpload(event) {
    const file = event.target.files && event.target.files[0];
    const preview = document.getElementById('tryOnPreview');
    if (!file || !preview) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        preview.innerHTML = `<img src="${e.target.result}" alt="Uploaded preview" style="max-width:100%; border-radius: var(--border-radius-md); box-shadow: var(--shadow-sm);">`;
    };
    reader.readAsDataURL(file);
}

function openVirtualTryOn() {
    alert('Virtual try-on AI preview is coming soon. For now, upload a photo to visualize styles.');
}

// Helper functions
function showMessage(elementId, message, type) {
    const messageElement = document.getElementById(elementId);
    if (messageElement) {
        messageElement.textContent = message;
        messageElement.className = `message ${type}`;
        messageElement.style.display = 'block';
    }
}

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
