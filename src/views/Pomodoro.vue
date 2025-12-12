<template>
    <section class="view active" id="pomodoro-view">
        <div class="view-header">
            <h2 class="view-title">Pomodoro Timer</h2>
            <button class="btn-secondary" @click="openSettings" title="Edit Timer Settings">⚙️</button>
        </div>

        <div class="pomodoro-container">
            <div class="pomodoro-card" :class="{ running: isRunning }">
                <div class="pomodoro-mode-selector">
                    <button 
                        v-for="mode in buttons" 
                        :key="mode.id"
                        class="mode-btn" 
                        :class="{ active: currentMode === mode.id }"
                        @click="setMode(mode.id)"
                    >
                        {{ mode.label }}
                    </button>
                </div>

                <div class="timer-display">
                    <svg class="timer-ring" width="300" height="300">
                        <defs>
                            <linearGradient id="timer-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" style="stop-color:#6366f1;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#8b5cf6;stop-opacity:1" />
                            </linearGradient>
                        </defs>
                        <circle class="timer-ring-bg" cx="150" cy="150" r="140"></circle>
                        <circle 
                            class="timer-ring-progress" 
                            cx="150" cy="150" r="140" 
                            id="timer-progress"
                            :style="{ strokeDashoffset: progressOffset }"
                        ></circle>
                    </svg>
                    <div class="timer-text">
                        <div class="timer-time" id="timer-display">{{ formattedTime }}</div>
                        <div class="timer-label" id="timer-label">{{ currentModeLabel }}</div>
                    </div>
                </div>

                <div class="timer-controls">
                    <button class="btn-timer" @click="toggleTimer">
                        {{ isRunning ? 'Pause' : 'Start' }}
                    </button>
                    <button class="btn-timer-secondary" @click="reset">Reset</button>
                </div>

                <div class="pomodoro-stats">
                    <div class="pomo-stat">
                        <span class="pomo-stat-label">Sessions Today</span>
                        <span class="pomo-stat-value">{{ sessionStats.sessions }}</span>
                    </div>
                    <div class="pomo-stat">
                        <span class="pomo-stat-label">Focus Minutes</span>
                        <span class="pomo-stat-value">{{ sessionStats.focusTime }}</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Settings Modal -->
        <div class="modal" v-if="showSettings" @click.self="showSettings = false">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">Timer Settings</h3>
                    <button class="modal-close" @click="showSettings = false">×</button>
                </div>
                <form @submit.prevent="saveSettings">
                    <div class="form-group">
                        <label>Focus Duration (minutes)</label>
                        <input type="number" v-model="settingsForm.focus" min="1" max="60" required>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Short Break</label>
                            <input type="number" v-model="settingsForm.short" min="1" max="30" required>
                        </div>
                        <div class="form-group">
                            <label>Long Break</label>
                            <input type="number" v-model="settingsForm.long" min="1" max="45" required>
                        </div>
                    </div>
                    <div class="modal-actions">
                        <button type="button" class="btn-secondary" @click="showSettings = false">Cancel</button>
                        <button type="submit" class="btn-primary">Save Settings</button>
                    </div>
                </form>
            </div>
        </div>
    </section>
</template>

<script setup>
import { computed, ref, reactive } from 'vue'
import { usePomodoro } from '../composables/usePomodoro'
import { Utils } from '../utils'

const { 
    currentMode, 
    timeRemaining, 
    totalSeconds, 
    isRunning, 
    modes,
    setMode, 
    start, 
    pause, 
    reset,
    getTodayStats,
    updateDurations
} = usePomodoro()

const showSettings = ref(false)
const settingsForm = reactive({
    focus: 25,
    short: 5,
    long: 15
})

const openSettings = () => {
    // Load current values
    settingsForm.focus = modes.value.focus / 60
    settingsForm.short = modes.value.short / 60
    settingsForm.long = modes.value.long / 60
    showSettings.value = true
}

const saveSettings = () => {
    updateDurations({
        focus: settingsForm.focus,
        short: settingsForm.short,
        long: settingsForm.long
    })
    showSettings.value = false
    Utils.showNotification('Timer settings saved! ⏱️', 'success')
}

const buttons = [
    { id: 'focus', label: 'Focus' },
    { id: 'short', label: 'Short Break' },
    { id: 'long', label: 'Long Break' }
]

const currentModeLabel = computed(() => {
    return buttons.find(m => m.id === currentMode.value)?.label 
})

const formattedTime = computed(() => Utils.formatTime(timeRemaining.value))

const progressOffset = computed(() => {
    const circumference = 2 * Math.PI * 140
    const progress = timeRemaining.value / totalSeconds.value
    return circumference * (1 - progress)
})

const toggleTimer = () => {
    if (isRunning.value) {
        pause()
    } else {
        start()
    }
}

const sessionStats = computed(() => getTodayStats())
</script>
