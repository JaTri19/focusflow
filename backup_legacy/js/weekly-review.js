/* ===================================
   Weekly Review Module
   =================================== */

const WeeklyReview = {
    currentWeekOffset: 0, // 0 = current week, -1 = last week, etc.

    // Initialize
    init() {
        this.setupEventListeners();
        this.render();
    },

    // Setup event listeners
    setupEventListeners() {
        const prevWeekBtn = document.getElementById('prev-week');
        const nextWeekBtn = document.getElementById('next-week');
        const generateBtn = document.getElementById('generate-review-btn');
        const saveReflectionBtn = document.getElementById('save-reflection-btn');

        if (prevWeekBtn) {
            prevWeekBtn.addEventListener('click', () => {
                this.currentWeekOffset--;
                this.render();
            });
        }

        if (nextWeekBtn) {
            nextWeekBtn.addEventListener('click', () => {
                if (this.currentWeekOffset < 0) {
                    this.currentWeekOffset++;
                    this.render();
                }
            });
        }

        if (generateBtn) {
            generateBtn.addEventListener('click', () => {
                this.generateReview();
            });
        }

        if (saveReflectionBtn) {
            saveReflectionBtn.addEventListener('click', () => {
                this.saveReflection();
            });
        }
    },

    // Get week date range
    getWeekRange(offset = 0) {
        const now = new Date();
        const dayOfWeek = now.getDay();
        const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Monday as start

        const monday = new Date(now);
        monday.setDate(now.getDate() + diff + (offset * 7));
        monday.setHours(0, 0, 0, 0);

        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        sunday.setHours(23, 59, 59, 999);

        return { start: monday, end: sunday };
    },

    // Format week range
    formatWeekRange(start, end) {
        const options = { month: 'short', day: 'numeric' };
        const startStr = start.toLocaleDateString('en-US', options);
        const endStr = end.toLocaleDateString('en-US', options);
        const year = end.getFullYear();
        return `${startStr} - ${endStr}, ${year}`;
    },

    // Get week key for storage
    getWeekKey(start) {
        const year = start.getFullYear();
        const weekNum = this.getWeekNumber(start);
        return `${year}-W${weekNum}`;
    },

    // Get week number
    getWeekNumber(date) {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        const dayNum = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
        return weekNo;
    },

    // Calculate stats for week
    calculateWeekStats(start, end) {
        const tasks = Storage.getTasks() || [];
        const habits = Storage.getHabits() || [];
        const pomodoroData = Storage.getPomodoroData();
        const pomodoro = pomodoroData.sessions || [];

        // Tasks completed (all done tasks for now, since we don't track completedAt)
        const tasksCompleted = tasks.filter(task => task.status === 'done').length;

        // Total tasks
        const totalTasks = tasks.length;

        // Habits tracked
        let habitsTracked = 0;
        habits.forEach(habit => {
            if (!habit.completedDates) return;
            habit.completedDates.forEach(dateStr => {
                const date = new Date(dateStr);
                if (date >= start && date <= end) {
                    habitsTracked++;
                }
            });
        });

        // Focus time (in minutes)
        let focusMinutes = 0;
        pomodoro.forEach(session => {
            const sessionDate = new Date(session.date);
            if (sessionDate >= start && sessionDate <= end && session.mode === 'focus') {
                focusMinutes += session.duration / 60;
            }
        });

        // Completion rate
        const completionRate = totalTasks > 0
            ? Math.round((tasksCompleted / totalTasks) * 100)
            : 0;

        const stats = {
            tasksCompleted,
            totalTasks,
            habitsTracked,
            focusMinutes: Math.round(focusMinutes),
            focusHours: (focusMinutes / 60).toFixed(1),
            completionRate
        };

        return stats;
    },

    // Generate highlights
    generateHighlights(stats) {
        const highlights = [];

        if (stats.tasksCompleted > 0) {
            highlights.push({
                icon: '✅',
                text: `Completed ${stats.tasksCompleted} task${stats.tasksCompleted > 1 ? 's' : ''} this week`
            });
        }

        if (stats.focusHours >= 1) {
            highlights.push({
                icon: '⏱️',
                text: `Focused for ${stats.focusHours} hours using Pomodoro technique`
            });
        }

        if (stats.habitsTracked > 0) {
            highlights.push({
                icon: '🎯',
                text: `Tracked ${stats.habitsTracked} habit${stats.habitsTracked > 1 ? 's' : ''}`
            });
        }

        if (stats.completionRate >= 80) {
            highlights.push({
                icon: '🏆',
                text: `Excellent completion rate of ${stats.completionRate}%!`
            });
        } else if (stats.completionRate >= 50) {
            highlights.push({
                icon: '👍',
                text: `Good completion rate of ${stats.completionRate}%`
            });
        }

        if (highlights.length === 0) {
            highlights.push({
                icon: '📝',
                text: 'Start tracking your tasks and habits to see highlights here!'
            });
        }

        return highlights;
    },

    // Render review
    render() {
        const { start, end } = this.getWeekRange(this.currentWeekOffset);
        const stats = this.calculateWeekStats(start, end);
        const highlights = this.generateHighlights(stats);

        // Update week range
        const weekRangeEl = document.getElementById('week-range');
        if (weekRangeEl) {
            weekRangeEl.textContent = this.formatWeekRange(start, end);
        }

        // Update stats
        const tasksEl = document.getElementById('review-tasks-completed');
        const habitsEl = document.getElementById('review-habits-done');
        const focusEl = document.getElementById('review-focus-time');
        const rateEl = document.getElementById('review-completion-rate');

        if (tasksEl) tasksEl.textContent = stats.tasksCompleted;
        if (habitsEl) habitsEl.textContent = stats.habitsTracked;
        if (focusEl) focusEl.textContent = stats.focusHours + 'h';
        if (rateEl) rateEl.textContent = stats.completionRate + '%';

        // Update highlights
        const highlightsEl = document.getElementById('review-highlights');
        if (highlightsEl) {
            highlightsEl.innerHTML = highlights.map(h => `
                <div class="highlight-item">
                    <span class="highlight-icon">${h.icon}</span>
                    <span class="highlight-text">${h.text}</span>
                </div>
            `).join('');
        }

        // Load reflection
        this.loadReflection(start);
    },

    // Generate review (refresh)
    generateReview() {
        this.render();
        Utils.showNotification('Review updated! 📊', 'success');
    },

    // Save reflection
    saveReflection() {
        const { start } = this.getWeekRange(this.currentWeekOffset);
        const weekKey = this.getWeekKey(start);

        const wins = document.getElementById('reflection-wins').value;
        const improvements = document.getElementById('reflection-improvements').value;
        const goals = document.getElementById('reflection-goals').value;

        const reflection = {
            weekKey,
            date: start.toISOString(),
            wins,
            improvements,
            goals,
            savedAt: new Date().toISOString()
        };

        // Save to localStorage
        const reflections = Storage.get('focusflow_reflections') || {};
        reflections[weekKey] = reflection;
        Storage.set('focusflow_reflections', reflections);

        Utils.showNotification('Reflection saved! 💾', 'success');
    },

    // Load reflection
    loadReflection(start) {
        const weekKey = this.getWeekKey(start);
        const reflections = Storage.get('focusflow_reflections') || {};
        const reflection = reflections[weekKey];

        const winsEl = document.getElementById('reflection-wins');
        const improvementsEl = document.getElementById('reflection-improvements');
        const goalsEl = document.getElementById('reflection-goals');

        if (reflection) {
            if (winsEl) winsEl.value = reflection.wins || '';
            if (improvementsEl) improvementsEl.value = reflection.improvements || '';
            if (goalsEl) goalsEl.value = reflection.goals || '';
        } else {
            if (winsEl) winsEl.value = '';
            if (improvementsEl) improvementsEl.value = '';
            if (goalsEl) goalsEl.value = '';
        }
    }
};
