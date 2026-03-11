/**
 * Barangay Youth Registry and Tracking System
 * Reports Module
 * 
 * This file handles:
 * - Export to CSV/JSON
 * - Import from CSV/JSON
 * - Print reports
 * - Data summary
 */

// ==================== 
// Initialize Reports Page
// ==================== 
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('dataSummaryTable')) {
        loadDataSummary();
    }
});

// ==================== 
// Data Summary
// ==================== 

/**
 * Load data summary
 */
function loadDataSummary() {
    const youthData = getYouthData();
    const events = getEvents();
    const stats = getStatistics();
    
    const table = document.getElementById('dataSummaryTable');
    
    // Calculate additional stats
    const barangayCounts = {};
    youthData.forEach(y => {
        barangayCounts[y.barangay] = (barangayCounts[y.barangay] || 0) + 1;
    });
    
    const topBarangay = Object.entries(barangayCounts)
        .sort((a, b) => b[1] - a[1])[0];
    
    const ageGroups = { '15-17': 0, '18-21': 0, '22-25': 0, '26-30': 0, '30+': 0 };
    youthData.forEach(y => {
        const age = calculateAge(y.birthdate);
        if (age >= 15 && age <= 17) ageGroups['15-17']++;
        else if (age >= 18 && age <= 21) ageGroups['18-21']++;
        else if (age >= 22 && age <= 25) ageGroups['22-25']++;
        else if (age >= 26 && age <= 30) ageGroups['26-30']++;
        else if (age > 30) ageGroups['30+']++;
    });
    
    const largestAgeGroup = Object.entries(ageGroups)
        .sort((a, b) => b[1] - a[1])[0];
    
    table.innerHTML = `
        <tr>
            <td><strong>Total Youth Records</strong></td>
            <td class="text-end">${stats.total}</td>
        </tr>
        <tr>
            <td><strong>Total Events</strong></td>
            <td class="text-end">${events.length}</td>
        </tr>
        <tr>
            <td><strong>Gender Distribution</strong></td>
            <td class="text-end">Male: ${stats.male}, Female: ${stats.female}</td>
        </tr>
        <tr>
            <td><strong>Status Distribution</strong></td>
            <td class="text-end">Active: ${stats.active}, Inactive: ${stats.inactive}</td>
        </tr>
        <tr>
            <td><strong>Top Barangay</strong></td>
            <td class="text-end">${topBarangay ? topBarangay[0] + ' (' + topBarangay[1] + ')' : 'N/A'}</td>
        </tr>
        <tr>
            <td><strong>Largest Age Group</strong></td>
            <td class="text-end">${largestAgeGroup ? largestAgeGroup[0] + ' (' + largestAgeGroup[1] + ')' : 'N/A'}</td>
        </tr>
        <tr>
            <td><strong>Last Updated</strong></td>
            <td class="text-end">${new Date().toLocaleString()}</td>
        </tr>
    `;
}

// ==================== 
// Export Functions
// ==================== 

/**
 * Export youth data to CSV
 */
