/* ============================================
   LUSH SALON - REPORTS & ANALYTICS MODULE
   ============================================
   
   PURPOSE:
   This module provides the admin reports and analytics
   dashboard with charts and data visualization.
   
   FEATURES:
   - Quick statistics cards with trends
   - Monthly revenue bar chart
   - Appointment trends line chart
   - Popular services pie chart
   - Appointment status doughnut chart
   - Data tables for detailed view
   
   LIMITATIONS:
   - Uses static/dummy JSON data
   - No real-time data refresh
   - Export functions are placeholders
   - Charts use simulated data
   
   FUTURE SCOPE:
   - Connect to backend analytics API
   - Real-time data with WebSocket
   - Custom date range picker
   - Export to PDF/Excel functionality
   - Drill-down into specific metrics
   - Staff performance analytics
   - Customer retention metrics
   
   BACKEND INTEGRATION POINTS:
   - [TODO] GET /api/reports/summary - Quick stats
   - [TODO] GET /api/reports/revenue?period=monthly - Revenue data
   - [TODO] GET /api/reports/appointments?period=daily - Appointment data
   - [TODO] GET /api/reports/services - Service analytics
   - [TODO] POST /api/reports/export - Export functionality
   ============================================ */

// ============================================
// DUMMY DATA FOR DEMONSTRATION
// ============================================

/**
 * Dummy data representing monthly revenue
 * 
 * TODO [BACKEND INTEGRATION]:
 * Replace with API call: GET /api/reports/revenue
 * Expected response: { labels: string[], data: number[] }
 */
const MONTHLY_REVENUE_DATA = {
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'],
    data: [125000, 148000, 132000, 165000, 178000, 195000, 210000]
};

/**
 * Dummy data for daily appointments
 * 
 * TODO [BACKEND INTEGRATION]:
 * Replace with API call: GET /api/reports/appointments/daily
 */
const DAILY_APPOINTMENTS_DATA = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
        {
            label: 'This Week',
            data: [12, 15, 18, 14, 22, 28, 8]
        },
        {
            label: 'Last Week',
            data: [10, 12, 14, 16, 19, 25, 6]
        }
    ]
};

/**
 * Dummy data for service popularity
 * 
 * TODO [BACKEND INTEGRATION]:
 * Replace with API call: GET /api/reports/services/popular
 */
const SERVICE_POPULARITY_DATA = {
    labels: ['Hair Styling', 'Hair Color', 'Facial', 'Manicure', 'Pedicure', 'Massage', 'Bridal Makeup'],
    data: [28, 22, 18, 12, 10, 6, 4],
    colors: [
        '#B76E79',
        '#D4949D',
        '#C9A962',
        '#6B9D77',
        '#8B4513',
        '#4A3728',
        '#9D5D68'
    ]
};

/**
 * Dummy data for appointment status distribution
 */
const APPOINTMENT_STATUS_DATA = {
    labels: ['Completed', 'Confirmed', 'Pending', 'Cancelled'],
    data: [65, 20, 10, 5],
    colors: ['#6B9D77', '#B76E79', '#C9A962', '#D84A4A']
};

/**
 * Dummy data for recent appointments table
 * 
 * TODO [BACKEND INTEGRATION]:
 * Replace with API call: GET /api/reports/appointments/recent
 */
const RECENT_APPOINTMENTS = [
    { date: '2026-01-25', customer: 'Priya Sharma', service: 'Hair Styling', staff: 'Anita', amount: 1500, status: 'Completed' },
    { date: '2026-01-25', customer: 'Neha Gupta', service: 'Facial Treatment', staff: 'Rekha', amount: 2000, status: 'Confirmed' },
    { date: '2026-01-24', customer: 'Meera Patel', service: 'Bridal Makeup', staff: 'Sunita', amount: 15000, status: 'Completed' },
    { date: '2026-01-24', customer: 'Anjali Singh', service: 'Hair Color', staff: 'Anita', amount: 3500, status: 'Completed' },
    { date: '2026-01-24', customer: 'Kavya Joshi', service: 'Manicure', staff: 'Pooja', amount: 800, status: 'Pending' },
    { date: '2026-01-23', customer: 'Ritu Verma', service: 'Full Body Massage', staff: 'Rekha', amount: 3000, status: 'Completed' },
    { date: '2026-01-23', customer: 'Sonal Kapoor', service: 'Pedicure', staff: 'Pooja', amount: 1000, status: 'Cancelled' },
    { date: '2026-01-22', customer: 'Divya Malik', service: 'Hair Styling', staff: 'Anita', amount: 1200, status: 'Completed' }
];

