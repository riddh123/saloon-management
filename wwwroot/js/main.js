// API Base URL
const API_URL = window.location.origin + '/api';

const SERVICE_IMAGE_PATHS = {
    hairColor: '/images/services/hair-color.png',
    haircut: '/images/services/hair-cut.png',
    facial: '/images/services/facial-treatment.png'
};

function getServiceImage(serviceName) {
    const normalizedName = (serviceName || '').toLowerCase();

    if (normalizedName.includes('color')) {
        return SERVICE_IMAGE_PATHS.hairColor;
    }

    if (normalizedName.includes('cut') || normalizedName.includes('styling')) {
        return SERVICE_IMAGE_PATHS.haircut;
    }

    if (normalizedName.includes('facial') || normalizedName.includes('spa')) {
        return SERVICE_IMAGE_PATHS.facial;
    }

    return SERVICE_IMAGE_PATHS.haircut;
}

function formatPrice(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return '₹0';
    return `₹${amount.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    })}`;
}

// Load services and FAQs on page load
document.addEventListener('DOMContentLoaded', function() {
    loadServices();
    loadFAQs();
    initScrollEffects();
});

// Initialize scroll effects
function initScrollEffects() {
    const header = document.querySelector('header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }
}

// Load services
async function loadServices() {
    try {
        const response = await fetch(`${API_URL}/services`);
        const services = await response.json();

        const servicesGrid = document.getElementById('servicesGrid');
        if (servicesGrid) {
            if (services.length === 0) {
                servicesGrid.innerHTML = '<p style="text-align: center; color: var(--charcoal-light);">No services available.</p>';
                return;
            }
            
            servicesGrid.innerHTML = services.map(service => `
                <div class="service-card">
                    <img class="service-image" src="${getServiceImage(service.serviceName)}" alt="${service.serviceName}">
                    <div class="service-content">
                        <h3 class="service-title">${service.serviceName}</h3>
                        <p class="service-description">${service.description || 'Professional beauty service crafted with expertise'}</p>
                        <div class="service-price">${formatPrice(service.price)}</div>
                        <div class="service-duration">⏱ ${service.duration ?? service.durationMinutes ?? 0} minutes</div>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading services:', error);
        const servicesGrid = document.getElementById('servicesGrid');
        if (servicesGrid) {
            servicesGrid.innerHTML = '<p style="text-align: center; color: var(--error);">Unable to load services. Please try again later.</p>';
        }
    }
}

// Load FAQs
async function loadFAQs() {
    try {
        const response = await fetch(`${API_URL}/FAQ`);
        const faqs = await response.json();

        const faqContainer = document.getElementById('faqContainer');
        if (faqContainer) {
            if (faqs.length === 0) {
                faqContainer.innerHTML = '<p style="text-align: center; color: var(--charcoal-light);">No FAQs available.</p>';
                return;
            }
            
            faqContainer.innerHTML = faqs.map((faq, index) => `
                <div class="faq-item" data-faq-index="${index}">
                    <div class="faq-question">
                        <h3>${faq.question}</h3>
                        <div class="faq-icon">+</div>
                    </div>
                    <div class="faq-answer">
                        <div class="faq-answer-content">
                            ${faq.answer}
                        </div>
                    </div>
                </div>
            `).join('');

            // Add click event listeners to FAQ items
            document.querySelectorAll('.faq-item').forEach(item => {
                const question = item.querySelector('.faq-question');
                question.addEventListener('click', () => {
                    // Close other FAQs
                    document.querySelectorAll('.faq-item').forEach(otherItem => {
                        if (otherItem !== item) {
                            otherItem.classList.remove('active');
                        }
                    });
                    // Toggle current FAQ
                    item.classList.toggle('active');
                });
            });
        }
    } catch (error) {
        console.error('Error loading FAQs:', error);
        const faqContainer = document.getElementById('faqContainer');
        if (faqContainer) {
            faqContainer.innerHTML = '<p style="text-align: center; color: var(--error);">Unable to load FAQs. Please try again later.</p>';
        }
    }
}
