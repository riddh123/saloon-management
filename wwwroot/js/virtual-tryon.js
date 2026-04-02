/* ============================================
   LUSH SALON - VIRTUAL TRY-ON MODULE
   ============================================
   
   PURPOSE:
   This module provides a simulated virtual hairstyle
   try-on feature using HTML5 Canvas for image manipulation.
   
   FEATURES:
   - Photo upload from device
   - Webcam capture using getUserMedia API
   - Hairstyle overlay on user photo
   - Drag to reposition hairstyle
   - Resize, rotate, and opacity controls
   - Download composed image
   
   LIMITATIONS:
   - No AI/ML face detection
   - No automatic face landmark detection
   - Manual positioning required by user
   - Hairstyle images need transparent backgrounds
   - May not work perfectly with all face angles
   
   FUTURE SCOPE:
   - Integrate face-api.js for face detection
   - Use TensorFlow.js for ML-based positioning
   - Add WebXR/AR capabilities
   - Auto-adjust hairstyle based on face shape
   - Add hair color customization
   - Save to user profile via API
   
   BACKEND INTEGRATION POINTS:
   - [TODO] GET /api/hairstyles - Fetch hairstyle catalog from DB
   - [TODO] POST /api/tryon/save - Save styled image to user account
   - [TODO] POST /api/tryon/share - Generate shareable link
   - [TODO] GET /api/tryon/history - Get user's try-on history
   ============================================ */

// ============================================
// CONFIGURATION & CONSTANTS
// ============================================

/**
 * Hairstyle catalog with predefined styles
 * 
 * TODO [BACKEND INTEGRATION]:
 * Replace this static array with API call:
 * GET /api/hairstyles
 * 
 * Expected API Response:
 * [{ id, name, category, imageUrl, thumbnailUrl }]
 */
const HAIRSTYLES = [
    {
        id: 1,
        name: 'Classic Bob',
        category: 'short',
        // Using placeholder SVG data URLs for demo
        // In production, these would be actual PNG images with transparent backgrounds
        image: generateHairstyleSVG('#8B4513', 'bob'),
        color: '#8B4513'
    },
    {
        id: 2,
        name: 'Pixie Cut',
        category: 'short',
        image: generateHairstyleSVG('#2C1810', 'pixie'),
        color: '#2C1810'
    },
    {
        id: 3,
        name: 'Layered Medium',
        category: 'medium',
        image: generateHairstyleSVG('#654321', 'layered'),
        color: '#654321'
    },
    {
        id: 4,
        name: 'Shoulder Length',
        category: 'medium',
        image: generateHairstyleSVG('#8B0000', 'shoulder'),
        color: '#8B0000'
    },
    {
        id: 5,
        name: 'Long Straight',
        category: 'long',
        image: generateHairstyleSVG('#1a1a1a', 'longstraight'),
        color: '#1a1a1a'
    },
    {
        id: 6,
        name: 'Long Wavy',
        category: 'long',
        image: generateHairstyleSVG('#4A3728', 'longwavy'),
        color: '#4A3728'
    },
    {
        id: 7,
        name: 'Curly Short',
        category: 'curly',
        image: generateHairstyleSVG('#3D2314', 'curlyshort'),
        color: '#3D2314'
    },
    {
        id: 8,
        name: 'Curly Long',
        category: 'curly',
        image: generateHairstyleSVG('#5C4033', 'curlylong'),
        color: '#5C4033'
    },
    {
        id: 9,
        name: 'Blonde Highlights',
        category: 'medium',
        image: generateHairstyleSVG('#DAA520', 'highlights'),
        color: '#DAA520'
    },
    {
        id: 10,
        name: 'Red Waves',
        category: 'long',
        image: generateHairstyleSVG('#A52A2A', 'redwaves'),
        color: '#A52A2A'
    }
];

/**
 * Generate SVG hairstyle placeholder
 * In production, replace with actual PNG images
 * @param {string} color - Hair color
 * @param {string} style - Style type
 * @returns {string} Data URL of SVG
 */
