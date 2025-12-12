/* ===================================
   Pomodoro Timer
   =================================== */

const PomodoroTimer = {
    // Timer settings (in seconds)
    modes: {
        focus: 25 * 60,      // 25 minutes
        short: 5 * 60,       // 5 minutes
        long: 15 * 60        // 15 minutes
    },

    currentMode: 'focus',
    timeRemaining: 25 * 60,
    isRunning: false,
    timerInterval: null,
    totalSeconds: 25 * 60,

    // Initialize
    init() {
        this.setupEventListeners();
        this.setupFloatingTimer();
        this.updateDisplay();
        this.updateStats();
    },

    // Setup event listeners
    setupEventListeners() {
        const modeBtns = document.querySelectorAll('.mode-btn');
        const startBtn = document.getElementById('timer-start');
        const resetBtn = document.getElementById('timer-reset');

        modeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.dataset.mode;
                this.setMode(mode);

                modeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        startBtn.addEventListener('click', () => {
            if (this.isRunning) {
                this.pause();
            } else {
                this.start();
            }
        });

        resetBtn.addEventListener('click', () => {
            this.reset();
        });
    },

    // Set timer mode
    setMode(mode) {
        if (this.isRunning) {
            this.pause();
        }

        this.currentMode = mode;
        this.timeRemaining = this.modes[mode];
        this.totalSeconds = this.modes[mode];
        this.updateDisplay();
        this.updateLabel();
    },

    // Start timer
    start() {
        this.isRunning = true;
        document.getElementById('timer-start').textContent = 'Pause';
        document.querySelector('.pomodoro-card').classList.add('running');

        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateDisplay();
            this.updateProgress();
            this.updateFloatingTimer();

            if (this.timeRemaining <= 0) {
                this.complete();
            }
        }, 1000);

        this.checkFloatingTimerVisibility();
    },

    // Pause timer
    pause() {
        this.isRunning = false;
        document.getElementById('timer-start').textContent = 'Start';
        document.querySelector('.pomodoro-card').classList.remove('running');

        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }

        this.updateFloatingTimer();
        this.checkFloatingTimerVisibility();
    },

    // Reset timer
    reset() {
        this.pause();
        this.timeRemaining = this.modes[this.currentMode];
        this.totalSeconds = this.modes[this.currentMode];
        this.updateDisplay();
        this.updateProgress();
    },

    // Complete timer
    complete() {
        this.pause();

        // Save session
        Storage.addPomodoroSession(this.modes[this.currentMode], this.currentMode);

        // Play sound (optional - can add audio element)
        this.playSound();

        // Show notification
        const messages = {
            focus: 'Great work! Time for a break! 🎉',
            short: 'Break over! Ready to focus? 💪',
            long: 'Long break complete! Let\'s get back to work! 🚀'
        };

        Utils.showNotification(messages[this.currentMode], 'success');

        // Auto-switch to next mode
        this.autoSwitchMode();

        // Update stats
        this.updateStats();

        // Update dashboard
        if (window.Dashboard) {
            Dashboard.update();
        }
    },

    // Auto switch to next mode
    autoSwitchMode() {
        const nextMode = {
            focus: 'short',
            short: 'focus',
            long: 'focus'
        };

        const newMode = nextMode[this.currentMode];
        this.setMode(newMode);

        // Update active button
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.mode === newMode) {
                btn.classList.add('active');
            }
        });
    },

    // Update display
    updateDisplay() {
        const display = document.getElementById('timer-display');
        if (display) {
            display.textContent = Utils.formatTime(this.timeRemaining);
        }
    },

    // Update label
    updateLabel() {
        const label = document.getElementById('timer-label');
        const labels = {
            focus: 'Focus Time',
            short: 'Short Break',
            long: 'Long Break'
        };
        if (label) {
            label.textContent = labels[this.currentMode];
        }
    },

    // Update progress ring
    updateProgress() {
        const progressCircle = document.getElementById('timer-progress');
        if (progressCircle) {
            const circumference = 2 * Math.PI * 140; // radius = 140
            const progress = (this.timeRemaining / this.totalSeconds);
            const offset = circumference * (1 - progress);
            progressCircle.style.strokeDashoffset = offset;
        }
    },

    // Update stats
    updateStats() {
        const stats = Storage.getTodayPomodoroStats();

        const sessionsEl = document.getElementById('sessions-today');
        const focusTimeEl = document.getElementById('focus-time-today');

        if (sessionsEl) {
            sessionsEl.textContent = stats.sessions;
        }

        if (focusTimeEl) {
            focusTimeEl.textContent = stats.focusTime;
        }
    },

    // Setup floating timer
    setupFloatingTimer() {
        const floatingTimer = document.getElementById('floating-timer');
        const closeBtn = document.getElementById('floating-timer-close');
        const pauseBtn = document.getElementById('floating-timer-pause');
        const gotoBtn = document.getElementById('floating-timer-goto');

        if (!floatingTimer || !closeBtn || !pauseBtn || !gotoBtn) return;

        // Close floating timer
        closeBtn.addEventListener('click', () => {
            floatingTimer.classList.remove('active');
        });

        // Pause from floating timer
        pauseBtn.addEventListener('click', () => {
            if (this.isRunning) {
                this.pause();
            } else {
                this.start();
            }
            this.updateFloatingTimer();
        });

        // Go to Pomodoro view
        gotoBtn.addEventListener('click', () => {
            // Click on Pomodoro nav item
            const pomodoroNav = document.querySelector('[data-view="pomodoro"]');
            if (pomodoroNav) {
                pomodoroNav.click();
            }
            floatingTimer.classList.remove('active');
        });

        // Show/hide floating timer based on view and timer state
        this.checkFloatingTimerVisibility();
    },

    // Update floating timer display
    updateFloatingTimer() {
        const floatingTime = document.getElementById('floating-timer-time');
        const floatingMode = document.getElementById('floating-timer-mode');
        const floatingTimer = document.getElementById('floating-timer');
        const pauseBtn = document.getElementById('floating-timer-pause');

        if (!floatingTimer) return;

        if (floatingTime) {
            floatingTime.textContent = Utils.formatTime(this.timeRemaining);
        }

        if (floatingMode) {
            const modeLabels = {
                focus: 'Focus',
                short: 'Short Break',
                long: 'Long Break'
            };
            floatingMode.textContent = modeLabels[this.currentMode];
        }

        // Update pause button icon
        if (pauseBtn) {
            pauseBtn.textContent = this.isRunning ? '⏸' : '▶';
        }

        // Add/remove running class
        if (this.isRunning) {
            floatingTimer.classList.add('running');
        } else {
            floatingTimer.classList.remove('running');
        }
    },

    // Check if floating timer should be visible
    checkFloatingTimerVisibility() {
        const floatingTimer = document.getElementById('floating-timer');
        const pomodoroView = document.getElementById('pomodoro-view');

        if (!floatingTimer || !pomodoroView) return;

        // Show floating timer if:
        // 1. Timer is running
        // 2. User is NOT on pomodoro view
        const isPomodoroViewActive = pomodoroView.classList.contains('active');

        if (this.isRunning && !isPomodoroViewActive) {
            floatingTimer.classList.add('active');
            this.updateFloatingTimer();
        } else {
            floatingTimer.classList.remove('active');
        }
    },

    // Play completion sound
    playSound() {
        // Create a simple beep using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 800;
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            console.log('Audio not supported');
        }
    }
};

// Add SVG gradient for timer ring
document.addEventListener('DOMContentLoaded', () => {
    const svg = document.querySelector('.timer-ring');
    if (svg) {
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
        gradient.setAttribute('id', 'timer-gradient');
        gradient.setAttribute('x1', '0%');
        gradient.setAttribute('y1', '0%');
        gradient.setAttribute('x2', '100%');
        gradient.setAttribute('y2', '100%');

        const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        stop1.setAttribute('offset', '0%');
        stop1.setAttribute('style', 'stop-color:#6366f1;stop-opacity:1');

        const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        stop2.setAttribute('offset', '100%');
        stop2.setAttribute('style', 'stop-color:#8b5cf6;stop-opacity:1');

        gradient.appendChild(stop1);
        gradient.appendChild(stop2);
        defs.appendChild(gradient);
        svg.insertBefore(defs, svg.firstChild);
    }
});
