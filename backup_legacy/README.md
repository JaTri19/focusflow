# 🎯 FocusFlow - Interactive Productivity Dashboard

![FocusFlow](https://img.shields.io/badge/Version-1.0.0-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![HTML](https://img.shields.io/badge/HTML-5-orange)
![CSS](https://img.shields.io/badge/CSS-3-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow)

**FocusFlow** adalah dashboard produktivitas interaktif yang menggabungkan task management, habit tracking, Pomodoro timer, dan analytics dalam satu aplikasi web modern. Dibangun dengan **Vanilla JavaScript** tanpa framework, aplikasi ini berjalan sepenuhnya **offline** dengan data tersimpan di browser.

---

## ✨ Features

### 🎯 Core Features

- **📊 Dashboard** - Overview harian dengan statistik lengkap
- **✅ Task Management** - Kanban board dengan drag-and-drop
- **🎯 Habit Tracker** - Calendar-based habit tracking dengan heatmap
- **⏱️ Pomodoro Timer** - Timer dengan multiple modes dan auto-switching
- **📈 Analytics** - Visualisasi data aktivitas mingguan
- **📝 Weekly Review** - Review mingguan dengan reflection notes (NEW!)

### 🚀 Advanced Features

- **🎨 Multiple Themes** - Light, Dark, Cyberpunk, Sakura
- **💾 Data Export/Import** - Backup dan restore data
- **📱 Responsive Design** - Mobile-friendly
- **🔔 Notifications** - Real-time feedback
- **🔥 Streak Tracking** - Motivasi dengan streak counter
- **📅 Calendar Integration** - Task deadlines di calendar view
- **🎵 Audio Alerts** - Sound notification untuk Pomodoro
- **⏱️ Floating Timer** - Mini timer melayang saat pindah view (NEW!)
- **💡 API Quotes** - Daily quotes dari internet dengan offline fallback (NEW!)


---

## 🏗️ Architecture

### Folder Structure

```
focusflow/
│
├── index.html              # Main HTML file
├── README.md              # Documentation
│
├── css/
│   ├── style.css          # Main stylesheet & design system
│   └── components/
│       ├── dashboard.css  # Dashboard styles
│       ├── todo.css       # Task/Kanban styles
│       ├── habit.css      # Habit tracker styles
│       ├── pomodoro.css   # Pomodoro timer styles
│       └── analytics.css  # Analytics styles
│
├── js/
│   ├── app.js            # Main application & initialization
│   ├── storage.js        # LocalStorage management
│   ├── ui.js             # UI management
│   ├── utils.js          # Utility functions
│   ├── todo.js           # Task management module
│   ├── habit.js          # Habit tracking module
│   ├── pomodoro.js       # Pomodoro timer module
│   └── analytics.js      # Analytics module
│
└── assets/
    ├── icons/            # Icon assets
    └── sounds/           # Sound files
```

### Design Patterns

- **Modular Architecture** - Setiap fitur dalam module terpisah
- **LocalStorage Service** - Centralized data management
- **Event-Driven** - Reactive UI updates
- **CSS Variables** - Dynamic theming system

---

## 🎨 Design System

### Color Themes

#### Light Theme
- Primary: `#6366f1` (Indigo)
- Secondary: `#8b5cf6` (Purple)
- Background: `#f8f9fa`

#### Dark Theme
- Background: `#0f172a` (Slate)
- Text: `#f1f5f9`

#### Cyberpunk Theme
- Neon Pink: `#ff00ff`
- Neon Cyan: `#00fff5`
- Dark Background: `#0a0e27`

#### Sakura Theme
- Pink: `#ff6b9d`
- Light Pink: `#fff5f7`

### Typography

- **Headings**: Outfit (Google Fonts)
- **Body**: Inter (Google Fonts)

---

## 🚀 Getting Started

### Installation

1. **Clone atau Download** repository ini
2. **Buka** `index.html` di browser modern (Chrome, Firefox, Edge, Safari)
3. **Selesai!** Tidak perlu instalasi atau build process

### Usage

#### 1. Dashboard
- Lihat overview aktivitas harian
- Quick access ke tasks hari ini
- Motivational quote

#### 2. Tasks (Kanban Board)
- **Add Task**: Klik tombol "+ Add Task"
- **Drag & Drop**: Seret task antar kolom (To Do → Doing → Done)
- **Edit/Delete**: Hover pada task untuk melihat actions
- **Categories**: Work, Personal, Study, Health
- **Priority**: Low, Medium, High
- **Deadline**: Set tanggal deadline

#### 3. Habits
- **Add Habit**: Klik "+ Add Habit"
- **Track Daily**: Klik pada tanggal di calendar
- **View Streak**: Lihat current streak dan progress
- **Monthly Progress**: Progress bar otomatis

#### 4. Pomodoro Timer
- **Select Mode**: Focus (25min), Short Break (5min), Long Break (15min)
- **Start/Pause**: Kontrol timer
- **Auto-Switch**: Otomatis berganti mode setelah selesai
- **Stats**: Lihat sessions dan focus time hari ini

#### 5. Analytics
- **Weekly Chart**: Bar chart aktivitas 7 hari terakhir
- **Heatmap**: 35 hari aktivitas (GitHub-style)
- **Completion Rate**: Persentase task completion

---

## 💾 Data Management

### LocalStorage

Data tersimpan di browser menggunakan LocalStorage:

- **Tasks**: `focusflow_tasks`
- **Habits**: `focusflow_habits`
- **Pomodoro**: `focusflow_pomodoro`
- **Theme**: `focusflow_theme`

### Export/Import

1. **Export**: Klik "💾 Export Data" di sidebar
   - Download file JSON dengan semua data
   
2. **Import**: Klik "📥 Import Data" di sidebar
   - Upload file JSON untuk restore data

---

## 🎯 Key Technologies

- **HTML5** - Semantic markup
- **CSS3** - Modern styling dengan CSS Variables
- **JavaScript ES6+** - Modular, clean code
- **LocalStorage API** - Data persistence
- **Canvas API** - Charts & visualizations
- **Web Audio API** - Sound notifications
- **Drag & Drop API** - Kanban functionality

---

## 🌟 Highlights

### Why This Project Stands Out

1. **No Framework** - Pure vanilla JavaScript menunjukkan fundamental skills
2. **Modular Architecture** - Clean, maintainable code structure
3. **Advanced Features** - Drag-and-drop, themes, analytics
4. **Premium Design** - Modern, beautiful UI/UX
5. **Offline-First** - Fully functional without internet
6. **Data Portability** - Export/import functionality

---

## 📱 Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

---

## 🔮 Future Enhancements (v2.0)

- [ ] Cloud sync (Firebase/Supabase)
- [ ] Collaborative features
- [ ] Mobile app (PWA)
- [ ] Advanced analytics (charts library)
- [ ] Customizable widgets
- [ ] Calendar integration (Google Calendar)
- [ ] Dark mode auto-switch based on time
- [ ] Keyboard shortcuts
- [ ] Weekly review feature
- [ ] Goal setting module

---

## 📄 License

MIT License - Feel free to use this project for learning or portfolio purposes.

---

## 👨‍💻 Author

Created with ❤️ as a showcase of modern web development skills.

**Skills Demonstrated:**
- Frontend Development
- UI/UX Design
- Data Management
- Modular JavaScript
- Responsive Design
- Browser APIs

---

## 🙏 Acknowledgments

- **Google Fonts** - Inter & Outfit typefaces
- **Inspiration** - Notion, Todoist, Forest App

---

## 📞 Contact

For questions or feedback, feel free to reach out!

---

**⭐ If you find this project useful, please consider giving it a star!**
