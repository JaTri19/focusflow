/* ===================================
   Analytics Module
   =================================== */

const Analytics = {
    // Initialize
    init() {
        this.render();
    },

    // Render analytics
    render() {
        this.renderWeeklyChart();
        this.renderHeatmap();
        this.renderCompletionRate();
    },

    // Render weekly activity chart
    renderWeeklyChart() {
        const canvas = document.getElementById('weekly-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const data = this.getWeeklyData();

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Chart dimensions
        const padding = 40;
        const chartWidth = canvas.width - padding * 2;
        const chartHeight = canvas.height - padding * 2;
        const barWidth = chartWidth / 7;

        // Find max value
        const maxValue = Math.max(...data.map(d => d.tasks + d.habits + d.pomodoros), 1);

        // Draw bars
        data.forEach((day, index) => {
            const x = padding + index * barWidth;
            const totalValue = day.tasks + day.habits + day.pomodoros;
            const barHeight = (totalValue / maxValue) * chartHeight;
            const y = padding + chartHeight - barHeight;

            // Draw bar with gradient
            const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
            gradient.addColorStop(0, '#6366f1');
            gradient.addColorStop(1, '#8b5cf6');

            ctx.fillStyle = gradient;
            ctx.fillRect(x + 5, y, barWidth - 10, barHeight);

            // Draw day label
            ctx.fillStyle = getComputedStyle(document.documentElement)
                .getPropertyValue('--text-secondary').trim();
            ctx.font = '12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(day.label, x + barWidth / 2, canvas.height - 10);

            // Draw value
            ctx.fillStyle = getComputedStyle(document.documentElement)
                .getPropertyValue('--text-primary').trim();
            ctx.font = 'bold 14px Inter';
            ctx.fillText(totalValue, x + barWidth / 2, y - 5);
        });
    },

    // Get weekly data
    getWeeklyData() {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = new Date();
        const weekData = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateString = Utils.getDateString(date);

            weekData.push({
                label: days[date.getDay()],
                tasks: this.getTasksCompletedOnDate(dateString),
                habits: this.getHabitsCompletedOnDate(dateString),
                pomodoros: this.getPomodorosOnDate(dateString)
            });
        }

        return weekData;
    },

    // Get tasks completed on specific date
    getTasksCompletedOnDate(dateString) {
        const tasks = Storage.getTasks();
        return tasks.filter(task => {
            if (!task.completedAt) return false;
            return Utils.getDateString(new Date(task.completedAt)) === dateString;
        }).length;
    },

    // Get habits completed on specific date
    getHabitsCompletedOnDate(dateString) {
        const habits = Storage.getHabits();
        return habits.filter(habit =>
            habit.completedDates.includes(dateString)
        ).length;
    },

    // Get pomodoros on specific date
    getPomodorosOnDate(dateString) {
        const data = Storage.getPomodoroData();
        return data.sessions.filter(session => {
            if (session.mode !== 'focus') return false;
            return Utils.getDateString(new Date(session.date)) === dateString;
        }).length;
    },

    // Render heatmap
    renderHeatmap() {
        const container = document.getElementById('heatmap-container');
        if (!container) return;

        container.innerHTML = '';

        // Get last 35 days (5 weeks)
        const today = new Date();
        const heatmapData = [];

        for (let i = 34; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateString = Utils.getDateString(date);

            const tasks = this.getTasksCompletedOnDate(dateString);
            const habits = this.getHabitsCompletedOnDate(dateString);
            const pomodoros = this.getPomodorosOnDate(dateString);
            const total = tasks + habits + pomodoros;

            // Calculate intensity level (0-5)
            let level = 0;
            if (total > 0) level = 1;
            if (total >= 3) level = 2;
            if (total >= 6) level = 3;
            if (total >= 10) level = 4;
            if (total >= 15) level = 5;

            heatmapData.push({
                date: dateString,
                level,
                total,
                day: date.getDate()
            });
        }

        // Render heatmap
        heatmapData.forEach(data => {
            const day = document.createElement('div');
            day.className = 'heatmap-day';
            day.dataset.level = data.level;
            day.dataset.tooltip = `${data.date}: ${data.total} activities`;
            day.textContent = data.day;
            container.appendChild(day);
        });
    },

    // Render completion rate
    renderCompletionRate() {
        const circle = document.getElementById('completion-circle');
        const percentageEl = document.getElementById('completion-percentage');

        if (!circle || !percentageEl) return;

        const rate = this.getWeeklyCompletionRate();
        percentageEl.textContent = `${rate}%`;

        // Update conic gradient
        const angle = (rate / 100) * 360;
        circle.style.setProperty('--completion-angle', `${angle}deg`);
    },

    // Get weekly completion rate
    getWeeklyCompletionRate() {
        const tasks = Storage.getTasks();
        const today = new Date();
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);

        const weekTasks = tasks.filter(task => {
            const createdDate = new Date(task.createdAt);
            return createdDate >= weekAgo && createdDate <= today;
        });

        if (weekTasks.length === 0) return 0;

        const completedTasks = weekTasks.filter(task => task.status === 'done');
        return Math.round((completedTasks.length / weekTasks.length) * 100);
    }
};
