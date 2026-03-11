/**
 * Barangay Youth Registry and Tracking System
 * Dashboard Module
 * 
 * This file handles:
 * - Dashboard statistics display
 * - Animated counters
 * - Charts (Gender, Status, Barangay, Age)
 * - Recent youth table
 * - Birthday notifications
 * - Activity log preview
 * - Quick actions
 */

// ==================== 
// Chart Instances
// ==================== 
let genderChart = null;
let statusChart = null;
let barangayChart = null;
let ageChart = null;

// ==================== 
// Initialize Dashboard
// ==================== 
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the dashboard page
    if (!document.getElementById('totalYouth')) {
        return;
    }

    // Load and display statistics
    loadStatistics();
    
    // Load charts
    loadCharts();
    
    // Load recent youth records
    loadRecentYouth();
    
    // Load birthday notifications
    loadBirthdayNotifications();
    
    // Load recent activity
    loadRecentActivity();
    
    // Load upcoming events
    loadUpcomingEvents();
});

// ==================== 
// Statistics Display
// ==================== 

/**
 * Load and display dashboard statistics
 */
function loadStatistics() {
    const stats = getStatistics();
    
    // Animate counter for total youth
    animateCounter('totalYouth', stats.total);
    
    // Animate counter for male
    animateCounter('maleCount', stats.male);
    
    // Animate counter for female
    animateCounter('femaleCount', stats.female);
    
    // Animate counter for active
    animateCounter('activeCount', stats.active);
    
    // Animate counter for inactive
    animateCounter('inactiveCount', stats.inactive);
    
    // Update progress bars
    updateProgressBars(stats);
}

/**
 * Animate number counter
 * @param {string} elementId - Element ID to animate
 * @param {number} targetValue - Target number value
 */
function animateCounter(elementId, targetValue) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const duration = 1500; // Animation duration in ms
    const startValue = 0;
    const startTime = performance.now();
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function (ease-out)
        const easeOut = 1 - Math.pow(1 - progress, 3);
        
        const currentValue = Math.floor(startValue + (targetValue - startValue) * easeOut);
        element.textContent = currentValue;
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = targetValue;
        }
    }
    
    requestAnimationFrame(updateCounter);
}

/**
 * Update progress bars based on statistics
 * @param {Object} stats - Statistics object
 */
function updateProgressBars(stats) {
    // Male progress (percentage of total)
    const maleProgress = stats.total > 0 ? (stats.male / stats.total) * 100 : 0;
    const maleProgressBar = document.getElementById('maleProgress');
    if (maleProgressBar) {
        maleProgressBar.style.width = `${maleProgress}%`;
    }
    
    // Female progress (percentage of total)
    const femaleProgress = stats.total > 0 ? (stats.female / stats.total) * 100 : 0;
    const femaleProgressBar = document.getElementById('femaleProgress');
    if (femaleProgressBar) {
        femaleProgressBar.style.width = `${femaleProgress}%`;
    }
    
    // Active progress (percentage of total)
    const activeProgress = stats.total > 0 ? (stats.active / stats.total) * 100 : 0;
    const activeProgressBar = document.getElementById('activeProgress');
    if (activeProgressBar) {
        activeProgressBar.style.width = `${activeProgress}%`;
    }
    
    // Inactive progress (percentage of total)
    const inactiveProgress = stats.total > 0 ? (stats.inactive / stats.total) * 100 : 0;
    const inactiveProgressBar = document.getElementById('inactiveProgress');
    if (inactiveProgressBar) {
        inactiveProgressBar.style.width = `${inactiveProgress}%`;
    }
}

// ==================== 
// Charts
// ==================== 

/**
 * Load all charts
 */
function loadCharts() {
    loadGenderChart();
    loadStatusChart();
    loadBarangayChart();
    loadAgeChart();
}

/**
 * Load Gender Distribution Chart
 */
function loadGenderChart() {
    const ctx = document.getElementById('genderChart');
    if (!ctx) return;
    
    const stats = getStatistics();
    
    genderChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Male', 'Female'],
            datasets: [{
                data: [stats.male, stats.female],
                backgroundColor: ['#4e73df', '#e83e8c'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        usePointStyle: true
                    }
                }
            },
            cutout: '65%'
        }
    });
}

/**
 * Load Status Distribution Chart
 */
function loadStatusChart() {
    const ctx = document.getElementById('statusChart');
    if (!ctx) return;
    
    const stats = getStatistics();
    
    statusChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Active', 'Inactive'],
            datasets: [{
                data: [stats.active, stats.inactive],
                backgroundColor: ['#1cc88a', '#858796'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        usePointStyle: true
                    }
                }
            }
        }
    });
}

