/* ============================================
   LUSH SALON - CHATBOT FRONTEND MODULE
   ============================================
   
   PURPOSE:
   This module provides a rule-based chatbot interface
   for customer assistance on the salon website.
   
   FEATURES:
   - Floating chatbot toggle button
   - Predefined responses for common queries
   - Quick action buttons for frequent questions
   - Session-based chat history (in-memory)
   - Smooth animations and user feedback
   
   SUPPORTED QUERIES:
   - "Book appointment" → Redirects to booking page
   - "Salon timings" → Shows operating hours
   - "Services available" → Lists salon services
   - "Pricing" → Shows pricing information
   - "Contact details" → Provides contact info
   - General greetings and help requests
   
   LIMITATIONS:
   - No AI/ML natural language processing
   - Responses are keyword-based matching
   - Chat history is not persisted to database
   - No multi-language support currently
   
   FUTURE SCOPE:
   - Connect to NLP backend for intelligent responses
   - Integrate with FAQ database via API
   - Add voice input/output capabilities
   - Implement persistent chat history
   - Add sentiment analysis
   
   BACKEND INTEGRATION POINTS:
   - [TODO] Replace predefinedResponses with API: GET /api/faq
   - [TODO] Send messages to API: POST /api/chatbot/message
   - [TODO] Get chat history: GET /api/chatbot/history/{sessionId}
   - [TODO] Save chat session: POST /api/chatbot/session
   ============================================ */

// ============================================
// CONFIGURATION & CONSTANTS
// ============================================

/**
 * Predefined chatbot responses for rule-based matching
 * 
 * TODO [BACKEND INTEGRATION]:
 * Replace this static object with dynamic FAQ data from API
 * API Endpoint: GET /api/faq
 * 
 * Example API call:
 * const faqs = await fetch('/api/faq').then(res => res.json());
 * Then transform faqs into response patterns
 */
