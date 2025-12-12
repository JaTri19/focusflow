/* ===================================
   FocusFlow - Main Application
   =================================== */

// Dashboard Module
const Dashboard = {
    // Update dashboard
    update() {
        this.updateStats();
        this.updateTodayTasks();
        this.updateQuote();
    },

    // Update statistics
    updateStats() {
        const stats = {
            tasksCompleted: TodoManager.getTodayCompletedCount(),
            habitsCompleted: HabitTracker.getTodayCompletedCount(),
            focusMinutes: Storage.getTodayPomodoroStats().focusTime,
            currentStreak: HabitTracker.getBestStreak()
        };

        UI.updateDashboardStats(stats);
    },

    // Update today's tasks preview
    updateTodayTasks() {
        const container = document.getElementById('dashboard-tasks-list');
        if (!container) return;

        const todayTasks = TodoManager.getTodayTasks();

        if (todayTasks.length === 0) {
            container.innerHTML = '<p class="empty-state">No tasks for today</p>';
            return;
        }

        container.innerHTML = '';

        todayTasks.slice(0, 5).forEach(task => {
            const taskEl = document.createElement('div');
            taskEl.className = 'dashboard-task-item';

            const isCompleted = task.status === 'done';

            taskEl.innerHTML = `
                <div class="dashboard-task-checkbox ${isCompleted ? 'checked' : ''}"></div>
                <div class="dashboard-task-text ${isCompleted ? 'completed' : ''}">${task.title}</div>
                <span class="dashboard-task-category ${task.category}">${task.category}</span>
            `;

            container.appendChild(taskEl);
        });
    },

    // Update motivational quote
    async updateQuote() {
        const quoteText = document.getElementById('daily-quote');
        const quoteAuthor = document.getElementById('quote-author');

        if (!quoteText || !quoteAuthor) return;

        // Get today's date as key
        const today = Utils.getDateString();
        const savedQuoteData = localStorage.getItem('focusflow_daily_quote');

        let quoteData;

        // Check if we have a quote for today
        if (savedQuoteData) {
            quoteData = JSON.parse(savedQuoteData);

            // If it's the same day, use cached quote
            if (quoteData.date === today) {
                quoteText.textContent = `"${quoteData.quote.text}"`;
                quoteAuthor.textContent = `— ${quoteData.quote.author}`;
                return;
            }
        }

        // New day - fetch new quote from API
        try {
            // Try to fetch from API
            const response = await fetch('https://api.quotable.io/random?maxLength=150', {
                signal: AbortSignal.timeout(5000) // 5 second timeout
            });

            if (response.ok) {
                const data = await response.json();
                quoteData = {
                    date: today,
                    quote: {
                        text: data.content,
                        author: data.author
                    },
                    source: 'api'
                };
            } else {
                throw new Error('API response not ok');
            }
        } catch (error) {
            // Fallback to local quote if API fails
            const localQuote = Utils.getRandomQuote();
            quoteData = {
                date: today,
                quote: localQuote,
                source: 'local'
            };
        }

        // Save to localStorage
        localStorage.setItem('focusflow_daily_quote', JSON.stringify(quoteData));

        // Update UI
        quoteText.textContent = `"${quoteData.quote.text}"`;
        quoteAuthor.textContent = `— ${quoteData.quote.author}`;
    }
};

// Expose modules to window BEFORE initialization
// This ensures they're available when UI.init() sets up event listeners
if (typeof window !== 'undefined') {
    window.Dashboard = Dashboard;
    window.TodoManager = TodoManager;
    window.HabitTracker = HabitTracker;
    window.PomodoroTimer = PomodoroTimer;
    window.Analytics = Analytics;
    window.WeeklyReview = WeeklyReview;
    window.MusicPlayer = MusicPlayer;
    window.Storage = Storage;
    window.Utils = Utils;
    window.UI = UI;

    window.FocusFlow = {
        Dashboard,
        TodoManager,
        HabitTracker,
        PomodoroTimer,
        Analytics,
        WeeklyReview,
        MusicPlayer,
        Storage,
        Utils,
        UI
    };
}

// Application Initialization
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    UI.init();
    TodoManager.init();
    HabitTracker.init();
    PomodoroTimer.init();
    Analytics.init();
    WeeklyReview.init();
    MusicPlayer.init();
    Dashboard.update();

    // Show welcome notification
    setTimeout(() => {
        Utils.showNotification('Welcome to FocusFlow! 🎯', 'success');
    }, 500);
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        // Page became visible, refresh data
        const activeView = document.querySelector('.view.active');
        if (activeView) {
            const viewId = activeView.id.replace('-view', '');
            UI.onViewChange(viewId);
        }
    }
});

// Prevent data loss on page unload
window.addEventListener('beforeunload', (e) => {
    // Data is already saved in real-time, but we can add a warning if timer is running
    if (PomodoroTimer.isRunning) {
        e.preventDefault();
        e.returnValue = 'You have a running Pomodoro timer. Are you sure you want to leave?';
    }
});
