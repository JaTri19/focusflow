import { ref, computed, watch } from 'vue'
import { useStorage } from './useStorage'
import { Utils } from '../utils'

// Global Music State
const playlist = ref([])
const currentIndex = ref(0)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const volume = ref(50) // 0-100

// Audio Object
const audio = new Audio()
audio.volume = 0.5 // Initial volume

// Setup Audio Listeners
audio.addEventListener('ended', () => {
    next()
})

audio.addEventListener('timeupdate', () => {
    currentTime.value = audio.currentTime
})

audio.addEventListener('loadedmetadata', () => {
    duration.value = audio.duration
})

// Helpers
const playSong = (index) => {
    if (playlist.value.length === 0) return
    currentIndex.value = index
    const song = playlist.value[index]

    // Safety check mostly for Blob URLs which might need revoking if we were careful, but browser handles it mostly
    audio.src = song.url
    audio.play()
        .then(() => {
            isPlaying.value = true
        })
        .catch(e => {
            console.error("Playback failed", e)
            isPlaying.value = false
        })
}

const togglePlay = () => {
    if (playlist.value.length === 0) return

    if (isPlaying.value) {
        audio.pause()
        isPlaying.value = false
    } else {
        if (!audio.src) {
            playSong(currentIndex.value)
        } else {
            audio.play()
            isPlaying.value = true
        }
    }
}

const pause = () => {
    audio.pause()
    isPlaying.value = false
}

const next = () => {
    if (playlist.value.length === 0) return
    let nextIndex = (currentIndex.value + 1) % playlist.value.length
    playSong(nextIndex)
}

const previous = () => {
    if (playlist.value.length === 0) return
    let prevIndex = (currentIndex.value - 1 + playlist.value.length) % playlist.value.length
    playSong(prevIndex)
}

const seek = (seconds) => {
    if (!audio.duration) return
    audio.currentTime = seconds
}

const setVolume = (val) => {
    volume.value = val
    audio.volume = val / 100
}

export function useMusic() {
    const { get, set, KEYS } = useStorage()

    // Initialize persisted playlist (excluding local blobs)
    // Note: This runs every time useMusic is used, but ref is singleton. 
    // We should only load once. A flag could help, or doing it outside.
    // For simplicity, we just check if empty and storage has something?
    // Actually, persisting logic:
    // When adding song, if not local, save to storage.

    // We'll separate initialization function
    const init = () => {
        if (playlist.value.length === 0) {
            const saved = get('focusflow_playlist') || []
            // Filter local just in case
            playlist.value = saved.filter(s => !s.isLocal)
        }
    }

    const addSong = (url, title, isLocal = false) => {
        const song = {
            id: Utils.generateId(),
            url,
            title,
            isLocal,
            addedAt: new Date().toISOString()
        }
        playlist.value.push(song)

        if (!isLocal) {
            savePlaylist()
        }

        Utils.showNotification('Song added to playlist! 🎵', 'success')
    }

    const removeSong = (id) => {
        const index = playlist.value.findIndex(s => s.id === id)
        if (index === -1) return

        if (index === currentIndex.value) {
            pause()
        }

        playlist.value.splice(index, 1)
        if (currentIndex.value >= playlist.value.length) {
            currentIndex.value = Math.max(0, playlist.value.length - 1)
        }

        savePlaylist()
        Utils.showNotification('Song removed', 'info')
    }

    const savePlaylist = () => {
        const toSave = playlist.value.filter(s => !s.isLocal)
        set('focusflow_playlist', toSave)
    }

    const currentSong = computed(() => {
        if (playlist.value.length === 0) return null
        return playlist.value[currentIndex.value]
    })

    // Init logic
    init()

    return {
        playlist,
        currentSong,
        isPlaying,
        currentTime,
        duration,
        volume,
        addSong,
        removeSong,
        playSong,
        togglePlay,
        pause,
        next,
        previous,
        seek,
        setVolume
    }
}