function generateHairstyleSVG(color, style) {
    const styles = {
        bob: `<ellipse cx="100" cy="80" rx="85" ry="70" fill="${color}"/>
              <ellipse cx="100" cy="110" rx="75" ry="50" fill="${color}"/>
              <rect x="30" y="50" width="140" height="80" rx="20" fill="${color}"/>`,
        
        pixie: `<ellipse cx="100" cy="70" rx="70" ry="55" fill="${color}"/>
                <path d="M40 60 Q100 20 160 60 L150 90 Q100 70 50 90 Z" fill="${color}"/>`,
        
        layered: `<ellipse cx="100" cy="75" rx="80" ry="60" fill="${color}"/>
                  <rect x="25" y="60" width="150" height="100" rx="25" fill="${color}"/>
                  <ellipse cx="100" cy="150" rx="65" ry="30" fill="${color}"/>`,
        
        shoulder: `<ellipse cx="100" cy="70" rx="75" ry="55" fill="${color}"/>
                   <rect x="30" y="50" width="140" height="130" rx="20" fill="${color}"/>`,
        
        longstraight: `<ellipse cx="100" cy="65" rx="75" ry="50" fill="${color}"/>
                       <rect x="30" y="50" width="140" height="180" rx="15" fill="${color}"/>`,
        
        longwavy: `<ellipse cx="100" cy="65" rx="75" ry="50" fill="${color}"/>
                   <path d="M30 70 Q45 100 30 130 Q45 160 30 190 Q45 220 35 230 L80 230 Q65 200 80 170 Q65 140 80 110 Q65 80 80 70 Z" fill="${color}"/>
                   <path d="M170 70 Q155 100 170 130 Q155 160 170 190 Q155 220 165 230 L120 230 Q135 200 120 170 Q135 140 120 110 Q135 80 120 70 Z" fill="${color}"/>
                   <rect x="45" y="50" width="110" height="180" rx="10" fill="${color}"/>`,
        
        curlyshort: `<ellipse cx="100" cy="75" rx="80" ry="65" fill="${color}"/>
                     <circle cx="45" cy="70" r="25" fill="${color}"/>
                     <circle cx="155" cy="70" r="25" fill="${color}"/>
                     <circle cx="60" cy="110" r="20" fill="${color}"/>
                     <circle cx="140" cy="110" r="20" fill="${color}"/>`,
        
        curlylong: `<ellipse cx="100" cy="70" rx="80" ry="55" fill="${color}"/>
                    <circle cx="40" cy="90" r="25" fill="${color}"/>
                    <circle cx="160" cy="90" r="25" fill="${color}"/>
                    <circle cx="35" cy="140" r="22" fill="${color}"/>
                    <circle cx="165" cy="140" r="22" fill="${color}"/>
                    <circle cx="40" cy="190" r="20" fill="${color}"/>
                    <circle cx="160" cy="190" r="20" fill="${color}"/>
                    <rect x="50" y="50" width="100" height="170" rx="15" fill="${color}"/>`,
        
        highlights: `<ellipse cx="100" cy="70" rx="75" ry="55" fill="${color}"/>
                     <rect x="30" y="50" width="140" height="120" rx="20" fill="${color}"/>
                     <path d="M50 50 L60 150" stroke="#FFD700" stroke-width="8"/>
                     <path d="M90 45 L95 160" stroke="#FFD700" stroke-width="6"/>
                     <path d="M130 50 L125 155" stroke="#FFD700" stroke-width="7"/>`,
        
        redwaves: `<ellipse cx="100" cy="65" rx="78" ry="52" fill="${color}"/>
                   <path d="M25 70 Q40 100 25 130 Q40 160 25 190 L75 190 Q60 160 75 130 Q60 100 75 70 Z" fill="${color}"/>
                   <path d="M175 70 Q160 100 175 130 Q160 160 175 190 L125 190 Q140 160 125 130 Q140 100 125 70 Z" fill="${color}"/>
                   <rect x="45" y="50" width="110" height="160" rx="12" fill="${color}"/>`
    };
    
    const svgContent = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250">
            <defs>
                <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity="0.3"/>
                </filter>
            </defs>
            <g filter="url(#shadow)">
                ${styles[style] || styles.bob}
            </g>
        </svg>
    `;
    
    return 'data:image/svg+xml;base64,' + btoa(svgContent);
}

// ============================================
// STATE MANAGEMENT
// ============================================

let canvas = null;
let ctx = null;
let userImage = null;
let selectedHairstyle = null;
let hairstyleImage = null;

// Hairstyle transform state
let hairstyleState = {
    x: 0,
    y: 0,
    scale: 1.5,
    rotation: 0,
    opacity: 1,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0
};

// Webcam stream reference
let webcamStream = null;

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // ACCESS CONTROL: Customer-only feature
    // Redirect non-customers to login
    const role = localStorage.getItem('userRole');
    if (!role || role !== 'customer') {
        alert('Access Denied: Virtual Try-On is only available for customers. Please log in as a customer.');
        window.location.href = 'login.html';
        return;
    }

    // Check if user is authenticated
    if (typeof checkAuth === 'function') {
        checkAuth();
    }

    console.log('Virtual Try-On loaded for customer:', localStorage.getItem('userName'));

    initializeCanvas();
    initializeGallery();
    initializeControls();
    initializeUpload();
    initializeWebcam();
    initializeActions();
});

/**
 * Initialize HTML5 Canvas for image composition
 */
function initializeCanvas() {
    canvas = document.getElementById('tryonCanvas');
    if (!canvas) return;
    
    ctx = canvas.getContext('2d');
    
    // Set canvas size based on container
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Mouse/Touch events for dragging hairstyle
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('mouseleave', handleMouseUp);
    
    // Touch support
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd);
}

/**
 * Resize canvas to fit container while maintaining aspect ratio
 */
function resizeCanvas() {
    const wrapper = document.getElementById('canvasWrapper');
    if (!wrapper || !canvas) return;
    
    const rect = wrapper.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    
    // Redraw if we have images loaded
    if (userImage) {
        drawCanvas();
    }
}

/**
 * Initialize hairstyle gallery with available styles
 */
function initializeGallery() {
    const gallery = document.getElementById('stylesGallery');
    if (!gallery) return;
    
    /*
     * TODO [BACKEND INTEGRATION]:
     * Fetch hairstyles from API instead of using static array
     * 
     * Example:
     * const response = await fetch('/api/hairstyles');
     * const hairstyles = await response.json();
     */
    
    renderGallery(HAIRSTYLES);
    
    // Category filter tabs
    const categoryTabs = document.querySelectorAll('.category-tab');
    categoryTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            categoryTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const category = tab.dataset.category;
            const filtered = category === 'all' 
                ? HAIRSTYLES 
                : HAIRSTYLES.filter(h => h.category === category);
            
            renderGallery(filtered);
        });
    });
}

/**
 * Render hairstyle gallery items
 * @param {Array} hairstyles - Array of hairstyle objects
 */
function renderGallery(hairstyles) {
    const gallery = document.getElementById('stylesGallery');
    if (!gallery) return;
    
    gallery.innerHTML = hairstyles.map(style => `
        <div class="style-item ${selectedHairstyle?.id === style.id ? 'selected' : ''}" 
             data-id="${style.id}" 
             onclick="selectHairstyle(${style.id})">
            <img src="${style.image}" alt="${style.name}">
            <div class="style-name">${style.name}</div>
        </div>
    `).join('');
}

/**
 * Initialize control sliders for hairstyle manipulation
 */
function initializeControls() {
    // Size slider
    const sizeSlider = document.getElementById('hairstyleSize');
    const sizeValue = document.getElementById('sizeValue');
    if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
            hairstyleState.scale = e.target.value / 100;
            sizeValue.textContent = e.target.value + '%';
            drawCanvas();
        });
    }
    
    // Opacity slider
    const opacitySlider = document.getElementById('hairstyleOpacity');
    const opacityValue = document.getElementById('opacityValue');
    if (opacitySlider) {
        opacitySlider.addEventListener('input', (e) => {
            hairstyleState.opacity = e.target.value / 100;
            opacityValue.textContent = e.target.value + '%';
            drawCanvas();
        });
    }
    
    // Rotation slider
    const rotationSlider = document.getElementById('hairstyleRotation');
    const rotationValue = document.getElementById('rotationValue');
    if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
            hairstyleState.rotation = parseInt(e.target.value);
            rotationValue.textContent = e.target.value + '°';
            drawCanvas();
        });
    }
}

/**
 * Initialize photo upload functionality
 */
function initializeUpload() {
    const uploadInput = document.getElementById('photoUpload');
    if (!uploadInput) return;
    
    uploadInput.addEventListener('change', handlePhotoUpload);
}

/**
 * Initialize webcam capture functionality
 */
function initializeWebcam() {
    const webcamBtn = document.getElementById('webcamBtn');
    const closeWebcamBtn = document.getElementById('closeWebcamBtn');
    const captureBtn = document.getElementById('captureBtn');
    
    if (webcamBtn) {
        webcamBtn.addEventListener('click', openWebcam);
    }
    
    if (closeWebcamBtn) {
        closeWebcamBtn.addEventListener('click', closeWebcam);
    }
    
    if (captureBtn) {
        captureBtn.addEventListener('click', capturePhoto);
    }
}

/**
 * Initialize action buttons (reset, download, book)
 */
function initializeActions() {
    const resetBtn = document.getElementById('resetBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const bookBtn = document.getElementById('bookBtn');
    
    if (resetBtn) {
        resetBtn.addEventListener('click', resetHairstylePosition);
    }
    
    if (downloadBtn) {
        downloadBtn.addEventListener('click', downloadImage);
    }
    
    if (bookBtn) {
        bookBtn.addEventListener('click', () => {
            // Redirect to booking with style info
            const styleName = selectedHairstyle?.name || 'Custom Style';
            const token = localStorage.getItem('token');
            
            if (token) {
                window.location.href = `customer-dashboard.html#bookAppointment?style=${encodeURIComponent(styleName)}`;
            } else {
                window.location.href = 'login.html';
            }
        });
    }
}

