/**
 * Barangay Youth Registry and Tracking System
 * Youth Registry Module
 * 
 * This file handles:
 * - Youth table display with advanced filters
 * - Pagination
 * - Edit/Delete/View actions
 * - Profile modal
 * - ID card printing
 * - Modal confirmations
 */

// ==================== 
// Configuration
// ==================== 
const ITEMS_PER_PAGE = 5;
let currentPage = 1;
let deleteTargetId = null;
let currentProfileId = null;

// ==================== 
// Initialize Youth Registry
// ==================== 
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the youth registry page
    if (!document.getElementById('youthTableBody')) {
        return;
    }

    // Load youth table
    loadYouthTable();
    
    // Initialize delete modal
    initDeleteModal();
    
    // Initialize filters
    initFilters();
});

// ==================== 
// Advanced Filters
// ==================== 

/**
 * Initialize filter event listeners
 */
function initFilters() {
    const filterIds = ['filterBarangay', 'filterGender', 'filterStatus', 'filterAge'];
    
    filterIds.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('change', applyFilters);
        }
    });
}

/**
 * Apply all filters
 */
function applyFilters() {
    currentPage = 1;
    
    const barangay = document.getElementById('filterBarangay')?.value || '';
    const gender = document.getElementById('filterGender')?.value || '';
    const status = document.getElementById('filterStatus')?.value || '';
    const ageRange = document.getElementById('filterAge')?.value || '';
    const searchQuery = document.getElementById('searchInput')?.value || '';
    
    let filteredData = getYouthData();
    
    // Apply search
    if (searchQuery) {
        filteredData = searchYouth(searchQuery);
    }
    
    // Apply barangay filter
    if (barangay) {
        filteredData = filteredData.filter(y => y.barangay === barangay);
    }
    
    // Apply gender filter
    if (gender) {
        filteredData = filteredData.filter(y => y.gender === gender);
    }
    
    // Apply status filter
    if (status) {
        filteredData = filteredData.filter(y => y.status === status);
    }
    
    // Apply age filter
    if (ageRange) {
        filteredData = filteredData.filter(y => {
            const age = calculateAge(y.birthdate);
            switch (ageRange) {
                case '15-17': return age >= 15 && age <= 17;
                case '18-21': return age >= 18 && age <= 21;
                case '22-25': return age >= 22 && age <= 25;
                case '26-30': return age >= 26 && age <= 30;
                case '30+': return age > 30;
                default: return true;
            }
        });
    }
    
    loadYouthTable(filteredData);
}

/**
 * Clear all filters
 */
function clearFilters() {
    document.getElementById('filterBarangay').value = '';
    document.getElementById('filterGender').value = '';
    document.getElementById('filterStatus').value = '';
    document.getElementById('filterAge').value = '';
    document.getElementById('searchInput').value = '';
    
    currentPage = 1;
    loadYouthTable();
}

// ==================== 
// Youth Table Display
// ==================== 

/**
 * Load and display youth table
 * @param {Array} data - Optional data to display (for search/filter results)
 */
