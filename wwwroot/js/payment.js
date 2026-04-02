/* ============================================
   LUSH SALON - PAYMENT SIMULATION MODULE
   ============================================
   
   PURPOSE:
   This module provides a simulated payment interface
   for demonstration purposes. No actual payment
   processing occurs.
   
   FEATURES:
   - Billing summary display
   - Card payment form with validation
   - UPI payment simulation
   - Net banking selection
   - Success/failure modals
   - Coupon code simulation
   
   IMPORTANT DISCLAIMER:
   =====================
   This is a SIMULATION ONLY for academic/demo purposes.
   - NO real payment processing
   - NO card data is stored or transmitted
   - NO actual financial transactions occur
   - All payment results are simulated
   
   LIMITATIONS:
   - Frontend-only validation
   - No actual payment gateway integration
   - Card validation is basic (format only)
   - Simulated success/failure results
   
   FUTURE SCOPE:
   - Integrate Razorpay SDK
   - Implement Stripe Elements
   - Add PayU integration
   - PCI-DSS compliant tokenization
   - Server-side payment verification
   
   BACKEND INTEGRATION POINTS:
   - [TODO] POST /api/payments/create-order - Create payment order
   - [TODO] POST /api/payments/verify - Verify payment signature
   - [TODO] GET /api/payments/receipt/{id} - Get payment receipt
   - [TODO] POST /api/payments/refund - Process refund
   - [TODO] GET /api/coupons/validate - Validate coupon code
   ============================================ */

// ============================================
// CONFIGURATION & CONSTANTS
// ============================================

/**
 * Dummy order data for demonstration
 * 
 * TODO [BACKEND INTEGRATION]:
 * Replace with data from query params or API
 * GET /api/orders/{orderId}
 */
const ORDER_DATA = {
    orderId: 'LS-2026-001',
    items: [
        {
            name: 'Bridal Makeup Package',
            description: 'Complete bridal makeover with trial',
            price: 15000,
            quantity: 1
        },
        {
            name: 'Hair Styling',
            description: 'Bridal hairstyle with accessories',
            price: 3000,
            quantity: 1
        },
        {
            name: 'Manicure & Pedicure',
            description: 'Premium nail care with nail art',
            price: 2000,
            quantity: 1
        }
    ],
    gstRate: 0.18,
    discountRate: 0.10
};

/**
 * Valid coupon codes for demo
 * 
 * TODO [BACKEND INTEGRATION]:
 * Validate via API: POST /api/coupons/validate
 */
const VALID_COUPONS = {
    'LUSH10': { discount: 10, type: 'percent' },
    'LUSH20': { discount: 20, type: 'percent' },
    'FLAT500': { discount: 500, type: 'fixed' },
    'WELCOME': { discount: 15, type: 'percent' }
};

// ============================================
// STATE
// ============================================

let selectedPaymentMethod = 'card';
let appliedCoupon = null;
let calculatedTotal = 0;

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Load order data
    loadOrderDetails();
    
    // Calculate totals
    calculateTotals();
    
    // Setup logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.clear();
            window.location.href = 'login.html';
        });
    }
});

// ============================================
// ORDER DISPLAY
// ============================================

/**
 * Load and display order items
 */
function loadOrderDetails() {
    const orderItems = document.getElementById('orderItems');
    if (!orderItems) return;
    
    orderItems.innerHTML = ORDER_DATA.items.map(item => `
        <div class="order-item">
            <div class="item-info">
                <h4>${item.name}</h4>
                <p>${item.description}</p>
            </div>
            <div class="item-price">₹${item.price.toLocaleString('en-IN')}</div>
        </div>
    `).join('');
}

/**
 * Calculate and display totals
 */
function calculateTotals() {
    // Calculate subtotal
    const subtotal = ORDER_DATA.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Calculate GST
    const gst = Math.round(subtotal * ORDER_DATA.gstRate);
    
    // Calculate discount
    let discount = Math.round(subtotal * ORDER_DATA.discountRate);
    
    // Apply coupon if any
    if (appliedCoupon) {
        if (appliedCoupon.type === 'percent') {
            discount = Math.round(subtotal * (appliedCoupon.discount / 100));
        } else {
            discount = appliedCoupon.discount;
        }
    }
    
    // Calculate grand total
    const grandTotal = subtotal + gst - discount;
    calculatedTotal = grandTotal;
    
    // Update display
    document.getElementById('subtotal').textContent = `₹${subtotal.toLocaleString('en-IN')}`;
    document.getElementById('gst').textContent = `₹${gst.toLocaleString('en-IN')}`;
    document.getElementById('discount').textContent = `-₹${discount.toLocaleString('en-IN')}`;
    document.getElementById('grandTotal').textContent = `₹${grandTotal.toLocaleString('en-IN')}`;
    
    // Update pay button amounts
    updatePayAmounts(grandTotal);
}