// ============================================
// PHOTO HANDLING
// ============================================

/**
 * Handle photo upload from file input
 * @param {Event} event - File input change event
 */
function handlePhotoUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
        alert('Please upload a valid image file.');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        loadUserImage(e.target.result);
    };
    reader.readAsDataURL(file);
}

/**
 * Load user image into canvas
 * @param {string} src - Image source (data URL or URL)
 */
function loadUserImage(src) {
    userImage = new Image();
    userImage.onload = () => {
        // Update placeholder
        const placeholder = document.getElementById('photoPlaceholder');
        if (placeholder) {
            placeholder.classList.add('has-photo');
            placeholder.innerHTML = `<img src="${src}" alt="Your photo">`;
        }
        
        // Hide overlay, show controls
        const overlay = document.getElementById('canvasOverlay');
        const controls = document.getElementById('tryonControls');
        const actions = document.getElementById('canvasActions');
        
        if (overlay) overlay.classList.add('hidden');
        if (controls) controls.style.display = 'grid';
        if (actions) actions.style.display = 'flex';
        
        // Center hairstyle on canvas
        resetHairstylePosition();
        
        // Draw canvas
        drawCanvas();
    };
    userImage.src = src;
}

// ============================================
// WEBCAM FUNCTIONALITY
// ============================================

