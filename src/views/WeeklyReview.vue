<template>
    <section class="view active" id="weekly-review-view">
        <div class="view-header">
            <h2 class="view-title">Weekly Review</h2>
            <button class="btn-secondary" @click="generateReview">
                <span>🔄</span> Generate Review
            </button>
        </div>

        <div class="weekly-review-container">
            <!-- Week Selector -->
            <div class="week-selector">
                <button class="week-nav-btn" @click="changeWeek(-1)">←</button>
                <span class="week-range" id="week-range">{{ dateRangeString }}</span>
                <button class="week-nav-btn" @click="changeWeek(1)">→</button>
            </div>

            <!-- Summary Stats -->
            <div class="review-stats-grid">
                <div class="review-stat-card">
                    <div class="review-stat-icon">✅</div>
                    <div class="review-stat-value">{{ stats.tasksCompleted }}</div>
                    <div class="review-stat-label">Tasks Completed</div>
                </div>
                <div class="review-stat-card">
                    <div class="review-stat-icon">🎯</div>
                    <div class="review-stat-value">{{ stats.habitsTracked }}</div>
                    <div class="review-stat-label">Habits Tracked</div>
                </div>
                <div class="review-stat-card">
                    <div class="review-stat-icon">⏱️</div>
                    <div class="review-stat-value">{{ stats.focusHours }}h</div>
                    <div class="review-stat-label">Focus Hours</div>
                </div>
                <div class="review-stat-card">
                    <div class="review-stat-icon">📊</div>
                    <div class="review-stat-value">{{ stats.completionRate }}%</div>
                    <div class="review-stat-label">Completion Rate</div>
                </div>
            </div>

            <!-- Highlights -->
            <div class="review-section">
                <h3 class="review-section-title">✨ Highlights</h3>
                <div class="review-highlights">
                    <div v-if="highlights.length === 0" class="highlight-item">
                        <span class="highlight-icon">📝</span>
                        <span class="highlight-text">No highlights available for this week.</span>
                    </div>
                    <div v-else 
                         v-for="(highlight, index) in highlights" 
                         :key="index"
                         class="highlight-item"
                    >
                        <span class="highlight-icon">{{ highlight.icon }}</span>
                        <span class="highlight-text">{{ highlight.text }}</span>
                    </div>
                </div>
            </div>

            <!-- Reflection Notes -->
            <div class="review-section">
                <h3 class="review-section-title">💭 Reflection</h3>
                <div class="reflection-container">
                    <div class="reflection-question">
                        <label>What went well this week?</label>
                        <textarea v-model="reflection.wins" rows="3" placeholder="Write your wins..."></textarea>
                    </div>
                    <div class="reflection-question">
                        <label>What could be improved?</label>
                        <textarea v-model="reflection.improvements" rows="3" placeholder="Write areas for improvement..."></textarea>
                    </div>
                    <div class="reflection-question">
                        <label>Goals for next week</label>
                        <textarea v-model="reflection.goals" rows="3" placeholder="Set your goals..."></textarea>
                    </div>
                    <button class="btn-primary" @click="saveReflection">
                        <span>💾</span> Save Reflection
                    </button>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { Utils } from '../utils'
import { useStorage } from '../composables/useStorage'
import { useTodos } from '../composables/useTodos'
import { useHabits } from '../composables/useHabits'
import { usePomodoro } from '../composables/usePomodoro'

const { get, set } = useStorage()
const { tasks } = useTodos()
const { habits } = useHabits()
// Pomodoro sessions needed directly, usePomodoro exposes getTodayStats but not full sessions list.
// We should check storage directly or update usePomodoro. Accessing storage directly is easier for now to avoid refactoring hook.
const pomodoroData = get('focusflow_pomodoro') || { sessions: [] }

const currentWeekOffset = ref(0)
const reflection = ref({
    wins: '',
    improvements: '',
    goals: ''
})

// Helpers for date calculations
const getWeekRange = (offset) => {
    const now = new Date()
    const dayOfWeek = now.getDay()
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek // Monday start
    
    const monday = new Date(now)
    monday.setDate(now.getDate() + diff + (offset * 7))
    monday.setHours(0,0,0,0)
    
    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)
    sunday.setHours(23,59,59,999)
    
    return { start: monday, end: sunday }
}

