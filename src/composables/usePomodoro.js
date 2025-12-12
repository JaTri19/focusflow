import { ref, computed } from 'vue'
import { useStorage } from './useStorage'
import { Utils } from '../utils'

// Global state for Pomodoro Timer
// Defined outside function to be singleton across views/components
const currentMode = ref('focus')
const timeRemaining = ref(25 * 60)
const totalSeconds = ref(25 * 60)
const isRunning = ref(false)
const modes = ref({
    focus: 25 * 60,
    short: 5 * 60,
    long: 15 * 60
})

// Track focus sessions for long break
const focusSessionCount = ref(0)

let timerInterval = null

export function usePomodoro() {
    const { get, set, KEYS } = useStorage()

    const setMode = (mode) => {
        if (isRunning.value) {
            pause()
        }
        currentMode.value = mode
        timeRemaining.value = modes.value[mode]
        totalSeconds.value = modes.value[mode]
    }

    const updateDurations = (newDurations) => {
        // newDurations: { focus: minutes, short: minutes, long: minutes }
        modes.value = {
            focus: newDurations.focus * 60,
            short: newDurations.short * 60,
            long: newDurations.long * 60
        }
        // If not running, update current timer to reflect new settings immediately if in that mode
        if (!isRunning.value) {
            reset()
        }
    }

    const start = () => {
        if (isRunning.value) return;
        isRunning.value = true
        timerInterval = setInterval(() => {
            timeRemaining.value--
            if (timeRemaining.value <= 0) {
                complete()
            }
        }, 1000)
    }

    const pause = () => {
        isRunning.value = false
        if (timerInterval) {
            clearInterval(timerInterval)
            timerInterval = null
        }
    }

    const reset = () => {
        pause()
        timeRemaining.value = modes.value[currentMode.value]
    }

    const complete = () => {
        pause()

        // Save session
        const getOrInit = () => {
            const stored = get(KEYS.POMODORO)
            // Ensure structure
            if (!stored || !stored.sessions) return { sessions: [], totalFocusTime: 0 }
            return stored
        }

        const data = getOrInit()

        data.sessions.push({
            date: new Date().toISOString(),
            duration: modes.value[currentMode.value], // Assuming full duration completed
            mode: currentMode.value
        })

        if (currentMode.value === 'focus') {
            data.totalFocusTime = (data.totalFocusTime || 0) + modes.value[currentMode.value]
            // Increment focus session counter
            focusSessionCount.value++
        }

        set(KEYS.POMODORO, data)

        // Notification logic...
        // playSound helper is internal so we just call it or if it was exported...
        // It's defined below.
        playSound()

        // Notification
        const messages = {
            focus: 'Great work! Time for a break! 🎉',
            short: 'Break over! Ready to focus? 💪',
            long: 'Long break complete! Let\'s get back to work! 🚀'
        };
        Utils.showNotification(messages[currentMode.value], 'success')

        autoSwitchMode()
    }

    const autoSwitchMode = () => {
        // Standard Pomodoro: After 4 focus sessions, take long break
        if (currentMode.value === 'focus') {
            if (focusSessionCount.value >= 4) {
                // Time for long break
                setMode('long')
                focusSessionCount.value = 0 // Reset counter
            } else {
                // Short break
                setMode('short')
            }
        } else {
            // After any break, go back to focus
            setMode('focus')
        }
    }

    const playSound = () => {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext
            if (!AudioContext) return

            const audioContext = new AudioContext()
            const oscillator = audioContext.createOscillator()
            const gainNode = audioContext.createGain()

            oscillator.connect(gainNode)
            gainNode.connect(audioContext.destination)

            oscillator.frequency.value = 800
            oscillator.type = 'sine'

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

            oscillator.start(audioContext.currentTime)
            oscillator.stop(audioContext.currentTime + 0.5)
        } catch (error) {
            console.log('Audio not supported')
        }
    }

    // Stats
    const getTodayStats = () => {
        const data = get(KEYS.POMODORO) || { sessions: [], totalFocusTime: 0 }
        const today = Utils.getDateString()
        const todaySessions = data.sessions ? data.sessions.filter(s =>
            Utils.getDateString(new Date(s.date)) === today
        ) : []

        const focusSessions = todaySessions.filter(s => s.mode === 'focus')
        const focusTime = focusSessions.reduce((sum, s) => sum + s.duration, 0)

        return {
            sessions: focusSessions.length,
            focusTime: Math.floor(focusTime / 60) // minutes
        }
    }

    // For Analytics chart
    const getPomodorosOnDate = (dateString) => {
        const data = get(KEYS.POMODORO) || { sessions: [] }
        if (!data.sessions) return 0
        return data.sessions.filter(session => {
            if (session.mode !== 'focus') return false
            return Utils.getDateString(new Date(session.date)) === dateString
        }).length
    }

    return {
        currentMode,
        timeRemaining,
        totalSeconds,
        isRunning,
        modes,
        setMode,
        updateDurations,
        start,
        pause,
        reset,
        getTodayStats,
        getPomodorosOnDate
    }
}