/**
 * Dummy data for top services table
 */
const TOP_SERVICES = [
    { rank: 1, name: 'Hair Styling', category: 'Hair', bookings: 156, revenue: 234000, growth: 15 },
    { rank: 2, name: 'Hair Coloring', category: 'Hair', bookings: 98, revenue: 343000, growth: 22 },
    { rank: 3, name: 'Facial Treatment', category: 'Spa', bookings: 87, revenue: 174000, growth: 8 },
    { rank: 4, name: 'Bridal Makeup', category: 'Makeup', bookings: 24, revenue: 360000, growth: 35 },
    { rank: 5, name: 'Full Body Massage', category: 'Spa', bookings: 45, revenue: 135000, growth: -5 }
];

/**
 * Quick statistics
 */
const QUICK_STATS = {
    totalAppointments: 487,
    appointmentsChange: 12,
    totalRevenue: 1246000,
    revenueChange: 18,
    totalCustomers: 342,
    customersChange: 8,
    avgRating: 4.7,
    ratingChange: 0.2
};

// ============================================
// CHART INSTANCES
// ============================================

let revenueChart = null;
let appointmentsChart = null;
let servicesChart = null;
let statusChart = null;

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Check admin authentication
    checkAdminAuth();
    
    // Initialize charts
    initializeCharts();
    
    // Load statistics
    loadQuickStats();
    
    // Load tables
    loadAppointmentsTable();
    loadServicesTable();
    
    // Update timestamp
    updateLastUpdated();
    
    // Setup event handlers
    setupEventHandlers();
});

/**
 * Check if user is admin
 */
function checkAdminAuth() {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    // For demo, allow access without strict auth
    // In production, redirect non-admins
    
    const userName = localStorage.getItem('userName') || 'Admin';
    const userNameElement = document.getElementById('userName');
    if (userNameElement) {
        userNameElement.textContent = `Welcome, ${userName}`;
    }
}

/**
 * Setup event handlers
 */
function setupEventHandlers() {
    // Logout handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.clear();
            window.location.href = 'login.html';
        });
    }
}

// ============================================
// CHART INITIALIZATION
// ============================================

/**
 * Initialize all charts using Chart.js
 */
function initializeCharts() {
    initRevenueChart();
    initAppointmentsChart();
    initServicesChart();
    initStatusChart();
}

/**
 * Initialize Monthly Revenue Bar Chart
 * 
 * Chart Type: Bar
 * Purpose: Show revenue trends over months
 */
function initRevenueChart() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;
    
    /*
     * TODO [BACKEND INTEGRATION]:
     * Fetch revenue data from API
     * const response = await fetch('/api/reports/revenue?period=monthly');
     * const data = await response.json();
     */
    
    revenueChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: MONTHLY_REVENUE_DATA.labels,
            datasets: [{
                label: 'Revenue (₹)',
                data: MONTHLY_REVENUE_DATA.data,
                backgroundColor: 'rgba(183, 110, 121, 0.7)',
                borderColor: 'rgba(183, 110, 121, 1)',
                borderWidth: 1,
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(45, 45, 45, 0.9)',
                    titleFont: { size: 14 },
                    bodyFont: { size: 13 },
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return '₹' + context.parsed.y.toLocaleString('en-IN');
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(183, 110, 121, 0.1)'
                    },
                    ticks: {
                        callback: function(value) {
                            return '₹' + (value / 1000) + 'K';
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

/**
 * Initialize Appointment Trends Line Chart
 * 
 * Chart Type: Line
 * Purpose: Show daily appointment trends with comparison
 */
function initAppointmentsChart() {
    const ctx = document.getElementById('appointmentsChart');
    if (!ctx) return;
    
    /*
     * TODO [BACKEND INTEGRATION]:
     * Fetch appointment trends from API
     * const response = await fetch('/api/reports/appointments/trends');
     * const data = await response.json();
     */
    
    appointmentsChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: DAILY_APPOINTMENTS_DATA.labels,
            datasets: [
                {
                    label: 'This Week',
                    data: DAILY_APPOINTMENTS_DATA.datasets[0].data,
                    borderColor: 'rgba(183, 110, 121, 1)',
                    backgroundColor: 'rgba(183, 110, 121, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: 'rgba(183, 110, 121, 1)',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5
                },
                {
                    label: 'Last Week',
                    data: DAILY_APPOINTMENTS_DATA.datasets[1].data,
                    borderColor: 'rgba(201, 169, 98, 1)',
                    backgroundColor: 'rgba(201, 169, 98, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: 'rgba(201, 169, 98, 1)',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    borderDash: [5, 5]
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 20
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(45, 45, 45, 0.9)',
                    padding: 12
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(183, 110, 121, 0.1)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

/**
 * Initialize Service Popularity Pie Chart
 * 
 * Chart Type: Pie
 * Purpose: Show distribution of bookings by service
 */
function initServicesChart() {
    const ctx = document.getElementById('servicesChart');
    if (!ctx) return;
    
    /*
     * TODO [BACKEND INTEGRATION]:
     * Fetch service popularity from API
     * const response = await fetch('/api/reports/services/popular');
     * const data = await response.json();
     */
    
    servicesChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: SERVICE_POPULARITY_DATA.labels,
            datasets: [{
                data: SERVICE_POPULARITY_DATA.data,
                backgroundColor: SERVICE_POPULARITY_DATA.colors,
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 15,
                        usePointStyle: true,
                        font: {
                            size: 11
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(45, 45, 45, 0.9)',
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    }
                }
            }
        }
    });
}

/**
 * Initialize Appointment Status Doughnut Chart
 * 
 * Chart Type: Doughnut
 * Purpose: Show appointment status distribution
 */
function initStatusChart() {
    const ctx = document.getElementById('statusChart');
    if (!ctx) return;
    
    statusChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: APPOINTMENT_STATUS_DATA.labels,
            datasets: [{
                data: APPOINTMENT_STATUS_DATA.data,
                backgroundColor: APPOINTMENT_STATUS_DATA.colors,
                borderColor: '#fff',
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '60%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 15,
                        usePointStyle: true,
                        font: {
                            size: 11
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(45, 45, 45, 0.9)',
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    }
                }
            }
        }
    });
}