/**
 * Open webcam modal and start video stream
 * Uses HTML5 getUserMedia API
 */
async function openWebcam() {
    const modal = document.getElementById('webcamModal');
    const video = document.getElementById('webcamVideo');
    
    if (!modal || !video) return;
    
    modal.style.display = 'flex';
    
    try {
        /*
         * Request webcam access
         * Constraints: prefer front-facing camera (user)
         */
        webcamStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'user',
                width: { ideal: 640 },
                height: { ideal: 480 }
            }
        });
        
        video.srcObject = webcamStream;
    } catch (error) {
        console.error('Webcam access error:', error);
        alert('Unable to access webcam. Please check permissions and try again.');
        closeWebcam();
    }
}

/**
 * Close webcam modal and stop video stream
 */
function closeWebcam() {
    const modal = document.getElementById('webcamModal');
    const video = document.getElementById('webcamVideo');
    
    if (modal) modal.style.display = 'none';
    
    // Stop all tracks
    if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
        webcamStream = null;
    }
    
    if (video) video.srcObject = null;
}

/**
 * Capture photo from webcam video stream
 */
function capturePhoto() {
    const video = document.getElementById('webcamVideo');
    if (!video) return;
    
    // Create temporary canvas to capture frame
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = video.videoWidth;
    tempCanvas.height = video.videoHeight;
    
    const tempCtx = tempCanvas.getContext('2d');
    
    // Flip horizontally for mirror effect
    tempCtx.translate(tempCanvas.width, 0);
    tempCtx.scale(-1, 1);
    tempCtx.drawImage(video, 0, 0);
    
    // Get data URL and load as user image
    const imageData = tempCanvas.toDataURL('image/jpeg', 0.9);
    loadUserImage(imageData);
    
    // Close webcam
    closeWebcam();
}

