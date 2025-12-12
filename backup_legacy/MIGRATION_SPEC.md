# Dokumentasi Teknis & Spesifikasi Project FocusFlow

Dokumentasi ini dibuat untuk memetakan seluruh aspek teknis, struktur, ui, dan bisnis logic dari aplikasi FocusFlow saat ini (Vanilla JS) sebagai acuan untuk migrasi ke Framework (React/Vue/Svelte) di masa depan.

## 1. Overview Arsitektur
Aplikasi ini adalah **Single Page Application (SPA)** berbasis Vanilla JavaScript yang menggunakan `localStorage` sebagai database utamanya. Tidak ada backend server; semua logika berjalan di sisi klien (browser).

- **Core**: HTML5, CSS3, Vanilla ES6+ JavaScript.
- **State Management**: Objek JavaScript global (`TodoManager`, `HabitTracker`, dll) disinkronkan dengan `localStorage`.
- **Styling**: Vanilla CSS dengan `CSS Custom Properties` (Variables) untuk theming.
- **Routing**: Simulasi routing dengan menyembunyikan/menampilkan `<section>` berdasarkan navigasi sidebar.

---

## 2. Struktur File & Direktori

```
focusflow/
├── index.html                # Entry point utama (memuat semua layout & script)
├── assets/                   # Aset media (ikon, gambar)
├── css/
│   ├── style.css             # Style global, variabel tema, reset, layout dasar
│   └── components/           # Modular styles
│       ├── dashboard.css     # Style khusus dashboard widget
│       ├── todo.css          # Style kanban board & task card
│       ├── habit.css         # Style habit tracker & kalender
│       ├── pomodoro.css      # Style timer & svg ring
│       ├── analytics.css     # Style chart & heatmap
│       ├── weekly-review.css # Style halaman review
│       └── music.css         # Style music player & playlist
└── js/
    ├── app.js               # Entry point logic, inisialisasi modul
    ├── storage.js           # Wrapper untuk localStorage operation
    ├── utils.js             # Helper functions (date formatting, ID gen)
    ├── ui.js                # UI Logic (modal, view switching, notifications)
    ├── todo.js              # Logic Task Management (CRUD, Drag & Drop)
    ├── habit.js             # Logic Habit Tracking (Streak, Calendar)
    ├── pomodoro.js          # Logic Timer & Floating Timer
    ├── analytics.js         # Logic render chart & stats
    ├── weekly-review.js     # Logic weekly summary & reflection
    └── music.js             # Logic audio player
```

---

## 3. Skema Data (LocalStorage)

Berikut adalah struktur data yang disimpan di `localStorage`. Saat migrasi, struktur ini harus dipertahankan atau ditransformasi ke state management (Redux/Zustand/Context).

### A. Tasks (`focusflow_tasks`)
Array of Objects.
```json
[
  {
    "id": "t_1734092345678",
    "title": "Complete Documentation",
    "description": "Write detailed migration docs",
    "category": "work",        // Enum: work, personal, study, health
    "priority": "high",        // Enum: low, medium, high
    "deadline": "2025-12-31",  // YYYY-MM-DD
    "status": "todo",          // Enum: todo, doing, done
    "createdAt": "2025-12-13T10:00:00.000Z",
    "updatedAt": "2025-12-13T11:00:00.000Z",
    "completedAt": null
  }
]
```

### B. Habits (`focusflow_habits`)
Array of Objects.
```json
[
  {
    "id": "h_1734092222111",
    "name": "Morning Run",
    "icon": "🏃",
    "color": "#6366f1",
    "completedDates": [       // Array string tanggal
      "2025-12-12",
      "2025-12-13" 
    ],
    "createdAt": "2025-12-01T08:00:00.000Z"
  }
]
```

### C. Pomodoro (`focusflow_pomodoro`)
Object.
```json
{
  "totalFocusTime": 1500,     // Total detik fokus sepanjang masa
  "sessions": [
    {
      "date": "2025-12-13T14:30:00.000Z",
      "duration": 1500,       // Detik (25 menit)
      "mode": "focus"         // Enum: focus, short, long
    }
  ]
}
```

### D. Settings / Theme
- `focusflow_theme`: String (`light`, `dark`, `cyberpunk`, `sakura`)
- `focusflow_daily_quote`: Cache data quote harian dari API agar tidak fetch berulang kali.

---

## 4. UI/UX & Design System

### A. Tema & Warna (CSS Variables)
Sistem tema menggunakan CSS Variables yang di-switch pada tag `<body>`.
- **Light (Default)**: Background `#f8f9fa`, Text `#212529`, Accent `#6366f1`.
- **Dark**: Background `#0f172a`, Text `#f1f5f9`.
- **Cyberpunk**: Neon colors.
- **Sakura**: Soft pinks.

### B. Komponen UI Global
1.  **Sidebar**:
    - Fixed di kiri (`width: 260px`).
    - Responsive: Berubah menjadi drawer/hidden di mobile (<768px).
    - Navigasi aktif ditandai dengan perubahan background & border kiri.
