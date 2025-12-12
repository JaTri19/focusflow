/* ===================================
   UI Management
   =================================== */

const UI = {
    // Initialize UI
    init() {
        this.setupNavigation();
        this.setupTheme();
        this.setupModals();
        this.setupExportImport();
        this.updateGreeting();
    },

    // Setup navigation
    setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        const views = document.querySelectorAll('.view');

        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const viewName = item.dataset.view;

                // Update active nav item
                navItems.forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');

                // Update active view
                views.forEach(view => view.classList.remove('active'));
                document.getElementById(`${viewName}-view`).classList.add('active');

                // Trigger view-specific updates
                this.onViewChange(viewName);
            });
        });
    },

    // Handle view changes
    onViewChange(viewName) {
        switch (viewName) {
            case 'dashboard':
                if (window.Dashboard) Dashboard.update();
                break;
            case 'tasks':
                if (window.TodoManager) TodoManager.render();
                break;
            case 'habits':
                if (window.HabitTracker) HabitTracker.render();
                break;
            case 'analytics':
                if (window.Analytics) Analytics.render();
                break;
            case 'weekly-review':
                if (window.WeeklyReview) WeeklyReview.render();
                break;
            case 'music':
                if (window.MusicPlayer) MusicPlayer.render();
                break;
        }

        // Check floating timer visibility when changing views
        if (window.PomodoroTimer) {
            PomodoroTimer.checkFloatingTimerVisibility();
        }

        // Check floating music player visibility
        if (window.MusicPlayer) {
            MusicPlayer.checkFloatingPlayerVisibility();
        }
    },

    // Setup theme switcher
    setupTheme() {
        const themeToggle = document.getElementById('theme-toggle');
        const themes = ['light', 'dark', 'cyberpunk', 'sakura'];
        let currentThemeIndex = 0;

        // Load saved theme
        const savedTheme = Storage.getTheme();
        if (savedTheme) {
            currentThemeIndex = themes.indexOf(savedTheme);
            this.applyTheme(savedTheme);
        }

        themeToggle.addEventListener('click', () => {
            currentThemeIndex = (currentThemeIndex + 1) % themes.length;
            const newTheme = themes[currentThemeIndex];
            this.applyTheme(newTheme);
            Storage.saveTheme(newTheme);
        });
    },

    // Apply theme
    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const themeIcon = document.querySelector('.theme-icon');

        const icons = {
            light: '🌙',
            dark: '🌸',
            sakura: '🌐',
            cyberpunk: '☀️'
        };

        themeIcon.textContent = icons[theme] || '🌙';
    },

    // Setup modals
    setupModals() {
        // Task modal
        const taskModal = document.getElementById('task-modal');
        const closeTaskModal = document.getElementById('close-task-modal');
        const cancelTask = document.getElementById('cancel-task');

        closeTaskModal.addEventListener('click', () => this.closeModal(taskModal));
        cancelTask.addEventListener('click', () => this.closeModal(taskModal));

        // Habit modal
        const habitModal = document.getElementById('habit-modal');
        const closeHabitModal = document.getElementById('close-habit-modal');
        const cancelHabit = document.getElementById('cancel-habit');

        closeHabitModal.addEventListener('click', () => this.closeModal(habitModal));
        cancelHabit.addEventListener('click', () => this.closeModal(habitModal));

        // Close on outside click
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target);
            }
        });
    },

    // Open modal
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
        }
    },

    // Close modal
    closeModal(modal) {
        if (typeof modal === 'string') {
            modal = document.getElementById(modal);
        }
        if (modal) {
            modal.classList.remove('active');
            // Reset form if exists
            const form = modal.querySelector('form');
            if (form) form.reset();
        }
    },

    // Setup export/import
    setupExportImport() {
        const exportBtn = document.getElementById('export-data');
        const importBtn = document.getElementById('import-data');

        exportBtn.addEventListener('click', () => {
            const data = Storage.exportAllData();
            const filename = `focusflow-backup-${Utils.getDateString()}.json`;
            Utils.exportData(data, filename);
            Utils.showNotification('Data exported successfully!', 'success');
        });

        importBtn.addEventListener('click', () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.json';
            input.onchange = (e) => {
                const file = e.target.files[0];
                if (file) {
                    Utils.importData(file, (data) => {
                        if (Storage.importAllData(data)) {
                            Utils.showNotification('Data imported successfully!', 'success');
                            // Refresh all views
                            window.location.reload();
                        } else {
                            Utils.showNotification('Failed to import data', 'error');
                        }
                    });
                }
            };
            input.click();
        });
    },

    // Update greeting
    updateGreeting() {
        const greetingEl = document.getElementById('greeting');
        const dateEl = document.getElementById('current-date');

        if (greetingEl) {
            greetingEl.textContent = Utils.getGreeting();
        }

        if (dateEl) {
            dateEl.textContent = Utils.formatDate(new Date());
        }
    },

    // Update dashboard stats
    updateDashboardStats(stats) {
        const elements = {
            'tasks-completed': stats.tasksCompleted || 0,
            'habits-completed': stats.habitsCompleted || 0,
            'focus-minutes': stats.focusMinutes || 0,
            'current-streak': stats.currentStreak || 0
        };

        Object.entries(elements).forEach(([id, value]) => {
            const el = document.getElementById(id);
            if (el) {
                this.animateNumber(el, value);
            }
        });
    },

    // Animate number
    animateNumber(element, target) {
        const current = parseInt(element.textContent) || 0;

        // If value hasn't changed, don't animate
        if (current === target) {
            return;
        }

        // If difference is too large or element is already animating, just set the value
        if (Math.abs(target - current) > 100 || element.dataset.animating === 'true') {
            element.textContent = target;
            return;
        }

        // Mark element as animating
        element.dataset.animating = 'true';

        const increment = target > current ? 1 : -1;
        const duration = 1000;
        const steps = Math.abs(target - current);
        const stepDuration = steps > 0 ? duration / steps : 0;

        let value = current;
        const timer = setInterval(() => {
            value += increment;
            element.textContent = value;
            if (value === target) {
                clearInterval(timer);
                // Mark animation as complete
                element.dataset.animating = 'false';
            }
        }, stepDuration);
    }
};
