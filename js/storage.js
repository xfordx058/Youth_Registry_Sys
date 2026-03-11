/**
 * Barangay Youth Registry and Tracking System
 * LocalStorage Management Module
 * 
 * This file handles all data storage operations:
 * - Get/Set youth data
 * - Add/Update/Delete youth records
 * - Data persistence using LocalStorage
 */

// ==================== 
// Constants
// ==================== 
const STORAGE_KEY = 'youth_registry';

// ==================== 
// Youth Data Operations
// ==================== 

/**
 * Get all youth data from LocalStorage
 * @returns {Array} Array of youth records
 */
function getYouthData() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error reading youth data:', error);
        return [];
    }
}

/**
 * Save youth data to LocalStorage
 * @param {Array} data - Array of youth records
 */
function saveYouthData(data) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Error saving youth data:', error);
        return false;
    }
}

/**
 * Add a new youth record
 * @param {Object} youthData - Youth record object
 * @returns {Object} Result with success status and message
 */
function addYouth(youthData) {
    try {
        // Validate required fields
        if (!youthData.first_name || !youthData.last_name || 
            !youthData.birthdate || !youthData.gender || 
            !youthData.address || !youthData.barangay) {
            return {
                success: false,
                message: 'Please fill in all required fields'
            };
        }

        // Get existing data
        const youthList = getYouthData();

        // Generate Youth ID if not provided
        if (!youthData.youth_id) {
            youthData.youth_id = generateYouthId();
        }

        // Check for duplicate ID
        const existingIndex = youthList.findIndex(y => y.youth_id === youthData.youth_id);
        if (existingIndex !== -1) {
            return {
                success: false,
                message: 'Youth ID already exists'
            };
        }

        // Add timestamp
        youthData.created_at = new Date().toISOString();
        youthData.updated_at = new Date().toISOString();

        // Add to list
        youthList.push(youthData);

        // Save to LocalStorage
        if (saveYouthData(youthList)) {
            // Log activity
            addActivity(`Added youth record: ${youthData.first_name} ${youthData.last_name}`, youthData.youth_id);
            
            return {
                success: true,
                message: 'Youth record added successfully',
                data: youthData
            };
        } else {
            return {
                success: false,
                message: 'Failed to save youth record'
            };
        }
    } catch (error) {
        console.error('Error adding youth:', error);
        return {
            success: false,
            message: 'An error occurred while adding the record'
        };
    }
}

/**
 * Update an existing youth record
 * @param {string} youthId - Youth ID to update
 * @param {Object} updatedData - Updated youth data
 * @returns {Object} Result with success status and message
 */
function updateYouth(youthId, updatedData) {
    try {
        // Validate required fields
        if (!updatedData.first_name || !updatedData.last_name || 
            !updatedData.birthdate || !updatedData.gender || 
            !updatedData.address || !updatedData.barangay) {
            return {
                success: false,
                message: 'Please fill in all required fields'
            };
        }

        // Get existing data
        const youthList = getYouthData();

        // Find youth record
        const index = youthList.findIndex(y => y.youth_id === youthId);
        if (index === -1) {
            return {
                success: false,
                message: 'Youth record not found'
            };
        }

        // Update record while preserving created_at
        const existingRecord = youthList[index];
        youthList[index] = {
            ...existingRecord,
            ...updatedData,
            youth_id: youthId, // Ensure ID doesn't change
            created_at: existingRecord.created_at,
            updated_at: new Date().toISOString()
        };

        // Save to LocalStorage
        if (saveYouthData(youthList)) {
            // Log activity
            addActivity(`Updated youth record: ${updatedData.first_name} ${updatedData.last_name}`, youthId);
            
            return {
                success: true,
                message: 'Youth record updated successfully',
                data: youthList[index]
            };
        } else {
            return {
                success: false,
                message: 'Failed to update youth record'
            };
        }
    } catch (error) {
        console.error('Error updating youth:', error);
        return {
            success: false,
            message: 'An error occurred while updating the record'
        };
    }
}

/**
 * Delete a youth record
 * @param {string} youthId - Youth ID to delete
 * @returns {Object} Result with success status and message
 */
function deleteYouth(youthId) {
    try {
        // Get existing data
        const youthList = getYouthData();

        // Find youth record
        const index = youthList.findIndex(y => y.youth_id === youthId);
        if (index === -1) {
            return {
                success: false,
                message: 'Youth record not found'
            };
        }

        // Get youth info for activity log
        const youth = youthList[index];

        // Remove from list
        youthList.splice(index, 1);

        // Save to LocalStorage
        if (saveYouthData(youthList)) {
            // Log activity
            addActivity(`Deleted youth record: ${youth.first_name} ${youth.last_name}`, youthId);
            
            return {
                success: true,
                message: 'Youth record deleted successfully'
            };
        } else {
            return {
                success: false,
                message: 'Failed to delete youth record'
            };
        }
    } catch (error) {
        console.error('Error deleting youth:', error);
        return {
            success: false,
            message: 'An error occurred while deleting the record'
        };
    }
}