// ============================================
// DATA LOADING
// ============================================

/**
 * Load quick statistics into cards
 * 
 * TODO [BACKEND INTEGRATION]:
 * Fetch from API: GET /api/reports/summary
 */
function loadQuickStats() {
    // Total Appointments
    const totalAppointments = document.getElementById('totalAppointments');
    const appointmentsChange = document.getElementById('appointmentsChange');
    if (totalAppointments) {
        animateNumber(totalAppointments, 0, QUICK_STATS.totalAppointments, 1000);
    }
    if (appointmentsChange) {
        appointmentsChange.textContent = `+${QUICK_STATS.appointmentsChange}%`;
        appointmentsChange.className = 'stat-change positive';
    }
    
    // Total Revenue
    const totalRevenue = document.getElementById('totalRevenue');
    const revenueChange = document.getElementById('revenueChange');
    if (totalRevenue) {
        animateNumber(totalRevenue, 0, QUICK_STATS.totalRevenue, 1000, true);
    }
    if (revenueChange) {
        revenueChange.textContent = `+${QUICK_STATS.revenueChange}%`;
        revenueChange.className = 'stat-change positive';
    }
    
    // Total Customers
    const totalCustomers = document.getElementById('totalCustomers');
    const customersChange = document.getElementById('customersChange');
    if (totalCustomers) {
        animateNumber(totalCustomers, 0, QUICK_STATS.totalCustomers, 1000);
    }
    if (customersChange) {
        customersChange.textContent = `+${QUICK_STATS.customersChange}%`;
        customersChange.className = 'stat-change positive';
    }
    
    // Average Rating
    const avgRating = document.getElementById('avgRating');
    const ratingChange = document.getElementById('ratingChange');
    if (avgRating) {
        avgRating.textContent = QUICK_STATS.avgRating.toFixed(1);
    }
    if (ratingChange) {
        ratingChange.textContent = `+${QUICK_STATS.ratingChange}`;
        ratingChange.className = 'stat-change positive';
    }
}

/**
 * Animate number counting effect
 * @param {HTMLElement} element - Element to update
 * @param {number} start - Starting value
 * @param {number} end - Ending value
 * @param {number} duration - Animation duration in ms
 * @param {boolean} isCurrency - Format as currency
 */