/**
 * Update pay button amounts across all payment methods
 * @param {number} amount - Amount to display
 */
function updatePayAmounts(amount) {
    const formattedAmount = amount.toLocaleString('en-IN');
    
    const payAmount = document.getElementById('payAmount');
    const upiPayAmount = document.getElementById('upiPayAmount');
    const nbPayAmount = document.getElementById('nbPayAmount');
    
    if (payAmount) payAmount.textContent = formattedAmount;
    if (upiPayAmount) upiPayAmount.textContent = formattedAmount;
    if (nbPayAmount) nbPayAmount.textContent = formattedAmount;
}

// ============================================
// COUPON HANDLING
// ============================================

/**
 * Apply coupon code
 * 
 * TODO [BACKEND INTEGRATION]:
 * Validate coupon via API: POST /api/coupons/validate
 * Body: { code: string, orderId: string }
 */
function applyCoupon() {
    const couponInput = document.getElementById('couponCode');
    const couponMessage = document.getElementById('couponMessage');
    const code = couponInput.value.trim().toUpperCase();
    
    if (!code) {
        showCouponMessage('Please enter a coupon code', 'error');
        return;
    }
    
    /*
     * TODO [BACKEND INTEGRATION]:
     * Replace local validation with API call
     * 
     * const response = await fetch('/api/coupons/validate', {
     *     method: 'POST',
     *     headers: { 'Content-Type': 'application/json' },
     *     body: JSON.stringify({ code, orderId: ORDER_DATA.orderId })
     * });
     * const result = await response.json();
     */
    
    if (VALID_COUPONS[code]) {
        appliedCoupon = VALID_COUPONS[code];
        const discountText = appliedCoupon.type === 'percent' 
            ? `${appliedCoupon.discount}% off` 
            : `₹${appliedCoupon.discount} off`;
        
        showCouponMessage(`✓ Coupon applied! You get ${discountText}`, 'success');
        calculateTotals();
    } else {
        showCouponMessage('Invalid coupon code. Please try again.', 'error');
    }
}

/**
 * Display coupon message
 * @param {string} message - Message to display
 * @param {string} type - 'success' or 'error'
 */
function showCouponMessage(message, type) {
    const couponMessage = document.getElementById('couponMessage');
    if (couponMessage) {
        couponMessage.textContent = message;
        couponMessage.className = `coupon-message ${type}`;
    }
}

// ============================================
// PAYMENT METHOD SELECTION
// ============================================

/**
 * Select payment method
 * @param {string} method - 'card', 'upi', or 'netbanking'
 */
function selectPaymentMethod(method) {
    selectedPaymentMethod = method;
    
    // Update tabs
    document.querySelectorAll('.payment-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.method === method);
    });
    
    // Show/hide content
    document.getElementById('cardPayment').style.display = method === 'card' ? 'block' : 'none';
    document.getElementById('upiPayment').style.display = method === 'upi' ? 'block' : 'none';
    document.getElementById('netbankingPayment').style.display = method === 'netbanking' ? 'block' : 'none';
}

// ============================================
// CARD PAYMENT HANDLING
// ============================================

/**
 * Format card number with spaces
 * @param {HTMLInputElement} input - Card number input
 */
function formatCardNumber(input) {
    let value = input.value.replace(/\s/g, '').replace(/\D/g, '');
    value = value.substring(0, 16);
    
    // Add spaces every 4 digits
    let formatted = '';
    for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) {
            formatted += ' ';
        }
        formatted += value[i];
    }
    
    input.value = formatted;
    
    // Detect card type
    detectCardType(value);
}

/**
 * Detect and highlight card type
 * @param {string} number - Card number (digits only)
 */
function detectCardType(number) {
    const visa = document.querySelector('.card-icon.visa');
    const mastercard = document.querySelector('.card-icon.mastercard');
    
    // Reset
    visa?.classList.remove('detected');
    mastercard?.classList.remove('detected');
    
    if (number.startsWith('4')) {
        visa?.classList.add('detected');
    } else if (number.startsWith('5') || number.startsWith('2')) {
        mastercard?.classList.add('detected');
    }
}

/**
 * Format expiry date as MM/YY
 * @param {HTMLInputElement} input - Expiry date input
 */
function formatExpiry(input) {
    let value = input.value.replace(/\D/g, '');
    
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    
    input.value = value;
}

/**
 * Format CVV (digits only)
 * @param {HTMLInputElement} input - CVV input
 */
function formatCVV(input) {
    input.value = input.value.replace(/\D/g, '').substring(0, 4);
}

/**
 * Validate card form
 * @returns {boolean} - Whether form is valid
 */
