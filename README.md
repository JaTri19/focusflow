# 🎯 FocusFlow - Productivity App vercel

https://focusflow-51cwdtlym-jatri19s-projects.vercel.app/

# 🎯 FocusFlow - Productivity App

**FocusFlow** adalah aplikasi produktivitas all-in-one yang membantu Anda mengelola tugas, membangun kebiasaan baik, fokus dengan teknik Pomodoro, dan melacak produktivitas Anda. Dibangun dengan Vue 3 + Vite untuk performa optimal.

![FocusFlow Banner](https://img.shields.io/badge/Vue.js-3.x-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)

---

## ✨ Fitur Utama

### 📊 Dashboard
- **Live Clock** - Jam digital yang update real-time
- **Today's Overview** - Ringkasan aktivitas hari ini
- **Daily Quotes** - Quotes inspiratif (online/offline)
- **Today's Tasks** - Preview tugas hari ini

### ✅ Task Management (Kanban Board)
- **Drag & Drop** - Pindahkan task antar kolom dengan mudah
- **3 Status**: To Do, Doing, Done
- **Task Details**: Title, Description, Category, Priority, Deadline
- **Custom Confirmation** - Dialog konfirmasi modern saat hapus

### 🎯 Habit Tracker
- **Daily Tracking** - Check habit setiap hari
- **Streak Counter** - Hitung streak kebiasaan Anda
- **Calendar View** - Visualisasi progress bulanan
- **Cheat Prevention** - Hanya bisa edit hari ini & kemarin

### ⏱️ Pomodoro Timer
- **Customizable Duration** - Atur waktu focus, short break, long break
- **Auto Switch** - Otomatis ganti mode setelah selesai
- **Session Tracking** - Rekam semua sesi Pomodoro
- **Floating Timer** - Timer mini yang selalu terlihat
- **Sound Notification** - Notifikasi suara saat selesai

### 📈 Analytics
- **Weekly Activity Chart** - Grafik aktivitas 7 hari terakhir
- **Productivity Heatmap** - Heatmap 35 hari dengan tooltip interaktif
- **Task Completion Rate** - Persentase penyelesaian task

### 📝 Weekly Review
- **Reflection Form** - Catat pencapaian dan pembelajaran minggu ini
- **Goals Planning** - Rencanakan goals minggu depan
- **Stats Summary** - Ringkasan statistik mingguan

### 🎵 Music Player
- **Url Integration** - Play musik dari URL
- **Local Files** - Upload file musik lokal (MP3, WAV, dll)
- **Footer Playback** - Player tetap di bawah saat navigasi
- **Playlist Management** - Kelola playlist Anda

### 🎨 Themes
4 tema yang bisa dipilih:
- ☀️ **Light** - Tema terang
- 🌙 **Dark** - Tema gelap
- ⚡ **Cyberpunk** - Tema neon futuristik
- 🌸 **Sakura** - Tema pink lembut

---

## 🚀 Cara Menggunakan

### 📥 Installation

```bash
# Clone repository
git clone <repository-url>

# Masuk ke folder project
cd focusflow

# Install dependencies
npm install

# Jalankan development server
npm run dev
```

Buka browser dan akses `http://localhost:5173`

---

## 📖 Panduan Penggunaan

### 1️⃣ Dashboard

**Fitur:**
- Lihat greeting berdasarkan waktu (Morning/Afternoon/Evening)
- Monitor jam real-time
- Baca quotes inspiratif (klik untuk ganti quote)
- Cek statistik hari ini: Tasks Done, Habits, Focus Minutes, Streak

**Tips:**
- Klik widget quote untuk mendapat inspirasi baru
- Badge hijau (🌐 Online) = quote dari API
- Badge abu (📚 Offline) = quote lokal

---

### 2️⃣ Tasks (Kanban Board)

**Menambah Task:**
1. Klik tombol **"+ Add Task"**
2. Isi form:
   - **Title** (required)
   - **Description** (optional)
   - **Category**: Work, Personal, Study, Health
   - **Priority**: Low, Medium, High
   - **Deadline** (optional)
3. Klik **"Save Task"**

**Memindahkan Task:**
- **Drag & Drop**: Klik tahan task → drag ke kolom lain → lepas
- Task otomatis pindah status (To Do → Doing → Done)

**Edit Task:**
1. Klik icon **✏️** di task card
2. Edit informasi
3. Klik **"Save Task"**

**Hapus Task:**
1. Klik icon **🗑️** di task card
2. Konfirmasi di popup
3. Task terhapus permanent

---

### 3️⃣ Habits

**Membuat Habit:**
1. Klik **"+ Add Habit"**
2. Isi:
   - **Name**: Nama kebiasaan
   - **Icon**: Pilih emoji dari dropdown
   - **Color**: Pilih warna untuk calendar
3. Klik **"Save Habit"**

**Tracking Habit:**
- Klik **checkbox** untuk mark habit hari ini
- Lihat **streak** di sebelah nama habit
- **Progress bar** menunjukkan completion bulan ini
- **Calendar** menampilkan hari-hari yang sudah di-check

**Cheat Prevention:**
- Hanya bisa edit **hari ini** dan **kemarin**
- Hari lain di-disable untuk mencegah cheating

---

### 4️⃣ Pomodoro Timer

**Menggunakan Timer:**
1. Pilih mode: **Focus** / **Short Break** / **Long Break**
2. Klik **▶️ Start** untuk mulai
3. Klik **⏸️ Pause** untuk jeda
4. Klik **↻ Reset** untuk reset

**Custom Duration:**
1. Klik icon **⚙️ Settings**
2. Atur durasi (dalam menit):
   - **Focus**: 1-60 menit (default: 25)
   - **Short Break**: 1-30 menit (default: 5)
   - **Long Break**: 1-45 menit (default: 15)
3. Klik **"Save Settings"**

**Floating Timer:**
- Timer mini muncul di pojok kanan bawah
- Klik untuk navigate ke halaman Pomodoro
- Terlihat di semua halaman (kecuali Music)

---

### 5️⃣ Analytics

**Weekly Activity Chart:**
- Grafik bar menampilkan aktivitas 7 hari terakhir
- Hover untuk lihat detail per hari

**Productivity Heatmap:**
- Grid 35 hari (5 minggu)
- Warna lebih gelap = lebih produktif
- **Hover** untuk lihat detail tanggal & jumlah aktivitas
- Tooltip muncul tepat di atas kotak yang di-hover

**Task Completion:**
- Circle chart menunjukkan % task selesai
- Angka besar di tengah = persentase

---

### 6️⃣ Weekly Review

**Mengisi Review:**
1. Pilih minggu dari dropdown
2. Isi form:
   - **Achievements**: Apa yang berhasil dicapai?
   - **Challenges**: Tantangan apa yang dihadapi?
   - **Learnings**: Apa yang dipelajari?
   - **Next Week Goals**: Target minggu depan
3. Klik **"Save Review"**

**Melihat Review Lama:**
- Pilih minggu dari dropdown
- Review otomatis load jika ada

---

### 7️⃣ Music Player


**📝 Catatan:**
- Hanya audio yang di-play (hemat bandwidth)
- Beberapa video mungkin tidak bisa diputar (copyright/region lock)
- Koneksi internet diperlukan untuk YouTube playback

**Upload File Lokal:**
1. Klik **"📁 Add Local Files"**
2. Pilih file musik (MP3, WAV, OGG, FLAC, dll)
3. File otomatis masuk playlist

**⚠️ Penting:**
- File lokal menggunakan **Blob URL** (temporary)
- File tidak tersimpan permanent di aplikasi
- Harus upload ulang setiap buka aplikasi

**Kontrol Playback:**
- **⏮️ Previous** - Lagu sebelumnya
- **▶️/⏸️ Play/Pause** - Main/jeda
- **⏭️ Next** - Lagu berikutnya
- **Progress Bar** - Klik untuk seek
- **🗑️ Remove** - Hapus dari playlist

**Footer Player:**
- Player tetap muncul di bawah saat navigasi
- Otomatis hide di halaman Music
- Klik progress bar untuk seek

---

### 8️⃣ Theme Switcher

**Mengganti Tema:**
1. Klik tombol **emoji** di pojok kanan bawah
2. Tema akan cycle: Light → Dark → Cyberpunk → Sakura → Light
3. Tema tersimpan otomatis

**Icon Tema:**
- ☀️ = Light
- 🌙 = Dark
- ⚡ = Cyberpunk
- 🌸 = Sakura

---

## 💾 Data Management

### Export Data
1. Klik **"Export Data"** di sidebar
2. File JSON otomatis terdownload
3. Berisi semua: tasks, habits, pomodoro sessions, reviews

### Import Data
1. Klik **"Import Data"** di sidebar
2. Pilih file JSON hasil export
3. Data akan di-merge dengan data existing

**⚠️ Catatan:**
- Data disimpan di **localStorage** browser
- Hapus cache browser = data hilang
- **Backup rutin** dengan export!

---

## 🎯 Tips & Tricks

### Produktivitas Maksimal:
1. **Mulai dari Dashboard** - Cek overview hari ini
2. **Set 3-5 Tasks** - Jangan terlalu banyak
3. **Track 2-3 Habits** - Fokus pada yang penting
4. **Gunakan Pomodoro** - 25 menit fokus, 5 menit break
5. **Review Mingguan** - Refleksi setiap akhir minggu

### Keyboard Shortcuts:
- **Scroll to Top** - Otomatis saat ganti halaman
- **Click Quote** - Ganti inspirasi
- **Drag Tasks** - Lebih cepat dari edit

### Best Practices:
- ✅ Export data setiap minggu
- ✅ Review progress di Analytics
- ✅ Atur custom Pomodoro sesuai ritme Anda
- ✅ Gunakan Music untuk fokus lebih baik

---

## 🛠️ Tech Stack

- **Vue 3** - Progressive JavaScript Framework
- **Vite** - Next Generation Frontend Tooling
- **Composition API** - Modern Vue development
- **LocalStorage** - Client-side data persistence
- **Quotable API** - Online quotes integration
- **Canvas API** - Charts & visualizations

---

## 📝 Development

```bash
# Development mode
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

---

## 📄 License

This project is **open source** and available under the **MIT License**.

### Apa artinya?

**MIT License** adalah lisensi yang sangat permisif, artinya:

✅ **Anda BEBAS untuk:**
- Menggunakan aplikasi ini untuk keperluan pribadi atau komersial
- Menyalin dan memodifikasi source code
- Mendistribusikan ke orang lain
- Mengintegrasikan ke project Anda sendiri
- Bahkan menjual versi modifikasi Anda

⚠️ **Dengan syarat:**
- Tetap menyertakan copyright notice asli
- Tidak menghapus kredit pembuat asli

🛡️ **Catatan:**
- Aplikasi ini disediakan "apa adanya" tanpa garansi
- Pembuat tidak bertanggung jawab atas kerusakan/masalah yang timbul

**TL;DR**: Gratis, bebas dipakai dan dimodifikasi, tapi tetap kasih kredit! 🙏

---

## 🙏 Credits

- **Quotes API**: [Quotable.io](https://quotable.io)
- **Icons**: Emoji Unicode
- **Design**: Modern glassmorphism & gradients

---

**Made with ❤️ for productivity enthusiasts**

*Stay focused, stay productive! 🚀*