function animateNumber(element, start, end, duration, isCurrency = false) {
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease out quad
        const easeProgress = 1 - (1 - progress) * (1 - progress);
        const current = Math.floor(start + (end - start) * easeProgress);
        
        if (isCurrency) {
            element.textContent = '₹' + current.toLocaleString('en-IN');
        } else {
            element.textContent = current.toLocaleString('en-IN');
        }
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

/**
 * Load recent appointments into table
 * 
 * TODO [BACKEND INTEGRATION]:
 * Fetch from API: GET /api/reports/appointments/recent
 */
function loadAppointmentsTable() {
    const tbody = document.getElementById('appointmentsTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = RECENT_APPOINTMENTS.map(apt => {
        const statusClass = `status-${apt.status.toLowerCase()}`;
        const formattedDate = new Date(apt.date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short'
        });
        
        return `
            <tr>
                <td>${formattedDate}</td>
                <td>${apt.customer}</td>
                <td>${apt.service}</td>
                <td>${apt.staff}</td>
                <td>₹${apt.amount.toLocaleString('en-IN')}</td>
                <td><span class="status-badge ${statusClass}">${apt.status}</span></td>
            </tr>
        `;
    }).join('');
}

/**
 * Load top services into table
 * 
 * TODO [BACKEND INTEGRATION]:
 * Fetch from API: GET /api/reports/services/top
 */
function loadServicesTable() {
    const tbody = document.getElementById('servicesTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = TOP_SERVICES.map(service => {
        const rankClass = service.rank <= 3 ? `rank-${service.rank}` : '';
        const growthClass = service.growth >= 0 ? 'growth-positive' : 'growth-negative';
        const growthIcon = service.growth >= 0 ? '↑' : '↓';
        
        return `
            <tr>
                <td><span class="rank-badge ${rankClass}">${service.rank}</span></td>
                <td><strong>${service.name}</strong></td>
                <td>${service.category}</td>
                <td>${service.bookings}</td>
                <td>₹${service.revenue.toLocaleString('en-IN')}</td>
                <td class="${growthClass}">${growthIcon} ${Math.abs(service.growth)}%</td>
            </tr>
        `;
    }).join('');
}

// ============================================
// UPDATE & REFRESH FUNCTIONS
// ============================================

/**
 * Update reports based on date range selection
 * Called when user changes the date filter
 */
function updateReports() {
    const dateRange = document.getElementById('dateRange')?.value;
    console.log(`Updating reports for last ${dateRange} days`);
    
    /*
     * TODO [BACKEND INTEGRATION]:
     * Fetch data with date range parameter
     * const response = await fetch(`/api/reports/summary?days=${dateRange}`);
     * const data = await response.json();
     * Then update charts and tables with new data
     */
    
    // Simulate loading
    showLoading(true);
    
    setTimeout(() => {
        // Re-initialize with same data for demo
        // In production, this would use API data
        loadQuickStats();
        loadAppointmentsTable();
        loadServicesTable();
        updateLastUpdated();
        showLoading(false);
    }, 800);
}

/**
 * Refresh all data
 */
function refreshData() {
    updateReports();
}

/**
 * Show/hide loading state
 * @param {boolean} show - Whether to show loading
 */
function showLoading(show) {
    // Add loading overlays to charts if needed
    // For now, just log
    console.log(show ? 'Loading data...' : 'Data loaded');
}

/**
 * Update last updated timestamp
 */
function updateLastUpdated() {
    const lastUpdated = document.getElementById('lastUpdated');
    if (lastUpdated) {
        lastUpdated.textContent = new Date().toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    }
}

// ============================================
// EXPORT FUNCTIONS (PLACEHOLDERS)
// ============================================

/**
 * Export reports to PDF
 * 
 * TODO [BACKEND INTEGRATION]:
 * Implement PDF generation using:
 * - Backend API: POST /api/reports/export?format=pdf
 * - Or client-side library like jsPDF
 */