function loadYouthTable(data = null) {
    const youthData = data || getYouthData();
    const tableBody = document.getElementById('youthTableBody');
    const emptyState = document.getElementById('emptyState');
    const recordCount = document.getElementById('recordCount');
    
    if (!tableBody) return;
    
    // Update record count
    if (recordCount) {
        recordCount.textContent = `${youthData.length} record${youthData.length !== 1 ? 's' : ''}`;
    }
    
    // Show empty state if no data
    if (youthData.length === 0) {
        tableBody.innerHTML = '';
        if (emptyState) {
            emptyState.classList.remove('d-none');
        }
        updatePagination(0);
        return;
    }
    
    // Hide empty state
    if (emptyState) {
        emptyState.classList.add('d-none');
    }
    
    // Calculate pagination
    const totalPages = Math.ceil(youthData.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const paginatedData = youthData.slice(startIndex, endIndex);
    
    // Generate table rows
    tableBody.innerHTML = paginatedData.map(youth => `
        <tr data-aos="fade-in" data-aos-duration="300">
            <td><strong class="text-primary">${youth.youth_id}</strong></td>
            <td>
                <div class="d-flex align-items-center">
                    <div class="avatar-circle me-2" style="
                        width: 35px; 
                        height: 35px; 
                        border-radius: 50%; 
                        background: ${youth.gender === 'Male' ? 'linear-gradient(135deg, #4e73df, #224abe)' : 'linear-gradient(135deg, #e83e8c, #be2b6e)'};
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: white;
                        font-weight: 600;
                        font-size: 0.875rem;
                    ">
                        ${youth.first_name.charAt(0)}${youth.last_name.charAt(0)}
                    </div>
                    <div>
                        <div class="fw-semibold">${youth.first_name} ${youth.middle_name || ''} ${youth.last_name}</div>
                        <small class="text-muted">${calculateAge(youth.birthdate)} years old</small>
                    </div>
                </div>
            </td>
            <td>
                <span class="badge" style="
                    background: ${youth.gender === 'Male' ? 'rgba(78, 115, 223, 0.1)' : 'rgba(232, 62, 140, 0.1)'};
                    color: ${youth.gender === 'Male' ? '#4e73df' : '#e83e8c'};
                    padding: 0.375rem 0.75rem;
                    border-radius: 20px;
                    font-size: 0.75rem;
                    font-weight: 600;
                ">
                    <i class="fas fa-${youth.gender === 'Male' ? 'male' : 'female'} me-1"></i>
                    ${youth.gender}
                </span>
            </td>
            <td><i class="fas fa-map-marker-alt text-muted me-1"></i>${youth.barangay}</td>
            <td>
                ${youth.contact ? `<i class="fas fa-phone text-muted me-1"></i>${youth.contact}` : '<span class="text-muted">N/A</span>'}
            </td>
            <td>
                <span class="badge badge-status badge-${youth.status.toLowerCase()}">
                    <i class="fas fa-${youth.status === 'Active' ? 'check' : 'times'}-circle me-1"></i>
                    ${youth.status}
                </span>
            </td>
            <td>
                <button class="btn-action btn-view" onclick="viewProfile('${youth.youth_id}')" title="View">
                    <i class="fas fa-eye"></i>
                </button>
                <a href="edit-youth.html?id=${youth.youth_id}" class="btn-action btn-edit" title="Edit">
                    <i class="fas fa-edit"></i>
                </a>
                <button class="btn-action btn-delete" onclick="confirmDelete('${youth.youth_id}')" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
    
    // Update pagination
    updatePagination(totalPages);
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
        // Show first page, last page, and pages around current page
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
    const youthData = getYouthData();
    const totalPages = Math.ceil(youthData.length / ITEMS_PER_PAGE);
    
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    loadYouthTable();
    
    // Scroll to top of table
    const tableCard = document.querySelector('.table-card');
    if (tableCard) {
        tableCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// ==================== 
// Profile View
// ==================== 

/**
 * View youth profile
 * @param {string} youthId - Youth ID
 */
function viewProfile(youthId) {
    const youth = getYouthById(youthId);
    if (!youth) return;
    
    currentProfileId = youthId;
    
    // Populate profile modal
    document.getElementById('profileAvatar').textContent = `${youth.first_name.charAt(0)}${youth.last_name.charAt(0)}`;
    document.getElementById('profileName').textContent = `${youth.first_name} ${youth.middle_name || ''} ${youth.last_name}`;
    document.getElementById('profileId').textContent = youth.youth_id;
    document.getElementById('profileAge').textContent = `${calculateAge(youth.birthdate)} years old`;
    document.getElementById('profileGender').textContent = youth.gender;
    document.getElementById('profileBirthdate').textContent = new Date(youth.birthdate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    document.getElementById('profileAddress').textContent = youth.address;
    document.getElementById('profileBarangay').textContent = youth.barangay;
    document.getElementById('profileContact').textContent = youth.contact || 'N/A';
    document.getElementById('profileEmail').textContent = youth.email || 'N/A';
    document.getElementById('profileStatus').innerHTML = `<span class="badge badge-status badge-${youth.status.toLowerCase()}">${youth.status}</span>`;
    document.getElementById('profileEditBtn').href = `edit-youth.html?id=${youthId}`;
    
    // Setup print ID card button
    document.getElementById('printIdCardBtn').onclick = function() {
        showIdCard(youth);
    };
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('profileModal'));
    modal.show();
}

// ==================== 
// ID Card
// ==================== 

/**
 * Show ID card modal
 * @param {Object} youth - Youth data
 */
function showIdCard(youth) {
    // Close profile modal
    const profileModal = bootstrap.Modal.getInstance(document.getElementById('profileModal'));
    if (profileModal) {
        profileModal.hide();
    }
    
    // Populate ID card
    document.getElementById('idCardPhoto').textContent = `${youth.first_name.charAt(0)}${youth.last_name.charAt(0)}`;
    document.getElementById('idCardName').textContent = `${youth.first_name} ${youth.last_name}`;
    document.getElementById('idCardBarangay').textContent = youth.barangay;
    document.getElementById('idCardDob').textContent = `DOB: ${new Date(youth.birthdate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    document.getElementById('idCardId').textContent = youth.youth_id;
    
    // Show ID card modal
    setTimeout(() => {
        const modal = new bootstrap.Modal(document.getElementById('idCardModal'));
        modal.show();
    }, 300);
}

/**
 * Print ID card
 */
function printIdCard() {
    const idCard = document.getElementById('idCard');
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Youth ID Card</title>
            <style>
                body {
                    margin: 0;
                    padding: 20px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 100vh;
                    background: #f5f5f5;
                }
                .id-card {
                    width: 320px;
                    height: 200px;
                    background: linear-gradient(135deg, #4e73df, #224abe);
                    border-radius: 16px;
                    padding: 1.5rem;
                    color: white;
                    position: relative;
                    overflow: hidden;
                    font-family: Arial, sans-serif;
                }
                .id-card::before {
                    content: '';
                    position: absolute;
                    top: -50%;
                    right: -50%;
                    width: 100%;
                    height: 100%;
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 50%;
                }
                .id-card-header {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 1rem;
                }
                .id-card-header span {
                    font-weight: 600;
                    font-size: 0.875rem;
                }
                .id-card-body {
                    display: flex;
                    gap: 1rem;
                }
                .id-card-photo {
                    width: 80px;
                    height: 80px;
                    border-radius: 50%;
                    background: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #4e73df;
                    font-size: 2rem;
                    font-weight: 700;
                    flex-shrink: 0;
                }
                .id-card-info {
                    flex: 1;
                }
                .id-card-info h5 {
                    margin: 0 0 0.25rem;
                    font-size: 1rem;
                }
                .id-card-info p {
                    margin: 0;
                    font-size: 0.75rem;
                    opacity: 0.9;
                }
                .id-card-id {
                    position: absolute;
                    bottom: 1rem;
                    right: 1.5rem;
                    font-size: 0.75rem;
                    opacity: 0.8;
                }
            </style>
        </head>
        <body>
            ${idCard.outerHTML}
            <script>
                window.onload = function() {
                    window.print();
                    window.close();
                };
            </script>
        </body>
        </html>
    `);
    
    printWindow.document.close();
}

// ==================== 
// Delete Functionality
// ==================== 

/**
 * Initialize delete modal
 */
function initDeleteModal() {
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', function() {
            if (deleteTargetId) {
                performDelete(deleteTargetId);
            }
        });
    }
}

/**
 * Show delete confirmation modal
 * @param {string} youthId - Youth ID to delete
 */
function confirmDelete(youthId) {
    deleteTargetId = youthId;
    
    // Show modal using Bootstrap
    const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
    deleteModal.show();
}

/**
 * Perform delete operation
 * @param {string} youthId - Youth ID to delete
 */
function performDelete(youthId) {
    const result = deleteYouth(youthId);
    
    if (result.success) {
        // Hide modal
        const deleteModal = bootstrap.Modal.getInstance(document.getElementById('deleteModal'));
        deleteModal.hide();
        
        // Reset target
        deleteTargetId = null;
        
        // Reload table
        loadYouthTable();
        
        // Show success message
        showNotification('Youth record deleted successfully!', 'success');
    } else {
        showNotification(result.message, 'danger');
    }
}

// ==================== 
// Notification System
// ==================== 

/**
 * Show notification toast
 * @param {string} message - Notification message
 * @param {string} type - Notification type (success, danger, warning, info)
 */
function showNotification(message, type = 'success') {
    // Create notification element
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
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// ==================== 
// Edit Youth Page Loader
// ==================== 

/**
 * Load youth data for edit page
 */
function loadEditYouthPage() {
    // Check if we're on the edit page
    const editForm = document.getElementById('editYouthForm');
    if (!editForm) return;
    
    // Get youth ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const youthId = urlParams.get('id');
    
    if (!youthId) {
        showNotification('No youth ID provided', 'danger');
        setTimeout(() => {
            window.location.href = 'youth.html';
        }, 2000);
        return;
    }
    
    // Get youth data
    const youth = getYouthById(youthId);
    
    if (!youth) {
        showNotification('Youth record not found', 'danger');
        setTimeout(() => {
            window.location.href = 'youth.html';
        }, 2000);
        return;
    }
    
    // Populate form fields
    document.getElementById('youthIndex').value = getYouthIndexById(youthId);
    document.getElementById('youthId').value = youth.youth_id;
    document.getElementById('firstName').value = youth.first_name;
    document.getElementById('middleName').value = youth.middle_name || '';
    document.getElementById('lastName').value = youth.last_name;
    document.getElementById('birthdate').value = youth.birthdate;
    document.getElementById('gender').value = youth.gender;
    document.getElementById('address').value = youth.address;
    document.getElementById('barangay').value = youth.barangay;
    document.getElementById('contact').value = youth.contact || '';
    document.getElementById('email').value = youth.email || '';
    document.getElementById('status').value = youth.status;
    
    // Calculate and display age
    document.getElementById('age').value = calculateAge(youth.birthdate);
    
    // Add birthdate change listener for age calculation
    document.getElementById('birthdate').addEventListener('change', function() {
        document.getElementById('age').value = calculateAge(this.value);
    });
    
    // Handle form submission
    editForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const updatedData = {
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
        
        // Update youth record
        const result = updateYouth(youthId, updatedData);
        
        if (result.success) {
            showAlert('successAlert', result.message);
            
            // Redirect after delay
            setTimeout(() => {
                window.location.href = 'youth.html';
            }, 1500);
        } else {
            showAlert('errorAlert', result.message, 'danger');
        }
    });
}

// Initialize edit page if applicable
document.addEventListener('DOMContentLoaded', function() {
    loadEditYouthPage();
});