const CHATBOT_RESPONSES = {
    // Greeting patterns
    greetings: {
        patterns: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'greetings'],
        response: "Hello! 👋 Welcome to Lush Salon! I'm here to help you with:\n\n• Booking appointments\n• Salon timings\n• Services & pricing\n• Contact information\n\nHow can I assist you today?",
        showQuickActions: true
    },

    // Appointment booking
    booking: {
        patterns: ['book', 'appointment', 'schedule', 'reserve', 'booking'],
        response: "I'd be happy to help you book an appointment! 📅\n\nClick the button below to access our booking system where you can:\n• Choose your preferred service\n• Select date and time\n• Add special requests",
        action: 'redirect_booking'
    },

    // Salon timings
    timings: {
        patterns: ['timing', 'time', 'hours', 'open', 'close', 'when', 'schedule'],
        response: "⏰ **Lush Salon Operating Hours:**\n\n📍 Monday - Friday: 9:00 AM - 8:00 PM\n📍 Saturday: 10:00 AM - 6:00 PM\n📍 Sunday: Closed\n\n*We recommend booking appointments in advance during peak hours (weekends and evenings).*"
    },

    // Services information
    services: {
        patterns: ['service', 'services', 'offer', 'treatment', 'what do you', 'menu', 'available'],
        response: "✨ **Our Signature Services:**\n\n💇 **Hair Services**\n• Haircuts & Styling\n• Hair Coloring & Highlights\n• Hair Treatments\n\n💆 **Spa Services**\n• Facial Treatments\n• Body Massage\n• Aromatherapy\n\n💅 **Nail Services**\n• Manicure & Pedicure\n• Nail Art\n\n💄 **Beauty Services**\n• Bridal Makeup\n• Party Makeup\n\nWould you like to book any of these services?"
    },

    // Pricing information
    pricing: {
        patterns: ['price', 'pricing', 'cost', 'charge', 'fee', 'rate', 'how much', 'expensive'],
        response: "💰 **Our Pricing Guide:**\n\n**Hair Services**\n• Haircut: ₹500 - ₹1,500\n• Hair Color: ₹1,500 - ₹5,000\n• Hair Treatment: ₹1,000 - ₹3,000\n\n**Spa Services**\n• Facial: ₹800 - ₹2,500\n• Body Massage: ₹1,500 - ₹4,000\n\n**Beauty Services**\n• Bridal Makeup: ₹8,000 - ₹25,000\n\n*Prices may vary based on hair length and specific treatments.*"
    },

    // Contact information
    contact: {
        patterns: ['contact', 'phone', 'email', 'call', 'reach', 'address', 'location', 'where'],
        response: "📞 **Contact Lush Salon:**\n\n📧 Email: info@lushsalon.com\n📱 Phone: (555) 123-4567\n📍 Address: 123 Beauty Lane, Elegance City\n\n**Follow us on social media!**\n• Instagram: @lushsalon\n• Facebook: /lushsalonofficial\n\nFor fastest response, call us during business hours!"
    },

    // Virtual try-on
    tryon: {
        patterns: ['try', 'virtual', 'preview', 'hairstyle', 'see how', 'look like'],
        response: "👗 **Virtual Try-On Feature:**\n\nTry different hairstyles before your appointment!\n\n• Upload your photo or use webcam\n• Browse various hairstyles\n• See how they look on you\n\nClick below to access the Virtual Try-On feature!",
        action: 'redirect_tryon'
    },

    // Payment queries
    payment: {
        patterns: ['pay', 'payment', 'card', 'upi', 'cash', 'online'],
        response: "💳 **Payment Options:**\n\nWe accept multiple payment methods:\n• Cash\n• Credit/Debit Cards\n• UPI (Google Pay, PhonePe, Paytm)\n• Net Banking\n\nYou can pay at the salon or use our secure online payment during booking."
    },

    // Help/FAQ
    help: {
        patterns: ['help', 'faq', 'question', 'support', 'assist'],
        response: "❓ **How can I help you?**\n\nI can assist you with:\n\n1️⃣ Booking appointments\n2️⃣ Service information\n3️⃣ Pricing details\n4️⃣ Salon timings\n5️⃣ Contact information\n6️⃣ Virtual hairstyle try-on\n\nJust type your question or click one of the quick action buttons!",
        showQuickActions: true
    },

    // Thank you / goodbye
    farewell: {
        patterns: ['thank', 'thanks', 'bye', 'goodbye', 'see you', 'later'],
        response: "Thank you for chatting with us! 💕\n\nWe look forward to seeing you at Lush Salon. Have a beautiful day! ✨\n\nFeel free to come back if you have more questions!"
    },

    // Cancellation policy
    cancellation: {
        patterns: ['cancel', 'reschedule', 'refund', 'policy'],
        response: "📋 **Cancellation Policy:**\n\n• Free cancellation up to 24 hours before appointment\n• 50% charge for cancellations within 24 hours\n• No-shows will be charged full amount\n\nTo cancel or reschedule, please call us or manage through your dashboard."
    }
};

// Quick action buttons configuration
const QUICK_ACTIONS = [
    { label: '📅 Book Appointment', query: 'book appointment' },
    { label: '⏰ Timings', query: 'salon timings' },
    { label: '✨ Services', query: 'services available' },
    { label: '💰 Pricing', query: 'pricing' },
    { label: '📞 Contact', query: 'contact details' }
];

// ============================================
// STATE MANAGEMENT
// ============================================

/**
 * Chat history stored in memory (session-based)
 * 
 * TODO [BACKEND INTEGRATION]:
 * Persist chat history to database via API
 * API Endpoint: POST /api/chatbot/history
 */
let chatHistory = [];
let chatSessionId = generateSessionId();
let isTyping = false;

/**
 * Generate unique session ID for chat tracking
 * @returns {string} Unique session identifier
 */
