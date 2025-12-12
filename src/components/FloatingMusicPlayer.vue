<template>
    <div class="footer-music-player" v-if="shouldShow">
        <!-- Progress bar at the top edge -->
        <div class="footer-progress-track" @click="handleSeek">
            <div class="footer-progress-fill" :style="{ width: progressPercent + '%' }"></div>
        </div>

        <div class="footer-content">
            <!-- Left: Info -->
            <div class="footer-info">
                <div class="footer-icon">🎵</div>
                <div class="footer-details">
                    <div class="footer-title">{{ currentSong ? currentSong.title : 'No song' }}</div>
                    <div class="footer-time">{{ formattedCurrentTime }} / {{ formattedDuration }}</div>
                </div>
            </div>

            <!-- Center: Controls -->
            <div class="footer-controls">
                <button class="footer-btn" @click="previous">⏮</button>
                <button class="footer-btn play-btn" @click="togglePlay">
                    {{ isPlaying ? '⏸' : '▶' }}
                </button>
                <button class="footer-btn" @click="next">⏭</button>
            </div>

            <!-- Right: Actions -->
            <div class="footer-actions">
                <button class="footer-close-btn" @click="handleClose" title="Close Player">✕</button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useMusic } from '../composables/useMusic'

const props = defineProps({
    currentView: String
})

const emit = defineEmits(['visibility-change'])

const { currentSong, isPlaying, currentTime, duration, togglePlay, next, previous, seek, stop } = useMusic()
import { Utils } from '../utils'

const isVisible = ref(false)

const progressPercent = computed(() => {
    if (!duration.value) return 0
    return (currentTime.value / duration.value) * 100
})

const formattedCurrentTime = computed(() => Utils.formatTime(currentTime.value))
const formattedDuration = computed(() => Utils.formatTime(duration.value))

const handleSeek = (e) => {
    const width = e.currentTarget.clientWidth
    const clickX = e.clientX - e.currentTarget.getBoundingClientRect().left
    const percent = clickX / width
    seek(percent * duration.value)
}

const handleClose = () => {
    // If we close, maybe stop music? Or just hide? 
    // Usually a footer player implies "I want to stop seeing this".
    // If we just hide, music plays in background.
    // If we stop, it resets.
    // Let's just hide (isVisible = false) and maybe pause?
    // User requested "close", let's pause and hide.
    // togglePlay() // Pause
    isVisible.value = false
}

const shouldShow = computed(() => {
    // Show if:
    // Has song AND not on music page AND manually visible
    
    const hasSong = !!currentSong.value
    const onMusicPage = props.currentView === 'music'
    
    if (onMusicPage) return false
    
    return (hasSong && isVisible.value)
})

// Auto-show when music starts playing
watch(isPlaying, (val) => {
    if (val) isVisible.value = true
})

// Handle view changes
watch(() => props.currentView, (newView, oldView) => {
    if (newView === 'music') {
        // Entering Music view - hide footer (not needed on Music page)
        isVisible.value = false
    } else if (oldView === 'music' && currentSong.value) {
        // Leaving Music view - auto-show footer if there's a song
        isVisible.value = true
    }
})

// Emit visibility changes to parent
watch(shouldShow, (newValue) => {
    emit('visibility-change', newValue)
}, { immediate: true })
</script>
