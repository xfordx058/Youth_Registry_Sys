/**
 * Barangay Youth Registry and Tracking System
 * Events & Programs Module
 * 
 * This file handles:
 * - Event management (CRUD)
 * - Participant registration
 * - Event display
 */

// ==================== 
// Initialize Events Page
// ==================== 
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the events page
    if (document.getElementById('eventsGrid')) {
        loadEvents();
        initEventForm();
        initParticipantModal();
    }
    
    // Initialize demo events if none exist
    initializeDemoEvents();
});

// ==================== 
// Demo Events
// ==================== 

/**
 * Initialize demo events
 */
function initializeDemoEvents() {
    const events = getEvents();
    if (events.length === 0) {
        const demoEvents = [
            {
                id: 'EVENT-' + Date.now(),
                name: 'Youth Leadership Summit 2026',
                description: 'Annual leadership training for barangay youth leaders',
                date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                time: '09:00',
                location: 'Barangay Hall',
                barangay: 'Poblacion',
                participants: [],
                created_at: new Date().toISOString()
            },
            {
                id: 'EVENT-' + (Date.now() + 1),
                name: 'Clean-up Drive',
                description: 'Community clean-up activity',
                date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                time: '07:00',
                location: 'Main Street',
                barangay: 'Dalakit',
                participants: [],
                created_at: new Date().toISOString()
            },
            {
                id: 'EVENT-' + (Date.now() + 2),
                name: 'Sports Fest',
                description: 'Inter-barangay sports competition',
                date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                time: '08:00',
                location: 'Municipal Gym',
                barangay: '',
                participants: [],
                created_at: new Date().toISOString()
            }
        ];
        
        demoEvents.forEach(event => {
            const events = getEvents();
            events.push(event);
            saveEvents(events);
        });
    }
}

// ==================== 
// Load Events
// ==================== 

/**
 * Load and display events
 */