function validateCardForm() {
    let isValid = true;
    
    // Card number validation
    const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
    const cardNumberError = document.getElementById('cardNumberError');
    
    if (cardNumber.length < 13 || cardNumber.length > 16) {
        cardNumberError.textContent = 'Please enter a valid card number';
        document.getElementById('cardNumber').classList.add('error');
        isValid = false;
    } else {
        cardNumberError.textContent = '';
        document.getElementById('cardNumber').classList.remove('error');
    }
    
    // Card name validation
    const cardName = document.getElementById('cardName').value.trim();
    const cardNameError = document.getElementById('cardNameError');
    
    if (cardName.length < 2) {
        cardNameError.textContent = 'Please enter the cardholder name';
        document.getElementById('cardName').classList.add('error');
        isValid = false;
    } else {
        cardNameError.textContent = '';
        document.getElementById('cardName').classList.remove('error');
    }
    
    // Expiry date validation
    const expiryDate = document.getElementById('expiryDate').value;
    const expiryError = document.getElementById('expiryError');
    const expiryRegex = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
    
    if (!expiryRegex.test(expiryDate)) {
        expiryError.textContent = 'Enter valid expiry (MM/YY)';
        document.getElementById('expiryDate').classList.add('error');
        isValid = false;
    } else {
        // Check if not expired
        const [month, year] = expiryDate.split('/');
        const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
        const now = new Date();
        
        if (expiry < now) {
            expiryError.textContent = 'Card has expired';
            document.getElementById('expiryDate').classList.add('error');
            isValid = false;
        } else {
            expiryError.textContent = '';
            document.getElementById('expiryDate').classList.remove('error');
        }
    }
    
    // CVV validation
    const cvv = document.getElementById('cvv').value;
    const cvvError = document.getElementById('cvvError');
    
    if (cvv.length < 3 || cvv.length > 4) {
        cvvError.textContent = 'Enter valid CVV';
        document.getElementById('cvv').classList.add('error');
        isValid = false;
    } else {
        cvvError.textContent = '';
        document.getElementById('cvv').classList.remove('error');
    }
    
    return isValid;
}

/**
 * Process card payment (SIMULATION)
 * @param {Event} event - Form submit event
 * 
 * TODO [BACKEND INTEGRATION]:
 * Replace with actual payment gateway integration:
 * 1. Create order: POST /api/payments/create-order
 * 2. Initialize gateway (Razorpay/Stripe)
 * 3. Handle payment response
 * 4. Verify: POST /api/payments/verify
 */
function processPayment(event) {
    event.preventDefault();
    
    if (!validateCardForm()) {
        return;
    }
    
    // Show processing overlay
    showProcessing(true);
    
    /*
     * TODO [BACKEND INTEGRATION]:
     * Replace simulation with actual payment flow
     * 
     * Example with Razorpay:
     * 
     * // 1. Create order on backend
     * const orderResponse = await fetch('/api/payments/create-order', {
     *     method: 'POST',
     *     headers: { 'Content-Type': 'application/json' },
     *     body: JSON.stringify({ amount: calculatedTotal })
     * });
     * const { orderId, key } = await orderResponse.json();
     * 
     * // 2. Initialize Razorpay
     * const options = {
     *     key: key,
     *     amount: calculatedTotal * 100, // in paise
     *     order_id: orderId,
     *     handler: function(response) {
     *         // 3. Verify payment
     *         verifyPayment(response);
     *     }
     * };
     * const rzp = new Razorpay(options);
     * rzp.open();
     */
    
    // Simulate payment processing (2-3 seconds)
    setTimeout(() => {
        showProcessing(false);
        
        // Simulate 90% success rate
        const isSuccess = Math.random() < 0.9;
        
        if (isSuccess) {
            showSuccessModal();
        } else {
            showFailureModal('Your card was declined. Please try another payment method.');
        }
    }, 2000 + Math.random() * 1000);
}

// ============================================
// UPI PAYMENT HANDLING
// ============================================

let selectedUPIApp = null;

/**
 * Select UPI app
 * @param {string} app - UPI app identifier
 */
function selectUPI(app) {
    selectedUPIApp = app;
    
    // Update UI
    document.querySelectorAll('.upi-app').forEach(btn => {
        btn.classList.toggle('selected', btn.onclick.toString().includes(app));
    });
}

/**
 * Process UPI payment (SIMULATION)
 * 
 * TODO [BACKEND INTEGRATION]:
 * Generate UPI intent link or collect request
 */
