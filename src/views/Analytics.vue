<template>
    <section class="view active" id="analytics-view">
        <div class="view-header">
            <h2 class="view-title">Analytics</h2>
        </div>

        <div class="analytics-container">
            <div class="analytics-grid">
                <!-- Weekly Chart -->
                <WeeklyChart />

                <!-- Heatmap -->
                <Heatmap />

                <!-- Completion Rate -->
                <div class="widget analytics-widget">
                    <h3 class="widget-title">Task Completion Rate</h3>
                    <div class="completion-stats">
                        <div class="completion-circle" :style="{ '--completion-angle': `${completionAngle}deg` }">
                            <span class="completion-percentage">{{ completionRate }}%</span>
                        </div>
                        <p class="completion-text">Tasks completed this week</p>
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
import { computed } from 'vue'
import { useTodos } from '../composables/useTodos'
import WeeklyChart from '../components/WeeklyChart.vue'
import Heatmap from '../components/Heatmap.vue'

const { tasks } = useTodos()

const completionRate = computed(() => {
    const today = new Date()
    const weekAgo = new Date(today)
    weekAgo.setDate(weekAgo.getDate() - 7)
    
    // Check tasks created in last 7 days
    const weekTasks = tasks.value.filter(task => {
        const createdDate = new Date(task.createdAt)
        return createdDate >= weekAgo && createdDate <= today
    })
    
    if (weekTasks.length === 0) return 0
    
    const completedTasks = weekTasks.filter(task => task.status === 'done')
    return Math.round((completedTasks.length / weekTasks.length) * 100)
})

const completionAngle = computed(() => {
    return (completionRate.value / 100) * 360
})
</script>
