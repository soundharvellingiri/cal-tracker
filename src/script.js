// Calorie Tracker Application
class CalorieTracker {
  constructor() {
    this.entries = this.loadEntries();
    this.dailyGoal = 2000;
    this.currentFilter = null;
    this.init();
  }

  // Initialize the application
  init() {
    this.bindEvents();
    this.updateDisplay();
    this.setDefaultDates();
  }

  // Bind event listeners
  bindEvents() {
    const form = document.getElementById('calorie-form');
    const filterBtn = document.getElementById('filter-btn');
    const clearFilterBtn = document.getElementById('clear-filter-btn');

    form.addEventListener('submit', (e) => this.handleAddEntry(e));
    filterBtn.addEventListener('click', () => this.handleFilter());
    clearFilterBtn.addEventListener('click', () => this.clearFilter());
  }

  // Set default dates for the filter
  setDefaultDates() {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    document.getElementById('start-date').value = this.formatDateForInput(weekAgo);
    document.getElementById('end-date').value = this.formatDateForInput(today);
  }

  // Format date for HTML date input
  formatDateForInput(date) {
    return date.toISOString().split('T')[0];
  }

  // Handle adding new entry
  handleAddEntry(e) {
    e.preventDefault();
    
    const calories = parseInt(document.getElementById('calories').value);
    const notes = document.getElementById('notes').value.trim();
    
    if (!calories || !notes) {
      alert('Please fill in both calories and notes');
      return;
    }

    const entry = {
      id: Date.now().toString(),
      calories: calories,
      notes: notes,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })
    };

    this.entries.unshift(entry);
    this.saveEntries();
    this.updateDisplay();
    
    // Clear form and show success feedback
    e.target.reset();
    this.showSuccessFlash();
  }

  // Show success feedback
  showSuccessFlash() {
    const formCard = document.querySelector('.form-card');
    formCard.classList.add('success-flash');
    setTimeout(() => {
      formCard.classList.remove('success-flash');
    }, 600);
  }

  // Handle date filtering
  handleFilter() {
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;
    
    if (!startDate || !endDate) {
      alert('Please select both start and end dates');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      alert('Start date cannot be after end date');
      return;
    }

    this.currentFilter = { startDate, endDate };
    this.updateDisplay();
    this.showFilterSummary();
  }

  // Clear date filter
  clearFilter() {
    this.currentFilter = null;
    this.updateDisplay();
    this.hideFilterSummary();
  }

  // Show filter summary
  showFilterSummary() {
    const summary = document.getElementById('filter-summary');
    const rangeTotal = document.getElementById('range-total');
    
    if (this.currentFilter) {
      const filteredEntries = this.getFilteredEntries();
      const totalCalories = filteredEntries.reduce((sum, entry) => sum + entry.calories, 0);
      
      rangeTotal.textContent = `${totalCalories.toLocaleString()} calories`;
      summary.style.display = 'block';
    }
  }

  // Hide filter summary
  hideFilterSummary() {
    const summary = document.getElementById('filter-summary');
    summary.style.display = 'none';
  }

  // Get filtered entries based on current filter
  getFilteredEntries() {
    if (!this.currentFilter) {
      return this.entries;
    }

    const { startDate, endDate } = this.currentFilter;
    return this.entries.filter(entry => {
      return entry.date >= startDate && entry.date <= endDate;
    });
  }

  // Update all displays
  updateDisplay() {
    this.updateDailySummary();
    this.updateEntriesList();
    this.updateEntriesCount();
  }

  // Update daily summary
  updateDailySummary() {
    const today = new Date().toISOString().split('T')[0];
    const todayEntries = this.entries.filter(entry => entry.date === today);
    const totalIntake = todayEntries.reduce((sum, entry) => sum + entry.calories, 0);
    const remaining = this.dailyGoal - totalIntake;

    document.getElementById('total-intake').textContent = `${totalIntake.toLocaleString()} cal`;
    
    const deficitElement = document.getElementById('remaining-deficit');
    deficitElement.textContent = `${Math.abs(remaining).toLocaleString()} cal`;
    
    // Update deficit styling
    deficitElement.classList.remove('under-goal', 'over-goal');
    if (remaining >= 0) {
      deficitElement.classList.add('under-goal');
    } else {
      deficitElement.classList.add('over-goal');
      deficitElement.textContent = `${remaining.toLocaleString()} cal over`;
    }
  }

  // Update entries list
  updateEntriesList() {
    const container = document.getElementById('entries-container');
    const emptyState = document.getElementById('empty-state');
    const filteredEntries = this.getFilteredEntries();

    if (filteredEntries.length === 0) {
      emptyState.style.display = 'block';
      container.innerHTML = '';
      container.appendChild(emptyState);
      return;
    }

    emptyState.style.display = 'none';
    
    // Group entries by date
    const groupedEntries = this.groupEntriesByDate(filteredEntries);
    
    container.innerHTML = '';
    
    // Create date groups
    Object.keys(groupedEntries)
      .sort((a, b) => new Date(b) - new Date(a))
      .forEach(date => {
        const dateGroupContainer = this.createDateGroup(date, groupedEntries[date]);
        container.appendChild(dateGroupContainer);
      });
  }

  // Group entries by date
  groupEntriesByDate(entries) {
    return entries.reduce((groups, entry) => {
      const date = entry.date;
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(entry);
      return groups;
    }, {});
  }

  // Create date group container
  createDateGroup(date, entries) {
    const container = document.createElement('div');
    container.className = 'date-group-container';

    const dateTotal = entries.reduce((sum, entry) => sum + entry.calories, 0);
    const formattedDate = this.formatDisplayDate(date);

    container.innerHTML = `
      <div class="date-header">
        <span>${formattedDate}</span>
        <span class="date-total">${dateTotal.toLocaleString()} cal</span>
      </div>
      <div class="entries-list"></div>
    `;

    const entriesList = container.querySelector('.entries-list');
    
    entries
      .sort((a, b) => new Date(`${b.date} ${b.time}`) - new Date(`${a.date} ${a.time}`))
      .forEach(entry => {
        const entryElement = this.createEntryElement(entry);
        entriesList.appendChild(entryElement);
      });

    return container;
  }

  // Format date for display
  formatDisplayDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

    if (dateString === today.toISOString().split('T')[0]) {
      return 'Today';
    } else if (dateString === yesterday.toISOString().split('T')[0]) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    }
  }

  // Create entry element
  createEntryElement(entry) {
    const entryDiv = document.createElement('div');
    entryDiv.className = 'entry-item';
    entryDiv.dataset.id = entry.id;

    entryDiv.innerHTML = `
      <div class="entry-content">
        <div class="entry-calories">${entry.calories.toLocaleString()} cal</div>
        <div class="entry-notes">${this.escapeHtml(entry.notes)}</div>
        <div class="entry-time">${entry.time}</div>
      </div>
      <button class="delete-btn" onclick="tracker.deleteEntry('${entry.id}')">
        Delete
      </button>
    `;

    return entryDiv;
  }

  // Escape HTML to prevent XSS
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Delete entry
  deleteEntry(id) {
    if (confirm('Are you sure you want to delete this entry?')) {
      this.entries = this.entries.filter(entry => entry.id !== id);
      this.saveEntries();
      this.updateDisplay();
      
      if (this.currentFilter) {
        this.showFilterSummary();
      }
    }
  }

  // Update entries count
  updateEntriesCount() {
    const filteredEntries = this.getFilteredEntries();
    const count = filteredEntries.length;
    const countText = count === 1 ? '1 entry' : `${count} entries`;
    document.getElementById('entries-count').textContent = countText;
  }

  // Save entries to localStorage
  saveEntries() {
    try {
      localStorage.setItem('calorieEntries', JSON.stringify(this.entries));
    } catch (error) {
      console.error('Failed to save entries:', error);
      alert('Failed to save data. Your browser storage might be full.');
    }
  }

  // Load entries from localStorage
  loadEntries() {
    try {
      const stored = localStorage.getItem('calorieEntries');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load entries:', error);
      return [];
    }
  }

  // Clear all data (for testing/reset)
  clearAllData() {
    if (confirm('Are you sure you want to delete all entries? This cannot be undone.')) {
      this.entries = [];
      this.saveEntries();
      this.updateDisplay();
      this.clearFilter();
    }
  }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.tracker = new CalorieTracker();
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Ctrl/Cmd + Enter to submit form
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    const form = document.getElementById('calorie-form');
    if (document.activeElement && (
      document.activeElement.id === 'calories' || 
      document.activeElement.id === 'notes'
    )) {
      form.dispatchEvent(new Event('submit', { bubbles: true }));
    }
  }
});