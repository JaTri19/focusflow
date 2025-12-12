<template>
    <section class="view active" id="dashboard-view">
        <div class="view-header">
            <div>
                <h2 class="view-title" id="greeting">{{ greeting }}</h2>
                <p class="view-subtitle" id="current-date">{{ currentDate }}</p>
            </div>
            <div class="dashboard-clock">
                <div class="clock-time">{{ currentTime }}</div>
                <div class="clock-label">{{ timeOfDay }}</div>
            </div>
        </div>

        <div class="dashboard-grid">
            <!-- Quick Stats -->
            <div class="widget stats-widget">
                <h3 class="widget-title">Today's Overview</h3>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">✓</div>
                        <div class="stat-info">
                            <div class="stat-value" id="tasks-completed">{{ todayCompletedCount }}</div>
                            <div class="stat-label">Tasks Done</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🎯</div>
                        <div class="stat-info">
                            <div class="stat-value" id="habits-completed">{{ todayHabitsCompleted }}</div>
                            <div class="stat-label">Habits</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">⏱️</div>
                        <div class="stat-info">
                            <div class="stat-value" id="focus-minutes">{{ focusMinutes }}</div>
                            <div class="stat-label">Focus Min</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🔥</div>
                        <div class="stat-info">
                            <div class="stat-value" id="current-streak">{{ bestStreak }}</div>
                            <div class="stat-label">Day Streak</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Quick Tasks -->
            <div class="widget tasks-preview-widget">
                <h3 class="widget-title">Today's Tasks</h3>
                <div id="dashboard-tasks-list" class="dashboard-tasks-list">
                    <p v-if="todayTasks.length === 0" class="empty-state">No tasks for today</p>
                    <div v-else v-for="task in todayTasks" :key="task.id" class="task-card">
                         <!-- Simplified task card for dashboard -->
                        <div class="task-card-header">
                            <div class="task-card-title">{{ task.title }}</div>
                            <span class="task-priority" :class="task.priority">{{ task.priority }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Motivation Quote -->
            <div class="widget quote-widget" @click="refreshQuote" title="Click for new quote">
                <div class="quote-source-badge" :class="{ online: isOnlineQuote }">
                    {{ isOnlineQuote ? '🌐 Online' : '📚 Offline' }}
                </div>
                <div class="quote-icon">{{ currentQuote.icon }}</div>
                <blockquote class="quote-text" id="daily-quote">
                    "{{ currentQuote.text }}"
                </blockquote>
                <cite class="quote-author" id="quote-author">— {{ currentQuote.author }}</cite>
                <div class="quote-refresh-hint">✨ Click for new quote</div>
            </div>
        </div>
    </section>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useTodos } from '../composables/useTodos'
import { useHabits } from '../composables/useHabits'
import { usePomodoro } from '../composables/usePomodoro'
import { Utils } from '../utils'

const { todayTasks, todayCompletedCount } = useTodos()
const { habits } = useHabits()
const { getTodayStats } = usePomodoro()

// Clock state
const currentTime = ref('')
const timeOfDay = ref('')
let clockInterval = null