/**
 * Load Barangay Distribution Chart
 */
function loadBarangayChart() {
    const ctx = document.getElementById('barangayChart');
    if (!ctx) return;
    
    const youthData = getYouthData();
    const barangayCounts = {};
    
    youthData.forEach(youth => {
        barangayCounts[youth.barangay] = (barangayCounts[youth.barangay] || 0) + 1;
    });
    
    const labels = Object.keys(barangayCounts);
    const data = Object.values(barangayCounts);
    
    barangayChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Youth Count',
                data: data,
                backgroundColor: '#4e73df',
                borderRadius: 6,
                barThickness: 20
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                },
                x: {
                    ticks: {
                        font: {
                            size: 10
                        }
                    }
                }
            }
        }
    });
}

/**
 * Load Age Distribution Chart
 */
function loadAgeChart() {
    const ctx = document.getElementById('ageChart');
    if (!ctx) return;
    
    const youthData = getYouthData();
    const ageGroups = {
        '15-17': 0,
        '18-21': 0,
        '22-25': 0,
        '26-30': 0,
        '30+': 0
    };
    
    youthData.forEach(youth => {
        const age = calculateAge(youth.birthdate);
        if (age >= 15 && age <= 17) ageGroups['15-17']++;
        else if (age >= 18 && age <= 21) ageGroups['18-21']++;
        else if (age >= 22 && age <= 25) ageGroups['22-25']++;
        else if (age >= 26 && age <= 30) ageGroups['26-30']++;
        else if (age > 30) ageGroups['30+']++;
    });
    
    ageChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(ageGroups),
            datasets: [{
                label: 'Number of Youth',
                data: Object.values(ageGroups),
                backgroundColor: [
                    '#4e73df',
                    '#1cc88a',
                    '#36b9cc',
                    '#f6c23e',
                    '#e74a3b'
                ],
                borderRadius: 8,
                barThickness: 40
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

// ==================== 
// Recent Youth Table
// ==================== 

/**
 * Load and display recent youth records
 */
function loadRecentYouth() {
    const youthData = getYouthData();
    const tableBody = document.getElementById('recentYouthTable');
    
    if (!tableBody) return;
    
    // Sort by created date (newest first) and take top 5
    const recentYouth = [...youthData]
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5);
    
    if (recentYouth.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-4">
                    <p class="text-muted mb-0">No youth records found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    // Generate table rows
    tableBody.innerHTML = recentYouth.map(youth => `
        <tr>
            <td><strong>${youth.youth_id}</strong></td>
            <td>${youth.first_name} ${youth.middle_name || ''} ${youth.last_name}</td>
            <td>
                <i class="fas fa-${youth.gender === 'Male' ? 'male text-primary' : 'female text-danger'}"></i>
                ${youth.gender}
            </td>
            <td>${youth.barangay}</td>
            <td>
                <span class="badge badge-status badge-${youth.status.toLowerCase()}">
                    ${youth.status}
                </span>
            </td>
        </tr>
    `).join('');
}

// ==================== 
// Birthday Notifications
// ==================== 

/**
 * Load and display birthday notifications
 */
function loadBirthdayNotifications() {
    const youthData = getYouthData();
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentDay = today.getDate();
    
    // Find upcoming birthdays (within next 30 days)
    const upcomingBirthdays = youthData.filter(youth => {
        const birthDate = new Date(youth.birthdate);
        const birthMonth = birthDate.getMonth();
        const birthDay = birthDate.getDate();
        
        // Check if birthday is within next 30 days
        const thisYearBirthday = new Date(today.getFullYear(), birthMonth, birthDay);
        if (thisYearBirthday < today) {
            thisYearBirthday.setFullYear(today.getFullYear() + 1);
        }
        
        const daysUntil = Math.ceil((thisYearBirthday - today) / (1000 * 60 * 60 * 24));
        return daysUntil <= 30;
    }).sort((a, b) => {
        const dateA = new Date(a.birthdate);
        const dateB = new Date(b.birthdate);
        return dateA.getMonth() * 100 + dateA.getDate() - (dateB.getMonth() * 100 + dateB.getDate());
    });
    
    // Update badge
    const badge = document.getElementById('birthdayBadge');
    if (badge) {
        if (upcomingBirthdays.length > 0) {
            badge.textContent = upcomingBirthdays.length;
            badge.classList.remove('d-none');
        } else {
            badge.classList.add('d-none');
        }
    }
    
    // Update list
    const list = document.getElementById('birthdayList');
    if (list) {
        if (upcomingBirthdays.length === 0) {
            list.innerHTML = '<p class="text-muted text-center mb-0">No upcoming birthdays</p>';
        } else {
            list.innerHTML = upcomingBirthdays.slice(0, 5).map(youth => {
                const birthDate = new Date(youth.birthdate);
                const birthMonth = birthDate.getMonth();
                const birthDay = birthDate.getDate();
                const thisYearBirthday = new Date(today.getFullYear(), birthMonth, birthDay);
                if (thisYearBirthday < today) {
                    thisYearBirthday.setFullYear(today.getFullYear() + 1);
                }
                const daysUntil = Math.ceil((thisYearBirthday - today) / (1000 * 60 * 60 * 24));
                
                return `
                    <div class="birthday-item">
                        <div class="birthday-avatar">
                            ${youth.first_name.charAt(0)}${youth.last_name.charAt(0)}
                        </div>
                        <div class="birthday-info">
                            <p>${youth.first_name} ${youth.last_name}</p>
                            <small>${birthDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small>
                        </div>
                        <span class="birthday-badge">
                            ${daysUntil === 0 ? 'Today!' : daysUntil === 1 ? 'Tomorrow' : daysUntil + ' days'}
                        </span>
                    </div>
                `;
            }).join('');
        }
    }
}

// ==================== 
// Recent Activity
// ==================== 

/**
 * Load and display recent activity
 */
function loadRecentActivity() {
    const activities = getActivityLog();
    const list = document.getElementById('recentActivityList');
    
    if (!list) return;
    
    if (activities.length === 0) {
        list.innerHTML = '<p class="text-muted text-center mb-0">No recent activity</p>';
        return;
    }
    
    // Show last 5 activities
    const recentActivities = activities.slice(0, 5);
    
    list.innerHTML = recentActivities.map(activity => {
        let iconClass = 'login';
        if (activity.action.includes('Added')) iconClass = 'add';
        else if (activity.action.includes('Updated')) iconClass = 'edit';
        else if (activity.action.includes('Deleted')) iconClass = 'delete';
        
        return `
            <div class="activity-item">
                <div class="activity-icon ${iconClass}">
                    <i class="fas fa-${iconClass === 'add' ? 'plus' : iconClass === 'edit' ? 'edit' : iconClass === 'delete' ? 'trash' : 'sign-in-alt'}"></i>
                </div>
                <div class="activity-content">
                    <p>${activity.action}</p>
                    <small>${formatTimeAgo(activity.timestamp)}</small>
                </div>
            </div>
        `;
    }).join('');
}

// ==================== 
// Upcoming Events
// ==================== 

/**
 * Load and display upcoming events
 */
function loadUpcomingEvents() {
    const events = getEvents();
    const list = document.getElementById('upcomingEventsList');
    
    if (!list) return;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Filter and sort upcoming events
    const upcomingEvents = events
        .filter(event => new Date(event.date) >= today)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 4);
    
    if (upcomingEvents.length === 0) {
        list.innerHTML = '<p class="text-muted text-center mb-0">No upcoming events</p>';
        return;
    }
    
    list.innerHTML = upcomingEvents.map(event => {
        const eventDate = new Date(event.date);
        return `
            <div class="event-item">
                <div class="event-date">
                    <div class="day">${eventDate.getDate()}</div>
                    <div class="month">${eventDate.toLocaleDateString('en-US', { month: 'short' })}</div>
                </div>
                <div class="event-content">
                    <h6>${event.name}</h6>
                    <small><i class="fas fa-map-marker-alt me-1"></i>${event.location}</small>
                </div>
            </div>
        `;
    }).join('');
}

// ==================== 
// Utility Functions
// ==================== 

/**
 * Format timestamp to relative time
 * @param {string} timestamp - ISO timestamp
 * @returns {string} Relative time string
 */
function formatTimeAgo(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ==================== 
// Quick Actions
// ==================== 

/**
 * Generate and download report
 */
function generateReport() {
    window.location.href = 'reports.html';
}

// ==================== 
// Refresh Dashboard
// ==================== 

/**
 * Refresh dashboard data
 */
function refreshDashboard() {
    loadStatistics();
    loadCharts();
    loadRecentYouth();
    loadBirthdayNotifications();
    loadRecentActivity();
    loadUpcomingEvents();
}

// Auto-refresh dashboard every 60 seconds
setInterval(() => {
    if (document.getElementById('totalYouth')) {
        refreshDashboard();
    }
}, 60000);
