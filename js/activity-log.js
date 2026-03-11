/**
 * Barangay Youth Registry and Tracking System
 * Activity Log Module
 * 
 * This file handles:
 * - Activity log display
 * - Pagination
 * - Search/filter
 * - Clear log
 */

// ==================== 
// Configuration
// ==================== 
const ITEMS_PER_PAGE = 10;
let currentPage = 1;

// ==================== 
// Initialize Activity Log
// ==================== 
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('activityTableBody')) {
        loadActivityLog();
        initSearch();
    }
});

// ==================== 
// Load Activity Log
// ==================== 

/**
 * Load and display activity log
 * @param {Array} filteredData - Optional filtered data
 */
function loadActivityLog(filteredData = null) {
    const activities = filteredData || getActivityLog();
    const tableBody = document.getElementById('activityTableBody');
    const emptyState = document.getElementById('emptyState');
    
    if (!tableBody) return;
    
    if (activities.length === 0) {
        tableBody.innerHTML = '';
        emptyState.classList.remove('d-none');
        updatePagination(0);
        return;
    }
    
    emptyState.classList.add('d-none');
    
    // Calculate pagination
    const totalPages = Math.ceil(activities.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const paginatedData = activities.slice(startIndex, endIndex);
    
    // Generate table rows
    tableBody.innerHTML = paginatedData.map(activity => {
        const date = new Date(activity.timestamp);
        const iconClass = getActivityIconClass(activity.action);
        
        return `
            <tr>
                <td>
                    <div class="d-flex flex-column">
                        <span class="fw-semibold">${date.toLocaleDateString()}</span>
                        <small class="text-muted">${date.toLocaleTimeString()}</small>
                    </div>
                </td>
                <td>
                    <span class="badge bg-secondary">${activity.user || 'Admin'}</span>
                </td>
                <td>
                    <div class="d-flex align-items-center">
                        <span class="activity-icon ${iconClass} me-2" style="width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center;">
                            <i class="fas fa-${getActivityIcon(iconClass)}" style="font-size: 0.75rem;"></i>
                        </span>
                        <span>${activity.action}</span>
                    </div>
                </td>
                <td>
                    <small class="text-muted">${activity.details || '-'}</small>
                </td>
            </tr>
        `;
    }).join('');
    
    // Update pagination
    updatePagination(totalPages);
}

/**
 * Get activity icon class based on action
 * @param {string} action - Activity action
 * @returns {string} Icon class
 */
function getActivityIconClass(action) {
    if (action.includes('Added') || action.includes('added')) return 'add';
    if (action.includes('Updated') || action.includes('updated')) return 'edit';
    if (action.includes('Deleted') || action.includes('deleted')) return 'delete';
    if (action.includes('login') || action.includes('Login')) return 'login';
    if (action.includes('Export') || action.includes('export')) return 'export';
    if (action.includes('Import') || action.includes('import')) return 'import';
    return 'login';
}

/**
 * Get Font Awesome icon based on class
 * @param {string} iconClass - Icon class
 * @returns {string} Font Awesome icon name
 */
function getActivityIcon(iconClass) {
    switch (iconClass) {
        case 'add': return 'plus';
        case 'edit': return 'edit';
        case 'delete': return 'trash';
        case 'login': return 'sign-in-alt';
        case 'export': return 'file-export';
        case 'import': return 'file-import';
        default: return 'info';
    }
}

// ==================== 
// Pagination
// ==================== 

/**
 * Update pagination controls
 * @param {number} totalPages - Total number of pages
 */
function updatePagination(totalPages) {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let paginationHTML = '';
    
    // Previous button
    paginationHTML += `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="goToPage(${currentPage - 1}); return false;">
                <i class="fas fa-chevron-left"></i>
            </a>
        </li>
    `;
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            paginationHTML += `
                <li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="goToPage(${i}); return false;">${i}</a>
                </li>
            `;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            paginationHTML += `
                <li class="page-item disabled">
                    <span class="page-link">...</span>
                </li>
            `;
        }
    }
    
    // Next button
    paginationHTML += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="goToPage(${currentPage + 1}); return false;">
                <i class="fas fa-chevron-right"></i>
            </a>
        </li>
    `;
    
    pagination.innerHTML = paginationHTML;
}

/**
 * Navigate to a specific page
 * @param {number} page - Page number
 */
function goToPage(page) {
    const activities = getActivityLog();
    const totalPages = Math.ceil(activities.length / ITEMS_PER_PAGE);
    
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    loadActivityLog();
}

// ==================== 
// Search
// ==================== 

/**
 * Initialize search functionality
 */
function initSearch() {
    const searchInput = document.getElementById('searchActivityInput');
    
    if (searchInput) {
        let searchTimeout;
        
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            
            searchTimeout = setTimeout(() => {
                searchActivities(this.value.trim());
            }, 300);
        });
    }
}

/**
 * Search activities
 * @param {string} query - Search query
 */
function searchActivities(query) {
    currentPage = 1;
    
    if (!query) {
        loadActivityLog();
        return;
    }
    
    const activities = getActivityLog();
    const searchTerm = query.toLowerCase();
    
    const filtered = activities.filter(activity => {
        return activity.action.toLowerCase().includes(searchTerm) ||
               (activity.details && activity.details.toLowerCase().includes(searchTerm)) ||
               (activity.user && activity.user.toLowerCase().includes(searchTerm));
    });
    
    loadActivityLog(filtered);
}

// ==================== 
// Clear Activity Log
// ==================== 

/**
 * Confirm and clear activity log
 */
function clearActivityLogConfirm() {
    if (confirm('Are you sure you want to clear all activity logs? This action cannot be undone.')) {
        clearActivityLog();
        loadActivityLog();
        showNotification('Activity log cleared successfully', 'success');
    }
}

// ==================== 
// Notification
// ==================== 

/**
 * Show notification
 * @param {string} message - Message
 * @param {string} type - Notification type
 */
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = `
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
    `;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'} me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}
