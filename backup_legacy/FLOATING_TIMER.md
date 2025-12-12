# 🎯 Floating Timer Feature

## Fitur Baru: Mini Timer Melayang

### Deskripsi
Saat Pomodoro timer sedang berjalan dan user pindah ke tab/view lain (Dashboard, Tasks, Habits, Analytics), akan muncul **mini timer melayang** di pojok kanan bawah yang menampilkan:

- ⏱️ Waktu tersisa
- 🎯 Mode timer (Focus/Short Break/Long Break)
- ⏸ Tombol Pause/Resume
- ↗ Tombol untuk kembali ke halaman Pomodoro
- × Tombol untuk menutup floating timer

### Fitur Floating Timer

#### 1. **Auto Show/Hide**
- ✅ Muncul otomatis saat timer berjalan dan user pindah dari view Pomodoro
- ✅ Hilang otomatis saat user kembali ke view Pomodoro
- ✅ Hilang saat timer di-pause atau selesai

#### 2. **Kontrol Lengkap**
- **Pause/Resume** - Kontrol timer tanpa harus kembali ke halaman Pomodoro
- **Go to Pomodoro** - Klik tombol ↗ untuk langsung ke halaman Pomodoro
- **Close** - Tutup floating timer (akan muncul lagi saat pindah view)

#### 3. **Visual Feedback**
- **Pulse Animation** - Border berdenyut saat timer berjalan
- **Real-time Update** - Waktu update setiap detik
- **Mode Indicator** - Menampilkan mode timer yang aktif
- **Gradient Text** - Waktu dengan gradient warna yang menarik

### Implementasi Teknis

#### File yang Dimodifikasi:

1. **`index.html`**
   - Menambahkan HTML untuk floating timer widget

2. **`css/style.css`**
   - Styling untuk floating timer
   - Animasi pulse untuk border
   - Hover effects untuk buttons

3. **`js/pomodoro.js`**
   - `setupFloatingTimer()` - Setup event listeners
   - `updateFloatingTimer()` - Update display floating timer
   - `checkFloatingTimerVisibility()` - Kontrol visibility
   - Integrasi dengan start/pause/complete methods

4. **`js/ui.js`**
   - Memanggil `checkFloatingTimerVisibility()` saat pindah view

### Cara Menggunakan:

1. **Start Pomodoro Timer**
   - Buka view Pomodoro
   - Klik "Start" untuk memulai timer

2. **Pindah ke View Lain**
   - Klik menu Dashboard, Tasks, Habits, atau Analytics
   - Floating timer akan muncul otomatis di pojok kanan bawah

3. **Kontrol dari Floating Timer**
   - Klik ⏸ untuk pause/resume
   - Klik ↗ untuk kembali ke Pomodoro view
   - Klik × untuk menutup (sementara)

### Benefits:

✅ **Multitasking** - User bisa bekerja di view lain sambil timer berjalan
✅ **Always Visible** - Selalu tahu berapa waktu tersisa
✅ **Quick Control** - Pause/resume tanpa pindah halaman
✅ **Non-Intrusive** - Bisa ditutup jika mengganggu
✅ **Professional** - Fitur yang biasa ada di aplikasi produktivitas premium

---

**Status:** ✅ Implemented
**Date:** 2025-12-13