function generateSessionId() {
    return 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// ============================================
// INITIALIZATION
// ============================================

/**
 * Initialize chatbot when DOM is loaded
 * Sets up event listeners and displays welcome message
 */
document.addEventListener('DOMContentLoaded', function() {
    initializeChatbotUI();
});

/**
 * Initialize chatbot UI components and event listeners
 */
function initializeChatbotUI() {
    const chatbotButton = document.getElementById('chatbotButton');
    const closeChatbot = document.getElementById('closeChatbot');
    const sendMessageBtn = document.getElementById('sendMessage');
    const chatInput = document.getElementById('chatInput');
    const chatMessages = document.getElementById('chatMessages');

    // Toggle chatbot visibility
    if (chatbotButton) {
        chatbotButton.addEventListener('click', toggleChatbot);
    }

    if (closeChatbot) {
        closeChatbot.addEventListener('click', toggleChatbot);
    }

    // Send message handlers
    if (sendMessageBtn) {
        sendMessageBtn.addEventListener('click', handleSendMessage);
    }

    if (chatInput) {
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
            }
        });
    }

    // Display welcome message if chat is empty
    if (chatMessages && chatMessages.children.length === 0) {
        displayWelcomeMessage();
    }
}

// ============================================
// UI FUNCTIONS
// ============================================

/**
 * Toggle chatbot modal visibility
 */
function toggleChatbot() {
    const chatbotModal = document.getElementById('chatbotModal');
    const chatbotButton = document.getElementById('chatbotButton');
    
    if (chatbotModal) {
        chatbotModal.classList.toggle('active');
        
        if (chatbotButton) {
            chatbotButton.classList.toggle('active');
        }

        // Focus on input when opening
        if (chatbotModal.classList.contains('active')) {
            const chatInput = document.getElementById('chatInput');
            if (chatInput) {
                setTimeout(() => chatInput.focus(), 300);
            }
        }
    }
}

/**
 * Display welcome message with quick actions
 */
function displayWelcomeMessage() {
    const welcomeMessage = CHATBOT_RESPONSES.greetings.response;
    addMessageToChat(welcomeMessage, 'bot', true);
}

/**
 * Add message to chat display
 * @param {string} message - Message text to display
 * @param {string} type - 'user' or 'bot'
 * @param {boolean} showActions - Whether to show quick action buttons
 */
