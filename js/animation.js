/**
 * Barangay Youth Registry and Tracking System
 * Animation Module
 * 
 * This file handles:
 * - Custom animations
 * - Scroll effects
 * - Page transitions
 * - Interactive animations
 */

// ==================== 
// Initialize Animations
// ==================== 
document.addEventListener('DOMContentLoaded', function() {
    initPageTransitions();
    initScrollEffects();
    initHoverEffects();
    initLoadingAnimations();
});

// ==================== 
// Page Transitions
// ==================== 

/**
 * Initialize page transition animations
 */
function initPageTransitions() {
    // Add fade-in class to main content
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
        mainContent.classList.add('page-fade-in');
    }
    
    // Handle link clicks for smooth transitions
    document.querySelectorAll('a[href]').forEach(link => {
        const href = link.getAttribute('href');
        
        // Skip external links and anchors
        if (href.startsWith('http') || href.startsWith('#') || href.startsWith('javascript')) {
            return;
        }
        
        link.addEventListener('click', function(e) {
            // Skip if modifier keys are pressed
            if (e.ctrlKey || e.metaKey || e.shiftKey) {
                return;
            }
            
            e.preventDefault();
            
            // Fade out effect
            const content = document.querySelector('.content-wrapper');
            if (content) {
                content.style.opacity = '0';
                content.style.transform = 'translateY(-10px)';
                content.style.transition = 'all 0.3s ease';
            }
            
            // Navigate after animation
            setTimeout(() => {
                window.location.href = href;
            }, 300);
        });
    });
}

// ==================== 
// Scroll Effects
// ==================== 

/**
 * Initialize scroll-based animations
 */
function initScrollEffects() {
    // Add scroll-triggered animations to elements
    const animatedElements = document.querySelectorAll('[data-scroll-animate]');
    
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const animation = entry.target.dataset.scrollAnimate;
                entry.target.classList.add(animation);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    animatedElements.forEach(el => observer.observe(el));
    
    // Parallax effect for stat cards
    initParallaxEffect();
}

/**
 * Initialize parallax scrolling effect
 */
function initParallaxEffect() {
    const statCards = document.querySelectorAll('.stat-card');
    
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        
        statCards.forEach((card, index) => {
            const speed = 0.05 + (index * 0.01);
            const yPos = -(scrolled * speed);
            card.style.transform = `translateY(${yPos}px)`;
        });
    });
}

// ==================== 
// Hover Effects
// ==================== 

/**
 * Initialize hover animations
 */
function initHoverEffects() {
    // Table row hover effect
    const tableRows = document.querySelectorAll('.table tbody tr');
    
    tableRows.forEach(row => {
        row.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.01)';
            this.style.transition = 'transform 0.2s ease';
            this.style.zIndex = '1';
        });
        
        row.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
            this.style.zIndex = '0';
        });
    });
    
    // Button ripple effect
    const buttons = document.querySelectorAll('.btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            createRipple(e, this);
        });
    });
    
    // Card tilt effect
    const cards = document.querySelectorAll('.stat-card, .form-card, .table-card');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', handleCardTilt);
        card.addEventListener('mouseleave', resetCardTilt);
    });
}

/**
 * Create ripple effect on button click
 * @param {Event} e - Click event
 * @param {HTMLElement} button - Button element
 */
