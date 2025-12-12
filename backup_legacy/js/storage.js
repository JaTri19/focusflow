/* ===================================
   LocalStorage Management
   =================================== */

const Storage = {
    // Keys
    KEYS: {
        TASKS: 'focusflow_tasks',
        HABITS: 'focusflow_habits',
        POMODORO: 'focusflow_pomodoro',
        THEME: 'focusflow_theme',
        SETTINGS: 'focusflow_settings'
    },

    // Get item from localStorage
    get(key) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return null;
        }
    },

    // Set item in localStorage
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error writing to localStorage:', error);
            return false;
        }
    },

    // Remove item from localStorage
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing from localStorage:', error);
            return false;
        }
    },

    // Clear all app data
    clearAll() {
        Object.values(this.KEYS).forEach(key => {
            this.remove(key);
        });
    },

    // Get all tasks
    getTasks() {
        return this.get(this.KEYS.TASKS) || [];
    },

    // Save tasks
    saveTasks(tasks) {
        return this.set(this.KEYS.TASKS, tasks);
    },

    // Get all habits
    getHabits() {
        return this.get(this.KEYS.HABITS) || [];
    },

    // Save habits
    saveHabits(habits) {
        return this.set(this.KEYS.HABITS, habits);
    },

    // Get pomodoro data
    getPomodoroData() {
        return this.get(this.KEYS.POMODORO) || {
            sessions: [],
            totalFocusTime: 0
        };
    },

    // Save pomodoro data
    savePomodoroData(data) {
        return this.set(this.KEYS.POMODORO, data);
    },

    // Add pomodoro session
    addPomodoroSession(duration, mode) {
        const data = this.getPomodoroData();
        data.sessions.push({
            date: new Date().toISOString(),
            duration,
            mode
        });
        if (mode === 'focus') {
            data.totalFocusTime += duration;
        }
        this.savePomodoroData(data);
    },

    // Get today's pomodoro stats
    getTodayPomodoroStats() {
        const data = this.getPomodoroData();
        const today = Utils.getDateString();
        const todaySessions = data.sessions.filter(s =>
            Utils.getDateString(new Date(s.date)) === today
        );

        const focusSessions = todaySessions.filter(s => s.mode === 'focus');
        const focusTime = focusSessions.reduce((sum, s) => sum + s.duration, 0);

        return {
            sessions: focusSessions.length,
            focusTime: Math.floor(focusTime / 60) // Convert to minutes
        };
    },

    // Get theme
    getTheme() {
        return this.get(this.KEYS.THEME) || 'light';
    },

    // Save theme
    saveTheme(theme) {
        return this.set(this.KEYS.THEME, theme);
    },

    // Export all data
    exportAllData() {
        return {
            tasks: this.getTasks(),
            habits: this.getHabits(),
            pomodoro: this.getPomodoroData(),
            theme: this.getTheme(),
            exportDate: new Date().toISOString()
        };
    },

    // Import all data
    importAllData(data) {
        try {
            if (data.tasks) this.saveTasks(data.tasks);
            if (data.habits) this.saveHabits(data.habits);
            if (data.pomodoro) this.savePomodoroData(data.pomodoro);
            if (data.theme) this.saveTheme(data.theme);
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }
};
