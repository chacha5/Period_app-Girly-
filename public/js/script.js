// Data structure
let periodEntries = [];
let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();
let editEntryId = null;
let deleteEntryId = null;

// DOM Elements
const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const periodForm = document.getElementById('period-form');
const editForm = document.getElementById('edit-form');
const historyList = document.getElementById('history-list');
const currentMonthElement = document.getElementById('current-month');
const prevMonthButton = document.getElementById('prev-month');
const nextMonthButton = document.getElementById('next-month');
const editModal = document.getElementById('edit-modal');
const deleteModal = document.getElementById('delete-modal');
const closeModalButtons = document.querySelectorAll('.close-modal');
const cancelDeleteButton = document.getElementById('cancel-delete');
const confirmDeleteButton = document.getElementById('confirm-delete');

// Stats elements
const avgCycleElement = document.getElementById('avg-cycle');
const avgPeriodElement = document.getElementById('avg-period');
const nextPeriodElement = document.getElementById('next-period');
const commonSymptomElement = document.getElementById('common-symptom');

// Initialize the app
function init() {
    loadEntriesFromStorage();
    renderCalendar();
    renderHistory();
    updateStats();
    setupEventListeners();
}

// Load entries from localStorage
function loadEntriesFromStorage() {
    const savedEntries = localStorage.getItem('periodEntries');
    if (savedEntries) {
        try {
            periodEntries = JSON.parse(savedEntries);
            
            // Convert string dates back to Date objects
            periodEntries = periodEntries.map(entry => ({
                ...entry,
                startDate: new Date(entry.startDate),
                endDate: entry.endDate ? new Date(entry.endDate) : null
            }));
        } catch (error) {
            console.error('Failed to parse saved entries', error);
            periodEntries = [];
        }
    }
}

// Save entries to localStorage
function saveEntriesToStorage() {
    localStorage.setItem('periodEntries', JSON.stringify(periodEntries));
}

// Setup event listeners
function setupEventListeners() {
    // Tab navigation
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabId = button.getAttribute('data-tab');
            switchTab(tabId);
        });
    });

    // Form submission
    periodForm.addEventListener('submit', handleFormSubmit);
    editForm.addEventListener('submit', handleEditFormSubmit);

    // Calendar navigation
    prevMonthButton.addEventListener('click', () => changeMonth(-1));
    nextMonthButton.addEventListener('click', () => changeMonth(1));

    // Modal close buttons
    closeModalButtons.forEach(button => {
        button.addEventListener('click', () => {
            editModal.classList.remove('active');
            deleteModal.classList.remove('active');
        });
    });

    // Delete confirmation
    cancelDeleteButton.addEventListener('click', () => {
        deleteModal.classList.remove('active');
    });

    confirmDeleteButton.addEventListener('click', () => {
        if (deleteEntryId) {
            deleteEntry(deleteEntryId);
            deleteModal.classList.remove('active');
        }
    });
}

// Switch between tabs
function switchTab(tabId) {
    tabButtons.forEach(button => {
        button.classList.remove('active');
        if (button.getAttribute('data-tab') === tabId) {
            button.classList.add('active');
        }
    });

    tabContents.forEach(content => {
        content.classList.remove('active');
        if (content.id === tabId) {
            content.classList.add('active');
        }
    });
}

// Handle form submission for new entries
function handleFormSubmit(e) {
    e.preventDefault();
    
    const startDate = new Date(document.getElementById('start-date').value);
    const endDateInput = document.getElementById('end-date').value;
    const endDate = endDateInput ? new Date(endDateInput) : null;
    const flow = document.querySelector('input[name="flow"]:checked').value;
    
    const symptoms = [];
    document.querySelectorAll('input[type="checkbox"]:checked').forEach(checkbox => {
        symptoms.push(checkbox.value);
    });
    
    const notes = document.getElementById('notes').value;
    
    const newEntry = {
        id: Date.now().toString(),
        startDate,
        endDate,
        flow,
        symptoms,
        notes
    };
    
    periodEntries.push(newEntry);
    saveEntriesToStorage();
    
    // Reset form
    periodForm.reset();
    document.getElementById('flow-medium').checked = true;
    
    // Update UI
    renderCalendar();
    renderHistory();
    updateStats();
    
    // Switch to calendar tab
    switchTab('calendar');
}

