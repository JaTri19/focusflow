<template>
    <div class="widget analytics-widget heatmap-widget">
        <h3 class="widget-title">Productivity Heatmap</h3>
        <div class="heatmap-grid" ref="gridRef">
            <div 
                v-for="day in heatmapData" 
                :key="day.date" 
                class="heatmap-day"
                :data-level="day.level"
                @mouseenter="showTooltip($event, day)"
                @mouseleave="hideTooltip"
            >
                {{ day.day }}
            </div>
        </div>
        <div 
            v-if="tooltip.show" 
            class="heatmap-tooltip"
            :style="{ top: tooltip.y + 'px', left: tooltip.x + 'px' }"
        >
            {{ tooltip.text }}
        </div>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { Utils } from '../utils'
import { useTodos } from '../composables/useTodos'
import { useHabits } from '../composables/useHabits'
import { usePomodoro } from '../composables/usePomodoro'

const { tasks } = useTodos()
const { habits } = useHabits()
const { getPomodorosOnDate } = usePomodoro()

const gridRef = ref(null)

const tooltip = ref({
    show: false,
    text: '',
    x: 0,
    y: 0
})

const showTooltip = (event, day) => {
    if (!gridRef.value) return
    
    const cellRect = event.target.getBoundingClientRect()
    const gridRect = gridRef.value.getBoundingClientRect()
    
    // Calculate position relative to grid container
    const x = cellRect.left - gridRect.left + cellRect.width / 2
    const y = cellRect.top - gridRect.top + 140 // Reduced offset for closer positioning
    
    tooltip.value = {
        show: true,
        text: `${day.date}: ${day.total} activities`,
        x: x,
        y: y
    }
}

const hideTooltip = () => {
    tooltip.value.show = false
}

const heatmapData = computed(() => {
    // Last 35 days
    const today = new Date()
    const data = []
    
    for (let i = 34; i >= 0; i--) {
        const date = new Date(today)
        date.setDate(date.getDate() - i)
        const dateString = Utils.getDateString(date)
        
        const tasksCount = tasks.value.filter(task => {
            if (!task.completedAt) return false
            return Utils.getDateString(new Date(task.completedAt)) === dateString
        }).length

        const habitsCount = habits.value.filter(habit => 
            habit.completedDates.includes(dateString)
        ).length

        const pomodorosCount = getPomodorosOnDate(dateString)
        const total = tasksCount + habitsCount + pomodorosCount
        
        let level = 0
        if (total > 0) level = 1
        if (total >= 3) level = 2
        if (total >= 6) level = 3
        if (total >= 10) level = 4
        if (total >= 15) level = 5

        data.push({
            date: dateString,
            day: date.getDate(),
            level,
            total
        })
    }
    return data
})
</script>

<style scoped>
.heatmap-widget {
    position: relative;
}

.heatmap-grid {
    position: relative;
}

.heatmap-tooltip {
    position: absolute;
    transform: translate(-50%, -100%);
    background: var(--bg-primary);
    color: var(--text-primary);
    padding: 0.5rem 0.75rem;
    border-radius: var(--radius-sm);
    font-size: 0.75rem;
    white-space: nowrap;
    box-shadow: var(--shadow-lg);
    border: 1px solid var(--border-color);
    z-index: 100;
    pointer-events: none;
    animation: tooltipFadeIn 0.15s ease;
}

@keyframes tooltipFadeIn {
    from {
        opacity: 0;
        transform: translate(-50%, -90%);
    }
    to {
        opacity: 1;
        transform: translate(-50%, -100%);
    }
}
</style>
