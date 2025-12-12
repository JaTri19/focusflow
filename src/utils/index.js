export const Utils = {
    // Generate unique ID
    generateId() {
        return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },

    // Get date string (YYYY-MM-DD)
    getDateString(date = new Date()) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    // Check if date is in the past
    isPast(dateString) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const date = new Date(dateString);
        return date < today;
    },

    // Check if date is today
    isToday(date) {
        const today = new Date();
        return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
    },

    // Calculate Streak
    calculateStreak(completedDates) {
        if (!completedDates || completedDates.length === 0) return 0;

        const sortedDates = [...completedDates].sort((a, b) => new Date(b) - new Date(a)); // Descending
        const today = this.getDateString();
        const yesterday = this.getDateString(new Date(Date.now() - 86400000));

        let streak = 0;
        let currentDateCheck = today;

        // If not done today, check if done yesterday to start streak (unless streak broken)
        if (!sortedDates.includes(today)) {
            if (sortedDates.includes(yesterday)) {
                currentDateCheck = yesterday;
            } else {
                return 0; // Streak broken
            }
        }

        // Iterate backwards
        let checkDate = new Date(currentDateCheck);
        while (true) {
            const dateStr = this.getDateString(checkDate);
            if (sortedDates.includes(dateStr)) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }
        return streak;
    },

    // Show Notification
    showNotification(message, type = 'info') {
        // Simple alert replacement with visual feedback in dev 
        // In a real app we would use a proper toast store
        const div = document.createElement('div');
        div.style.position = 'fixed';
        div.style.bottom = '20px';
        div.style.right = '20px';
        div.style.padding = '10px 20px';
        div.style.borderRadius = '8px';
        div.style.background = type === 'success' ? '#10b981' : '#3b82f6';
        div.style.color = 'white';
        div.style.zIndex = '9999';
        div.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
        div.innerText = message;
        document.body.appendChild(div);
        setTimeout(() => {
            div.remove();
        }, 3000);
    },

    // Format Time (seconds to MM:SS)
    formatTime(seconds) {
        const totalSeconds = Math.floor(seconds);
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
}