// Handle edit form submission
function handleEditFormSubmit(e) {
    e.preventDefault();
    
    if (!editEntryId) return;
    
    const startDate = new Date(document.getElementById('edit-start-date').value);
    const endDateInput = document.getElementById('edit-end-date').value;
    const endDate = endDateInput ? new Date(endDateInput) : null;
    const flow = document.querySelector('input[name="edit-flow"]:checked').value;
    
    const symptoms = [];
    document.querySelectorAll('#edit-form input[type="checkbox"]:checked').forEach(checkbox => {
        symptoms.push(checkbox.value);
    });
    
    const notes = document.getElementById('edit-notes').value;
    
    // Find and update the entry
    const entryIndex = periodEntries.findIndex(entry => entry.id === editEntryId);
    if (entryIndex !== -1) {
        periodEntries[entryIndex] = {
            ...periodEntries[entryIndex],
            startDate,
            endDate,
            flow,
            symptoms,
            notes
        };
        
        saveEntriesToStorage();
        
        // Update UI
        renderCalendar();
        renderHistory();
        updateStats();
        
        // Close modal
        editModal.classList.remove('active');
    }
}

// Delete an entry
function deleteEntry(id) {
    periodEntries = periodEntries.filter(entry => entry.id !== id);
    saveEntriesToStorage();
    
    // Update UI
    renderCalendar();
    renderHistory();
    updateStats();
}

// Render the calendar
function renderCalendar() {
    // Update month/year display
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                        'July', 'August', 'September', 'October', 'November', 'December'];
    currentMonthElement.textContent = `${monthNames[currentMonth]} ${currentYear}`;
    
    // Get first day of the month
    const firstDay = new Date(currentYear, currentMonth, 1);
    const startingDay = firstDay.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Get number of days in the month
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const daysInMonth = lastDay.getDate();
    
    // Get days from previous month
    const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
    
    // Clear existing calendar days
    const calendarGrid = document.querySelector('.calendar-grid');
    const weekdayElements = document.querySelectorAll('.weekday');
    
    // Remove all elements except weekday headers
    Array.from(calendarGrid.children).forEach(child => {
        if (!child.classList.contains('weekday')) {
            calendarGrid.removeChild(child);
        }
    });
    
    // Add days from previous month
    for (let i = startingDay - 1; i >= 0; i--) {
        const dayElement = document.createElement('div');
        dayElement.classList.add('calendar-day', 'other-month');
        dayElement.textContent = prevMonthLastDay - i;
        calendarGrid.appendChild(dayElement);
    }
    
    // Add days for current month
    const today = new Date();
    
    for (let i = 1; i <= daysInMonth; i++) {
        const dayElement = document.createElement('div');
        dayElement.classList.add('calendar-day');
        dayElement.textContent = i;
        
        // Check if this is today
        if (currentYear === today.getFullYear() && 
            currentMonth === today.getMonth() && 
            i === today.getDate()) {
            dayElement.classList.add('today');
        }
        
        // Check if this day has a period entry
        const dayDate = new Date(currentYear, currentMonth, i);
        const entry = getEntryForDate(dayDate);
        
        if (entry) {
            dayElement.classList.add(`period-${entry.flow}`);
        }
        
        calendarGrid.appendChild(dayElement);
    }
    
    // Add days from next month
    const totalDaysAdded = startingDay + daysInMonth;
    const remainingCells = 42 - totalDaysAdded; // 6 rows of 7 days
    
    for (let i = 1; i <= remainingCells; i++) {
        const dayElement = document.createElement('div');
        dayElement.classList.add('calendar-day', 'other-month');
        dayElement.textContent = i;
        calendarGrid.appendChild(dayElement);
    }
}

