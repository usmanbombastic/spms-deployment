/**
 * Smart Parking Management System
 * User Module - Handles user dashboard functionality
 * 
 * This module manages:
 * - Parking slot display and updates
 * - Vehicle entry form
 * - Vehicle exit functionality
 * - Real-time statistics
 */

// ==================== INITIALIZATION ====================

/**
 * Initialize the user dashboard when DOM is ready
 */
document.addEventListener('DOMContentLoaded', function() {
    initUserDashboard();
});

/**
 * Main initialization function
 */
function initUserDashboard() {
    updateStats();
    renderParkingGrid();
    populateSlotDropdown();
    renderParkedVehicles();
    updateEntryTime();
    setupFormHandler();
    
    // Update entry time every second
    setInterval(updateEntryTime, 1000);
}

// ==================== STATISTICS ====================

/**
 * Update the statistics cards with current data
 */
function updateStats() {
    const stats = StorageManager.getStats();
    
    document.getElementById('totalSlots').textContent = stats.totalSlots;
    document.getElementById('availableSlots').textContent = stats.availableSlots;
    document.getElementById('occupiedSlots').textContent = stats.occupiedSlots;
}

// ==================== PARKING GRID ====================

/**
 * Render the parking grid with all slots
 */
function renderParkingGrid() {
    const grid = document.getElementById('parkingGrid');
    const slots = StorageManager.getSlots();
    
    grid.innerHTML = '';
    
    slots.forEach(slot => {
        const slotElement = createSlotElement(slot);
        grid.appendChild(slotElement);
    });
}

/**
 * Create a parking slot element
 * @param {Object} slot - Slot object
 * @returns {HTMLElement} Slot element
 */
function createSlotElement(slot) {
    const div = document.createElement('div');
    div.className = `parking-slot ${slot.isOccupied ? 'occupied' : 'available'}`;
    div.setAttribute('data-slot-id', slot.id);
    
    div.innerHTML = `
        <span class="slot-icon">${slot.isOccupied ? '🚗' : '✅'}</span>
        <span class="slot-name">${slot.name}</span>
    `;
    
    // Add click handler for available slots
    if (!slot.isOccupied) {
        div.onclick = function() {
            selectSlot(slot.id);
        };
    } else {
        div.onclick = function() {
            showOccupiedSlotInfo(slot);
        };
    }
    
    return div;
}

/**
 * Select a slot from the grid
 * @param {number} slotId - Slot ID to select
 */
function selectSlot(slotId) {
    const dropdown = document.getElementById('slotSelect');
    dropdown.value = slotId;
    
    // Scroll to form
    document.getElementById('entryFormSection').scrollIntoView({ 
        behavior: 'smooth' 
    });
    
    // Focus on vehicle number field
    document.getElementById('vehicleNumber').focus();
    
    showAlert('Slot selected! Fill in your vehicle details.', 'info');
}

/**
 * Show info about occupied slot
 * @param {Object} slot - Slot object
 */
function showOccupiedSlotInfo(slot) {
    const vehicles = StorageManager.getVehicles();
    const vehicle = vehicles.find(v => v.slotId === slot.id);
    
    if (vehicle) {
        showAlert(
            `${slot.name} is occupied by ${vehicle.vehicleNumber} (${vehicle.ownerName})`,
            'warning'
        );
    }
}

// ==================== SLOT DROPDOWN ====================

/**
 * Populate the slot selection dropdown with available slots
 */
function populateSlotDropdown() {
    const dropdown = document.getElementById('slotSelect');
    const availableSlots = StorageManager.getAvailableSlots();
    
    // Clear existing options except the first one
    dropdown.innerHTML = '<option value="">-- Select Available Slot --</option>';
    
    if (availableSlots.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'No slots available';
        option.disabled = true;
        dropdown.appendChild(option);
    } else {
        availableSlots.forEach(slot => {
            const option = document.createElement('option');
            option.value = slot.id;
            option.textContent = slot.name;
            dropdown.appendChild(option);
        });
    }
}

// ==================== ENTRY TIME ====================

/**
 * Update the entry time field with current time
 */
function updateEntryTime() {
    const timeField = document.getElementById('entryTime');
    const now = new Date();
    timeField.value = now.toLocaleString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// ==================== VEHICLE ENTRY FORM ====================

/**
 * Set up the vehicle entry form handler
 */
function setupFormHandler() {
    const form = document.getElementById('vehicleEntryForm');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        handleVehicleEntry();
    });
}

/**
 * Handle vehicle entry form submission
 */
