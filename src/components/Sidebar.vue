<template>
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-header">
      <h1 class="logo">
        <span class="logo-icon">⚡</span>
        FocusFlow
      </h1>
    </div>

    <nav class="sidebar-nav">
      <button 
        class="nav-item" 
        :class="{ active: currentView === 'dashboard' }" 
        @click="$emit('change-view', 'dashboard')"
      >
        <span class="nav-icon">📊</span>
        <span class="nav-label">Dashboard</span>
      </button>
      <button 
        class="nav-item" 
        :class="{ active: currentView === 'tasks' }" 
        @click="$emit('change-view', 'tasks')"
      >
        <span class="nav-icon">✓</span>
        <span class="nav-label">Tasks</span>
      </button>
      <button 
        class="nav-item" 
        :class="{ active: currentView === 'habits' }" 
        @click="$emit('change-view', 'habits')"
      >
        <span class="nav-icon">🎯</span>
        <span class="nav-label">Habits</span>
      </button>
      <button 
        class="nav-item" 
        :class="{ active: currentView === 'pomodoro' }" 
        @click="$emit('change-view', 'pomodoro')"
      >
        <span class="nav-icon">⏱️</span>
        <span class="nav-label">Pomodoro</span>
      </button>
      <button 
        class="nav-item" 
        :class="{ active: currentView === 'analytics' }" 
        @click="$emit('change-view', 'analytics')"
      >
        <span class="nav-icon">📈</span>
        <span class="nav-label">Analytics</span>
      </button>
      <button 
        class="nav-item" 
        :class="{ active: currentView === 'weekly-review' }" 
        @click="$emit('change-view', 'weekly-review')"
      >
        <span class="nav-icon">📝</span>
        <span class="nav-label">Weekly Review</span>
      </button>
      <button 
        class="nav-item" 
        :class="{ active: currentView === 'music' }" 
        @click="$emit('change-view', 'music')"
      >
        <span class="nav-icon">🎵</span>
        <span class="nav-label">Music</span>
      </button>
    </nav>

    <div class="sidebar-footer">
      <button class="btn-secondary" id="export-data" @click="$emit('export-data')">
        <span>💾</span> Export Data
      </button>
      <button class="btn-secondary" id="import-data" @click="$emit('import-data')">
        <span>📥</span> Import Data
      </button>
    </div>
  </aside>
</template>

<script setup>
defineProps({
  currentView: {
    type: String,
    required: true
  }
})

defineEmits(['change-view', 'export-data', 'import-data'])
</script>
