// API Base URL
if (typeof API_URL === 'undefined') {
    var API_URL = window.location.origin + '/api';
}

// Safe storage wrapper to handle tracking prevention
const safeStorage = {
    // Check if storage is available
    isAvailable: function(type) {
        try {
            const storage = window[type];
            const test = '__storage_test__';
            storage.setItem(test, test);
            storage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    },
    
    // Set item with fallback to cookies
    setItem: function(key, value) {
        try {
            localStorage.setItem(key, value);
            sessionStorage.setItem(key, value);
            return true;
        } catch (e) {
            console.warn('[STORAGE] localStorage blocked, using cookies only:', e.message);
            // Fallback to cookies
            try {
                document.cookie = `${key}=${encodeURIComponent(value)}; Path=/; Max-Age=86400; SameSite=Lax`;
                return true;
            } catch (cookieError) {
                console.error('[STORAGE] Cookie fallback failed:', cookieError);
                return false;
            }
        }
    },
    
    // Get item with fallback to cookies
    getItem: function(key) {
        try {
            const value = localStorage.getItem(key);
            if (value) return value;
            
            // Try sessionStorage
            const sessionValue = sessionStorage.getItem(key);
            if (sessionValue) return sessionValue;
            
            // Fallback to cookies
            const match = document.cookie.split('; ').find(row => row.startsWith(key + '='));
            return match ? decodeURIComponent(match.split('=')[1]) : null;
        } catch (e) {
            console.warn('[STORAGE] localStorage read blocked, trying cookies:', e.message);
            // Fallback to cookies
            try {
                const match = document.cookie.split('; ').find(row => row.startsWith(key + '='));
                return match ? decodeURIComponent(match.split('=')[1]) : null;
            } catch (cookieError) {
                console.error('[STORAGE] Cookie read failed:', cookieError);
                return null;
            }
        }
    },
    
    // Clear all storage
    clear: function() {
        try {
            localStorage.clear();
            sessionStorage.clear();
        } catch (e) {
            console.warn('[STORAGE] localStorage clear blocked:', e.message);
        }
        
        // Clear cookies
        try {
            document.cookie.split(';').forEach(cookie => {
                const name = cookie.split('=')[0].trim();
                document.cookie = `${name}=; Path=/; Max-Age=0`;
            });
        } catch (e) {
            console.error('[STORAGE] Cookie clear failed:', e);
        }
    }
};

function setAuthCookie(userId, role, userName) {
    const payload = {
        userId: userId,
        role: role,
        userName: userName,
        isLoggedIn: true
    };
    const value = encodeURIComponent(JSON.stringify(payload));
    document.cookie = `lush_auth=${value}; Path=/; Max-Age=86400; SameSite=Lax`;
}

function getAuthCookie() {
    const match = document.cookie.split('; ').find((item) => item.startsWith('lush_auth='));
    if (!match) {
        return null;
    }
    try {
        const value = decodeURIComponent(match.substring('lush_auth='.length));
        return JSON.parse(value);
    } catch (error) {
        console.warn('[AUTH CHECK] Failed to parse auth cookie', error);
        return null;
    }
}

// Register Form Handler
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const fullName = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const password = document.getElementById('password').value.trim();
        const role = document.getElementById('role').value.trim();

        // Validate form
        if (!fullName || !email || !phone || !password) {
            showMessage('registerMessage', 'Please fill in all fields', 'error');
            return;
        }

        const nameRegex = /^[A-Za-z]+(?:\s[A-Za-z]+)*$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[0-9+()\-\s]{10,20}$/;
        const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

        if (!nameRegex.test(fullName)) {
            showMessage('registerMessage', 'Name must contain only alphabets and spaces.', 'error');
            return;
        }

        if (!emailRegex.test(email)) {
            showMessage('registerMessage', 'Please enter a valid email address.', 'error');
            return;
        }

        if (!phoneRegex.test(phone)) {
            showMessage('registerMessage', 'Phone number is invalid. Use 10-20 characters with digits and + - ( ) if needed.', 'error');
            return;
        }

        if (!passwordRegex.test(password)) {
            showMessage('registerMessage', 'Password must be at least 8 characters with 1 uppercase letter, 1 number, and 1 special character.', 'error');
            return;
        }

        try {
            console.log('Attempting to register user:', { fullName, email, phone, role });
            
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    FullName: fullName,
                    Email: email,
                    Phone: phone,
                    Password: password,
                    Role: role
                })
            });

            console.log('Response status:', response.status);

            if (response.ok) {
                const data = await response.json();
                console.log('Registration successful:', data);
                
                // Store user data using safe storage wrapper (handles tracking prevention)
                safeStorage.setItem('userId', data.userId.toString());
                safeStorage.setItem('userRole', data.role.toLowerCase());
                safeStorage.setItem('userName', data.fullName);
                safeStorage.setItem('isLoggedIn', 'true');

                setAuthCookie(data.userId.toString(), data.role.toLowerCase(), data.fullName);

                // Show success message
                showMessage('registerMessage', 'Registration successful! Redirecting...', 'success');

                // Redirect based on role with delay to ensure storage is persisted
                setTimeout(() => {
                    const lowerRole = (data.role || '').toLowerCase();
                    if (lowerRole === 'admin') {
                        window.location.href = '/admin-dashboard.html';
                    } else if (lowerRole === 'staff') {
                        window.location.href = '/employee-dashboard.html';
                    } else {
                        window.location.href = '/customer-dashboard.html';
                    }
                }, 1000);
            } else {
                const error = await response.json();
                console.log('Registration error:', error);
                showMessage('registerMessage', error.message || 'Registration failed', 'error');
            }
        } catch (error) {
            console.error('Fetch error:', error);
            showMessage('registerMessage', 'An error occurred. Please try again.', 'error');
        }
    });
}