/**
 * Get a single youth record by ID
 * @param {string} youthId - Youth ID to find
 * @returns {Object|null} Youth record or null if not found
 */
function getYouthById(youthId) {
    try {
        const youthList = getYouthData();
        return youthList.find(y => y.youth_id === youthId) || null;
    } catch (error) {
        console.error('Error getting youth by ID:', error);
        return null;
    }
}

/**
 * Get youth record index by ID
 * @param {string} youthId - Youth ID to find
 * @returns {number} Index of youth record or -1 if not found
 */
function getYouthIndexById(youthId) {
    try {
        const youthList = getYouthData();
        return youthList.findIndex(y => y.youth_id === youthId);
    } catch (error) {
        console.error('Error getting youth index:', error);
        return -1;
    }
}

// ==================== 
// Statistics Operations
// ==================== 

/**
 * Get dashboard statistics
 * @returns {Object} Statistics object with counts
 */
function getStatistics() {
    try {
        const youthList = getYouthData();
        
        const total = youthList.length;
        const male = youthList.filter(y => y.gender === 'Male').length;
        const female = youthList.filter(y => y.gender === 'Female').length;
        const active = youthList.filter(y => y.status === 'Active').length;
        const inactive = youthList.filter(y => y.status === 'Inactive').length;

        return {
            total,
            male,
            female,
            active,
            inactive
        };
    } catch (error) {
        console.error('Error getting statistics:', error);
        return {
            total: 0,
            male: 0,
            female: 0,
            active: 0,
            inactive: 0
        };
    }
}

// ==================== 
// Search Operations
// ==================== 

/**
 * Search youth records
 * @param {string} query - Search query
 * @returns {Array} Filtered youth records
 */
function searchYouth(query) {
    try {
        const youthList = getYouthData();
        
        if (!query || query.trim() === '') {
            return youthList;
        }

        const searchTerm = query.toLowerCase().trim();
        
        return youthList.filter(youth => {
            const fullName = `${youth.first_name} ${youth.middle_name || ''} ${youth.last_name}`.toLowerCase();
            const barangay = (youth.barangay || '').toLowerCase();
            const youthId = (youth.youth_id || '').toLowerCase();
            
            return fullName.includes(searchTerm) || 
                   barangay.includes(searchTerm) || 
                   youthId.includes(searchTerm);
        });
    } catch (error) {
        console.error('Error searching youth:', error);
        return [];
    }
}

// ==================== 
// Demo Data
// ==================== 

/**
 * Initialize demo data if no data exists
 */
function initializeDemoData() {
    const existingData = getYouthData();
    
    if (existingData.length === 0) {
        // Sample demo data
        const demoData = [
            {
                youth_id: 'BRGY-2026-00001',
                first_name: 'Juan',
                middle_name: 'Santos',
                last_name: 'Dela Cruz',
                birthdate: '2002-05-15',
                gender: 'Male',
                address: '123 Main Street',
                barangay: 'Dalakit',
                contact: '09123456789',
                email: 'juan.delacruz@email.com',
                status: 'Active',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            },
            {
                youth_id: 'BRGY-2026-00002',
                first_name: 'Maria',
                middle_name: 'Reyes',
                last_name: 'Santos',
                birthdate: '2003-08-22',
                gender: 'Female',
                address: '456 Oak Avenue',
                barangay: 'Poblacion',
                contact: '09234567890',
                email: 'maria.santos@email.com',
                status: 'Active',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            },
            {
                youth_id: 'BRGY-2026-00003',
                first_name: 'Pedro',
                middle_name: 'Garcia',
                last_name: 'Lopez',
                birthdate: '2001-03-10',
                gender: 'Male',
                address: '789 Pine Road',
                barangay: 'Tinago',
                contact: '09345678901',
                email: 'pedro.lopez@email.com',
                status: 'Inactive',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            },
            {
                youth_id: 'BRGY-2026-00004',
                first_name: 'Ana',
                middle_name: 'Flores',
                last_name: 'Mendoza',
                birthdate: '2004-11-30',
                gender: 'Female',
                address: '321 Elm Street',
                barangay: 'Burgos',
                contact: '09456789012',
                email: 'ana.mendoza@email.com',
                status: 'Active',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            },
            {
                youth_id: 'BRGY-2026-00005',
                first_name: 'Carlos',
                middle_name: 'Rivera',
                last_name: 'Torres',
                birthdate: '2000-07-18',
                gender: 'Male',
                address: '654 Maple Drive',
                barangay: 'Mabini',
                contact: '09567890123',
                email: 'carlos.torres@email.com',
                status: 'Active',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            }
        ];
        
        saveYouthData(demoData);
        console.log('Demo data initialized');
    }
}