function exportToPDF() {
    console.log('[EXPORT] PDF export function called - v20260209');
    
    // Access jsPDF from window object
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Set up document
    let yPosition = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - (2 * margin);
    
    // Add header
    doc.setFontSize(20);
    doc.setTextColor(183, 110, 121); // Lush Salon brand color
    doc.text('LUSH SALON', pageWidth / 2, yPosition, { align: 'center' });
    
    yPosition += 10;
    doc.setFontSize(14);
    doc.setTextColor(45, 45, 45);
    doc.text('Reports & Analytics', pageWidth / 2, yPosition, { align: 'center' });
    
    yPosition += 5;
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    const reportDate = new Date().toLocaleDateString('en-IN', { 
        day: 'numeric', month: 'long', year: 'numeric' 
    });
    doc.text(`Generated on: ${reportDate}`, pageWidth / 2, yPosition, { align: 'center' });
    
    yPosition += 15;
    
    // Add Quick Statistics
    doc.setFontSize(12);
    doc.setTextColor(45, 45, 45);
    doc.text('Quick Statistics', margin, yPosition);
    yPosition += 8;
    
    doc.setFontSize(10);
    const stats = [
        `Total Appointments: ${QUICK_STATS.totalAppointments} (+${QUICK_STATS.appointmentsChange}%)`,
        `Total Revenue: ₹${QUICK_STATS.totalRevenue.toLocaleString('en-IN')} (+${QUICK_STATS.revenueChange}%)`,
        `Total Customers: ${QUICK_STATS.totalCustomers} (+${QUICK_STATS.customersChange}%)`,
        `Average Rating: ${QUICK_STATS.avgRating}/5.0 (+${QUICK_STATS.ratingChange})`
    ];
    
    stats.forEach(stat => {
        doc.text(stat, margin + 5, yPosition);
        yPosition += 6;
    });
    
    yPosition += 10;
    
    // Add Recent Appointments Table
    doc.setFontSize(12);
    doc.setTextColor(45, 45, 45);
    doc.text('Recent Appointments', margin, yPosition);
    yPosition += 8;
    
    // Table headers
    doc.setFontSize(9);
    doc.setFont(undefined, 'bold');
    doc.text('Date', margin, yPosition);
    doc.text('Customer', margin + 25, yPosition);
    doc.text('Service', margin + 65, yPosition);
    doc.text('Staff', margin + 110, yPosition);
    doc.text('Amount', margin + 135, yPosition);
    doc.text('Status', margin + 160, yPosition);
    
    yPosition += 5;
    doc.setFont(undefined, 'normal');
    
    // Table data (first 10 appointments)
    RECENT_APPOINTMENTS.slice(0, 10).forEach(apt => {
        if (yPosition > 270) {
            doc.addPage();
            yPosition = 20;
        }
        
        doc.text(apt.date, margin, yPosition);
        doc.text(apt.customer.substring(0, 15), margin + 25, yPosition);
        doc.text(apt.service.substring(0, 20), margin + 65, yPosition);
        doc.text(apt.staff, margin + 110, yPosition);
        doc.text(`₹${apt.amount}`, margin + 135, yPosition);
        doc.text(apt.status, margin + 160, yPosition);
        
        yPosition += 6;
    });
    
    yPosition += 10;
    
    // Add Top Services Table
    if (yPosition > 220) {
        doc.addPage();
        yPosition = 20;
    }
    
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Top Services', margin, yPosition);
    yPosition += 8;
    
    doc.setFontSize(9);
    doc.text('Rank', margin, yPosition);
    doc.text('Service', margin + 20, yPosition);
    doc.text('Category', margin + 70, yPosition);
    doc.text('Bookings', margin + 105, yPosition);
    doc.text('Revenue', margin + 135, yPosition);
    doc.text('Growth', margin + 165, yPosition);
    
    yPosition += 5;
    doc.setFont(undefined, 'normal');
    
    TOP_SERVICES.forEach(svc => {
        doc.text(`${svc.rank}`, margin, yPosition);
        doc.text(svc.name, margin + 20, yPosition);
        doc.text(svc.category, margin + 70, yPosition);
        doc.text(`${svc.bookings}`, margin + 105, yPosition);
        doc.text(`₹${svc.revenue.toLocaleString('en-IN')}`, margin + 135, yPosition);
        doc.text(`${svc.growth > 0 ? '+' : ''}${svc.growth}%`, margin + 165, yPosition);
        
        yPosition += 6;
    });
    
    // Add footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
            `Page ${i} of ${pageCount} | © ${new Date().getFullYear()} Lush Salon`,
            pageWidth / 2,
            doc.internal.pageSize.getHeight() - 10,
            { align: 'center' }
        );
    }
    
    // Save the PDF
    doc.save(`lush-salon-report-${new Date().toISOString().split('T')[0]}.pdf`);
    
    // Show success message
    alert('PDF report generated successfully!');
}


/**
 * Export reports to Excel
 * 
 * TODO [BACKEND INTEGRATION]:
 * Implement Excel export using:
 * - Backend API: POST /api/reports/export?format=xlsx
 * - Or client-side library like SheetJS
 */