function addMessageToChat(message, type, showActions = false) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;

    // Create message container
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${type}-message`;

    // Create message bubble
    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'message-bubble';
    
    // Format message (convert markdown-like syntax to HTML)
    bubbleDiv.innerHTML = formatMessage(message);

    messageDiv.appendChild(bubbleDiv);

    // Add quick action buttons if needed
    if (showActions && type === 'bot') {
        const actionsDiv = createQuickActions();
        bubbleDiv.appendChild(actionsDiv);
    }

    chatMessages.appendChild(messageDiv);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Store in history
    chatHistory.push({
        type: type,
        message: message,
        timestamp: new Date().toISOString()
    });
}

/**
 * Format message text with basic styling
 * @param {string} text - Raw message text
 * @returns {string} Formatted HTML
 */
function formatMessage(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
        .replace(/\n/g, '<br>'); // Line breaks
}

/**
 * Create quick action buttons element
 * @returns {HTMLElement} Quick actions container
 */
function createQuickActions() {
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'quick-actions';

    QUICK_ACTIONS.forEach(action => {
        const button = document.createElement('button');
        button.className = 'quick-action-btn';
        button.textContent = action.label;
        button.onclick = () => handleQuickAction(action.query);
        actionsDiv.appendChild(button);
    });

    return actionsDiv;
}

/**
 * Handle quick action button click
 * @param {string} query - Predefined query to send
 */
function handleQuickAction(query) {
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.value = query;
        handleSendMessage();
    }
}

/**
 * Show typing indicator animation
 */
function showTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages || isTyping) return;

    isTyping = true;

    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-message bot-message';
    typingDiv.id = 'typing-indicator';

    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.innerHTML = '<span></span><span></span><span></span>';

    typingDiv.appendChild(indicator);
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

/**
 * Hide typing indicator
 */
function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
    isTyping = false;
}

// ============================================
// MESSAGE PROCESSING
// ============================================

/**
 * Handle sending a message
 * Main entry point for user input
 */
function handleSendMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();

    if (!message) return;

    // Display user message
    addMessageToChat(message, 'user');
    chatInput.value = '';

    // Show typing indicator
    showTypingIndicator();

    // Process message and get response (with simulated delay)
    setTimeout(() => {
        hideTypingIndicator();
        processUserMessage(message);
    }, 800 + Math.random() * 700); // Random delay 800-1500ms for natural feel
}

/**
 * Process user message and generate response
 * 
 * TODO [BACKEND INTEGRATION]:
 * Replace this function with API call:
 * POST /api/chatbot/message
 * Body: { message: string, sessionId: string, userId: number }
 * 
 * @param {string} message - User's message
 */
function processUserMessage(message) {
    const lowerMessage = message.toLowerCase();
    let response = null;
    let action = null;
    let showActions = false;

    // Find matching response pattern
    for (const [key, data] of Object.entries(CHATBOT_RESPONSES)) {
        const matches = data.patterns.some(pattern => 
            lowerMessage.includes(pattern)
        );

        if (matches) {
            response = data.response;
            action = data.action || null;
            showActions = data.showQuickActions || false;
            break;
        }
    }

    // Default response if no pattern matched
    if (!response) {
        response = "I'm not sure I understand that query. 🤔\n\nHere are some things I can help you with:\n• Book an appointment\n• Check salon timings\n• View our services\n• Get pricing information\n• Contact details\n\nPlease try rephrasing your question or use the quick action buttons below!";
        showActions = true;
    }

    // Display bot response
    addMessageToChat(response, 'bot', showActions);

    // Handle special actions
    if (action) {
        handleChatAction(action);
    }

    /*
     * TODO [BACKEND INTEGRATION]:
     * Save message exchange to backend
     * 
     * Example:
     * await fetch('/api/chatbot/history', {
     *     method: 'POST',
     *     headers: { 'Content-Type': 'application/json' },
     *     body: JSON.stringify({
     *         sessionId: chatSessionId,
     *         userMessage: message,
     *         botResponse: response,
     *         timestamp: new Date().toISOString()
     *     })
     * });
     */
}

/**
 * Handle special chatbot actions (redirects, etc.)
 * @param {string} action - Action identifier
 */
function handleChatAction(action) {
    switch (action) {
        case 'redirect_booking':
            // Add booking redirect button
            setTimeout(() => {
                addActionButton('📅 Go to Booking Page', () => {
                    // Check if user is logged in
                    const token = localStorage.getItem('token');
                    if (token) {
                        window.location.href = 'customer-dashboard.html#bookAppointment';
                    } else {
                        window.location.href = 'login.html';
                    }
                });
            }, 500);
            break;

        case 'redirect_tryon':
            setTimeout(() => {
                addActionButton('🎨 Open Virtual Try-On', () => {
                    window.location.href = 'virtual-tryon.html';
                });
            }, 500);
            break;
    }
}

/**
 * Add an action button after a message
 * @param {string} label - Button text
 * @param {Function} onClick - Click handler
 */
function addActionButton(label, onClick) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;

    const buttonWrapper = document.createElement('div');
    buttonWrapper.className = 'chat-message bot-message';
    buttonWrapper.style.marginTop = '-0.5rem';

    const button = document.createElement('button');
    button.className = 'quick-action-btn';
    button.style.background = 'linear-gradient(135deg, var(--rose-gold) 0%, var(--rose-gold-dark) 100%)';
    button.style.color = 'var(--white)';
    button.style.border = 'none';
    button.style.padding = '0.75rem 1.5rem';
    button.textContent = label;
    button.onclick = onClick;

    buttonWrapper.appendChild(button);
    chatMessages.appendChild(buttonWrapper);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Get current chat history
 * @returns {Array} Chat history array
 */
function getChatHistory() {
    return chatHistory;
}

/**
 * Clear chat history (for new session)
 */
function clearChatHistory() {
    chatHistory = [];
    chatSessionId = generateSessionId();
    
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        chatMessages.innerHTML = '';
        displayWelcomeMessage();
    }
}

/**
 * Export chat history as JSON (for debugging/testing)
 * @returns {string} JSON string of chat history
 */
function exportChatHistory() {
    return JSON.stringify({
        sessionId: chatSessionId,
        history: chatHistory,
        exportedAt: new Date().toISOString()
    }, null, 2);
}

// Expose functions for external use
window.toggleChatbot = toggleChatbot;
window.handleSendMessage = handleSendMessage;
window.clearChatHistory = clearChatHistory;
window.getChatHistory = getChatHistory;