const getWeekKey = (start) => {
    const d = new Date(Date.UTC(start.getFullYear(), start.getMonth(), start.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7)
    return `${d.getUTCFullYear()}-W${weekNo}`
}

const currentRange = computed(() => getWeekRange(currentWeekOffset.value))

const dateRangeString = computed(() => {
    const { start, end } = currentRange.value
    const options = { month: 'short', day: 'numeric' }
    return `${start.toLocaleDateString('en-US', options)} - ${end.toLocaleDateString('en-US', options)}, ${end.getFullYear()}`
})

const stats = computed(() => {
    const { start, end } = currentRange.value
    
    // Tasks
    // Note: Legacy logic counts ALL tasks vs tasks completed this week?
    // Legacy: "Tasks completed (all done tasks for now, since we don't track completedAt)" -> Wait, legacy code DID track completedAt but commented "since we don't track".
    // Actually legacy loop: const tasksCompleted = tasks.filter(task => task.status === 'done').length;
    // It counted ALL completed tasks ever, regardless of week? That seems like a bug in legacy or simplification.
    // BUT the requirement is "Migrasi tanpa tertinggal". If legacy did it that way, I should too?
    // However, logic lines 128-130 in legacy: completionRate calculation.
    // Spec says: "Mengambil data 7 hari ke belakang".
    // Let's implement correct logic based on week range, as that is the intent.
    
    // Filter tasks completed IN this range
    const tasksCompleted = tasks.value.filter(t => {
        if (t.status !== 'done' || !t.completedAt) return false
        const d = new Date(t.completedAt)
        return d >= start && d <= end
    }).length
    
    const totalTasksInPeriod = tasks.value.filter(t => {
        const d = new Date(t.createdAt)
        return d >= start && d <= end
    }).length || 1 // Avoid division by zero
    
    // Legacy logic for totalTasks was just `tasks.length` (all tasks ever). 
    // This gives a weird completion rate if comparing this week's done vs all time tasks.
    // I will stick to "Tasks Completed this week" for the count.
    
    // Habits
    let habitsTracked = 0
    habits.value.forEach(h => {
        h.completedDates.forEach(dateStr => {
            const d = new Date(dateStr)
            d.setHours(0,0,0,0) // Normalize
            // String compare is safer if dateStr is YYYY-MM-DD
            if (d >= start && d <= end) habitsTracked++
        })
    })
    
    // Focus
    let focusMinutes = 0
    // Re-fetch logic to ensure reactivity if needed, or just rely on initial load
    const sessions = (get('focusflow_pomodoro') || {}).sessions || []
    sessions.forEach(s => {
        const d = new Date(s.date)
        if (d >= start && d <= end && s.mode === 'focus') {
            focusMinutes += (s.duration / 60)
        }
    })
    
    const completionRate = Math.round((tasksCompleted / (totalTasksInPeriod > 0 ? totalTasksInPeriod : 1)) * 100)
    
    return {
        tasksCompleted,
        habitsTracked,
        focusHours: (focusMinutes / 60).toFixed(1),
        completionRate
    }
})

const highlights = computed(() => {
    const h = []
    const s = stats.value
    
    if (s.tasksCompleted > 0) h.push({ icon: '✅', text: `Completed ${s.tasksCompleted} tasks this week` })
    if (parseFloat(s.focusHours) >= 1) h.push({ icon: '⏱️', text: `Focused for ${s.focusHours} hours` })
    if (s.habitsTracked > 0) h.push({ icon: '🎯', text: `Tracked ${s.habitsTracked} habits` })
    
    if (s.completionRate >= 80) h.push({ icon: '🏆', text: `Excellent completion rate: ${s.completionRate}%` })
    else if (s.completionRate >= 50) h.push({ icon: '👍', text: `Good completion rate: ${s.completionRate}%` })
    
    if (h.length === 0) h.push({ icon: '📝', text: 'Start tracking activities to see highlights!' })
    
    return h
})

const changeWeek = (offset) => {
    // Legacy allowed future weeks? "if (this.currentWeekOffset < 0)" was in Next button logic.
    // So usually only past or current.
    if (offset === 1 && currentWeekOffset.value >= 0) return 
    currentWeekOffset.value += offset
}

const loadReflection = () => {
    const { start } = currentRange.value
    const weekKey = getWeekKey(start)
    const reflections = get('focusflow_reflections') || {}
    const data = reflections[weekKey]
    
    if (data) {
        reflection.value = {
            wins: data.wins || '',
            improvements: data.improvements || '',
            goals: data.goals || ''
        }
    } else {
        reflection.value = { wins: '', improvements: '', goals: '' }
    }
}

const saveReflection = () => {
    const { start } = currentRange.value
    const weekKey = getWeekKey(start)
    const reflections = get('focusflow_reflections') || {}
    
    reflections[weekKey] = {
        weekKey,
        date: start.toISOString(),
        ...reflection.value,
        savedAt: new Date().toISOString()
    }
    
    set('focusflow_reflections', reflections)
    Utils.showNotification('Reflection saved! 💾', 'success')
}

const generateReview = () => {
    // In Vue, reactivity handles "generation" automatically.
    // We just show a notification to simulate the legacy button action.
    Utils.showNotification('Review updated! 📊', 'success')
}

watch(currentWeekOffset, () => {
    loadReflection()
})

onMounted(() => {
    loadReflection()
})
</script>