// ==================== 
// Export/Import Operations
// ==================== 

/**
 * Export youth data as JSON
 * @returns {string} JSON string of youth data
 */
function exportYouthData() {
    try {
        const data = getYouthData();
        return JSON.stringify(data, null, 2);
    } catch (error) {
        console.error('Error exporting data:', error);
        return null;
    }
}

/**
 * Import youth data from JSON
 * @param {string} jsonData - JSON string of youth data
 * @returns {Object} Result with success status and message
 */
function importYouthData(jsonData) {
    try {
        const data = JSON.parse(jsonData);
        
        if (!Array.isArray(data)) {
            return {
                success: false,
                message: 'Invalid data format'
            };
        }
        
        if (saveYouthData(data)) {
            return {
                success: true,
                message: `Successfully imported ${data.length} records`
            };
        } else {
            return {
                success: false,
                message: 'Failed to import data'
            };
        }
    } catch (error) {
        console.error('Error importing data:', error);
        return {
            success: false,
            message: 'Invalid JSON format'
        };
    }
}

/**
 * Clear all youth data
 * @returns {Object} Result with success status and message
 */
function clearAllYouthData() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        return {
            success: true,
            message: 'All youth data cleared'
        };
    } catch (error) {
        console.error('Error clearing data:', error);
        return {
            success: false,
            message: 'Failed to clear data'
        };
    }
}

// ==================== 
// Activity Log Operations
// ==================== 

const ACTIVITY_LOG_KEY = 'youth_registry_activity_log';

/**
 * Add activity to log
 * @param {string} action - Activity description
 * @param {string} details - Additional details
 */
function addActivity(action, details = '') {
    try {
        const activities = JSON.parse(localStorage.getItem(ACTIVITY_LOG_KEY) || '[]');
        
        activities.unshift({
            action: action,
            details: details,
            timestamp: new Date().toISOString(),
            user: JSON.parse(localStorage.getItem('youth_registry_session') || '{}').username || 'Admin'
        });
        
        // Keep only last 100 activities
        if (activities.length > 100) {
            activities.pop();
        }
        
        localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(activities));
    } catch (error) {
        console.error('Error adding activity:', error);
    }
}

/**
 * Get activity log
 * @returns {Array} Array of activities
 */
function getActivityLog() {
    try {
        return JSON.parse(localStorage.getItem(ACTIVITY_LOG_KEY) || '[]');
    } catch (error) {
        console.error('Error getting activity log:', error);
        return [];
    }
}

/**
 * Clear activity log
 */
function clearActivityLog() {
    localStorage.removeItem(ACTIVITY_LOG_KEY);
}

// ==================== 
// Events Operations
// ==================== 

const EVENTS_KEY = 'youth_registry_events';

/**
 * Get all events
 * @returns {Array} Array of events
 */
function getEvents() {
    try {
        return JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]');
    } catch (error) {
        console.error('Error getting events:', error);
        return [];
    }
}

/**
 * Save events
 * @param {Array} events - Array of events
 */
function saveEvents(events) {
    try {
        localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
        return true;
    } catch (error) {
        console.error('Error saving events:', error);
        return false;
    }
}

/**
 * Add new event
 * @param {Object} eventData - Event data
 * @returns {Object} Result with success status
 */
function addEvent(eventData) {
    try {
        const events = getEvents();
        
        eventData.id = 'EVENT-' + Date.now();
        eventData.created_at = new Date().toISOString();
        
        events.push(eventData);
        saveEvents(events);
        
        addActivity(`Added event: ${eventData.name}`);
        
        return { success: true, message: 'Event added successfully' };
    } catch (error) {
        console.error('Error adding event:', error);
        return { success: false, message: 'Failed to add event' };
    }
}

/**
 * Update event
 * @param {string} eventId - Event ID
 * @param {Object} updatedData - Updated event data
 * @returns {Object} Result with success status
 */