// Change the month displayed in the calendar
function changeMonth(delta) {
    currentMonth += delta;
    
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    } else if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    
    renderCalendar();
}

// Check if a date has a period entry
function getEntryForDate(date) {
    return periodEntries.find(entry => {
        const startDate = new Date(entry.startDate);
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = entry.endDate ? new Date(entry.endDate) : new Date(startDate);
        endDate.setHours(23, 59, 59, 999);
        
        date.setHours(12, 0, 0, 0); // Noon to avoid timezone issues
        
        return date >= startDate && date <= endDate;
    });
}

// Render the history list
function renderHistory() {
    historyList.innerHTML = '';
    
    if (periodEntries.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state">
                <p>No period entries yet. Add your first one!</p>
            </div>
        `;
        return;
    }
    
    // Sort entries by start date (newest first)
    const sortedEntries = [...periodEntries].sort((a, b) => 
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    );
    
    sortedEntries.forEach(entry => {
        const historyItem = document.createElement('div');
        historyItem.classList.add('history-item');
        
        const startDateFormatted = formatDate(entry.startDate);
        const endDateFormatted = entry.endDate ? formatDate(entry.endDate) : '';
        
        historyItem.innerHTML = `
            <div class="history-header">
                <div>
                    <div class="history-date">
                        ${startDateFormatted}${endDateFormatted ? ` - ${endDateFormatted}` : ''}
                    </div>
                    <div class="flow-badge ${entry.flow}">
                        ${capitalizeFirstLetter(entry.flow)} flow
                    </div>
                </div>
                <div class="history-actions">
                    <button class="history-action-btn edit-btn" data-id="${entry.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="history-action-btn delete-btn" data-id="${entry.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        
        // Add symptoms if any
        if (entry.symptoms.length > 0) {
            const symptomsSection = document.createElement('div');
            symptomsSection.classList.add('history-section');
            symptomsSection.innerHTML = `
                <div class="history-section-title">Symptoms:</div>
                <div class="symptom-tags">
                    ${entry.symptoms.map(symptom => 
                        `<span class="symptom-tag">${capitalizeFirstLetter(symptom)}</span>`
                    ).join('')}
                </div>
            `;
            historyItem.appendChild(symptomsSection);
        }
        
        // Add notes if any
        if (entry.notes) {
            const notesSection = document.createElement('div');
            notesSection.classList.add('history-section');
            notesSection.innerHTML = `
                <div class="history-section-title">Notes:</div>
                <div>${entry.notes}</div>
            `;
            historyItem.appendChild(notesSection);
        }
        
        historyList.appendChild(historyItem);
    });
    
    // Add event listeners to edit and delete buttons
    document.querySelectorAll('.edit-btn').forEach(button => {
        button.addEventListener('click', () => {
            const id = button.getAttribute('data-id');
            openEditModal(id);
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', () => {
            const id = button.getAttribute('data-id');
            openDeleteModal(id);
        });
    });
}

