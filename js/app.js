/**
 * Barangay Youth Registry and Tracking System
 * Main Application JavaScript
 * 
 * This file handles:
 * - Authentication (login/logout)
 * - Sidebar navigation
 * - AOS animations
 * - Common UI interactions
 */

// ==================== 
// Initialize AOS Animation Library
// ==================== 
document.addEventListener('DOMContentLoaded', function() {
    // Initialize AOS
    AOS.init({
        duration: 600,
        easing: 'ease-in-out',
        once: true,
        offset: 50
    });

    // Initialize all components
    initLogin();
    initSidebar();
    initLogout();
    initPasswordToggle();
    checkAuthentication();
});

// ==================== 
// Authentication Check
// ==================== 
function checkAuthentication() {
    // Skip check for login page
    if (window.location.pathname.includes('index.html') || 
        window.location.pathname.endsWith('/')) {
        return;
    }

    // Check if user is logged in
    const session = localStorage.getItem('youth_registry_session');
    if (!session) {
        // Redirect to login page
        window.location.href = 'index.html';
    } else {
        // Update current user display
        const userData = JSON.parse(session);
        const userElements = document.querySelectorAll('#currentUser');
        userElements.forEach(el => {
            el.textContent = userData.username || 'Admin';
        });
    }
}

// ==================== 
// Login Functionality
// ==================== 
function initLogin() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value.trim();
            const loginError = document.getElementById('loginError');
            
            // Default credentials
            const defaultUsername = 'admin';
            const defaultPassword = 'admin123';
            
            // Validate credentials
            if (username === defaultUsername && password === defaultPassword) {
                // Create session
                const sessionData = {
                    username: username,
                    loginTime: new Date().toISOString()
                };
                localStorage.setItem('youth_registry_session', JSON.stringify(sessionData));
                
                // Log login activity
                addActivity('User logged in');
                
                // Redirect to dashboard
                window.location.href = 'dashboard.html';
            } else {
                // Show error
                loginError.classList.remove('d-none');
                
                // Shake animation
                loginForm.classList.add('shake');
                setTimeout(() => {
                    loginForm.classList.remove('shake');
                }, 500);
            }
        });
    }
}

// ==================== 
// Password Toggle
// ==================== 
function initPasswordToggle() {
    const toggleBtn = document.getElementById('togglePassword');
    
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
            const passwordInput = document.getElementById('password');
            const icon = this.querySelector('i');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }
}

// ==================== 
// Sidebar Navigation
// ==================== 
function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileSidebarToggle = document.getElementById('mobileSidebarToggle');
    
    // Toggle sidebar on mobile
    if (mobileSidebarToggle && sidebar) {
        mobileSidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('show');
        });
    }
    
    // Close sidebar button (mobile)
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.remove('show');
        });
    }
    
    // Close sidebar when clicking outside (mobile)
    document.addEventListener('click', function(e) {
        if (window.innerWidth < 992 && sidebar) {
            if (!sidebar.contains(e.target) && 
                !mobileSidebarToggle?.contains(e.target) && 
                sidebar.classList.contains('show')) {
                sidebar.classList.remove('show');
            }
        }
    });
}

// ==================== 
// Logout Functionality
// ==================== 
function initLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Confirm logout
            if (confirm('Are you sure you want to logout?')) {
                // Clear session
                localStorage.removeItem('youth_registry_session');
                
                // Redirect to login
                window.location.href = 'index.html';
            }
        });
    }
}

// ==================== 
// Utility Functions
// ==================== 

/**
 * Format date to readable string
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

/**
 * Calculate age from birthdate
 * @param {string} birthdate - Birthdate string (YYYY-MM-DD)
 * @returns {number} Age in years
 */
function calculateAge(birthdate) {
    if (!birthdate) return 0;
    
    const today = new Date();
    const birth = new Date(birthdate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    
    return age;
}

/**
 * Generate Youth ID
 * Format: BRGY-YYYY-00001
 * @returns {string} Generated Youth ID
 */
function generateYouthId() {
    const year = new Date().getFullYear();
    const youthData = getYouthData();
    
    // Find the highest sequence number for current year
    let maxSequence = 0;
    const prefix = `BRGY-${year}-`;
    
    youthData.forEach(youth => {
        if (youth.youth_id && youth.youth_id.startsWith(prefix)) {
            const sequence = parseInt(youth.youth_id.split('-')[2]);
            if (sequence > maxSequence) {
                maxSequence = sequence;
            }
        }
    });
    
    // Generate new ID with padded sequence
    const newSequence = (maxSequence + 1).toString().padStart(5, '0');
    return `${prefix}${newSequence}`;
}

/**
 * Show alert message
 * @param {string} elementId - Alert element ID
 * @param {string} message - Message to display
 * @param {string} type - Alert type (success, danger, warning, info)
 */
function showAlert(elementId, message, type = 'success') {
    const alert = document.getElementById(elementId);
    if (alert) {
        alert.className = `alert alert-${type}`;
        alert.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'} me-2"></i>${message}`;
        alert.classList.remove('d-none');
        
        // Auto hide after 5 seconds
        setTimeout(() => {
            alert.classList.add('d-none');
        }, 5000);
    }
}

/**
 * Hide alert message
 * @param {string} elementId - Alert element ID
 */
function hideAlert(elementId) {
    const alert = document.getElementById(elementId);
    if (alert) {
        alert.classList.add('d-none');
    }
}

// ==================== 
// Shake Animation CSS (added dynamically)
// ==================== 
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    .shake {
        animation: shake 0.5s ease-in-out;
    }
`;
document.head.appendChild(shakeStyle);