function exportToCSV() {
    const youthData = getYouthData();
    
    if (youthData.length === 0) {
        alert('No data to export');
        return;
    }
    
    // CSV Headers
    const headers = ['Youth ID', 'First Name', 'Middle Name', 'Last Name', 'Birthdate', 'Age', 'Gender', 'Address', 'Barangay', 'Contact', 'Email', 'Status'];
    
    // CSV Rows
    const rows = youthData.map(youth => [
        youth.youth_id,
        youth.first_name,
        youth.middle_name || '',
        youth.last_name,
        youth.birthdate,
        calculateAge(youth.birthdate),
        youth.gender,
        youth.address,
        youth.barangay,
        youth.contact || '',
        youth.email || '',
        youth.status
    ]);
    
    // Combine headers and rows
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    // Download
    downloadFile(csvContent, `Youth_Registry_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
    
    addActivity('Exported data to CSV');
    showNotification('Data exported successfully!', 'success');
}

/**
 * Export youth data to JSON
 */
function exportToJSON() {
    const youthData = getYouthData();
    
    if (youthData.length === 0) {
        alert('No data to export');
        return;
    }
    
    const exportData = {
        exportDate: new Date().toISOString(),
        youthData: youthData,
        events: getEvents(),
        statistics: getStatistics()
    };
    
    const jsonContent = JSON.stringify(exportData, null, 2);
    
    downloadFile(jsonContent, `Youth_Registry_Backup_${new Date().toISOString().split('T')[0]}.json`, 'application/json');
    
    addActivity('Exported data to JSON');
    showNotification('Data exported successfully!', 'success');
}

/**
 * Download file
 * @param {string} content - File content
 * @param {string} filename - File name
 * @param {string} type - MIME type
 */
function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ==================== 
// Import Functions
// ==================== 

/**
 * Import youth data from CSV
 * @param {HTMLInputElement} input - File input element
 */
function importFromCSV(input) {
    const file = input.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const csv = e.target.result;
            const lines = csv.split('\n');
            const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
            
            const importedData = [];
            
            for (let i = 1; i < lines.length; i++) {
                if (!lines[i].trim()) continue;
                
                const values = parseCSVLine(lines[i]);
                const youth = {
                    youth_id: values[0] || generateYouthId(),
                    first_name: values[1] || '',
                    middle_name: values[2] || '',
                    last_name: values[3] || '',
                    birthdate: values[4] || '',
                    gender: values[6] || 'Male',
                    address: values[7] || '',
                    barangay: values[8] || 'Poblacion',
                    contact: values[9] || '',
                    email: values[10] || '',
                    status: values[11] || 'Active',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                };
                
                importedData.push(youth);
            }
            
            if (importedData.length > 0) {
                const existingData = getYouthData();
                const mergedData = [...existingData, ...importedData];
                saveYouthData(mergedData);
                
                addActivity(`Imported ${importedData.length} records from CSV`);
                showNotification(`Successfully imported ${importedData.length} records!`, 'success');
                loadDataSummary();
            } else {
                alert('No valid data found in CSV file');
            }
        } catch (error) {
            console.error('Error importing CSV:', error);
            alert('Error importing CSV file');
        }
    };
    
    reader.readAsText(file);
    input.value = '';
}

/**
 * Parse CSV line handling quoted values
 * @param {string} line - CSV line
 * @returns {Array} Parsed values
 */
function parseCSVLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            values.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    
    values.push(current.trim());
    return values;
}

/**
 * Import youth data from JSON
 * @param {HTMLInputElement} input - File input element
 */
function importFromJSON(input) {
    const file = input.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (data.youthData && Array.isArray(data.youthData)) {
                if (confirm(`This will import ${data.youthData.length} youth records. Continue?`)) {
                    saveYouthData(data.youthData);
                    
                    if (data.events) {
                        saveEvents(data.events);
                    }
                    
                    addActivity(`Imported ${data.youthData.length} records from JSON`);
                    showNotification(`Successfully imported ${data.youthData.length} records!`, 'success');
                    loadDataSummary();
                }
            } else {
                alert('Invalid JSON format');
            }
        } catch (error) {
            console.error('Error importing JSON:', error);
            alert('Error importing JSON file');
        }
    };
    
    reader.readAsText(file);
    input.value = '';
}

// ==================== 
// Print Report
// ==================== 

/**
 * Generate and show print report
 */
function printReport() {
    const youthData = getYouthData();
    const stats = getStatistics();
    
    if (youthData.length === 0) {
        alert('No data to print');
        return;
    }
    
    const reportDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    let html = `
        <div class="print-report">
            <div class="text-center mb-4">
                <h3>Republic of the Philippines</h3>
                <h4>Barangay Youth Registry Report</h4>
                <p class="text-muted">Generated on ${reportDate}</p>
            </div>
            
            <div class="row mb-4">
                <div class="col-md-3 text-center">
                    <h2>${stats.total}</h2>
                    <p>Total Youth</p>
                </div>
                <div class="col-md-3 text-center">
                    <h2>${stats.male}</h2>
                    <p>Male</p>
                </div>
                <div class="col-md-3 text-center">
                    <h2>${stats.female}</h2>
                    <p>Female</p>
                </div>
                <div class="col-md-3 text-center">
                    <h2>${stats.active}</h2>
                    <p>Active</p>
                </div>
            </div>
            
            <table class="table table-bordered">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Youth ID</th>
                        <th>Name</th>
                        <th>Age</th>
                        <th>Gender</th>
                        <th>Barangay</th>
                        <th>Contact</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    youthData.forEach((youth, index) => {
        html += `
            <tr>
                <td>${index + 1}</td>
                <td>${youth.youth_id}</td>
                <td>${youth.first_name} ${youth.middle_name || ''} ${youth.last_name}</td>
                <td>${calculateAge(youth.birthdate)}</td>
                <td>${youth.gender}</td>
                <td>${youth.barangay}</td>
                <td>${youth.contact || 'N/A'}</td>
                <td>${youth.status}</td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
            
            <div class="mt-4 text-end">
                <p>Prepared by: _______________________</p>
                <p class="text-muted">Barangay Youth Coordinator</p>
            </div>
        </div>
    `;
    
    document.getElementById('printReportContent').innerHTML = html;
    
    const modal = new bootstrap.Modal(document.getElementById('printReportModal'));
    modal.show();
    
    addActivity('Generated print report');
}

// ==================== 
// Clear All Data
// ==================== 

/**
 * Clear all data
 */
function clearAllData() {
    if (confirm('WARNING: This will permanently delete ALL youth data, events, and activity logs. This action cannot be undone. Are you sure?')) {
        if (confirm('Are you absolutely sure? Type "DELETE" to confirm.')) {
            localStorage.removeItem('youth_registry');
            localStorage.removeItem('youth_registry_events');
            localStorage.removeItem('youth_registry_activity_log');
            
            showNotification('All data has been cleared', 'success');
            loadDataSummary();
        }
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
