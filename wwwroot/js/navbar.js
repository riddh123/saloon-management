// DEPRECATED: Dynamic navbar removed in favor of static role navbars.
// This file now intentionally does nothing.
// It remains to avoid 404s if any legacy pages still include it.
// Please remove any <script src="js/navbar.js"></script> references.

// No-op: Log a concise notice once.
(() => {
  if (!window.__navbarDeprecatedLogged) {
    console.warn('navbar.js is deprecated. Static navbars are embedded per page.');
    window.__navbarDeprecatedLogged = true;
  }
})();
const AUTH_PAGES = [
    'login.html',
    'register.html'
];

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Gets the current login state from localStorage
 * @returns {Object} Object with isLoggedIn and userRole properties
 * 
 * ACADEMIC NOTE:
 * localStorage persists data even after browser is closed.
 * This simulates session management without a backend.
 */
function getLoginState() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userRole = localStorage.getItem('userRole') || 'guest';
    const userName = localStorage.getItem('userName') || 'User';
    
    return {
        isLoggedIn: isLoggedIn,
        userRole: userRole,
        userName: userName
    };
}

/**
 * Checks if current page requires authentication
 * Redirects to login.html if user is not logged in
 * 
 * ACADEMIC NOTE:
 * This is CLIENT-SIDE protection only. In real applications,
 * server-side validation is essential for security.
 * 
 * @returns {boolean} True if user can access page, false if redirected
 */
function checkPageAccess() {
    const currentPage = getCurrentPage();
    const loginState = getLoginState();
    
    // Skip check for auth pages (login, register)
    if (AUTH_PAGES.includes(currentPage)) {
        return true;
    }
    
    // Check if current page is protected
    if (PROTECTED_PAGES.includes(currentPage)) {
        if (!loginState.isLoggedIn) {
            // User not logged in - redirect to login
            console.warn('Access denied: User not logged in. Redirecting to login...');
            window.location.href = 'login.html';
            return false;
        }
    }
    
    return true;
}

/**
 * Gets the current page filename to highlight active link
 * @returns {string} Current page filename (e.g., 'index.html')
 */
function getCurrentPage() {
    const path = window.location.pathname;
    const page = path.substring(path.lastIndexOf('/') + 1);
    return page || 'index.html';
}

/**
 * Creates a menu item element
 * @param {Object} item - Menu item configuration {label, href}
 * @param {string} currentPage - Current page filename for active state
 * @returns {HTMLElement} Li element with anchor link
 */
function createMenuItem(item, currentPage) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    
    a.href = item.href;
    a.textContent = item.label;
    
    // Add 'active' class if this is the current page
    if (item.href === currentPage) {
        a.classList.add('active');
    }
    
    li.appendChild(a);
    return li;
}

/**
 * Handles user logout
 * Clears all stored data and redirects to login page
 * 
 * ACADEMIC NOTE:
 * Always clear ALL user-related data on logout for security.
 */
function handleLogout() {
    // Clear all user-related data from localStorage
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userId');
    localStorage.removeItem('token');
    
    // Redirect to login page
    window.location.href = 'login.html';
}

/**
 * Renders the navigation menu based on user role
 * @param {HTMLElement} menuContainer - The ul element to populate
 * @param {string} role - User role (admin/customer/employee/guest)
 */
function renderMenu(menuContainer, role) {
    // Clear any existing menu items
    menuContainer.innerHTML = '';
    
    // Get menu items for this role (fallback to guest if role not found)
    const menuItems = MENU_CONFIG[role] || MENU_CONFIG.guest;
    const currentPage = getCurrentPage();
    
    // Create and append each menu item
    menuItems.forEach(item => {
        const menuItem = createMenuItem(item, currentPage);
        menuContainer.appendChild(menuItem);
    });
}

/**
 * Renders the auth buttons (Login/Logout)
 * @param {HTMLElement} authContainer - The container for auth buttons
 * @param {Object} loginState - User login state object
 */
