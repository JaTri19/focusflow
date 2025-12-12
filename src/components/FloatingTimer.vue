<template>
    <div class="floating-timer active" id="floating-timer" :class="{ running: isRunning }">
        <div class="floating-timer-header">
            <span class="floating-timer-mode">{{ currentModeLabel }}</span>
        </div>
        <div class="floating-timer-time">{{ formattedTime }}</div>
        <div class="floating-timer-controls">
            <button class="floating-timer-btn" @click.stop="toggleTimer">
                {{ isRunning ? '⏸' : '▶' }}
            </button>
            <button class="floating-timer-btn primary" @click="$emit('navigate', 'pomodoro')">↗</button>
            <button class="floating-timer-close" @click="$emit('close')" title="Hide timer">×</button>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { usePomodoro } from '../composables/usePomodoro'
import { Utils } from '../utils'

const { currentMode, timeRemaining, isRunning, start, pause } = usePomodoro()

defineEmits(['navigate'])

const currentModeLabel = computed(() => {
    const labels = {
        focus: 'Focus',
        short: 'Short Break',
        long: 'Long Break'
    }
    return labels[currentMode.value]
})

const formattedTime = computed(() => Utils.formatTime(timeRemaining.value))

const toggleTimer = () => {
    if (isRunning.value) {
        pause()
    } else {
        start()
    }
}
</script>