function createRipple(e, button) {
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s ease-out;
        pointer-events: none;
    `;
    
    button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.appendChild(ripple);
    
    setTimeout(() => ripple.remove(), 600);
}

/**
 * Handle card tilt on mouse move
 * @param {Event} e - Mouse event
 */
function handleCardTilt(e) {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = (y - centerY) / 20;
    const rotateY = (centerX - x) / 20;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
    card.style.transition = 'transform 0.1s ease';
}

/**
 * Reset card tilt on mouse leave
 * @param {Event} e - Mouse event
 */
function resetCardTilt(e) {
    const card = e.currentTarget;
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
    card.style.transition = 'transform 0.3s ease';
}

// ==================== 
// Loading Animations
// ==================== 

/**
 * Initialize loading animations
 */
function initLoadingAnimations() {
    // Skeleton loading for tables
    const tables = document.querySelectorAll('.table-responsive');
    
    tables.forEach(table => {
        table.classList.add('loading');
        
        // Remove loading after content loads
        setTimeout(() => {
            table.classList.remove('loading');
        }, 500);
    });
    
    // Stagger animation for list items
    staggerAnimations();
}

/**
 * Apply staggered animations to elements
 */
function staggerAnimations() {
    const items = document.querySelectorAll('.sidebar-nav .nav-item, .stat-card, .quick-action-btn');
    
    items.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            item.style.transition = 'all 0.4s ease';
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
        }, index * 50);
    });
}

// ==================== 
// Number Counter Animation
// ==================== 

/**
 * Animate number counting
 * @param {HTMLElement} element - Element to animate
 * @param {number} target - Target number
 * @param {number} duration - Animation duration
 */
function animateNumber(element, target, duration = 1500) {
    const start = 0;
    const increment = target / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 16);
}

// ==================== 
// Pulse Animation
// ==================== 

/**
 * Add pulse animation to element
 * @param {HTMLElement} element - Element to animate
 */
function addPulseAnimation(element) {
    element.classList.add('pulse-animation');
    
    setTimeout(() => {
        element.classList.remove('pulse-animation');
    }, 1000);
}

// ==================== 
// Shake Animation
// ==================== 

/**
 * Add shake animation to element
 * @param {HTMLElement} element - Element to animate
 */
function addShakeAnimation(element) {
    element.classList.add('shake-animation');
    
    setTimeout(() => {
        element.classList.remove('shake-animation');
    }, 500);
}

// ==================== 
// CSS Animations (injected)
// ==================== 

const animationStyles = document.createElement('style');
animationStyles.textContent = `
    /* Page fade in */
    @keyframes pageFadeIn {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .page-fade-in {
        animation: pageFadeIn 0.5s ease-out;
    }
    
    /* Ripple animation */
    @keyframes ripple {
        to {
            transform: scale(2);
            opacity: 0;
        }
    }
    
    /* Pulse animation */
    @keyframes pulse {
        0%, 100% {
            transform: scale(1);
        }
        50% {
            transform: scale(1.05);
        }
    }
    
    .pulse-animation {
        animation: pulse 0.5s ease-in-out;
    }
    
    /* Shake animation */
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    
    .shake-animation {
        animation: shake 0.5s ease-in-out;
    }
    
    /* Loading skeleton */
    .loading {
        position: relative;
        overflow: hidden;
    }
    
    .loading::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
        animation: loading 1.5s infinite;
    }
    
    @keyframes loading {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
    }
    
    /* Scroll animations */
    .scroll-fade-up {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.6s ease;
    }
    
    .scroll-fade-up.active {
        opacity: 1;
        transform: translateY(0);
    }
    
    .scroll-fade-in {
        opacity: 0;
        transition: opacity 0.6s ease;
    }
    
    .scroll-fade-in.active {
        opacity: 1;
    }
    
    .scroll-slide-left {
        opacity: 0;
        transform: translateX(-50px);
        transition: all 0.6s ease;
    }
    
    .scroll-slide-left.active {
        opacity: 1;
        transform: translateX(0);
    }
    
    .scroll-slide-right {
        opacity: 0;
        transform: translateX(50px);
        transition: all 0.6s ease;
    }
    
    .scroll-slide-right.active {
        opacity: 1;
        transform: translateX(0);
    }
    
    .scroll-scale {
        opacity: 0;
        transform: scale(0.8);
        transition: all 0.6s ease;
    }
    
    .scroll-scale.active {
        opacity: 1;
        transform: scale(1);
    }
`;

document.head.appendChild(animationStyles);
