/* ===================================
   Music Player Module
   =================================== */

const MusicPlayer = {
    playlist: [],
    currentIndex: 0,
    audio: null,
    isPlaying: false,

    // Initialize
    init() {
        this.loadPlaylist();
        this.setupAudio();
        this.setupEventListeners();
        this.render();
    },

    // Setup audio element
    setupAudio() {
        this.audio = new Audio();
        this.audio.volume = 0.5;

        // Audio event listeners
        this.audio.addEventListener('ended', () => {
            this.next();
        });

        this.audio.addEventListener('timeupdate', () => {
            this.updateProgress();
        });

        this.audio.addEventListener('loadedmetadata', () => {
            this.updateDuration();
        });
    },

    // Setup event listeners
    setupEventListeners() {
        const addSongBtn = document.getElementById('add-song-btn');
        const songUrlInput = document.getElementById('song-url');
        const songTitleInput = document.getElementById('song-title');
        const songFileInput = document.getElementById('song-file');

        // Folder selection elements
        const selectFolderBtn = document.getElementById('select-folder-btn');
        const songFolderInput = document.getElementById('song-folder');
        const filesSelectedMsg = document.getElementById('files-selected-msg');

        const playBtn = document.getElementById('play-btn');
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        const volumeSlider = document.getElementById('volume-slider');
        const progressBar = document.getElementById('progress-bar');

        // Helper to update selected files message
        const updateFilesMsg = (count) => {
            if (filesSelectedMsg) {
                if (count > 0) {
                    filesSelectedMsg.textContent = `${count} ${count === 1 ? 'file' : 'files'} selected (Ready to add)`;
                } else {
                    filesSelectedMsg.textContent = '';
                }
            }
        };

        // File Input Change
        if (songFileInput) {
            songFileInput.addEventListener('change', (e) => {
                if (songFolderInput) songFolderInput.value = ''; // Clear folder input
                updateFilesMsg(e.target.files.length);
            });
        }

        // Folder Button Click
        if (selectFolderBtn && songFolderInput) {
            selectFolderBtn.addEventListener('click', () => {
                songFolderInput.click();
            });

            songFolderInput.addEventListener('change', (e) => {
                if (songFileInput) songFileInput.value = ''; // Clear file input
                updateFilesMsg(e.target.files.length);
            });
        }

        if (addSongBtn) {
            addSongBtn.addEventListener('click', () => {
                const url = songUrlInput.value.trim();
                const title = songTitleInput.value.trim();

                // Check for files from either input
                const files = (songFileInput && songFileInput.files.length > 0)
                    ? songFileInput.files
                    : (songFolderInput && songFolderInput.files.length > 0)
                        ? songFolderInput.files
                        : null;

                if (files && files.length > 0) {
                    // Batch processing for files
                    let addedCount = 0;
                    Array.from(files).forEach(file => {
                        // Filter for audio files
                        if (file.type.startsWith('audio/')) {
                            const objectUrl = URL.createObjectURL(file);
                            // Clean filename: remove extension and path
                            const fileTitle = file.name.replace(/\.[^/.]+$/, "");
                            this.addSong(objectUrl, fileTitle, true, true); // true for isLocal, true for silent (no individual notification)
                            addedCount++;
                        }
                    });

                    if (addedCount > 0) {
                        Utils.showNotification(`Added ${addedCount} songs to playlist! 🎵`, 'success');
                        this.render(); // Render once at the end
                    } else {
                        Utils.showNotification('No valid audio files found in selection', 'warning');
                    }

                    // Reset inputs
                    if (songFileInput) songFileInput.value = '';
                    if (songFolderInput) songFolderInput.value = '';
                    if (songUrlInput) songUrlInput.value = '';
                    if (songTitleInput) songTitleInput.value = '';
                    updateFilesMsg(0);

                } else if (url) {
                    // Handle URL
                    this.addSong(url, title || 'Untitled', false);

                    // Reset inputs
                    songUrlInput.value = '';
                    songTitleInput.value = '';
                } else {
                    Utils.showNotification('Please enter a URL or select files', 'error');
                }
            });
        }

        if (playBtn) {
            playBtn.addEventListener('click', () => this.togglePlay());
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.previous());
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.next());
        }

        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => {
                this.setVolume(e.target.value / 100);
            });
        }

        if (progressBar) {
            progressBar.addEventListener('click', (e) => {
                const rect = progressBar.getBoundingClientRect();
                const percent = (e.clientX - rect.left) / rect.width;
                this.seek(percent);
            });
        }

        // Floating player controls
        this.setupFloatingPlayer();
    },

    // Setup floating player
    setupFloatingPlayer() {
        const floatingPlayBtn = document.getElementById('floating-play-btn');
        const floatingPrevBtn = document.getElementById('floating-prev-btn');
        const floatingNextBtn = document.getElementById('floating-next-btn');
        const floatingCloseBtn = document.getElementById('floating-music-close');

        if (floatingPlayBtn) {
            floatingPlayBtn.addEventListener('click', () => this.togglePlay());
        }

        if (floatingPrevBtn) {
            floatingPrevBtn.addEventListener('click', () => this.previous());
        }

        if (floatingNextBtn) {
            floatingNextBtn.addEventListener('click', () => this.next());
        }

        if (floatingCloseBtn) {
            floatingCloseBtn.addEventListener('click', () => {
                this.pause();
                this.hideFloatingPlayer();
            });
        }
    },

    // Load playlist from storage
    loadPlaylist() {
        // Filter out local files as Blob URLs expire on reload
        const savedPlaylist = Storage.get('focusflow_playlist') || [];
        this.playlist = savedPlaylist.filter(song => !song.isLocal);

        // Save cleaned playlist back to storage if changes were made
        if (this.playlist.length !== savedPlaylist.length) {
            this.savePlaylist();
        }
    },

    // Save playlist to storage
    savePlaylist() {
        Storage.set('focusflow_playlist', this.playlist);
    },

    // Add song to playlist
    addSong(url, title, isLocal = false, silent = false) {
        const song = {
            id: Utils.generateId(),
            url,
            title,
            isLocal,
            addedAt: new Date().toISOString()
        };

        this.playlist.push(song);
        this.savePlaylist();

        // Only render and notify if not silent (for batch adding)
        if (!silent) {
            this.render();
            Utils.showNotification(isLocal ? 'Local file added (session only) 🎵' : 'Song added to playlist! 🎵', 'success');
        }
    },

    // Remove song from playlist
    removeSong(id) {
        const index = this.playlist.findIndex(s => s.id === id);
        if (index === -1) return;

        // If removing current song, stop playback
        if (index === this.currentIndex) {
            this.pause();
        }

        this.playlist.splice(index, 1);

        // Adjust current index if needed
        if (this.currentIndex >= this.playlist.length) {
            this.currentIndex = Math.max(0, this.playlist.length - 1);
        }

        this.savePlaylist();
        this.render();
        Utils.showNotification('Song removed', 'info');
    },

    // Play song at index
    playSong(index) {
        if (this.playlist.length === 0) return;

        this.currentIndex = index;
        const song = this.playlist[this.currentIndex];

        this.audio.src = song.url;
        this.audio.play();
        this.isPlaying = true;

        this.updateNowPlaying();
        this.updatePlayButton();
        this.showFloatingPlayer();
    },

    // Toggle play/pause
    togglePlay() {
        if (this.playlist.length === 0) {
            Utils.showNotification('Playlist is empty', 'info');
            return;
        }

        if (this.isPlaying) {
            this.pause();
        } else {
            if (!this.audio.src) {
                this.playSong(0);
            } else {
                this.audio.play();
                this.isPlaying = true;
                this.updatePlayButton();
                this.showFloatingPlayer();
            }
        }
    },

    // Pause
    pause() {
        this.audio.pause();
        this.isPlaying = false;
        this.updatePlayButton();
    },

    // Next song
    next() {
        if (this.playlist.length === 0) return;

        this.currentIndex = (this.currentIndex + 1) % this.playlist.length;
        this.playSong(this.currentIndex);
    },

    // Previous song
    previous() {
        if (this.playlist.length === 0) return;

        this.currentIndex = (this.currentIndex - 1 + this.playlist.length) % this.playlist.length;
        this.playSong(this.currentIndex);
    },

    // Set volume
    setVolume(value) {
        this.audio.volume = value;
    },

    // Seek to position
    seek(percent) {
        if (!this.audio.duration) return;
        this.audio.currentTime = this.audio.duration * percent;
    },

    // Update progress bar
    updateProgress() {
        if (!this.audio.duration) return;

        const percent = (this.audio.currentTime / this.audio.duration) * 100;
        const progressFill = document.getElementById('progress-fill');
        const currentTimeEl = document.getElementById('current-time');

        if (progressFill) {
            progressFill.style.width = percent + '%';
        }

        if (currentTimeEl) {
            currentTimeEl.textContent = this.formatTime(this.audio.currentTime);
        }

        // Update floating player progress
        const floatingProgress = document.getElementById('floating-music-progress');
        if (floatingProgress) {
            floatingProgress.style.width = percent + '%';
        }
    },

    // Update duration
    updateDuration() {
        const durationEl = document.getElementById('duration-time');
        if (durationEl) {
            durationEl.textContent = this.formatTime(this.audio.duration);
        }
    },

    // Format time (seconds to MM:SS)
    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    // Update now playing display
    updateNowPlaying() {
        const nowPlayingEl = document.getElementById('now-playing');
        const floatingTitleEl = document.getElementById('floating-music-title');

        if (this.playlist.length > 0) {
            const song = this.playlist[this.currentIndex];
            const text = `${song.title}`;

            if (nowPlayingEl) nowPlayingEl.textContent = text;
            if (floatingTitleEl) floatingTitleEl.textContent = text;
        } else {
            if (nowPlayingEl) nowPlayingEl.textContent = 'No song playing';
            if (floatingTitleEl) floatingTitleEl.textContent = 'No song';
        }
    },

    // Update play button icon
    updatePlayButton() {
        const playBtn = document.getElementById('play-btn');
        const floatingPlayBtn = document.getElementById('floating-play-btn');
        const icon = this.isPlaying ? '⏸' : '▶';

        if (playBtn) playBtn.textContent = icon;
        if (floatingPlayBtn) floatingPlayBtn.textContent = icon;
    },

    // Show floating player
    showFloatingPlayer() {
        const musicView = document.getElementById('music-view');
        const floatingPlayer = document.getElementById('floating-music-player');

        if (!floatingPlayer || !musicView) return;

        const isMusicViewActive = musicView.classList.contains('active');

        if (this.isPlaying && !isMusicViewActive) {
            floatingPlayer.classList.add('active');
        }
    },

    // Hide floating player
    hideFloatingPlayer() {
        const floatingPlayer = document.getElementById('floating-music-player');
        if (floatingPlayer) {
            floatingPlayer.classList.remove('active');
        }
    },

    // Check floating player visibility
    checkFloatingPlayerVisibility() {
        const musicView = document.getElementById('music-view');
        const floatingPlayer = document.getElementById('floating-music-player');

        if (!floatingPlayer || !musicView) return;

        const isMusicViewActive = musicView.classList.contains('active');

        if (this.isPlaying && !isMusicViewActive) {
            floatingPlayer.classList.add('active');
        } else {
            floatingPlayer.classList.remove('active');
        }
    },

    // Render playlist
    render() {
        const container = document.getElementById('playlist-container');
        if (!container) return;

        if (this.playlist.length === 0) {
            container.innerHTML = '<p class="empty-state">No songs in playlist. Add some music!</p>';
            this.updateNowPlaying();
            return;
        }

        container.innerHTML = this.playlist.map((song, index) => `
            <div class="playlist-item ${index === this.currentIndex ? 'active' : ''}" data-index="${index}">
                <div class="playlist-item-info">
                    <div class="playlist-item-number">${index + 1}</div>
                    <div class="playlist-item-title">${song.title}</div>
                </div>
                <div class="playlist-item-actions">
                    <button class="playlist-action-btn" onclick="MusicPlayer.playSong(${index})">▶</button>
                    <button class="playlist-action-btn" onclick="MusicPlayer.removeSong('${song.id}')">🗑️</button>
                </div>
            </div>
        `).join('');

        this.updateNowPlaying();
    }
};
