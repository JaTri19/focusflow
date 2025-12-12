<template>
    <div class="habit-item">
        <div class="habit-header">
            <div class="habit-info">
                <div class="habit-icon" :style="{ background: habit.color }">
                    {{ habit.icon || '⭐' }}
                </div>
                <div class="habit-details">
                    <h4>{{ habit.name }}</h4>
                    <div class="habit-streak">
                        Current Streak: <strong>{{ streak }} days</strong> 🔥
                    </div>
                </div>
            </div>
            <div class="habit-actions">
                <button class="habit-action-btn" @click="$emit('delete', habit.id)">🗑️</button>
            </div>
        </div>
        
        <HabitCalendar :habit="habit" @toggle="(date) => $emit('toggle', habit.id, date)" />
        
        <div class="habit-progress">
             <div class="habit-progress-bar">
                <div class="habit-progress-fill" :style="{ width: progress + '%', background: habit.color }"></div>
            </div>
            <div class="habit-progress-text">
                <strong>{{ progress }}%</strong> completed this month
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { Utils } from '../utils'
import HabitCalendar from './HabitCalendar.vue'

const props = defineProps({
    habit: Object
})

defineEmits(['delete', 'toggle'])

const streak = computed(() => {
    return Utils.calculateStreak(props.habit.completedDates)
})

const progress = computed(() => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    const today = now.getDate()
    
    // In legacy, it calculated based on "today" as denominator, meaning % of days PASSED.
    // "completedThisMonth / today * 100"
    
    const completedThisMonth = props.habit.completedDates.filter(dateString => {
        const date = new Date(dateString)
        return date.getFullYear() === year && date.getMonth() === month
    }).length
    
    return Math.round((completedThisMonth / today) * 100)
    // Note: if today is 1st, and completed, it is 100%. If not, 0%.
})
</script>
