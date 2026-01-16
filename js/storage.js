/**
 * Smart Parking Management System
 * Storage Module - Handles all LocalStorage operations
 * 
 * This module manages:
 * - Parking slots data
 * - Vehicle records
 * - Parking history/logs
 * - Admin credentials
 */

const StorageManager = {
    
    // Storage Keys
    KEYS: {
        SLOTS: 'parking_slots',
        VEHICLES: 'parked_vehicles',
        HISTORY: 'parking_history',
        ADMIN: 'admin_credentials',
        LOGS: 'system_logs'
    },

    /**
     * Initialize the storage with default data if empty
     * Creates default parking slots and admin credentials
     */
    init: function() {
        // Initialize parking slots if not exists
        if (!localStorage.getItem(this.KEYS.SLOTS)) {
            const defaultSlots = this.createDefaultSlots(12);
            this.saveSlots(defaultSlots);
        }

        // Initialize admin credentials if not exists
        if (!localStorage.getItem(this.KEYS.ADMIN)) {
            const defaultAdmin = {
                username: 'admin',
                password: 'admin123'
            };
            localStorage.setItem(this.KEYS.ADMIN, JSON.stringify(defaultAdmin));
        }

        // Initialize empty arrays for vehicles and history if not exists
        if (!localStorage.getItem(this.KEYS.VEHICLES)) {
            localStorage.setItem(this.KEYS.VEHICLES, JSON.stringify([]));
        }

        if (!localStorage.getItem(this.KEYS.HISTORY)) {
            localStorage.setItem(this.KEYS.HISTORY, JSON.stringify([]));
        }

        if (!localStorage.getItem(this.KEYS.LOGS)) {
            localStorage.setItem(this.KEYS.LOGS, JSON.stringify([]));
        }

        // Add some demo data for demonstration purposes
        this.addDemoDataIfEmpty();
    },

    /**
     * Create default parking slots
     * @param {number} count - Number of slots to create
     * @returns {Array} Array of slot objects
     */
    createDefaultSlots: function(count) {
        const slots = [];
        for (let i = 1; i <= count; i++) {
            slots.push({
                id: i,
                name: `Slot ${String(i).padStart(2, '0')}`,
                isOccupied: false,
                vehicleId: null
            });
        }
        return slots;
    },

    /**
     * Add demo data for demonstration purposes
     */
    addDemoDataIfEmpty: function() {
        const history = this.getHistory();
        if (history.length === 0) {
            // Add some sample history entries
            const demoHistory = [
                {
                    id: 'DEMO001',
                    vehicleNumber: 'ABC-1234',
                    ownerName: 'John Smith',
                    slotId: 1,
                    slotName: 'Slot 01',
                    entryTime: new Date(Date.now() - 86400000).toISOString(),
                    exitTime: new Date(Date.now() - 82800000).toISOString(),
                    duration: '1 hour',
                    status: 'completed'
                },
                {
                    id: 'DEMO002',
                    vehicleNumber: 'XYZ-5678',
                    ownerName: 'Jane Doe',
                    slotId: 3,
                    slotName: 'Slot 03',
                    entryTime: new Date(Date.now() - 43200000).toISOString(),
                    exitTime: new Date(Date.now() - 39600000).toISOString(),
                    duration: '1 hour',
                    status: 'completed'
                }
            ];
            localStorage.setItem(this.KEYS.HISTORY, JSON.stringify(demoHistory));

            // Add demo log entries
            const demoLogs = [
                {
                    id: 'LOG001',
                    action: 'Vehicle Entry',
                    details: 'Vehicle ABC-1234 parked in Slot 01',
                    timestamp: new Date(Date.now() - 86400000).toISOString()
                },
                {
                    id: 'LOG002',
                    action: 'Vehicle Exit',
                    details: 'Vehicle ABC-1234 exited from Slot 01',
                    timestamp: new Date(Date.now() - 82800000).toISOString()
                }
            ];
            localStorage.setItem(this.KEYS.LOGS, JSON.stringify(demoLogs));
        }
    },

    // ==================== SLOT OPERATIONS ====================

    /**
     * Get all parking slots
     * @returns {Array} Array of slot objects
     */
    getSlots: function() {
        const slots = localStorage.getItem(this.KEYS.SLOTS);
        return slots ? JSON.parse(slots) : [];
    },

    /**
     * Save slots to storage
     * @param {Array} slots - Array of slot objects
     */
    saveSlots: function(slots) {
        localStorage.setItem(this.KEYS.SLOTS, JSON.stringify(slots));
    },

    /**
     * Get a specific slot by ID
     * @param {number} slotId - The slot ID
     * @returns {Object|null} Slot object or null
     */
    getSlotById: function(slotId) {
        const slots = this.getSlots();
        return slots.find(slot => slot.id === slotId) || null;
    },

    /**
     * Update a specific slot
     * @param {number} slotId - The slot ID
     * @param {Object} updates - Object with properties to update
     */
    updateSlot: function(slotId, updates) {
        const slots = this.getSlots();
        const index = slots.findIndex(slot => slot.id === slotId);
        if (index !== -1) {
            slots[index] = { ...slots[index], ...updates };
            this.saveSlots(slots);
        }
    },

    /**
     * Add a new parking slot
     * @param {string} name - Name of the slot
     * @returns {Object} The new slot object
     */
    addSlot: function(name) {
        const slots = this.getSlots();
        const newId = slots.length > 0 ? Math.max(...slots.map(s => s.id)) + 1 : 1;
        const newSlot = {
            id: newId,
            name: name || `Slot ${String(newId).padStart(2, '0')}`,
            isOccupied: false,
            vehicleId: null
        };
        slots.push(newSlot);
        this.saveSlots(slots);
        this.addLog('Slot Added', `New slot "${newSlot.name}" was added`);
        return newSlot;
    },

    /**
     * Delete a parking slot
     * @param {number} slotId - The slot ID to delete
     * @returns {boolean} Success status
     */
    deleteSlot: function(slotId) {
        const slots = this.getSlots();
        const slot = slots.find(s => s.id === slotId);
        
        // Cannot delete occupied slot
        if (slot && slot.isOccupied) {
            return false;
        }
        
        const filtered = slots.filter(slot => slot.id !== slotId);
        this.saveSlots(filtered);
        this.addLog('Slot Deleted', `Slot ID ${slotId} was deleted`);
        return true;
    },

    /**
     * Edit slot name
     * @param {number} slotId - The slot ID
     * @param {string} newName - New name for the slot
     */
    editSlotName: function(slotId, newName) {
        this.updateSlot(slotId, { name: newName });
        this.addLog('Slot Edited', `Slot ID ${slotId} renamed to "${newName}"`);
    },

    /**
     * Get available (free) slots
     * @returns {Array} Array of available slot objects
     */
    getAvailableSlots: function() {
        return this.getSlots().filter(slot => !slot.isOccupied);
    },

    /**
     * Get occupied slots
     * @returns {Array} Array of occupied slot objects
     */
    getOccupiedSlots: function() {
        return this.getSlots().filter(slot => slot.isOccupied);
    },

    // ==================== VEHICLE OPERATIONS ====================

    /**
     * Get all parked vehicles
     * @returns {Array} Array of vehicle objects
     */
    getVehicles: function() {
        const vehicles = localStorage.getItem(this.KEYS.VEHICLES);
        return vehicles ? JSON.parse(vehicles) : [];
    },

    /**
     * Save vehicles to storage
     * @param {Array} vehicles - Array of vehicle objects
     */
    saveVehicles: function(vehicles) {
        localStorage.setItem(this.KEYS.VEHICLES, JSON.stringify(vehicles));
    },

    /**
     * Park a vehicle
     * @param {Object} vehicleData - Vehicle information
     * @returns {Object|null} The parked vehicle object or null if failed
     */
    parkVehicle: function(vehicleData) {
        const { vehicleNumber, ownerName, slotId } = vehicleData;
        
        // Check if slot is available
        const slot = this.getSlotById(slotId);
        if (!slot || slot.isOccupied) {
            return null;
        }

        // Create vehicle record
        const vehicle = {
            id: this.generateId(),
            vehicleNumber: vehicleNumber.toUpperCase(),
            ownerName: ownerName,
            slotId: slotId,
            slotName: slot.name,
            entryTime: new Date().toISOString(),
            status: 'parked'
        };

        // Save vehicle
        const vehicles = this.getVehicles();
        vehicles.push(vehicle);
        this.saveVehicles(vehicles);

        // Update slot status
        this.updateSlot(slotId, { 
            isOccupied: true, 
            vehicleId: vehicle.id 
        });

        // Add log entry
        this.addLog('Vehicle Entry', `Vehicle ${vehicle.vehicleNumber} parked in ${slot.name}`);

        return vehicle;
    },

    /**
     * Exit a vehicle from parking
     * @param {string} vehicleId - The vehicle ID
     * @returns {Object|null} The history record or null if failed
     */
    exitVehicle: function(vehicleId) {
        const vehicles = this.getVehicles();
        const vehicleIndex = vehicles.findIndex(v => v.id === vehicleId);
        
        if (vehicleIndex === -1) {
            return null;
        }

        const vehicle = vehicles[vehicleIndex];
        const exitTime = new Date();
        const entryTime = new Date(vehicle.entryTime);
        const duration = this.calculateDuration(entryTime, exitTime);

        // Create history record
        const historyRecord = {
            ...vehicle,
            exitTime: exitTime.toISOString(),
            duration: duration,
            status: 'completed'
        };

        // Add to history
        this.addHistory(historyRecord);

        // Remove from active vehicles
        vehicles.splice(vehicleIndex, 1);
        this.saveVehicles(vehicles);

        // Free up the slot
        this.updateSlot(vehicle.slotId, { 
            isOccupied: false, 
            vehicleId: null 
        });

        // Add log entry
        this.addLog('Vehicle Exit', `Vehicle ${vehicle.vehicleNumber} exited from ${vehicle.slotName}`);

        return historyRecord;
    },

    /**
     * Get vehicle by vehicle number
     * @param {string} vehicleNumber - The vehicle number
     * @returns {Object|null} Vehicle object or null
     */
    getVehicleByNumber: function(vehicleNumber) {
        const vehicles = this.getVehicles();
        return vehicles.find(v => 
            v.vehicleNumber.toLowerCase() === vehicleNumber.toLowerCase()
        ) || null;
    },

    // ==================== HISTORY OPERATIONS ====================

    /**
     * Get parking history
     * @returns {Array} Array of history records
     */
    getHistory: function() {
        const history = localStorage.getItem(this.KEYS.HISTORY);
        return history ? JSON.parse(history) : [];
    },

    /**
     * Add a record to history
     * @param {Object} record - History record
     */
    addHistory: function(record) {
        const history = this.getHistory();
        history.unshift(record);
        localStorage.setItem(this.KEYS.HISTORY, JSON.stringify(history));
    },

    /**
     * Clear all history
     */
    clearHistory: function() {
        localStorage.setItem(this.KEYS.HISTORY, JSON.stringify([]));
        this.addLog('History Cleared', 'All parking history was cleared');
    },

    // ==================== LOG OPERATIONS ====================

    /**
     * Get system logs
     * @returns {Array} Array of log entries
     */
    getLogs: function() {
        const logs = localStorage.getItem(this.KEYS.LOGS);
        return logs ? JSON.parse(logs) : [];
    },

    /**
     * Add a log entry
     * @param {string} action - The action performed
     * @param {string} details - Details about the action
     */
    addLog: function(action, details) {
        const logs = this.getLogs();
        const logEntry = {
            id: this.generateId(),
            action: action,
            details: details,
            timestamp: new Date().toISOString()
        };
        logs.unshift(logEntry);
        localStorage.setItem(this.KEYS.LOGS, JSON.stringify(logs));
    },

    /**
     * Clear all logs
     */
    clearLogs: function() {
        localStorage.setItem(this.KEYS.LOGS, JSON.stringify([]));
    },

    // ==================== ADMIN OPERATIONS ====================

    /**
     * Validate admin credentials
     * @param {string} username - Admin username
     * @param {string} password - Admin password
     * @returns {boolean} Validation result
     */
    validateAdmin: function(username, password) {
        const admin = JSON.parse(localStorage.getItem(this.KEYS.ADMIN));
        return admin && admin.username === username && admin.password === password;
    },

    /**
     * Reset all system data
     * Clears all storage and reinitializes with defaults
     */
    resetSystem: function() {
        localStorage.removeItem(this.KEYS.SLOTS);
        localStorage.removeItem(this.KEYS.VEHICLES);
        localStorage.removeItem(this.KEYS.HISTORY);
        localStorage.removeItem(this.KEYS.LOGS);
        this.init();
        this.addLog('System Reset', 'All system data was reset to defaults');
    },

    // ==================== UTILITY FUNCTIONS ====================

    /**
     * Generate a unique ID
     * @returns {string} Unique ID string
     */
    generateId: function() {
        return 'ID' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5).toUpperCase();
    },

    /**
     * Calculate duration between two dates
     * @param {Date} start - Start date
     * @param {Date} end - End date
     * @returns {string} Formatted duration string
     */
    calculateDuration: function(start, end) {
        const diffMs = end - start;
        const diffMins = Math.floor(diffMs / 60000);
        const hours = Math.floor(diffMins / 60);
        const mins = diffMins % 60;

        if (hours === 0) {
            return `${mins} minute${mins !== 1 ? 's' : ''}`;
        } else if (mins === 0) {
            return `${hours} hour${hours !== 1 ? 's' : ''}`;
        } else {
            return `${hours} hour${hours !== 1 ? 's' : ''} ${mins} minute${mins !== 1 ? 's' : ''}`;
        }
    },

    /**
     * Format date for display
     * @param {string} isoString - ISO date string
     * @returns {string} Formatted date string
     */
    formatDate: function(isoString) {
        const date = new Date(isoString);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    /**
     * Get statistics for dashboard
     * @returns {Object} Statistics object
     */
    getStats: function() {
        const slots = this.getSlots();
        const vehicles = this.getVehicles();
        const history = this.getHistory();

        return {
            totalSlots: slots.length,
            availableSlots: slots.filter(s => !s.isOccupied).length,
            occupiedSlots: slots.filter(s => s.isOccupied).length,
            currentVehicles: vehicles.length,
            totalParked: history.length + vehicles.length
        };
    }
};

// Initialize storage when script loads
StorageManager.init();
