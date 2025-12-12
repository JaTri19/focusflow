<template>
  <div class="theme-switcher" :class="{ 'no-footer': !isMusicFooterVisible }">
    <button id="theme-toggle" aria-label="Toggle theme" @click="toggleTheme">
      <span class="theme-icon">{{ themeIcon }}</span>
    </button>
  </div>

  <FloatingTimer 
    v-if="showFloatingTimer" 
    @navigate="setView"
    @close="hideFloatingTimer"
  />
  <FloatingMusicPlayer :currentView="currentView" @visibility-change="handleMusicFooterVisibility" />

  <Sidebar :currentView="currentView" @change-view="setView" @export-data="handleExport" @import-data="triggerImport" />
  
  <!-- Hidden file input for import -->
  <input type="file" ref="importInput" style="display: none" accept=".json" @change="handleImport" />

  <main class="main-content" id="main-content" :class="{ 'has-timer-header': showFloatingTimer }">
    <Dashboard v-if="currentView === 'dashboard'" />
    <Tasks v-if="currentView === 'tasks'" />
    <Habits v-if="currentView === 'habits'" />
    <Pomodoro v-if="currentView === 'pomodoro'" />
    <Analytics v-if="currentView === 'analytics'" />
    <WeeklyReview v-if="currentView === 'weekly-review'" />
    <Music v-if="currentView === 'music'" />
  </main>

  <TaskModal ref="taskModal" :visible="showTaskModal" @close="showTaskModal = false" />
  <HabitModal ref="habitModal" :visible="showHabitModal" @close="showHabitModal = false" />
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import Sidebar from './components/Sidebar.vue'
import Dashboard from './views/Dashboard.vue'
import Tasks from './views/Tasks.vue'
import Habits from './views/Habits.vue'
import Pomodoro from './views/Pomodoro.vue'
import Analytics from './views/Analytics.vue'
import WeeklyReview from './views/WeeklyReview.vue'
import Music from './views/Music.vue'
import FloatingTimer from './components/FloatingTimer.vue'
import FloatingMusicPlayer from './components/FloatingMusicPlayer.vue'
import TaskModal from './components/TaskModal.vue'
import HabitModal from './components/HabitModal.vue'
import { usePomodoro } from './composables/usePomodoro'
import { useStorage } from './composables/useStorage'
import { Utils } from './utils'

const { isRunning: isTimerRunning, timeRemaining } = usePomodoro()
const { performExport, performImport } = useStorage()

const currentView = ref('dashboard')
const showTaskModal = ref(false)
const showHabitModal = ref(false)
const importInput = ref(null)
const isTimerManuallyHidden = ref(false)
const isMusicFooterVisible = ref(false)

const setView = (view) => {
  currentView.value = view
  // Reset manual hide when changing views
  isTimerManuallyHidden.value = false
  // Scroll to top when changing views
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
  // Also scroll main content to top
  const mainContent = document.getElementById('main-content')
  if (mainContent) {
    mainContent.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }
}

const hideFloatingTimer = () => {
  isTimerManuallyHidden.value = true
}

const handleMusicFooterVisibility = (isVisible) => {
  isMusicFooterVisible.value = isVisible
}

// Watch timer state to auto-show when timer starts
watch(isTimerRunning, (newValue) => {
  if (newValue) {
    // Auto-show when timer starts
    isTimerManuallyHidden.value = false
  }
})

// Check initial theme from storage or default
// Since we didn't implement robust theme state in store, local check:
const themeIcon = ref('🌙')

// Theme persistence logic
const themes = ['light', 'dark', 'cyberpunk', 'sakura']
const savedTheme = localStorage.getItem('focusflow_theme') || 'light'
const currentTheme = ref(savedTheme)

const themeIcons = {
    light: '☀️',      // Sun for Light
    dark: '🌙',       // Moon for Dark
    cyberpunk: '⚡',  // Lightning/Neon for Cyberpunk
    sakura: '🌸'      // Flower for Sakura
}

const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme)
    themeIcon.value = themeIcons[theme] || '🌙'
}

// Init
applyTheme(savedTheme)

const toggleTheme = () => {
  const currentIndex = themes.indexOf(currentTheme.value)
  const nextIndex = (currentIndex + 1) % themes.length
  const nextTheme = themes[nextIndex]
  
  currentTheme.value = nextTheme
  applyTheme(nextTheme)
  localStorage.setItem('focusflow_theme', nextTheme)
}

// Show floating timer when:
// 1. Timer is running OR timer has been used
// 2. NOT manually hidden by user
// 3. NOT on pomodoro page
const showFloatingTimer = computed(() => {
    if (isTimerManuallyHidden.value) return false
    const hasBeenUsed = timeRemaining.value < (25 * 60) // Less than default
    return (isTimerRunning.value || hasBeenUsed) && currentView.value !== 'pomodoro'
})

const handleExport = () => {
    performExport()
    Utils.showNotification('Data exported successfully! 💾', 'success')
}

const triggerImport = () => {
    importInput.value.click()
}

const handleImport = async (event) => {
    const file = event.target.files[0]
    if (!file) return
    
    try {
        await performImport(file)
        Utils.showNotification('Data imported! Reloading...', 'success')
        setTimeout(() => {
            window.location.reload()
        }, 1000)
    } catch (e) {
        console.error(e)
        Utils.showNotification('Failed to import data', 'error')
    }
}
</script>
