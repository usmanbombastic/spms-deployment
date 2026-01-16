/**
 * Smart Parking Management System
 * Admin Module - Handles admin dashboard functionality
 * 
 * This module manages:
 * - Admin authentication
 * - Slot management (add, edit, delete)
 * - Vehicle monitoring
 * - System logs
 * - Settings and system reset
 */

// ==================== INITIALIZATION ====================

/**
 * Initialize the admin dashboard when DOM is ready
 */
document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    setupLoginForm();
    setupAddSlotForm();
});

/**
 * Check if admin is already logged in
 */
function checkLoginStatus() {
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn') === 'true';
    
    if (isLoggedIn) {
        showDashboard();
    } else {
        showLoginForm();
    }
}

// ==================== AUTHENTICATION ====================

/**
 * Set up the login form handler
 */
function setupLoginForm() {
    const form = document.getElementById('loginForm');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        handleLogin();
    });
}

/**
 * Handle login form submission
 */
function handleLogin() {
    const username = document.getElementById('adminUsername').value.trim();
    const password = document.getElementById('adminPassword').value;
    
    const errorDiv = document.getElementById('loginError');
    
    if (StorageManager.validateAdmin(username, password)) {
        sessionStorage.setItem('adminLoggedIn', 'true');
        errorDiv.classList.remove('show');
        showDashboard();
        showAlert('Login successful! Welcome, Admin.', 'success');
    } else {
        errorDiv.classList.add('show');
    }
}

/**
 * Logout the admin
 */
function logout() {
    sessionStorage.removeItem('adminLoggedIn');
    showLoginForm();
    showAlert('You have been logged out.', 'info');
}

/**
 * Show the login form
 */
function showLoginForm() {
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('adminDashboard').style.display = 'none';
}

/**
 * Show the admin dashboard
 */
function showDashboard() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    
    // Initialize dashboard data
    updateAdminStats();
    renderSlotManagement();
    renderVehiclesTable();
    renderLogsTable();
}

// ==================== STATISTICS ====================

/**
 * Update the admin statistics cards
 */
function updateAdminStats() {
    const stats = StorageManager.getStats();
    
    document.getElementById('adminTotalSlots').textContent = stats.totalSlots;
    document.getElementById('adminAvailableSlots').textContent = stats.availableSlots;
    document.getElementById('adminOccupiedSlots').textContent = stats.occupiedSlots;
}

// ==================== TABS ====================

/**
 * Switch between tabs
 * @param {string} tabName - Name of the tab to show
 */
function switchTab(tabName) {
    // Update tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Update tab content
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => content.classList.remove('active'));
    
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    // Refresh data for the active tab
    if (tabName === 'vehicles') {
        renderVehiclesTable();
    } else if (tabName === 'logs') {
        renderLogsTable();
    } else if (tabName === 'slots') {
        renderSlotManagement();
    }
}

// ==================== SLOT MANAGEMENT ====================

/**
 * Set up the add slot form handler
 */
function setupAddSlotForm() {
    const form = document.getElementById('addSlotForm');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        handleAddSlot();
    });
}

/**
 * Handle adding a new slot
 */
function handleAddSlot() {
    const nameInput = document.getElementById('newSlotName');
    const name = nameInput.value.trim();
    
    const newSlot = StorageManager.addSlot(name || null);
    
    showAlert(`Slot "${newSlot.name}" added successfully!`, 'success');
    nameInput.value = '';
    
    refreshAdminDashboard();
}

/**
 * Render the slot management list
 */