// ============================================
// HAIRSTYLE SELECTION & MANIPULATION
// ============================================

/**
 * Select a hairstyle from the gallery
 * @param {number} id - Hairstyle ID
 */
function selectHairstyle(id) {
    /*
     * TODO [BACKEND INTEGRATION]:
     * Track hairstyle selection for analytics
     * POST /api/tryon/select
     * Body: { hairstyleId: id, userId: currentUser.id }
     */
    
    selectedHairstyle = HAIRSTYLES.find(h => h.id === id);
    if (!selectedHairstyle) return;
    
    // Update gallery selection UI
    document.querySelectorAll('.style-item').forEach(item => {
        item.classList.toggle('selected', parseInt(item.dataset.id) === id);
    });
    
    // Load hairstyle image
    hairstyleImage = new Image();
    hairstyleImage.onload = () => {
        // Reset position when changing hairstyle
        resetHairstylePosition();
        drawCanvas();
    };
    hairstyleImage.src = selectedHairstyle.image;
}

/**
 * Reset hairstyle to default centered position
 */
function resetHairstylePosition() {
    if (!canvas) return;
    
    hairstyleState = {
        x: canvas.width / 2,
        y: canvas.height * 0.25, // Position at upper third for hair
        scale: 1.5,
        rotation: 0,
        opacity: 1,
        isDragging: false,
        dragStartX: 0,
        dragStartY: 0
    };
    
    // Reset sliders
    const sizeSlider = document.getElementById('hairstyleSize');
    const opacitySlider = document.getElementById('hairstyleOpacity');
    const rotationSlider = document.getElementById('hairstyleRotation');
    
    if (sizeSlider) {
        sizeSlider.value = 150;
        document.getElementById('sizeValue').textContent = '150%';
    }
    if (opacitySlider) {
        opacitySlider.value = 100;
        document.getElementById('opacityValue').textContent = '100%';
    }
    if (rotationSlider) {
        rotationSlider.value = 0;
        document.getElementById('rotationValue').textContent = '0°';
    }
    
    drawCanvas();
}

// ============================================
// CANVAS DRAWING
// ============================================

/**
 * Main draw function - composites user image and hairstyle
 */
function drawCanvas() {
    if (!ctx || !canvas) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw user image (scaled to fit)
    if (userImage) {
        const scale = Math.min(
            canvas.width / userImage.width,
            canvas.height / userImage.height
        );
        
        const scaledWidth = userImage.width * scale;
        const scaledHeight = userImage.height * scale;
        const x = (canvas.width - scaledWidth) / 2;
        const y = (canvas.height - scaledHeight) / 2;
        
        ctx.drawImage(userImage, x, y, scaledWidth, scaledHeight);
    }
    
    // Draw hairstyle overlay
    if (hairstyleImage && selectedHairstyle) {
        ctx.save();
        
        // Move to hairstyle position
        ctx.translate(hairstyleState.x, hairstyleState.y);
        
        // Apply rotation
        ctx.rotate(hairstyleState.rotation * Math.PI / 180);
        
        // Apply opacity
        ctx.globalAlpha = hairstyleState.opacity;
        
        // Calculate scaled dimensions
        const baseWidth = 200;
        const baseHeight = 250;
        const width = baseWidth * hairstyleState.scale;
        const height = baseHeight * hairstyleState.scale;
        
        // Draw centered on position
        ctx.drawImage(
            hairstyleImage,
            -width / 2,
            -height / 2,
            width,
            height
        );
        
        ctx.restore();
    }
}