function processUPIPayment() {
    const upiId = document.getElementById('upiId')?.value;
    const upiError = document.getElementById('upiError');
    
    if (!selectedUPIApp && !upiId) {
        if (upiError) {
            upiError.textContent = 'Please select a UPI app or enter UPI ID';
        }
        return;
    }
    
    // Basic UPI ID validation
    if (upiId && !upiId.includes('@')) {
        if (upiError) {
            upiError.textContent = 'Please enter a valid UPI ID (e.g., name@upi)';
        }
        return;
    }
    
    if (upiError) upiError.textContent = '';
    
    showProcessing(true);
    
    // Simulate UPI processing
    setTimeout(() => {
        showProcessing(false);
        
        // Simulate 95% success rate for UPI
        const isSuccess = Math.random() < 0.95;
        
        if (isSuccess) {
            showSuccessModal();
        } else {
            showFailureModal('UPI payment failed. Please try again.');
        }
    }, 2500);
}

// ============================================
// NET BANKING HANDLING
// ============================================

/**
 * Process net banking payment (SIMULATION)
 * 
 * TODO [BACKEND INTEGRATION]:
 * Redirect to bank's payment page
 */
function processNetBanking() {
    const selectedBank = document.querySelector('input[name="bank"]:checked');
    
    if (!selectedBank) {
        alert('Please select a bank to continue');
        return;
    }
    
    showProcessing(true);
    
    // Simulate bank redirect and payment
    setTimeout(() => {
        showProcessing(false);
        
        // Simulate 85% success rate for net banking
        const isSuccess = Math.random() < 0.85;
        
        if (isSuccess) {
            showSuccessModal();
        } else {
            showFailureModal('Bank server error. Please try again later.');
        }
    }, 3000);
}

// ============================================
// MODALS & OVERLAYS
// ============================================

/**
 * Show/hide processing overlay
 * @param {boolean} show - Whether to show overlay
 */
function showProcessing(show) {
    const overlay = document.getElementById('processingOverlay');
    if (overlay) {
        overlay.classList.toggle('active', show);
    }
}

/**
 * Show success modal
 */
function showSuccessModal() {
    const modal = document.getElementById('successModal');
    if (!modal) return;
    
    // Generate transaction ID
    const transactionId = 'TXN' + Date.now().toString().slice(-10);
    document.getElementById('transactionId').textContent = transactionId;
    
    // Set details
    document.getElementById('paidAmount').textContent = `₹${calculatedTotal.toLocaleString('en-IN')}`;
    document.getElementById('paymentMethod').textContent = 
        selectedPaymentMethod === 'card' ? 'Credit/Debit Card' :
        selectedPaymentMethod === 'upi' ? 'UPI' : 'Net Banking';
    document.getElementById('paymentDate').textContent = new Date().toLocaleDateString('en-IN', {
        dateStyle: 'medium'
    });
    
    modal.classList.add('active');
    
    /*
     * TODO [BACKEND INTEGRATION]:
     * Record successful payment
     * POST /api/payments/record
     * Body: { orderId, transactionId, amount, method }
     */
}

/**
 * Show failure modal
 * @param {string} reason - Failure reason message
 */
function showFailureModal(reason) {
    const modal = document.getElementById('failureModal');
    if (!modal) return;
    
    document.getElementById('failureReason').textContent = reason;
    modal.classList.add('active');
}

/**
 * Close modal by ID
 * @param {string} modalId - Modal element ID
 */
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

/**
 * Retry payment after failure
 */
function retryPayment() {
    closeModal('failureModal');
    // Reset form for retry
    document.getElementById('cardForm')?.reset();
}

/**
 * Navigate to dashboard after success
 */
function goToDashboard() {
    window.location.href = 'customer-dashboard.html';
}

/**
 * Download receipt (SIMULATION)
 * 
 * TODO [BACKEND INTEGRATION]:
 * Generate PDF receipt from backend
 * GET /api/payments/receipt/{transactionId}
 */
function downloadReceipt() {
    alert('Receipt Download\n\nThis feature will be available after backend integration.\n\nThe receipt will include:\n• Transaction details\n• Service breakdown\n• GST information\n• Payment confirmation');
    
    /*
     * Example implementation:
     * 
     * const transactionId = document.getElementById('transactionId').textContent;
     * const response = await fetch(`/api/payments/receipt/${transactionId}`);
     * const blob = await response.blob();
     * 
     * const link = document.createElement('a');
     * link.href = URL.createObjectURL(blob);
     * link.download = `receipt-${transactionId}.pdf`;
     * link.click();
     */
}

// ============================================
// EXPOSE FUNCTIONS GLOBALLY
// ============================================

window.selectPaymentMethod = selectPaymentMethod;
window.processPayment = processPayment;
window.processUPIPayment = processUPIPayment;
window.processNetBanking = processNetBanking;
window.selectUPI = selectUPI;
window.applyCoupon = applyCoupon;
window.closeModal = closeModal;
window.retryPayment = retryPayment;
window.goToDashboard = goToDashboard;
window.downloadReceipt = downloadReceipt;
