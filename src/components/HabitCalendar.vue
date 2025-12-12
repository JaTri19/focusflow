<template>
    <div class="habit-calendar">
         <div v-for="day in calendarDays" 
             :key="day.id" 
             class="habit-day"
             :class="{
                 'completed': day.isCompleted,
                 'today': day.isToday,
                 'future': day.isFuture,
                 'disabled': day.isDisabled
             }"
             :title="day.isDisabled ? 'Can only track today and yesterday' : ''"
             @click="handleDayClick(day)"
         >
            <div class="habit-day-number" v-if="day.date">{{ day.number }}</div>
         </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { Utils } from '../utils'

const props = defineProps({
    habit: Object
})

const emit = defineEmits(['toggle'])

const calendarDays = computed(() => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()
    
    const days = []
    
    // Empty cells
    for (let i = 0; i < startingDayOfWeek; i++) {
        days.push({ id: `empty-${i}`, empty: true })
    }
    
    const yesterdayDate = new Date(now)
    yesterdayDate.setDate(yesterdayDate.getDate() - 1)
    yesterdayDate.setHours(0,0,0,0)
    
    const todayDate = new Date(now)
    todayDate.setHours(0,0,0,0)

    for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(year, month, d)
        date.setHours(0,0,0,0)
        const dateString = Utils.getDateString(date)
        const isCompleted = props.habit.completedDates.includes(dateString)
        const isToday = d === now.getDate()
        const isFuture = date > todayDate
        
        // Logic from legacy: only today and yesterday are clickable
        const isYesterday = date.getTime() === yesterdayDate.getTime()
        const isClickable = isToday || isYesterday
        const isTooOld = date < yesterdayDate
        
        days.push({
            id: dateString,
            date: dateString,
            number: d,
            isCompleted,
            isToday,
            isFuture,
            isDisabled: isTooOld && !isFuture, // Old dates are disabled
            isClickable: isClickable
        })
    }
    return days
})

const handleDayClick = (day) => {
    if (day.empty || day.isFuture || !day.isClickable) return
    emit('toggle', day.date)
}
</script>

<style scoped>
.habit-calendar {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
    margin-top: 1rem;
}
.habit-day {
    aspect-ratio: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75rem;
    border-radius: 4px;
    background: var(--bg-secondary);
    cursor: default;
    transition: all 0.2s;
}
.habit-day:not(.empty):not(.future):not(.disabled) {
    cursor: pointer;
}
.habit-day:not(.empty):not(.future):not(.disabled):hover {
    background: var(--border-color);
}
.habit-day.today {
    border: 1px solid var(--accent-primary); /* Fix var name */
}
.habit-day.completed {
    background: var(--accent-primary); /* Fix var name */
    color: white;
}
.habit-day.disabled {
    opacity: 0.5;
    cursor: not-allowed;
}
.habit-day.future {
    opacity: 0.3;
}
</style>