function handleVehicleEntry() {
    const vehicleNumber = document.getElementById('vehicleNumber').value.trim();
    const ownerName = document.getElementById('ownerName').value.trim();
    const slotId = parseInt(document.getElementById('slotSelect').value);
    
    // Validate inputs
    if (!vehicleNumber || !ownerName || !slotId) {
        showAlert('Please fill in all required fields.', 'error');
        return;
    }
    
    // Check if vehicle is already parked
    const existingVehicle = StorageManager.getVehicleByNumber(vehicleNumber);
    if (existingVehicle) {
        showAlert(`Vehicle ${vehicleNumber} is already parked in ${existingVehicle.slotName}.`, 'error');
        return;
    }
    
    // Park the vehicle
    const vehicle = StorageManager.parkVehicle({
        vehicleNumber,
        ownerName,
        slotId
    });
    
    if (vehicle) {
        showAlert(`Vehicle ${vehicleNumber} parked successfully in ${vehicle.slotName}!`, 'success');
        
        // Reset form
        document.getElementById('vehicleEntryForm').reset();
        
        // Refresh UI
        refreshDashboard();
    } else {
        showAlert('Failed to park vehicle. Slot may no longer be available.', 'error');
        refreshDashboard();
    }
}

// ==================== PARKED VEHICLES LIST ====================

/**
 * Render the list of currently parked vehicles
 */
function renderParkedVehicles() {
    const container = document.getElementById('parkedVehiclesList');
    const vehicles = StorageManager.getVehicles();
    
    if (vehicles.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🚗</div>
                <h3>No Vehicles Parked</h3>
                <p>Park your first vehicle using the form above.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    
    vehicles.forEach(vehicle => {
        const card = createVehicleCard(vehicle);
        container.appendChild(card);
    });
}

/**
 * Create a vehicle card element
 * @param {Object} vehicle - Vehicle object
 * @returns {HTMLElement} Vehicle card element
 */
function createVehicleCard(vehicle) {
    const div = document.createElement('div');
    div.className = 'vehicle-card';
    
    const entryTime = StorageManager.formatDate(vehicle.entryTime);
    
    div.innerHTML = `
        <div class="vehicle-info">
            <div class="vehicle-icon">🚙</div>
            <div class="vehicle-details">
                <h4>${vehicle.vehicleNumber}</h4>
                <p>${vehicle.ownerName} | ${vehicle.slotName}</p>
                <p style="font-size: 0.8rem;">Entry: ${entryTime}</p>
            </div>
        </div>
        <button class="btn btn-danger btn-sm" onclick="openExitModal('${vehicle.id}')">
            Exit Vehicle
        </button>
    `;
    
    return div;
}

// ==================== EXIT VEHICLE MODAL ====================

let currentExitVehicleId = null;

/**
 * Open the exit vehicle modal
 * @param {string} vehicleId - Vehicle ID to exit
 */
function openExitModal(vehicleId) {
    const vehicles = StorageManager.getVehicles();
    const vehicle = vehicles.find(v => v.id === vehicleId);
    
    if (!vehicle) {
        showAlert('Vehicle not found.', 'error');
        return;
    }
    
    currentExitVehicleId = vehicleId;
    
    const detailsDiv = document.getElementById('exitVehicleDetails');
    const entryTime = StorageManager.formatDate(vehicle.entryTime);
    
    detailsDiv.innerHTML = `
        <p><strong>Vehicle:</strong> ${vehicle.vehicleNumber}</p>
        <p><strong>Owner:</strong> ${vehicle.ownerName}</p>
        <p><strong>Slot:</strong> ${vehicle.slotName}</p>
        <p><strong>Entry Time:</strong> ${entryTime}</p>
    `;
    
    // Set up confirm button
    document.getElementById('confirmExitBtn').onclick = confirmExit;
    
    // Show modal
    document.getElementById('exitModal').classList.add('active');
}

/**
 * Close the exit vehicle modal
 */
function closeExitModal() {
    document.getElementById('exitModal').classList.remove('active');
    currentExitVehicleId = null;
}

/**
 * Confirm vehicle exit
 */
function confirmExit() {
    if (!currentExitVehicleId) return;
    
    const result = StorageManager.exitVehicle(currentExitVehicleId);
    
    if (result) {
        closeExitModal();
        showAlert(`Vehicle ${result.vehicleNumber} exited successfully! Duration: ${result.duration}`, 'success');
        refreshDashboard();
    } else {
        showAlert('Failed to exit vehicle.', 'error');
    }
}

// ==================== UI REFRESH ====================

/**
 * Refresh all dashboard components
 */
function refreshDashboard() {
    updateStats();
    renderParkingGrid();
    populateSlotDropdown();
    renderParkedVehicles();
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