// Login Form Handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();

        if (!email || !password) {
            showMessage('loginMessage', 'Please fill in all fields', 'error');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showMessage('loginMessage', 'Please enter a valid email address.', 'error');
            return;
        }

        try {
            console.log('Attempting to login:', { email });
            
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    Email: email,
                    Password: password
                })
            });

            console.log('Login response status:', response.status);

            if (response.ok) {
                const data = await response.json();
                console.log('Login successful:', data);
                
                // Store user data using safe storage wrapper (handles tracking prevention)
                safeStorage.setItem('userId', data.userId.toString());
                safeStorage.setItem('userRole', data.role.toLowerCase());
                safeStorage.setItem('userName', data.fullName);
                safeStorage.setItem('isLoggedIn', 'true');

                setAuthCookie(data.userId.toString(), data.role.toLowerCase(), data.fullName);

                // Show success message
                showMessage('loginMessage', 'Login successful! Redirecting...', 'success');

                // Redirect based on role with delay to ensure storage is persisted
                setTimeout(() => {
                    const lowerRole = (data.role || '').toLowerCase();
                    if (lowerRole === 'admin') {
                        window.location.href = '/admin-dashboard.html';
                    } else if (lowerRole === 'staff') {
                        window.location.href = '/employee-dashboard.html';
                    } else {
                        window.location.href = '/customer-dashboard.html';
                    }
                }, 1000);
            } else {
                const error = await response.json();
                console.log('Login error:', error);
                showMessage('loginMessage', error.message || 'Invalid email or password', 'error');
            }
        } catch (error) {
            console.error('Fetch error:', error);
            showMessage('loginMessage', 'An error occurred. Please try again.', 'error');
        }
    });
}

// Show message helper
function showMessage(elementId, message, type) {
    const messageElement = document.getElementById(elementId);
    if (messageElement) {
        messageElement.textContent = message;
        messageElement.className = `message ${type}`;
        messageElement.style.display = 'block';
    }
}

// Logout function
function logout() {
    safeStorage.clear();
    document.cookie = 'lush_auth=; Path=/; Max-Age=0; SameSite=Lax';
    window.location.href = '/login.html';
}