// ============================================
// MOUSE/TOUCH EVENT HANDLERS
// ============================================

/**
 * Handle mouse down event for drag start
 * @param {MouseEvent} event
 */
function handleMouseDown(event) {
    if (!hairstyleImage) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Check if click is on hairstyle
    if (isPointInHairstyle(x, y)) {
        hairstyleState.isDragging = true;
        hairstyleState.dragStartX = x - hairstyleState.x;
        hairstyleState.dragStartY = y - hairstyleState.y;
        canvas.style.cursor = 'grabbing';
    }
}

/**
 * Handle mouse move event for dragging
 * @param {MouseEvent} event
 */
function handleMouseMove(event) {
    if (!hairstyleState.isDragging) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    hairstyleState.x = x - hairstyleState.dragStartX;
    hairstyleState.y = y - hairstyleState.dragStartY;
    
    drawCanvas();
}

/**
 * Handle mouse up event for drag end
 */
function handleMouseUp() {
    hairstyleState.isDragging = false;
    canvas.style.cursor = 'crosshair';
}

/**
 * Handle touch start event
 * @param {TouchEvent} event
 */
function handleTouchStart(event) {
    if (!hairstyleImage) return;
    event.preventDefault();
    
    const touch = event.touches[0];
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    if (isPointInHairstyle(x, y)) {
        hairstyleState.isDragging = true;
        hairstyleState.dragStartX = x - hairstyleState.x;
        hairstyleState.dragStartY = y - hairstyleState.y;
    }
}

/**
 * Handle touch move event
 * @param {TouchEvent} event
 */
function handleTouchMove(event) {
    if (!hairstyleState.isDragging) return;
    event.preventDefault();
    
    const touch = event.touches[0];
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    hairstyleState.x = x - hairstyleState.dragStartX;
    hairstyleState.y = y - hairstyleState.dragStartY;
    
    drawCanvas();
}

/**
 * Handle touch end event
 */
function handleTouchEnd() {
    hairstyleState.isDragging = false;
}

/**
 * Check if a point is within the hairstyle bounds
 * @param {number} x - X coordinate
 * @param {number} y - Y coordinate
 * @returns {boolean}
 */
function isPointInHairstyle(x, y) {
    if (!hairstyleImage) return false;
    
    const width = 200 * hairstyleState.scale;
    const height = 250 * hairstyleState.scale;
    
    const left = hairstyleState.x - width / 2;
    const right = hairstyleState.x + width / 2;
    const top = hairstyleState.y - height / 2;
    const bottom = hairstyleState.y + height / 2;
    
    return x >= left && x <= right && y >= top && y <= bottom;
}

// ============================================
// EXPORT FUNCTIONS
// ============================================

/**
 * Download the composed image
 */
function downloadImage() {
    if (!canvas || !userImage) {
        alert('Please upload a photo first.');
        return;
    }
    
    /*
     * TODO [BACKEND INTEGRATION]:
     * Optionally save to user's account before download
     * POST /api/tryon/save
     * Body: { imageData: canvas.toDataURL(), hairstyleId: selectedHairstyle?.id }
     */
    
    // Create download link
    const link = document.createElement('a');
    link.download = `lush-salon-tryon-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Check if user is logged in
 * @returns {boolean}
 */
function isLoggedIn() {
    return !!localStorage.getItem('token');
}

/**
 * Logout handler
 */
function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}

// Setup logout button
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }
});

// Expose functions globally
window.selectHairstyle = selectHairstyle;