// Quotes collection (offline fallback)
const quotes = [
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain", icon: "💡" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill", icon: "🎯" },
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs", icon: "❤️" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt", icon: "🌟" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson", icon: "⏰" },
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt", icon: "🌈" },
    { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius", icon: "🐢" },
    { text: "Everything you've ever wanted is on the other side of fear.", author: "George Addair", icon: "🚀" },
    { text: "Success is not how high you have climbed, but how you make a positive difference to the world.", author: "Roy T. Bennett", icon: "🌍" },
    { text: "Don't be pushed around by the fears in your mind. Be led by the dreams in your heart.", author: "Roy T. Bennett", icon: "💭" },
    { text: "Hardships often prepare ordinary people for an extraordinary destiny.", author: "C.S. Lewis", icon: "⚡" },
    { text: "The only impossible journey is the one you never begin.", author: "Tony Robbins", icon: "🛤️" },
    { text: "Your limitation—it's only your imagination.", author: "Unknown", icon: "🎨" },
    { text: "Great things never come from comfort zones.", author: "Unknown", icon: "🔥" },
    { text: "Dream it. Wish it. Do it.", author: "Unknown", icon: "✨" },
    { text: "Success doesn't just find you. You have to go out and get it.", author: "Unknown", icon: "🏆" },
    { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown", icon: "💪" },
    { text: "Dream bigger. Do bigger.", author: "Unknown", icon: "🌠" },
    { text: "Don't stop when you're tired. Stop when you're done.", author: "Unknown", icon: "🎪" },
    { text: "Wake up with determination. Go to bed with satisfaction.", author: "Unknown", icon: "🌅" },
    { text: "Do something today that your future self will thank you for.", author: "Sean Patrick Flanery", icon: "🙏" },
    { text: "Little things make big days.", author: "Unknown", icon: "🌸" },
    { text: "It's going to be hard, but hard does not mean impossible.", author: "Unknown", icon: "💎" },
    { text: "Don't wait for opportunity. Create it.", author: "Unknown", icon: "🔨" },
    { text: "Sometimes we're tested not to show our weaknesses, but to discover our strengths.", author: "Unknown", icon: "🦁" }
]

const currentQuote = ref({ text: "", author: "", icon: "💡" })
const isOnlineQuote = ref(false)

// Get random icon for online quotes
const getRandomIcon = () => {
    const icons = ["💡", "🎯", "❤️", "🌟", "⏰", "🌈", "🐢", "🚀", "🌍", "💭", "⚡", "🛤️", "🎨", "🔥", "✨", "🏆", "💪", "🌠", "🎪", "🌅", "🙏", "🌸", "💎", "🔨", "🦁"]
    return icons[Math.floor(Math.random() * icons.length)]
}

// Fetch quote from API
const fetchOnlineQuote = async () => {
    try {
        const response = await fetch('https://api.quotable.io/random')
        if (!response.ok) throw new Error('API request failed')
        
        const data = await response.json()
        currentQuote.value = {
            text: data.content,
            author: data.author,
            icon: getRandomIcon()
        }
        isOnlineQuote.value = true
        console.log('✅ Online quote loaded from API')
        return true
    } catch (error) {
        console.log('⚠️ Failed to fetch online quote, using offline fallback')
        return false
    }
}

// Get quote based on day of year (changes daily)
const getDailyQuoteIndex = () => {
    const now = new Date()
    const start = new Date(now.getFullYear(), 0, 0)
    const diff = now - start
    const oneDay = 1000 * 60 * 60 * 24
    const dayOfYear = Math.floor(diff / oneDay)
    return dayOfYear % quotes.length
}

// Get offline quote
const getOfflineQuote = () => {
    const dailyIndex = getDailyQuoteIndex()
    currentQuote.value = quotes[dailyIndex]
    isOnlineQuote.value = false
}

// Initialize quote (try online first, fallback to offline)
const initQuote = async () => {
    const success = await fetchOnlineQuote()
    if (!success) {
        getOfflineQuote()
    }
}

// Refresh to new quote (try online first)
const refreshQuote = async () => {
    const success = await fetchOnlineQuote()
    
    if (!success) {
        // Fallback to offline random quote
        let newIndex
        const currentIndex = quotes.findIndex(q => q.text === currentQuote.value.text)
        
        // Get different quote than current
        do {
            newIndex = Math.floor(Math.random() * quotes.length)
        } while (newIndex === currentIndex && quotes.length > 1)
        
        currentQuote.value = quotes[newIndex]
        isOnlineQuote.value = false
    }
}

const updateClock = () => {
    const now = new Date()
    const hours = now.getHours()
    const minutes = now.getMinutes()
    const seconds = now.getSeconds()
    
    // Format time as HH:MM:SS
    currentTime.value = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    
    // Determine time of day
    if (hours < 12) {
        timeOfDay.value = 'Morning'
    } else if (hours < 17) {
        timeOfDay.value = 'Afternoon'
    } else if (hours < 21) {
        timeOfDay.value = 'Evening'
    } else {
        timeOfDay.value = 'Night'
    }
}

onMounted(() => {
    updateClock()
    clockInterval = setInterval(updateClock, 1000)
    initQuote()
})

onUnmounted(() => {
    if (clockInterval) {
        clearInterval(clockInterval)
    }
})

// Calculate today's completed habits
const todayHabitsCompleted = computed(() => {
    const today = Utils.getDateString()
    return habits.value.filter(habit => 
        habit.completedDates && habit.completedDates.includes(today)
    ).length
})

// Get focus minutes from pomodoro
const focusMinutes = computed(() => {
    const stats = getTodayStats()
    return stats.focusTime
})

// Get best streak from all habits
const bestStreak = computed(() => {
    if (habits.value.length === 0) return 0
    const streaks = habits.value.map(habit => {
        if (!habit.completedDates || habit.completedDates.length === 0) return 0
        return Utils.calculateStreak(habit.completedDates)
    })
    return Math.max(...streaks, 0)
})

const greeting = computed(() => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 18) return 'Good Afternoon'
    return 'Good Evening'
})

const currentDate = computed(() => {
    return new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
})
</script>

<style scoped>
.dashboard-clock {
    text-align: right;
    background: var(--accent-gradient);
    padding: 1rem 1.5rem;
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-md);
    min-width: 180px;
}

.clock-time {
    font-size: 2rem;
    font-weight: 700;
    color: white;
    font-family: 'Courier New', monospace;
    letter-spacing: 0.05em;
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.clock-label {
    font-size: 0.875rem;
    color: rgba(255, 255, 255, 0.9);
    font-weight: 600;
    margin-top: 0.25rem;
    text-transform: uppercase;
    letter-spacing: 0.1em;
}

.quote-widget {
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
}

.quote-widget::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.1), transparent);
    transition: left 0.5s;
}

.quote-widget:hover::before {
    left: 100%;
}

.quote-widget:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.quote-widget:active {
    transform: translateY(-2px);
}

.quote-refresh-hint {
    font-size: 0.75rem;
    color: var(--text-tertiary);
    margin-top: 0.75rem;
    opacity: 0;
    transition: opacity 0.3s ease;
    text-align: center;
}

.quote-widget:hover .quote-refresh-hint {
    opacity: 1;
}

.quote-source-badge {
    position: absolute;
    top: 1rem;
    right: 1rem;
    padding: 0.25rem 0.75rem;
    border-radius: 12px;
    font-size: 0.7rem;
    font-weight: 600;
    background: rgba(107, 114, 128, 0.15);
    color: #6b7280;
    border: 1px solid rgba(107, 114, 128, 0.2);
    transition: all 0.3s ease;
}

.quote-source-badge.online {
    background: rgba(16, 185, 129, 0.15);
    color: #10b981;
    border-color: rgba(16, 185, 129, 0.3);
}
</style>