function exportToExcel() {
    console.log('[EXPORT] Excel export function called - v20260209');
    
    // Create a new workbook
    const wb = XLSX.utils.book_new();
    
    // ===== SHEET 1: Quick Statistics =====
    const statsData = [
        ['LUSH SALON - REPORTS & ANALYTICS'],
        ['Generated on:', new Date().toLocaleString('en-IN')],
        [],
        ['QUICK STATISTICS'],
        ['Metric', 'Value', 'Change'],
        ['Total Appointments', QUICK_STATS.totalAppointments, `+${QUICK_STATS.appointmentsChange}%`],
        ['Total Revenue', `₹${QUICK_STATS.totalRevenue.toLocaleString('en-IN')}`, `+${QUICK_STATS.revenueChange}%`],
        ['Total Customers', QUICK_STATS.totalCustomers, `+${QUICK_STATS.customersChange}%`],
        ['Average Rating', QUICK_STATS.avgRating, `+${QUICK_STATS.ratingChange}`]
    ];
    
    const ws_stats = XLSX.utils.aoa_to_sheet(statsData);
    
    // Set column widths
    ws_stats['!cols'] = [
        { wch: 25 },
        { wch: 20 },
        { wch: 15 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws_stats, 'Summary');
    
    // ===== SHEET 2: Recent Appointments =====
    const appointmentsData = RECENT_APPOINTMENTS.map(apt => ({
        'Date': apt.date,
        'Customer': apt.customer,
        'Service': apt.service,
        'Staff': apt.staff,
        'Amount': apt.amount,
        'Status': apt.status
    }));
    
    const ws_appointments = XLSX.utils.json_to_sheet(appointmentsData);
    
    // Set column widths
    ws_appointments['!cols'] = [
        { wch: 12 },
        { wch: 20 },
        { wch: 25 },
        { wch: 15 },
        { wch: 12 },
        { wch: 12 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws_appointments, 'Appointments');
    
    // ===== SHEET 3: Top Services =====
    const servicesData = TOP_SERVICES.map(svc => ({
        'Rank': svc.rank,
        'Service Name': svc.name,
        'Category': svc.category,
        'Total Bookings': svc.bookings,
        'Revenue': svc.revenue,
        'Growth (%)': svc.growth
    }));
    
    const ws_services = XLSX.utils.json_to_sheet(servicesData);
    
    // Set column widths
    ws_services['!cols'] = [
        { wch: 8 },
        { wch: 25 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
        { wch: 12 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws_services, 'Top Services');
    
    // ===== SHEET 4: Monthly Revenue =====
    const revenueData = MONTHLY_REVENUE_DATA.labels.map((month, index) => ({
        'Month': month,
        'Revenue': MONTHLY_REVENUE_DATA.data[index]
    }));
    
    const ws_revenue = XLSX.utils.json_to_sheet(revenueData);
    
    // Set column widths
    ws_revenue['!cols'] = [
        { wch: 12 },
        { wch: 15 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws_revenue, 'Monthly Revenue');
    
    // ===== SHEET 5: Service Popularity =====
    const popularityData = SERVICE_POPULARITY_DATA.labels.map((service, index) => ({
        'Service': service,
        'Bookings': SERVICE_POPULARITY_DATA.data[index],
        'Percentage': `${((SERVICE_POPULARITY_DATA.data[index] / 100) * 100).toFixed(1)}%`
    }));
    
    const ws_popularity = XLSX.utils.json_to_sheet(popularityData);
    
    // Set column widths
    ws_popularity['!cols'] = [
        { wch: 25 },
        { wch: 12 },
        { wch: 12 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws_popularity, 'Service Popularity');
    
    // ===== SHEET 6: Appointment Status =====
    const statusData = APPOINTMENT_STATUS_DATA.labels.map((status, index) => ({
        'Status': status,
        'Count': APPOINTMENT_STATUS_DATA.data[index],
        'Percentage': `${APPOINTMENT_STATUS_DATA.data[index]}%`
    }));
    
    const ws_status = XLSX.utils.json_to_sheet(statusData);
    
    // Set column widths
    ws_status['!cols'] = [
        { wch: 15 },
        { wch: 12 },
        { wch: 12 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws_status, 'Status Distribution');
    
    // Generate filename with current date
    const filename = `lush-salon-report-${new Date().toISOString().split('T')[0]}.xlsx`;
    
    // Write the file
    XLSX.writeFile(wb, filename);
    
    // Show success message
    alert('Excel report generated successfully!');
}


/**
 * Print the report
 */
function printReport() {
    window.print();
}

// Expose functions globally
window.updateReports = updateReports;
window.refreshData = refreshData;
window.exportToPDF = exportToPDF;
window.exportToExcel = exportToExcel;
window.printReport = printReport;
