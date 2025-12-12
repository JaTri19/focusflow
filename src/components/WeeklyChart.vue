<template>
    <div class="widget analytics-widget">
        <h3 class="widget-title">Weekly Activity</h3>
        <canvas ref="canvasRef" width="400" height="200"></canvas>
    </div>
</template>

<script setup>
import { ref, onMounted, watchEffect } from 'vue'
import { Utils } from '../utils'
import { useTodos } from '../composables/useTodos'
import { useHabits } from '../composables/useHabits'
import { usePomodoro } from '../composables/usePomodoro'

const canvasRef = ref(null)
const { tasks } = useTodos() // Need raw tasks to filter
const { habits } = useHabits() // Need raw habits
const { getPomodorosOnDate } = usePomodoro()

// Helper to get raw data points
const getWeeklyData = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const today = new Date()
    const weekData = []

    for (let i = 6; i >= 0; i--) {
        const date = new Date(today)
        date.setDate(date.getDate() - i)
        const dateString = Utils.getDateString(date)

        // Calculate tasks done on this date
        // Note: useTodos doesn't expose a simple "getTasksOnDate" function for *all* past dates efficiently without raw access.
        // We accessed `tasks` ref directly above.
        const tasksCount = tasks.value.filter(task => {
            if (!task.completedAt) return false
            return Utils.getDateString(new Date(task.completedAt)) === dateString
        }).length

        // Habits
        const habitsCount = habits.value.filter(habit => 
            habit.completedDates.includes(dateString)
        ).length

        // Pomodoros
        const pomodorosCount = getPomodorosOnDate(dateString)

        weekData.push({
            label: days[date.getDay()],
            tasks: tasksCount,
            habits: habitsCount,
            pomodoros: pomodorosCount
        })
    }
    return weekData
}

const renderChart = () => {
    const canvas = canvasRef.value
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const data = getWeeklyData()

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    const padding = 40
    const chartWidth = canvas.width - padding * 2
    const chartHeight = canvas.height - padding * 2
    const barWidth = chartWidth / 7

    const maxValue = Math.max(...data.map(d => d.tasks + d.habits + d.pomodoros), 1)

    // Helper to get CSS variables
    const getCssVar = (name) => {
        return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
    }
    
    // Check dark mode via body class or similar if needed, but css vars usually handle it if set on :root/body
    const textSecondary = getCssVar('--text-secondary') || '#64748b'
    const textPrimary = getCssVar('--text-primary') || '#0f172a'

    data.forEach((day, index) => {
        const x = padding + index * barWidth
        const totalValue = day.tasks + day.habits + day.pomodoros
        const barHeight = (totalValue / maxValue) * chartHeight
        const y = padding + chartHeight - barHeight

        // Draw bar
        const gradient = ctx.createLinearGradient(x, y, x, y + barHeight)
        gradient.addColorStop(0, '#6366f1')
        gradient.addColorStop(1, '#8b5cf6')

        ctx.fillStyle = gradient
        ctx.fillRect(x + 5, y, barWidth - 10, barHeight)

        // Labels
        ctx.fillStyle = textSecondary
        ctx.font = '12px Inter'
        ctx.textAlign = 'center'
        ctx.fillText(day.label, x + barWidth / 2, canvas.height - 10)

        // Value
        ctx.fillStyle = textPrimary
        ctx.font = 'bold 14px Inter'
        ctx.fillText(totalValue.toString(), x + barWidth / 2, y - 5)
    })
}

onMounted(() => {
    renderChart()
})

// Re-render when data changes
watchEffect(() => {
    // Access dependencies to trigger re-run
    if (tasks.value && habits.value) {
        renderChart()
    }
})
</script>