function renderAuthButtons(authContainer, loginState) {
    // Clear existing buttons
    authContainer.innerHTML = '';
    
    if (loginState.isLoggedIn) {
        // Show user name and logout button when logged in
        const userSpan = document.createElement('span');
        userSpan.className = 'nav-user-name';
        userSpan.textContent = `Hi, ${loginState.userName}`;
        userSpan.style.cssText = 'padding: 0.6rem 1rem; font-family: Inter, sans-serif; font-weight: 500; color: #2D2D2D;';
        
        const logoutBtn = document.createElement('button');
        logoutBtn.className = 'nav-btn nav-btn-logout';
        logoutBtn.textContent = 'Logout';
        logoutBtn.onclick = handleLogout;
        
        authContainer.appendChild(userSpan);
        authContainer.appendChild(logoutBtn);
    } else {
        // Show login button when not logged in
        const loginBtn = document.createElement('a');
        loginBtn.href = 'login.html';
        loginBtn.className = 'nav-btn nav-btn-login';
        loginBtn.textContent = 'Login';
        
        authContainer.appendChild(loginBtn);
    }
}

/**
 * Sets up mobile menu toggle functionality
 */
function setupMobileToggle() {
    const toggle = document.getElementById('navbar-toggle');
    const menu = document.getElementById('nav-menu');
    const auth = document.getElementById('nav-auth');
    
    if (toggle) {
        toggle.addEventListener('click', () => {
            menu.classList.toggle('active');
            auth.classList.toggle('active');
        });
    }
}

// ============================================
// MAIN INITIALIZATION
// ============================================

/**
 * Main function to load and initialize the navbar
 * This is called when the script loads on any page.
 * 
 * FLOW:
 * 1. Check if page requires authentication
 * 2. If not logged in on protected page → redirect to login
 * 3. Load navbar.html component
 * 4. Render menu based on user role
 * 5. Render auth buttons (Login/Logout)
 * 
 * ACADEMIC NOTE:
 * We use fetch() to load the navbar HTML file.
 * This is an asynchronous operation (returns a Promise).
 */
async function initNavbar() {
    try {
        // STEP 1: Check page access - redirect if not authenticated
        // This prevents unauthorized access to protected pages
        if (!checkPageAccess()) {
            return; // User is being redirected, stop execution
        }
        
        // Find the navbar placeholder in the page
        const navbarPlaceholder = document.getElementById('navbar-placeholder');
        
        if (!navbarPlaceholder) {
            console.warn('Navbar placeholder not found. Add <div id="navbar-placeholder"></div> to your page.');
            return;
        }
        
        // Fetch the navbar HTML component
        const response = await fetch('components/navbar.html');
        
        if (!response.ok) {
            throw new Error('Failed to load navbar component');
        }
        
        // Insert the navbar HTML into the placeholder
        const navbarHtml = await response.text();
        navbarPlaceholder.innerHTML = navbarHtml;
        
        // Get login state from localStorage
        const loginState = getLoginState();
        
        // Get menu and auth containers
        const menuContainer = document.getElementById('nav-menu');
        const authContainer = document.getElementById('nav-auth');
        
        if (menuContainer) {
            // Render appropriate menu based on login state
            if (loginState.isLoggedIn) {
                renderMenu(menuContainer, loginState.userRole);
            } else {
                renderMenu(menuContainer, 'guest');
            }
        }
        
        if (authContainer) {
            renderAuthButtons(authContainer, loginState);
        }
        
        // Setup mobile menu toggle
        setupMobileToggle();
        
        console.log('Navbar initialized successfully for role:', loginState.userRole);
        
    } catch (error) {
        console.error('Error initializing navbar:', error);
    }
}

// ============================================
// AUTO-INITIALIZATION
// ============================================
// Run initialization when the DOM is ready.
// DOMContentLoaded fires when HTML is parsed, before images load.

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavbar);
} else {
    // DOM already loaded, run immediately
    initNavbar();
}

// Export functions for testing/debugging (optional)
// Uncomment if needed:
// window.NavbarUtils = { getLoginState, handleLogout, initNavbar };