function updateEvent(eventId, updatedData) {
    try {
        const events = getEvents();
        const index = events.findIndex(e => e.id === eventId);
        
        if (index === -1) {
            return { success: false, message: 'Event not found' };
        }
        
        events[index] = { ...events[index], ...updatedData, updated_at: new Date().toISOString() };
        saveEvents(events);
        
        addActivity(`Updated event: ${updatedData.name}`);
        
        return { success: true, message: 'Event updated successfully' };
    } catch (error) {
        console.error('Error updating event:', error);
        return { success: false, message: 'Failed to update event' };
    }
}

/**
 * Delete event
 * @param {string} eventId - Event ID
 * @returns {Object} Result with success status
 */
function deleteEvent(eventId) {
    try {
        const events = getEvents();
        const event = events.find(e => e.id === eventId);
        
        if (!event) {
            return { success: false, message: 'Event not found' };
        }
        
        const filteredEvents = events.filter(e => e.id !== eventId);
        saveEvents(filteredEvents);
        
        addActivity(`Deleted event: ${event.name}`);
        
        return { success: true, message: 'Event deleted successfully' };
    } catch (error) {
        console.error('Error deleting event:', error);
        return { success: false, message: 'Failed to delete event' };
    }
}

/**
 * Register youth for event
 * @param {string} eventId - Event ID
 * @param {string} youthId - Youth ID
 * @returns {Object} Result with success status
 */
function registerYouthForEvent(eventId, youthId) {
    try {
        const events = getEvents();
        const event = events.find(e => e.id === eventId);
        
        if (!event) {
            return { success: false, message: 'Event not found' };
        }
        
        if (!event.participants) {
            event.participants = [];
        }
        
        if (event.participants.includes(youthId)) {
            return { success: false, message: 'Youth already registered' };
        }
        
        event.participants.push(youthId);
        saveEvents(events);
        
        const youth = getYouthById(youthId);
        addActivity(`Registered ${youth ? youth.first_name + ' ' + youth.last_name : youthId} for ${event.name}`);
        
        return { success: true, message: 'Registration successful' };
    } catch (error) {
        console.error('Error registering youth:', error);
        return { success: false, message: 'Failed to register' };
    }
}

/**
 * Unregister youth from event
 * @param {string} eventId - Event ID
 * @param {string} youthId - Youth ID
 * @returns {Object} Result with success status
 */
function unregisterYouthFromEvent(eventId, youthId) {
    try {
        const events = getEvents();
        const event = events.find(e => e.id === eventId);
        
        if (!event || !event.participants) {
            return { success: false, message: 'Event or registration not found' };
        }
        
        event.participants = event.participants.filter(id => id !== youthId);
        saveEvents(events);
        
        return { success: true, message: 'Unregistered successfully' };
    } catch (error) {
        console.error('Error unregistering youth:', error);
        return { success: false, message: 'Failed to unregister' };
    }
}

// Initialize demo data on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeDemoData();
    initAddYouthForm();
});

// ==================== 
// Form Handling
// ==================== 

/**
 * Initialize Add Youth Form
 */
function initAddYouthForm() {
    const addForm = document.getElementById('addYouthForm');
    
    if (addForm) {
        // Generate Youth ID on page load
        const youthIdInput = document.getElementById('youthId');
        if (youthIdInput) {
            youthIdInput.value = generateYouthId();
        }
        
        // Calculate age when birthdate changes
        const birthdateInput = document.getElementById('birthdate');
        const ageInput = document.getElementById('age');
        
        if (birthdateInput && ageInput) {
            birthdateInput.addEventListener('change', function() {
                ageInput.value = calculateAge(this.value);
            });
        }
        
        // Handle form submission
        addForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const youthData = {
                youth_id: document.getElementById('youthId').value,
                first_name: document.getElementById('firstName').value.trim(),
                middle_name: document.getElementById('middleName').value.trim(),
                last_name: document.getElementById('lastName').value.trim(),
                birthdate: document.getElementById('birthdate').value,
                gender: document.getElementById('gender').value,
                address: document.getElementById('address').value.trim(),
                barangay: document.getElementById('barangay').value,
                contact: document.getElementById('contact').value.trim(),
                email: document.getElementById('email').value.trim(),
                status: document.getElementById('status').value
            };
            
            // Add youth record
            const result = addYouth(youthData);
            
            if (result.success) {
                // Show success message
                showAlert('successAlert', result.message);
                
                // Reset form
                addForm.reset();
                
                // Generate new ID
                if (youthIdInput) {
                    youthIdInput.value = generateYouthId();
                }
                if (ageInput) {
                    ageInput.value = '';
                }
                
                // Redirect after delay
                setTimeout(() => {
                    window.location.href = 'youth.html';
                }, 1500);
            } else {
                showAlert('errorAlert', result.message, 'danger');
            }
        });
    }
}
