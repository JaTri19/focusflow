# 🔍 Testing Floating Timer - Debug Guide

## Langkah Testing:

### 1. **Refresh Halaman**
```
Tekan Ctrl+F5 atau Cmd+Shift+R untuk hard refresh
```

### 2. **Buka Console Browser**
```
Tekan F12 atau Ctrl+Shift+I
Pilih tab "Console"
```

### 3. **Test Floating Timer**

#### Step 1: Cek Inisialisasi
- Setelah halaman load, cek console
- Seharusnya ada log: `"🚀 FocusFlow - Initializing..."`
- Dan: `"✅ FocusFlow - Ready!"`
- Jika ada warning `"Floating timer elements not found"` → Ada masalah di HTML

#### Step 2: Start Timer
1. Klik menu **"Pomodoro"** di sidebar
2. Klik tombol **"Start"**
3. Cek console, seharusnya ada log:
   ```
   Floating timer check: {
     isRunning: true,
     isPomodoroViewActive: true,
     shouldShow: false
   }
   Floating timer: HIDDEN
   ```

#### Step 3: Pindah ke View Lain
1. Klik menu **"Dashboard"** (atau Tasks/Habits/Analytics)
2. Cek console, seharusnya ada log:
   ```
   Floating timer check: {
     isRunning: true,
     isPomodoroViewActive: false,
     shouldShow: true
   }
   Floating timer: SHOWN
   ```
3. **Floating timer seharusnya muncul** di pojok kanan bawah!

### 4. **Troubleshooting**

#### Jika tidak ada log sama sekali:
- ❌ JavaScript error → Cek tab Console untuk error merah
- ❌ File tidak ter-load → Cek tab Network

#### Jika ada log "Elements not found":
- ❌ HTML tidak ter-update → Hard refresh (Ctrl+F5)
- ❌ Cache browser → Clear cache dan refresh

#### Jika log menunjukkan `shouldShow: true` tapi timer tidak muncul:
- ❌ CSS tidak ter-load → Cek file `style.css`
- ❌ Z-index issue → Cek elemen lain yang mungkin menutupi

#### Jika `isRunning: false` padahal sudah klik Start:
- ❌ Event listener tidak terpasang → Refresh dan coba lagi

---

## Expected Behavior:

### ✅ Saat di view Pomodoro + timer running:
- Floating timer: **HIDDEN** ❌
- Log: `isPomodoroViewActive: true, shouldShow: false`

### ✅ Saat di view lain + timer running:
- Floating timer: **SHOWN** ✅
- Log: `isPomodoroViewActive: false, shouldShow: true`
- Widget muncul di pojok kanan bawah dengan:
  - Waktu countdown
  - Mode (Focus/Short Break/Long Break)
  - Tombol Pause (⏸)
  - Tombol Go to Pomodoro (↗)
  - Tombol Close (×)

### ✅ Saat timer pause atau stop:
- Floating timer: **HIDDEN** ❌
- Log: `isRunning: false, shouldShow: false`

---

## Quick Test Checklist:

- [ ] Halaman di-refresh (Ctrl+F5)
- [ ] Console terbuka (F12)
- [ ] Klik Pomodoro menu
- [ ] Klik Start button
- [ ] Lihat log di console (isRunning: true)
- [ ] Klik Dashboard menu
- [ ] Lihat log di console (shouldShow: true)
- [ ] **Floating timer muncul di pojok kanan bawah** ✅

---

## Screenshot Console yang Diharapkan:

```
🚀 FocusFlow - Initializing...
✅ FocusFlow - Ready!
Floating timer check: {isRunning: false, isPomodoroViewActive: true, shouldShow: false}
Floating timer: HIDDEN
Floating timer check: {isRunning: true, isPomodoroViewActive: true, shouldShow: false}
Floating timer: HIDDEN
Floating timer check: {isRunning: true, isPomodoroViewActive: false, shouldShow: true}
Floating timer: SHOWN
```

---

**Jika masih tidak muncul setelah semua langkah di atas, screenshot console dan kirim ke saya!**