// Track if auth check has already run to prevent infinite redirects
let authCheckRunning = false;

// Auth guard for protected pages
function checkAuth(expectedRole) {
    // Prevent infinite redirect loops
    if (authCheckRunning) {
        console.log('[AUTH CHECK] Auth check already running, skipping');
        return false;
    }
    
    authCheckRunning = true;

    // Get values using safe storage (handles tracking prevention)
    let userId = safeStorage.getItem('userId');
    let storedRole = safeStorage.getItem('userRole');
    let isLoggedIn = safeStorage.getItem('isLoggedIn');
    
    if (!userId || !isLoggedIn) {
        console.log('[AUTH CHECK] Storage empty, checking cookie...');
        const cookieData = getAuthCookie();
        if (cookieData && cookieData.userId && cookieData.isLoggedIn) {
            console.log('[AUTH CHECK] Found data in cookie, restoring to storage');
            userId = cookieData.userId.toString();
            storedRole = (cookieData.role || '').toString();
            isLoggedIn = 'true';

            safeStorage.setItem('userId', userId);
            safeStorage.setItem('userRole', storedRole);
            safeStorage.setItem('userName', cookieData.userName || '');
            safeStorage.setItem('isLoggedIn', 'true');
        }
    }
    
    // Normalize stored role
    const role = (storedRole || '').toLowerCase().trim();
    const loggedIn = isLoggedIn === 'true';

    console.log('[AUTH CHECK] Called with expectedRole:', expectedRole);
    console.log('[AUTH CHECK] userId:', userId, 'storedRole:', storedRole, 'role:', role, 'isLoggedIn:', loggedIn);
    console.log('[AUTH CHECK] localStorage contents:', {
        userId: localStorage.getItem('userId'),
        userRole: localStorage.getItem('userRole'),
        userName: localStorage.getItem('userName'),
        isLoggedIn: localStorage.getItem('isLoggedIn')
    });

    // Check if user is logged in
    if (!userId || !loggedIn) {
        console.log('[AUTH CHECK] User not logged in, redirecting to login');
        authCheckRunning = false;
        window.location.href = '/login.html';
        return false;
    }

    // Normalize expected role for comparison
    const normalizedExpectedRole = (expectedRole || '').toLowerCase().trim();
    
    // If no expected role specified, user just needs to be logged in
    if (!normalizedExpectedRole) {
        console.log('[AUTH CHECK] No specific role required, access granted');
        authCheckRunning = false;
        return true;
    }

    // Check if user has the expected role
    if (!role) {
        console.log('[AUTH CHECK] Role is empty, redirecting to login');
        authCheckRunning = false;
        window.location.href = '/login.html';
        return false;
    }

    if (role !== normalizedExpectedRole) {
        console.log(`[AUTH CHECK] Role mismatch: have '${role}', expected '${normalizedExpectedRole}'`);
        
        // Redirect to appropriate dashboard based on actual role
        if (role === 'staff') {
            console.log('[AUTH CHECK] Redirecting to employee dashboard');
            authCheckRunning = false;
            window.location.href = '/employee-dashboard.html';
        } else if (role === 'customer') {
            console.log('[AUTH CHECK] Redirecting to customer dashboard');
            authCheckRunning = false;
            window.location.href = '/customer-dashboard.html';
        } else if (role === 'admin') {
            console.log('[AUTH CHECK] Redirecting to admin dashboard');
            authCheckRunning = false;
            window.location.href = '/admin-dashboard.html';
        } else {
            console.log('[AUTH CHECK] Unknown role, redirecting to login');
            authCheckRunning = false;
            window.location.href = '/login.html';
        }
        return false;
    }

    console.log('[AUTH CHECK] Auth check passed for role:', role);
    authCheckRunning = false;
    return true;
}

// Get user data from localStorage
function getUserData() {
    return {
        userId: localStorage.getItem('userId'),
        userName: localStorage.getItem('userName'),
        userRole: localStorage.getItem('userRole'),
        isLoggedIn: localStorage.getItem('isLoggedIn') === 'true'
    };
}