function renderSlotManagement() {
    const container = document.getElementById('slotManagement');
    const slots = StorageManager.getSlots();
    
    if (slots.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🅿️</div>
                <h3>No Slots Created</h3>
                <p>Add your first parking slot using the form above.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    
    slots.forEach(slot => {
        const slotItem = document.createElement('div');
        slotItem.className = 'slot-item';
        
        slotItem.innerHTML = `
            <div class="slot-info">
                <span class="slot-status ${slot.isOccupied ? 'occupied' : 'available'}"></span>
                <span><strong>${slot.name}</strong> (ID: ${slot.id})</span>
                <span style="color: var(--text-secondary); margin-left: 0.5rem;">
                    ${slot.isOccupied ? '🚗 Occupied' : '✅ Available'}
                </span>
            </div>
            <div class="slot-actions">
                <button class="btn btn-outline btn-sm" onclick="openEditModal(${slot.id})">
                    ✏️ Edit
                </button>
                <button class="btn btn-danger btn-sm" onclick="confirmDeleteSlot(${slot.id})" 
                    ${slot.isOccupied ? 'disabled title="Cannot delete occupied slot"' : ''}>
                    🗑️ Delete
                </button>
            </div>
        `;
        
        container.appendChild(slotItem);
    });
}

/**
 * Open the edit slot modal
 * @param {number} slotId - Slot ID to edit
 */
function openEditModal(slotId) {
    const slot = StorageManager.getSlotById(slotId);
    
    if (!slot) {
        showAlert('Slot not found.', 'error');
        return;
    }
    
    document.getElementById('editSlotId').value = slotId;
    document.getElementById('editSlotName').value = slot.name;
    
    document.getElementById('editSlotModal').classList.add('active');
}

/**
 * Close the edit slot modal
 */
function closeEditModal() {
    document.getElementById('editSlotModal').classList.remove('active');
}

/**
 * Save slot edit changes
 */
function saveSlotEdit() {
    const slotId = parseInt(document.getElementById('editSlotId').value);
    const newName = document.getElementById('editSlotName').value.trim();
    
    if (!newName) {
        showAlert('Please enter a slot name.', 'error');
        return;
    }
    
    StorageManager.editSlotName(slotId, newName);
    closeEditModal();
    showAlert('Slot updated successfully!', 'success');
    refreshAdminDashboard();
}

/**
 * Confirm and delete a slot
 * @param {number} slotId - Slot ID to delete
 */
function confirmDeleteSlot(slotId) {
    const slot = StorageManager.getSlotById(slotId);
    
    if (!slot) return;
    
    showConfirmModal(
        'Delete Slot',
        `Are you sure you want to delete "${slot.name}"? This action cannot be undone.`,
        function() {
            const success = StorageManager.deleteSlot(slotId);
            
            if (success) {
                showAlert('Slot deleted successfully!', 'success');
                refreshAdminDashboard();
            } else {
                showAlert('Cannot delete an occupied slot.', 'error');
            }
            
            closeConfirmModal();
        }
    );
}

// ==================== VEHICLES TABLE ====================

/**
 * Render the vehicles table
 */
function renderVehiclesTable() {
    const tbody = document.getElementById('vehiclesTableBody');
    const noVehiclesMsg = document.getElementById('noVehiclesMessage');
    const table = document.getElementById('vehiclesTable');
    
    const vehicles = StorageManager.getVehicles();
    
    if (vehicles.length === 0) {
        table.style.display = 'none';
        noVehiclesMsg.style.display = 'block';
        return;
    }
    
    table.style.display = 'table';
    noVehiclesMsg.style.display = 'none';
    
    tbody.innerHTML = '';
    
    vehicles.forEach(vehicle => {
        const row = document.createElement('tr');
        const entryTime = StorageManager.formatDate(vehicle.entryTime);
        const duration = StorageManager.calculateDuration(
            new Date(vehicle.entryTime),
            new Date()
        );
        
        row.innerHTML = `
            <td><strong>${vehicle.vehicleNumber}</strong></td>
            <td>${vehicle.ownerName}</td>
            <td>${vehicle.slotName}</td>
            <td>${entryTime}</td>
            <td><span class="status-badge active">${duration}</span></td>
            <td>
                <button class="btn btn-danger btn-sm" onclick="adminExitVehicle('${vehicle.id}')">
                    Exit
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

/**
 * Exit a vehicle from admin panel
 * @param {string} vehicleId - Vehicle ID to exit
 */
function adminExitVehicle(vehicleId) {
    const vehicles = StorageManager.getVehicles();
    const vehicle = vehicles.find(v => v.id === vehicleId);
    
    if (!vehicle) return;
    
    showConfirmModal(
        'Exit Vehicle',
        `Are you sure you want to exit vehicle ${vehicle.vehicleNumber}?`,
        function() {
            const result = StorageManager.exitVehicle(vehicleId);
            
            if (result) {
                showAlert(`Vehicle ${result.vehicleNumber} exited. Duration: ${result.duration}`, 'success');
                refreshAdminDashboard();
            } else {
                showAlert('Failed to exit vehicle.', 'error');
            }
            
            closeConfirmModal();
        }
    );
}

// ==================== LOGS TABLE ====================

/**
 * Render the system logs table
 */
function renderLogsTable() {
    const tbody = document.getElementById('logsTableBody');
    const noLogsMsg = document.getElementById('noLogsMessage');
    const table = document.getElementById('logsTable');
    
    const logs = StorageManager.getLogs();
    
    if (logs.length === 0) {
        table.style.display = 'none';
        noLogsMsg.style.display = 'block';
        return;
    }
    
    table.style.display = 'table';
    noLogsMsg.style.display = 'none';
    
    tbody.innerHTML = '';
    
    logs.forEach(log => {
        const row = document.createElement('tr');
        const timestamp = StorageManager.formatDate(log.timestamp);
        
        row.innerHTML = `
            <td>${timestamp}</td>
            <td><strong>${log.action}</strong></td>
            <td>${log.details}</td>
        `;
        
        tbody.appendChild(row);
    });
}

/**
 * Clear all system logs
 */
function clearLogs() {
    showConfirmModal(
        'Clear Logs',
        'Are you sure you want to clear all system logs? This cannot be undone.',
        function() {
            StorageManager.clearLogs();
            showAlert('System logs cleared.', 'success');
            renderLogsTable();
            closeConfirmModal();
        }
    );
}

// ==================== SETTINGS ====================

/**
 * Clear all parking history
 */
function clearAllHistory() {
    showConfirmModal(
        'Clear History',
        'Are you sure you want to clear all parking history? This cannot be undone.',
        function() {
            StorageManager.clearHistory();
            showAlert('Parking history cleared.', 'success');
            closeConfirmModal();
        }
    );
}

/**
 * Reset all system data
 */
function resetSystem() {
    showConfirmModal(
        'Reset System',
        'WARNING: This will reset ALL system data including slots, vehicles, history, and logs. This action cannot be undone. Are you absolutely sure?',
        function() {
            StorageManager.resetSystem();
            showAlert('System has been reset to default values.', 'success');
            refreshAdminDashboard();
            closeConfirmModal();
        }
    );
}

// ==================== CONFIRM MODAL ====================

let confirmCallback = null;

/**
 * Show the confirm modal
 * @param {string} title - Modal title
 * @param {string} message - Confirmation message
 * @param {Function} callback - Function to call on confirm
 */
function showConfirmModal(title, message, callback) {
    document.getElementById('confirmModalTitle').textContent = title;
    document.getElementById('confirmModalMessage').textContent = message;
    confirmCallback = callback;
    
    document.getElementById('confirmModalBtn').onclick = callback;
    document.getElementById('confirmModal').classList.add('active');
}

/**
 * Close the confirm modal
 */
function closeConfirmModal() {
    document.getElementById('confirmModal').classList.remove('active');
    confirmCallback = null;
}

// ==================== UI REFRESH ====================

/**
 * Refresh all admin dashboard components
 */
function refreshAdminDashboard() {
    updateAdminStats();
    renderSlotManagement();
    renderVehiclesTable();
    renderLogsTable();
}

// ==================== ALERTS ====================

/**
 * Show an alert message
 * @param {string} message - Alert message
 * @param {string} type - Alert type (success, error, warning, info)
 */
function showAlert(message, type) {
    const container = document.getElementById('alertContainer');
    
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <span>${icons[type] || 'ℹ️'}</span>
        <span>${message}</span>
    `;
    
    container.appendChild(alert);
    
    // Remove alert after 4 seconds
    setTimeout(() => {
        alert.style.opacity = '0';
        alert.style.transform = 'translateX(100%)';
        alert.style.transition = 'all 0.3s ease';
        setTimeout(() => alert.remove(), 300);
    }, 4000);
}
