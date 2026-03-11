/**
 * Barangay Youth Registry and Tracking System
 * Search Module
 * 
 * This file handles:
 * - Real-time search functionality
 * - Search by name, barangay, or youth ID
 * - Filter table results
 */

// ==================== 
// Initialize Search
// ==================== 
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    
    if (searchInput) {
        // Real-time search with debounce - now uses applyFilters from youth.js
        let searchTimeout;
        
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            
            searchTimeout = setTimeout(() => {
                if (typeof applyFilters === 'function') {
                    applyFilters();
                } else {
                    performSearch(this.value.trim());
                }
            }, 300); // 300ms debounce
        });
        
        // Clear search on Escape key
        searchInput.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                this.value = '';
                if (typeof applyFilters === 'function') {
                    applyFilters();
                } else {
                    performSearch('');
                }
                this.blur();
            }
        });
    }
});

// ==================== 
// Search Functionality
// ==================== 

/**
 * Perform search and update table
 * @param {string} query - Search query
 */
function performSearch(query) {
    // Reset to first page when searching
    currentPage = 1;
    
    // Get search results
    const results = searchYouth(query);
    
    // Update table with results
    loadYouthTable(results);
    
    // Update record count display
    const recordCount = document.getElementById('recordCount');
    if (recordCount) {
        const totalRecords = getYouthData().length;
        if (query === '') {
            recordCount.textContent = `${totalRecords} record${totalRecords !== 1 ? 's' : ''}`;
        } else {
            recordCount.textContent = `${results.length} of ${totalRecords} record${totalRecords !== 1 ? 's' : ''}`;
        }
    }
    
    // Show search indicator
    showSearchIndicator(query);
}

/**
 * Show search indicator
 * @param {string} query - Current search query
 */
function showSearchIndicator(query) {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;
    
    // Remove existing indicator
    const existingIndicator = searchInput.parentElement.querySelector('.search-indicator');
    if (existingIndicator) {
        existingIndicator.remove();
    }
    
    // Add clear button if there's a query
    if (query !== '') {
        const clearBtn = document.createElement('button');
        clearBtn.className = 'search-indicator btn btn-link position-absolute';
        clearBtn.style.cssText = `
            right: 10px;
            top: 50%;
            transform: translateY(-50%);
            padding: 0;
            color: #858796;
            text-decoration: none;
        `;
        clearBtn.innerHTML = '<i class="fas fa-times-circle"></i>';
        clearBtn.title = 'Clear search';
        clearBtn.onclick = function() {
            searchInput.value = '';
            performSearch('');
            searchInput.focus();
        };
        
        searchInput.parentElement.appendChild(clearBtn);
        
        // Adjust input padding
        searchInput.style.paddingRight = '2.5rem';
    } else {
        searchInput.style.paddingRight = '';
    }
}

// ==================== 
// Advanced Search
// ==================== 

/**
 * Advanced search with multiple filters
 * @param {Object} filters - Search filters
 * @returns {Array} Filtered results
 */
function advancedSearch(filters) {
    const youthList = getYouthData();
    
    return youthList.filter(youth => {
        let matches = true;
        
        // Filter by name
        if (filters.name) {
            const fullName = `${youth.first_name} ${youth.middle_name || ''} ${youth.last_name}`.toLowerCase();
            if (!fullName.includes(filters.name.toLowerCase())) {
                matches = false;
            }
        }
        
        // Filter by barangay
        if (filters.barangay && filters.barangay !== '') {
            if (youth.barangay !== filters.barangay) {
                matches = false;
            }
        }
        
        // Filter by gender
        if (filters.gender && filters.gender !== '') {
            if (youth.gender !== filters.gender) {
                matches = false;
            }
        }
        
        // Filter by status
        if (filters.status && filters.status !== '') {
            if (youth.status !== filters.status) {
                matches = false;
            }
        }
        
        // Filter by age range
        if (filters.minAge || filters.maxAge) {
            const age = calculateAge(youth.birthdate);
            if (filters.minAge && age < parseInt(filters.minAge)) {
                matches = false;
            }
            if (filters.maxAge && age > parseInt(filters.maxAge)) {
                matches = false;
            }
        }
        
        return matches;
    });
}

// ==================== 
// Search History
// ==================== 

const SEARCH_HISTORY_KEY = 'youth_registry_search_history';

/**
 * Save search to history
 * @param {string} query - Search query
 */
function saveSearchHistory(query) {
    if (!query || query.trim() === '') return;
    
    try {
        let history = JSON.parse(localStorage.getItem(SEARCH_HISTORY_KEY) || '[]');
        
        // Add to beginning, remove duplicates
        history = history.filter(item => item.toLowerCase() !== query.toLowerCase());
        history.unshift(query);
        
        // Keep only last 10 searches
        history = history.slice(0, 10);
        
        localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
        console.error('Error saving search history:', error);
    }
}

/**
 * Get search history
 * @returns {Array} Search history array
 */
function getSearchHistory() {
    try {
        return JSON.parse(localStorage.getItem(SEARCH_HISTORY_KEY) || '[]');
    } catch (error) {
        console.error('Error getting search history:', error);
        return [];
    }
}

/**
 * Clear search history
 */
function clearSearchHistory() {
    localStorage.removeItem(SEARCH_HISTORY_KEY);
}

// ==================== 
// Search Suggestions
// ==================== 

/**
 * Get search suggestions based on input
 * @param {string} input - User input
 * @returns {Array} Suggestion array
 */
function getSearchSuggestions(input) {
    if (!input || input.length < 2) return [];
    
    const youthList = getYouthData();
    const suggestions = new Set();
    const inputLower = input.toLowerCase();
    
    youthList.forEach(youth => {
        // Add names
        const fullName = `${youth.first_name} ${youth.last_name}`;
        if (fullName.toLowerCase().includes(inputLower)) {
            suggestions.add(fullName);
        }
        
        // Add barangays
        if (youth.barangay.toLowerCase().includes(inputLower)) {
            suggestions.add(youth.barangay);
        }
        
        // Add youth IDs
        if (youth.youth_id.toLowerCase().includes(inputLower)) {
            suggestions.add(youth.youth_id);
        }
    });
    
    return Array.from(suggestions).slice(0, 5);
}
