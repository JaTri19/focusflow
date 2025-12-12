<template>
    <section class="view active" id="music-view">
        <div class="view-header">
            <h2 class="view-title">Music Player</h2>
        </div>

        <div class="music-container">
            <!-- Add Song Section -->
            <div class="add-song-section">
                <h3>Add Song to Playlist</h3>
                <div class="add-song-form">
                    <div class="input-group">
                        <label>From URL:</label>
                        <input type="text" v-model="songTitle" placeholder="Song Title" class="song-input">
                        <input type="url" v-model="songUrl" placeholder="https://example.com/song.mp3" class="song-input">
                    </div>
                    <div class="divider">OR</div>
                    <div class="input-group">
                        <label>From Computer:</label>
                        <div class="file-input-wrapper">
                            <input type="file" ref="fileInput" accept="audio/*" class="file-input" multiple @change="handleFileSelect">
                            
                            <!-- Folder selection is tricky in pure Vue without logic, standard input can accept webkitdirectory -->
                            <div class="folder-option">
                                <span>or</span>
                                <button class="btn-secondary btn-sm" @click="triggerFolderInput">
                                    📂 Select Folder
                                </button>
                                <input type="file" ref="folderInput" accept="audio/*" webkitdirectory directory multiple style="display: none;" @change="handleFileSelect">
                            </div>
                        </div>
                        <small class="text-files-selected" v-if="selectedFilesCount > 0">
                            {{ selectedFilesCount }} file(s) selected
                        </small>
                    </div>
                    <button class="btn-primary" @click="handleAddSong">
                        <span>➕</span> Add to Playlist
                    </button>
                </div>
            </div>

            <!-- Music Player -->
            <div class="music-player">
                <div class="now-playing-section">
                    <div class="now-playing-icon">🎵</div>
                    <div class="now-playing-info">
                        <div class="now-playing-label">Now Playing</div>
                        <div class="now-playing-title">{{ currentSong ? currentSong.title : 'No song playing' }}</div>
                    </div>
                </div>

                <!-- Progress Bar -->
                <div class="progress-section">
                    <span class="time-display">{{ formattedCurrentTime }}</span>
                    <div class="progress-bar" @click="handleSeek">
                        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
                    </div>
                    <span class="time-display">{{ formattedDuration }}</span>
                </div>

                <!-- Player Controls -->
                <div class="player-controls">
                    <button class="control-btn" @click="previous">⏮</button>
                    <button 
                        class="control-btn control-btn-play" 
                        @click="togglePlay"
                    >
                        {{ isPlaying ? '⏸' : '▶' }}
                    </button>
                    <button class="control-btn" @click="next">⏭</button>
                </div>

                <!-- Volume Control -->
                <div class="volume-section">
                    <span class="volume-icon">🔊</span>
                    <input 
                        type="range" 
                        v-model="volume" 
                        min="0" 
                        max="100" 
                        class="volume-slider"
                        @input="setVolume($event.target.value)"
                    >
                </div>
            </div>

            <!-- Playlist -->
            <div class="playlist-section">
                <h3>Playlist</h3>
                <div class="playlist-container">
                    <p v-if="playlist.length === 0" class="empty-state">No songs in playlist. Add some music!</p>
                    <div v-else
                        v-for="(song, index) in playlist" 
                        :key="song.id" 
                        class="playlist-item" 
                        :class="{ active: currentSong && currentSong.id === song.id }"
                    >
                        <div class="playlist-item-info" @click="playSong(index)">
                            <div class="playlist-item-number">{{ index + 1 }}</div>
                            <div class="playlist-item-title">{{ song.title }}</div>
                        </div>
                        <div class="playlist-item-actions">
                             <button class="playlist-action-btn" @click="playSong(index)">▶</button>
                             <button class="playlist-action-btn" @click="removeSong(song.id)">🗑️</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useMusic } from '../composables/useMusic'
import { Utils } from '../utils'

const { 
    playlist, currentSong, isPlaying, currentTime, duration, volume,
    addSong, removeSong, playSong, togglePlay, previous, next, seek, setVolume 
} = useMusic()

const songUrl = ref('')
const songTitle = ref('')
const fileInput = ref(null)
const folderInput = ref(null)
const selectedFiles = ref([])

const selectedFilesCount = computed(() => selectedFiles.value.length)

const triggerFolderInput = () => {
    folderInput.value.click()
}

const handleFileSelect = (event) => {
    // Combine files from both inputs if user sets them sequentially? 
    // Usually one overrides the other.
    selectedFiles.value = Array.from(event.target.files).filter(f => f.type.startsWith('audio/'))
}

const handleAddSong = () => {
    if (selectedFiles.value.length > 0) {
        selectedFiles.value.forEach(file => {
             const objectUrl = URL.createObjectURL(file)
             const title = file.name.replace(/\.[^/.]+$/, "")
             addSong(objectUrl, title, true)
        })
        selectedFiles.value = [] // clear
        // Reset inputs
        if(fileInput.value) fileInput.value.value = ''
        if(folderInput.value) folderInput.value.value = ''
    } else if (songUrl.value) {
        addSong(songUrl.value, songTitle.value || 'Untitled')
        songUrl.value = ''
        songTitle.value = ''
    } else {
        Utils.showNotification('Please enter URL or select files', 'error')
    }
}

const formattedCurrentTime = computed(() => Utils.formatTime(currentTime.value))
const formattedDuration = computed(() => Utils.formatTime(duration.value))

const progressPercent = computed(() => {
    if (!duration.value) return 0
    return (currentTime.value / duration.value) * 100
})

const handleSeek = (e) => {
    const rect = e.target.getBoundingClientRect()
    // Handle click on bar or fill
    // If click is on .progress-bar, target is bar. If fill, parent is bar.
    // e.target might be .progress-fill or .progress-bar. 
    // We want the click X relative to the bar container.
    // Using currentTarget is safer if @click is on the container
    const width = e.currentTarget.clientWidth // width of bar
    const clickX = e.clientX - e.currentTarget.getBoundingClientRect().left
    const percent = clickX / width
    seek(percent * duration.value)
}
</script>
