/* ===================================
   Habit Tracker
   =================================== */

const HabitTracker = {
    habits: [],
    currentEditId: null,

    // Initialize
    init() {
        this.loadHabits();
        this.setupEventListeners();
        this.render();
    },

    // Load habits from storage
    loadHabits() {
        this.habits = Storage.getHabits();
    },

    // Save habits to storage
    saveHabits() {
        Storage.saveHabits(this.habits);
    },

    // Setup event listeners
    setupEventListeners() {
        const addHabitBtn = document.getElementById('add-habit-btn');
        const habitForm = document.getElementById('habit-form');

        addHabitBtn.addEventListener('click', () => {
            this.currentEditId = null;
            UI.openModal('habit-modal');
        });

        habitForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveHabit();
        });
    },

    // Save habit
    saveHabit() {
        const name = document.getElementById('habit-name').value;
        const icon = document.getElementById('habit-icon').value || '⭐';
        const color = document.getElementById('habit-color').value;

        if (this.currentEditId) {
            // Edit existing habit
            const habit = this.habits.find(h => h.id === this.currentEditId);
            if (habit) {
                habit.name = name;
                habit.icon = icon;
                habit.color = color;
            }
        } else {
            // Create new habit
            const newHabit = {
                id: Utils.generateId(),
                name,
                icon,
                color,
                completedDates: [],
                createdAt: new Date().toISOString()
            };
            this.habits.push(newHabit);
        }

        this.saveHabits();
        this.render();
        UI.closeModal('habit-modal');
        Utils.showNotification('Habit saved successfully!', 'success');
    },

    // Delete habit
    deleteHabit(id) {
        if (confirm('Are you sure you want to delete this habit?')) {
            this.habits = this.habits.filter(h => h.id !== id);
            this.saveHabits();
            this.render();
            Utils.showNotification('Habit deleted', 'info');
        }
    },

    // Toggle habit completion for a date
    toggleHabitDate(habitId, dateString) {
        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) return;

        const index = habit.completedDates.indexOf(dateString);
        if (index > -1) {
            habit.completedDates.splice(index, 1);
        } else {
            habit.completedDates.push(dateString);
        }

        this.saveHabits();
        this.render();
    },

    // Render all habits
    render() {
        const container = document.getElementById('habits-container');
        if (!container) return;

        if (this.habits.length === 0) {
            container.innerHTML = '<p class="empty-state">No habits yet. Start building good habits!</p>';
            return;
        }

        container.innerHTML = '';

        this.habits.forEach(habit => {
            const habitElement = this.createHabitElement(habit);
            container.appendChild(habitElement);
        });

        // Update dashboard
        if (window.Dashboard) {
            Dashboard.update();
        }
    },

    // Create habit element
    createHabitElement(habit) {
        const element = document.createElement('div');
        element.className = 'habit-item';

        const streak = Utils.calculateStreak(habit.completedDates);
        const calendar = this.createCalendar(habit);
        const progress = this.calculateMonthProgress(habit);

        element.innerHTML = `
            <div class="habit-header">
                <div class="habit-info">
                    <div class="habit-icon" style="background: ${habit.color}">
                        ${habit.icon}
                    </div>
                    <div class="habit-details">
                        <h4>${habit.name}</h4>
                        <div class="habit-streak">
                            Current Streak: <strong>${streak} days</strong> 🔥
                        </div>
                    </div>
                </div>
                <div class="habit-actions">
                    <button class="habit-action-btn" onclick="HabitTracker.deleteHabit('${habit.id}')">🗑️</button>
                </div>
            </div>
            <div class="habit-calendar" data-habit-id="${habit.id}">
                ${calendar}
            </div>
            <div class="habit-progress">
                <div class="habit-progress-bar">
                    <div class="habit-progress-fill" style="width: ${progress}%; background: ${habit.color}"></div>
                </div>
                <div class="habit-progress-text">
                    <strong>${progress}%</strong> completed this month
                </div>
            </div>
        `;

        // Add click handlers to calendar days
        const calendarDays = element.querySelectorAll('.habit-day:not(.future)');
        calendarDays.forEach(day => {
            day.addEventListener('click', () => {
                const dateString = day.dataset.date;
                if (dateString) {
                    this.toggleHabitDate(habit.id, dateString);
                }
            });
        });

        return element;
    },

    // Create calendar for current month
    createCalendar(habit) {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        // Calculate yesterday
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(0, 0, 0, 0);

        let html = '';

        // Add empty cells for days before month starts
        for (let i = 0; i < startingDayOfWeek; i++) {
            html += '<div class="habit-day" style="opacity: 0"></div>';
        }

        // Add days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            date.setHours(0, 0, 0, 0);
            const dateString = Utils.getDateString(date);
            const isCompleted = habit.completedDates.includes(dateString);
            const isToday = Utils.isToday(date);
            const isFuture = date > now;

            // Check if date is clickable (only today and yesterday)
            const isYesterday = date.getTime() === yesterday.getTime();
            const isClickable = isToday || isYesterday;
            const isTooOld = date < yesterday;

            let classes = 'habit-day';
            if (isCompleted) classes += ' completed';
            if (isToday) classes += ' today';
            if (isFuture) classes += ' future';
            if (isTooOld) classes += ' disabled';

            html += `
                <div class="${classes}" data-date="${isClickable ? dateString : ''}" ${isTooOld ? 'title="Can only track today and yesterday"' : ''}>
                    <div class="habit-day-number">${day}</div>
                </div>
            `;
        }

        return html;
    },

    // Calculate month progress
    calculateMonthProgress(habit) {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const today = now.getDate();

        const completedThisMonth = habit.completedDates.filter(dateString => {
            const date = new Date(dateString);
            return date.getFullYear() === year && date.getMonth() === month;
        }).length;

        return Math.round((completedThisMonth / today) * 100);
    },

    // Get today's completed habits count
    getTodayCompletedCount() {
        const today = Utils.getDateString();
        return this.habits.filter(habit =>
            habit.completedDates.includes(today)
        ).length;
    },

    // Get best streak across all habits
    getBestStreak() {
        if (this.habits.length === 0) return 0;

        const streaks = this.habits.map(habit =>
            Utils.calculateStreak(habit.completedDates)
        );

        return Math.max(...streaks);
    }
};
