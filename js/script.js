/* ============================================
   NATA Website - JavaScript
   Nigerian Automobile Technicians Association
   ============================================ */

// ============================================
// DOM Elements
// ============================================

const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const contactForm = document.querySelector('.contact-form');

// ============================================
// Mobile Menu Toggle
// ============================================

/**
 * Toggle mobile navigation menu
 */
function toggleMobileMenu() {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
}

/**
 * Close mobile menu when a link is clicked
 */
function closeMobileMenu() {
    hamburger.classList.remove('active');
    navMenu.classList.remove('active');
}

// Event listeners for mobile menu
if (hamburger) {
    hamburger.addEventListener('click', toggleMobileMenu);
}

navLinks.forEach(link => {
    link.addEventListener('click', closeMobileMenu);
});

// Close menu when clicking outside
document.addEventListener('click', (event) => {
    const isClickInsideNav = event.target.closest('.navbar-container');
    if (!isClickInsideNav && navMenu.classList.contains('active')) {
        closeMobileMenu();
    }
});

// ============================================
// Smooth Scrolling Enhancement
// ============================================

/**
 * Handle smooth scrolling with offset for fixed navigation
 */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#' || href === '') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        
        if (target) {
            const offsetTop = target.offsetTop - 80; // Account for fixed nav height
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// ============================================
// Contact Form Handling (with configurable delivery)
// ============================================

let FORM_ENDPOINT = null;

// Try to load config.json at site root. Users should copy config.example.json -> config.json and set formEndpoint.
fetch('./config.json').then(res => {
    if (!res.ok) return null;
    return res.json();
}).then(cfg => {
    if (cfg && cfg.formEndpoint) {
        FORM_ENDPOINT = cfg.formEndpoint;
        console.log('Form endpoint configured');
    }
}).catch(() => {
    // No config found — fallback to client-only behavior
});

const submitButton = document.getElementById('submitButton');

if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        // Get form values
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = (document.getElementById('phone') && document.getElementById('phone').value.trim()) || '';
        const subject = document.getElementById('subject').value.trim();
        const message = document.getElementById('message').value.trim();

        // Basic validation
        if (!name || !email || !subject || !message) {
            showNotification('Please fill in all required fields.', 'error');
            return;
        }

        // Email validation
        if (!isValidEmail(email)) {
            showNotification('Please enter a valid email address.', 'error');
            return;
        }

        const formData = {
            name,
            email,
            phone,
            subject,
            message,
            timestamp: new Date().toISOString()
        };

        // If a server-side form endpoint is configured, POST to it securely (no credentials in client code)
        if (FORM_ENDPOINT) {
            try {
                if (submitButton) {
                    submitButton.disabled = true;
                    submitButton.textContent = 'Sending...';
                }

                const resp = await fetch(FORM_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                if (resp.ok) {
                    showNotification('Message sent successfully. Thank you.', 'success');
                    contactForm.reset();
                } else {
                    showNotification('Failed to send message. Please try again later.', 'error');
                }
            } catch (err) {
                console.error('Form send error', err);
                showNotification('An error occurred sending your message. Please try later.', 'error');
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = 'Send Message';
                }
                // Keep a local copy for fallback
                storeContactMessage(formData);
            }
        } else {
            // No server endpoint configured — store locally and notify user that the site owner must configure delivery
            storeContactMessage(formData);
            showNotification('Message saved locally. Please ask the site administrator to configure form delivery.', 'success');
            contactForm.reset();
        }
    });
}

/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Store contact message in localStorage
 */
function storeContactMessage(data) {
    let messages = JSON.parse(localStorage.getItem('nata_contact_messages')) || [];
    messages.push(data);
    localStorage.setItem('nata_contact_messages', JSON.stringify(messages));
}

/**
 * Show notification message to user
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Add styles if not already in CSS
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 0.375rem;
        background-color: ${type === 'success' ? '#2d9b5e' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        font-weight: 600;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 350px;
    `;
    
    document.body.appendChild(notification);
    
    // Remove notification after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Add slide animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ============================================
// Active Navigation Link Highlight
// ============================================

/**
 * Update active nav link based on scroll position
 */
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (window.pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.style.color = '';
        if (link.getAttribute('href') === '#' + current) {
            link.style.color = 'var(--primary-main)';
        }
    });
}