2.  **Modals**:
    - Overlay fullscreen dengan backdrop blur.
    - Animasi `slideUp` dan `fadeIn`.
    - Digunakan untuk: *Add/Edit Task*, *Add/Edit Habit*.
3.  **Floating Elements**:
    - **Floating Timer**: Muncul di pojok kanan bawah saat timer berjalan TAPI user sedang membuka menu lain (bukan menu Pomodoro).
    - **Floating Music Player**: (Opsional/Sesuai kode) Kontrol musik mini.

---

## 5. Detail Fitur & Logika Bisnis

### 1. Dashboard
- **Header**: Greeting dinamis ("Good Morning/Evening") + Tanggal hari ini.
- **Stats Widgets**:
    - Tasks Done (dari `TodoManager`).
    - Habits Completed (dari `HabitTracker`).
    - Focus Minutes (dari `Storage/Pomodoro`).
    - Current Streak (kalkulasi dari habit terbaik).
- **Quote**: Fetch dari API `api.quotable.io` atau fallback ke lokal jika offline/error. Cache per hari.

### 2. Task Management (Kanban)
- **View**: 3 Kolom (To Do, Doing, Done).
- **Interaksi**:
    - **Drag & Drop**: Native HTML5 Drag & Drop API. Memindahkan kartu antar kolom mengubah `status` task.
    - **CRUD**: Create, Read, Update, Delete via Modal.
    - **Filter**: Hanya menampilkan task 'aktif' atau yang deadlinenya hari ini (di Dashboard).
- **Badge**: Menampilkan kategori warna & prioritas.

### 3. Habit Tracker
- **Tampilan**: List card.
- **Kalender Mini**: Setiap habit memiliki kalender bulanan mini.
    - Klik tanggal hari ini/kemarin untuk toggle status `completed`.
    - Visualisasi 'Streak' (rentetan hari berturut-turut).
- **Progress Bar**: Persentase penyelesaian bulan ini.

### 4. Pomodoro Timer
- **Modes**: Focus (25m), Short Break (5m), Long Break (15m).
- **Visual**: SVG Circle Progress Ring yang berkurang seiring waktu.
- **Logic**:
    - `setInterval` setiap 1 detik.
    - Auto-switch mode setelah selesai (Focus -> Break).
    - Web Audio API (Oscillator) untuk suara "beep" saat selesai.
- **Floating Timer**: Logic khusus untuk mengecek visibilitas. Jika timer `isRunning` AND user tidak di view `#pomodoro-view`, tampilkan widget melayang.

### 5. Analytics (Chart.js)
- **Weekly Chart**: Grafik batang aktivitas 7 hari terakhir.
- **Heatmap**: Grid kotak-kotak visualisasi produktivitas (mirip GitHub contributions).
- **Task Completion**: Donut chart persentase keberhasilan task.

### 6. Weekly Review
- **Logic Generate**: Mengambil data 7 hari ke belakang.
- **Stats**: Total task selesai, habit rate, focus time.
- **User Input**: Form refleksi (Wins, Improvements, Goals) yang bisa disimpan (perlu dipastikan penyimpanan ke localStorage-nya ada di `weekly-review.js`).

### 7. Music Player
- **Source**:
    - URL (MP3 link).
    - File Lokal (File API -> Blob URL).
- **Controls**: Play, Pause, Next, Prev, Volume, Progress Bar.
- **Playlist**: Array of objects `{title, source, type}`.

---

## 6. Persiapan Migrasi (Misal ke React)

Hal-hal krusial yang perlu diperhatikan saat migrasi:

1.  **Component Splitting**:
    - `Sidebar`, `Layout`, `StatsCard` harus jadi komponen reusable.
    - `KanbanBoard` dengan `DragDropContext` (jika pakai dnd library).
    - `HabitItem` yang membungkus logika kalendernya sendiri.
    
2.  **Custom Hooks**:
    - `useLocalStorage`: Untuk menggantikan `storage.js`.
    - `usePomodoro`: Memisahkan logic timer dari UI. Sangat penting agar Floating Timer bisa akses state timer dari mana saja (biasanya butuh Context API).
    - `useAudio`: Untuk Music Player.

3.  **Third Party Libraries (Saran)**:
    - Drag & Drop: `@hello-pangea/dnd` atau `dnd-kit`.
    - Charts: `recharts` atau `chart.js` wrapper.
    - Icons: `lucide-react` atau `react-icons`.
    - Toast: `react-hot-toast` (pengganti notifikasi custom di `utils.js`).

4.  **Global State Strategy**:
    - Karena ada fitur "Floating Timer" dan "Music Player" yang persisten antar halaman, State Timer dan Music Player **HARUS** diletakkan di Global Context/Store (Redux/Zustand), bukan local state komponen halaman.

Dokumen ini mencakup seluruh fitur yang ada pada base project saat ini.