// Open the edit modal
function openEditModal(id) {
    const entry = periodEntries.find(entry => entry.id === id);
    if (!entry) return;
    
    editEntryId = id;
    
    // Fill the form with entry data
    document.getElementById('edit-start-date').value = formatDateForInput(entry.startDate);
    document.getElementById('edit-end-date').value = entry.endDate ? formatDateForInput(entry.endDate) : '';
    
    // Set flow radio button
    document.getElementById(`edit-flow-${entry.flow}`).checked = true;
    
    // Reset all checkboxes
    document.querySelectorAll('#edit-form input[type="checkbox"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Check the appropriate symptom checkboxes
    entry.symptoms.forEach(symptom => {
        const checkbox = document.getElementById(`edit-symptom-${symptom.replace(' ', '-')}`);
        if (checkbox) checkbox.checked = true;
    });
    
    document.getElementById('edit-notes').value = entry.notes || '';
    
    // Show the modal
    editModal.classList.add('active');
}

// Open the delete confirmation modal
function openDeleteModal(id) {
    deleteEntryId = id;
    deleteModal.classList.add('active');
}

// Update statistics
function updateStats() {
    if (periodEntries.length === 0) {
        avgCycleElement.textContent = '--';
        avgPeriodElement.textContent = '--';
        nextPeriodElement.textContent = '--';
        commonSymptomElement.textContent = '--';
        return;
    }
    
    // Sort entries by start date
    const sortedEntries = [...periodEntries].sort((a, b) => 
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );
    
    // Calculate average cycle length (days between start dates)
    let totalCycleDays = 0;
    let cycleCount = 0;
    
    for (let i = 1; i < sortedEntries.length; i++) {
        const daysInCycle = getDaysBetween(
            new Date(sortedEntries[i-1].startDate),
            new Date(sortedEntries[i].startDate)
        );
        
        if (daysInCycle > 0 && daysInCycle < 45) { // Filter out outliers
            totalCycleDays += daysInCycle;
            cycleCount++;
        }
    }
    
    const averageCycleLength = cycleCount > 0 
        ? Math.round(totalCycleDays / cycleCount) 
        : 28; // Default to 28 if not enough data
    
    avgCycleElement.textContent = `${averageCycleLength} days`;
    
    // Calculate average period length
    let totalPeriodDays = 0;
    
    for (const entry of periodEntries) {
        if (entry.endDate) {
            const periodLength = getDaysBetween(
                new Date(entry.startDate),
                new Date(entry.endDate)
            ) + 1; // Include both start and end days
            
            totalPeriodDays += periodLength;
        } else {
            totalPeriodDays += 1; // Assume 1 day if no end date
        }
    }
    
    const averagePeriodLength = Math.round(totalPeriodDays / periodEntries.length);
    avgPeriodElement.textContent = `${averagePeriodLength} days`;
    
    // Estimate next period
    if (sortedEntries.length > 0) {
        const lastPeriod = sortedEntries[sortedEntries.length - 1];
        const lastStartDate = new Date(lastPeriod.startDate);
        
        const nextPeriodDate = new Date(lastStartDate);
        nextPeriodDate.setDate(lastStartDate.getDate() + averageCycleLength);
        
        nextPeriodElement.textContent = formatDate(nextPeriodDate, { month: 'short', day: 'numeric' });
    } else {
        nextPeriodElement.textContent = '--';
    }
    
    // Find most common symptom
    const symptomCounts = {};
    for (const entry of periodEntries) {
        for (const symptom of entry.symptoms) {
            symptomCounts[symptom] = (symptomCounts[symptom] || 0) + 1;
        }
    }
    
    let mostCommonSymptom = null;
    let highestCount = 0;
    
    for (const [symptom, count] of Object.entries(symptomCounts)) {
        if (count > highestCount) {
            mostCommonSymptom = symptom;
            highestCount = count;
        }
    }
    
    commonSymptomElement.textContent = mostCommonSymptom 
        ? capitalizeFirstLetter(mostCommonSymptom) 
        : '--';
}

// Helper function to get days between two dates
function getDaysBetween(date1, date2) {
    const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
    const diffDays = Math.round(Math.abs((date2 - date1) / oneDay));
    return diffDays;
}

// Helper function to format a date
function formatDate(date, options = { month: 'long', day: 'numeric', year: 'numeric' }) {
    return new Date(date).toLocaleDateString(undefined, options);
}

// Helper function to format a date for input fields (YYYY-MM-DD)
function formatDateForInput(date) {
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();
    
    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;
    
    return [year, month, day].join('-');
}

// Helper function to capitalize the first letter of a string
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', init);