window.addEventListener('scroll', updateActiveNavLink);

// ============================================
// Form Field Validation
// ============================================

/**
 * Add real-time validation feedback to form fields
 */
const formInputs = document.querySelectorAll('.form-group input, .form-group textarea');

formInputs.forEach(input => {
    input.addEventListener('blur', function () {
        validateField(this);
    });
    
    input.addEventListener('change', function () {
        validateField(this);
    });
});

/**
 * Validate individual form field
 */
function validateField(field) {
    if (field.value.trim() === '') {
        field.style.borderColor = '#e74c3c';
    } else if (field.id === 'email') {
        if (!isValidEmail(field.value)) {
            field.style.borderColor = '#e74c3c';
        } else {
            field.style.borderColor = '#2d9b5e';
        }
    } else {
        field.style.borderColor = '#2d9b5e';
    }
}

// ============================================
// Accessibility Enhancements
// ============================================

/**
 * Keyboard navigation support
 */
document.addEventListener('keydown', function (e) {
    // Escape key closes mobile menu
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        closeMobileMenu();
    }
});

// ============================================
// Page Load Optimization
// ============================================

/**
 * Initialize page when DOM is ready
 */
document.addEventListener('DOMContentLoaded', function () {
    console.log('NATA Website loaded successfully');
    updateActiveNavLink();
});

// ============================================
// Subtle Scroll Reveal (IntersectionObserver)
// ============================================
document.addEventListener('DOMContentLoaded', function () {
    const revealElements = document.querySelectorAll('section, .leadership-card, .activity-card');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
            }
        });
    }, { threshold: 0.12 });

    revealElements.forEach(el => {
        el.classList.add('reveal');
        observer.observe(el);
    });
});

// ============================================
// Contact Information Notice
// ============================================

/**
 * Display notice about contact placeholders
 */
window.addEventListener('load', function () {
    // Note: This runs when full page including images is loaded
    const contactValue = document.querySelector('.contact-value');
    if (contactValue && contactValue.textContent.includes('to be added')) {
        console.log('Note: Please update contact information in index.html');
    }
});

// ============================================
// Member verification UI handler (frontend-only)
// ============================================
document.addEventListener('DOMContentLoaded', function () {
    const verifyBtn = document.getElementById('verifyBtn');
    const verifyInput = document.getElementById('verifyInput');
    const verifyNote = document.getElementById('verifyNote');

    if (verifyBtn && verifyInput) {
        verifyBtn.addEventListener('click', function () {
            const val = verifyInput.value.trim();
            if (!val) {
                showNotification('Please enter a membership number to verify.', 'error');
                return;
            }

            // Frontend-only placeholder behaviour
            showNotification('Verification is not configured on this site. Provide a backend endpoint to enable member verification.', 'info');
            verifyNote.textContent = 'Verification UI demonstrated. No backend connected.';
        });
    }
});

// ============================================
// Gallery Lightbox
// ============================================
(function setupLightbox(){
    const items = Array.from(document.querySelectorAll('.lightbox-item'));
    if (!items || items.length === 0) return;

    const overlay = document.getElementById('lightboxOverlay');
    const img = document.getElementById('lightboxImage');
    const closeBtn = document.getElementById('lightboxClose');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');
    let current = 0;

    function show(index){
        current = (index + items.length) % items.length;
        const src = items[current].dataset.src || items[current].src;
        img.src = src;
        overlay && overlay.setAttribute('aria-hidden','false');
    }

    function hide(){ if (overlay) overlay.setAttribute('aria-hidden','true'); if (img) img.src=''; }

    items.forEach((it, i) => it.addEventListener('click', () => show(i)));
    closeBtn && closeBtn.addEventListener('click', hide);
    overlay && overlay.addEventListener('click', (e) => { if (e.target === overlay) hide(); });
    prevBtn && prevBtn.addEventListener('click', () => show(current-1));
    nextBtn && nextBtn.addEventListener('click', () => show(current+1));
    document.addEventListener('keydown', (e) => {
        if (overlay && overlay.getAttribute('aria-hidden') === 'false'){
            if (e.key === 'Escape') hide();
            if (e.key === 'ArrowLeft') show(current-1);
            if (e.key === 'ArrowRight') show(current+1);
        }
    });
})();