function loadEvents() {
    const events = getEvents();
    const grid = document.getElementById('eventsGrid');
    const emptyState = document.getElementById('emptyState');
    
    if (!grid) return;
    
    if (events.length === 0) {
        grid.innerHTML = '';
        emptyState.classList.remove('d-none');
        return;
    }
    
    emptyState.classList.add('d-none');
    
    // Sort by date
    const sortedEvents = events.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    grid.innerHTML = sortedEvents.map((event, index) => {
        const eventDate = new Date(event.date);
        const participantCount = event.participants ? event.participants.length : 0;
        
        return `
            <div class="col-md-6 col-lg-4" data-aos="fade-up" data-aos-delay="${index * 100}">
                <div class="event-card">
                    <div class="event-card-header">
                        <div class="d-flex justify-content-between align-items-start">
                            <h5>${event.name}</h5>
                            <div class="dropdown">
                                <button class="btn btn-link text-white" data-bs-toggle="dropdown">
                                    <i class="fas fa-ellipsis-v"></i>
                                </button>
                                <ul class="dropdown-menu dropdown-menu-end">
                                    <li><a class="dropdown-item" href="#" onclick="editEvent('${event.id}')">
                                        <i class="fas fa-edit me-2"></i>Edit
                                    </a></li>
                                    <li><a class="dropdown-item text-danger" href="#" onclick="deleteEvent('${event.id}')">
                                        <i class="fas fa-trash me-2"></i>Delete
                                    </a></li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    <div class="event-card-body">
                        <p class="text-muted mb-3">${event.description || 'No description'}</p>
                        <div class="event-meta">
                            <div class="event-meta-item">
                                <i class="fas fa-calendar"></i>
                                <span>${eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                            </div>
                            <div class="event-meta-item">
                                <i class="fas fa-clock"></i>
                                <span>${event.time || 'TBA'}</span>
                            </div>
                        </div>
                        <div class="event-meta">
                            <div class="event-meta-item">
                                <i class="fas fa-map-marker-alt"></i>
                                <span>${event.location}</span>
                            </div>
                            ${event.barangay ? `
                            <div class="event-meta-item">
                                <i class="fas fa-building"></i>
                                <span>${event.barangay}</span>
                            </div>
                            ` : ''}
                        </div>
                        <hr>
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="text-muted">
                                <i class="fas fa-users me-1"></i>${participantCount} participant${participantCount !== 1 ? 's' : ''}
                            </span>
                            <button class="btn btn-sm btn-primary" onclick="openParticipantsModal('${event.id}')">
                                <i class="fas fa-user-plus me-1"></i>Manage
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ==================== 
// Event Form
// ==================== 

/**
 * Initialize event form
 */
function initEventForm() {
    const saveBtn = document.getElementById('saveEventBtn');
    
    if (saveBtn) {
        saveBtn.addEventListener('click', function() {
            const form = document.getElementById('addEventForm');
            
            const eventData = {
                name: document.getElementById('eventName').value.trim(),
                description: document.getElementById('eventDescription').value.trim(),
                date: document.getElementById('eventDate').value,
                time: document.getElementById('eventTime').value,
                location: document.getElementById('eventLocation').value.trim(),
                barangay: document.getElementById('eventBarangay').value,
                participants: []
            };
            
            if (!eventData.name || !eventData.date || !eventData.location) {
                alert('Please fill in all required fields');
                return;
            }
            
            const result = addEvent(eventData);
            
            if (result.success) {
                // Close modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('addEventModal'));
                modal.hide();
                
                // Reset form
                form.reset();
                
                // Reload events
                loadEvents();
                
                // Show notification
                showNotification(result.message, 'success');
            } else {
                alert(result.message);
            }
        });
    }
}

// ==================== 
// Edit/Delete Events
// ==================== 

/**
 * Edit event
 * @param {string} eventId - Event ID
 */
function editEvent(eventId) {
    const events = getEvents();
    const event = events.find(e => e.id === eventId);
    
    if (!event) return;
    
    // Populate form
    document.getElementById('eventName').value = event.name;
    document.getElementById('eventDescription').value = event.description || '';
    document.getElementById('eventDate').value = event.date;
    document.getElementById('eventTime').value = event.time || '';
    document.getElementById('eventLocation').value = event.location;
    document.getElementById('eventBarangay').value = event.barangay || '';
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('addEventModal'));
    modal.show();
    
    // Update save button to update instead
    const saveBtn = document.getElementById('saveEventBtn');
    saveBtn.onclick = function() {
        const updatedData = {
            name: document.getElementById('eventName').value.trim(),
            description: document.getElementById('eventDescription').value.trim(),
            date: document.getElementById('eventDate').value,
            time: document.getElementById('eventTime').value,
            location: document.getElementById('eventLocation').value.trim(),
            barangay: document.getElementById('eventBarangay').value
        };
        
        const result = updateEvent(eventId, updatedData);
        
        if (result.success) {
            modal.hide();
            document.getElementById('addEventForm').reset();
            loadEvents();
            showNotification(result.message, 'success');
            
            // Reset button
            saveBtn.onclick = null;
            initEventForm();
        } else {
            alert(result.message);
        }
    };
}

/**
 * Delete event
 * @param {string} eventId - Event ID
 */
function deleteEvent(eventId) {
    if (confirm('Are you sure you want to delete this event?')) {
        const result = deleteEvent(eventId);
        
        if (result.success) {
            loadEvents();
            showNotification(result.message, 'success');
        } else {
            alert(result.message);
        }
    }
}

// ==================== 
// Participants Modal
// ==================== 

/**
 * Initialize participant modal
 */
function initParticipantModal() {
    const participantSelect = document.getElementById('participantSelect');
    
    if (participantSelect) {
        participantSelect.addEventListener('change', function() {
            const youthId = this.value;
            const eventId = document.getElementById('currentEventId').value;
            
            if (youthId && eventId) {
                const result = registerYouthForEvent(eventId, youthId);
                
                if (result.success) {
                    openParticipantsModal(eventId);
                    this.value = '';
                    showNotification(result.message, 'success');
                } else {
                    alert(result.message);
                }
            }
        });
    }
}

/**
 * Open participants modal
 * @param {string} eventId - Event ID
 */
function openParticipantsModal(eventId) {
    const events = getEvents();
    const event = events.find(e => e.id === eventId);
    
    if (!event) return;
    
    document.getElementById('currentEventId').value = eventId;
    
    // Load youth dropdown
    const youthData = getYouthData();
    const select = document.getElementById('participantSelect');
    
    const registeredIds = event.participants || [];
    const availableYouth = youthData.filter(y => !registeredIds.includes(y.youth_id));
    
    select.innerHTML = '<option value="">Select Youth</option>' + 
        availableYouth.map(y => `<option value="${y.youth_id}">${y.first_name} ${y.last_name} (${y.youth_id})</option>`).join('');
    
    // Load participants list
    const list = document.getElementById('participantsList');
    
    if (registeredIds.length === 0) {
        list.innerHTML = '<p class="text-muted text-center">No participants yet</p>';
    } else {
        list.innerHTML = registeredIds.map(youthId => {
            const youth = youthData.find(y => y.youth_id === youthId);
            if (!youth) return '';
            
            return `
                <div class="d-flex justify-content-between align-items-center p-2 border rounded mb-2">
                    <div>
                        <strong>${youth.first_name} ${youth.last_name}</strong>
                        <small class="text-muted d-block">${youth.youth_id}</small>
                    </div>
                    <button class="btn btn-sm btn-outline-danger" onclick="removeParticipant('${eventId}', '${youthId}')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        }).join('');
    }
    
    const modal = new bootstrap.Modal(document.getElementById('participantsModal'));
    modal.show();
}

/**
 * Remove participant from event
 * @param {string} eventId - Event ID
 * @param {string} youthId - Youth ID
 */
function removeParticipant(eventId, youthId) {
    const result = unregisterYouthFromEvent(eventId, youthId);
    
    if (result.success) {
        openParticipantsModal(eventId);
        showNotification(result.message, 'success');
    } else {
        alert(result.message);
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
