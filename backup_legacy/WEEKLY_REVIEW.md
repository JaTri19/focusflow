# 📝 Weekly Review Feature

## Fitur Baru: Weekly Review & Reflection

### 📊 Deskripsi
Weekly Review adalah fitur untuk mereview aktivitas produktivitas Anda selama seminggu dengan statistik lengkap, highlights otomatis, dan catatan refleksi pribadi.

---

## ✨ Fitur Utama

### 1. **Week Navigation** 📅
- Navigate antar minggu dengan tombol ← dan →
- Lihat review minggu lalu, minggu ini, atau minggu-minggu sebelumnya
- Week range otomatis (Monday - Sunday)

### 2. **Summary Statistics** 📊
Statistik otomatis yang dihitung dari data Anda:
- **Tasks Completed** - Jumlah task yang diselesaikan
- **Habits Tracked** - Total habit tracking
- **Focus Hours** - Waktu fokus dari Pomodoro
- **Completion Rate** - Persentase task completion

### 3. **Automatic Highlights** ✨
Sistem otomatis generate highlights berdasarkan aktivitas:
- 🏆 Achievement milestones
- ⏱️ Focus time achievements
- 🎯 Habit tracking consistency
- 📊 Completion rate feedback

### 4. **Reflection Notes** 💭
Catatan refleksi pribadi dengan 3 pertanyaan:
- **What went well this week?** - Catat kesuksesan Anda
- **What could be improved?** - Area untuk perbaikan
- **Goals for next week** - Target minggu depan

Reflection tersimpan per minggu di localStorage.

---

## 🎯 Cara Menggunakan

### **1. Buka Weekly Review**
```
Klik menu "📝 Weekly Review" di sidebar
```

### **2. Lihat Summary**
- Statistik otomatis muncul untuk minggu ini
- Highlights otomatis di-generate

### **3. Navigate Antar Minggu**
```
← Previous Week  |  Current Week  |  Next Week →
```

### **4. Generate/Refresh Review**
```
Klik tombol "🔄 Generate Review" untuk refresh data
```

### **5. Tulis Reflection**
- Isi 3 pertanyaan refleksi
- Klik "💾 Save Reflection"
- Reflection tersimpan untuk minggu tersebut

---

## 📊 Data Calculation

### **Tasks Completed**
```javascript
// Count tasks dengan status 'done' yang completed dalam week range
const tasksCompleted = tasks.filter(task => {
    return task.status === 'done' && 
           task.completedAt >= weekStart && 
           task.completedAt <= weekEnd;
}).length;
```

### **Habits Tracked**
```javascript
// Count semua habit completion dalam week range
habits.forEach(habit => {
    habit.completedDates.forEach(date => {
        if (date >= weekStart && date <= weekEnd) {
            habitsTracked++;
        }
    });
});
```

### **Focus Time**
```javascript
// Sum semua Pomodoro focus sessions dalam week range
pomodoro.forEach(session => {
    if (session.mode === 'focus' && 
        session.date >= weekStart && 
        session.date <= weekEnd) {
        focusMinutes += session.duration / 60;
    }
});
```

### **Completion Rate**
```javascript
// Percentage of completed tasks vs total tasks
const completionRate = (tasksCompleted / totalTasks) * 100;
```

---

## 🎨 Highlights Logic

### **Conditions:**

1. **Tasks Highlight**
   ```
   IF tasksCompleted > 0
   SHOW: "✅ Completed X task(s) this week"
   ```

2. **Focus Time Highlight**
   ```
   IF focusHours >= 1
   SHOW: "⏱️ Focused for X hours using Pomodoro technique"
   ```

3. **Habits Highlight**
   ```
   IF habitsTracked > 0
   SHOW: "🎯 Tracked X habit(s)"
   ```

4. **Completion Rate Highlight**
   ```
   IF completionRate >= 80%
   SHOW: "🏆 Excellent completion rate of X%!"
   
   ELSE IF completionRate >= 50%
   SHOW: "👍 Good completion rate of X%"
   ```

5. **No Data**
   ```
   IF no highlights
   SHOW: "📝 Start tracking your tasks and habits to see highlights here!"
   ```

---

## 💾 Data Storage

### **Reflection Storage**
```json
{
  "reflections": {
    "2025-W50": {
      "weekKey": "2025-W50",
      "date": "2025-12-09T00:00:00.000Z",
      "wins": "Completed all priority tasks...",
      "improvements": "Need to focus more on...",
      "goals": "Next week I will...",
      "savedAt": "2025-12-13T00:45:00.000Z"
    }
  }
}
```

### **Week Key Format**
```
YYYY-WNN
Example: 2025-W50 (Year 2025, Week 50)
```

---

## 🔧 Technical Details

### **Week Calculation**
```javascript
// Monday as week start
const dayOfWeek = now.getDay();
const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

const monday = new Date(now);
monday.setDate(now.getDate() + diff);

const sunday = new Date(monday);
sunday.setDate(monday.getDate() + 6);
```

### **Week Number (ISO 8601)**
```javascript
// Calculate ISO week number
const getWeekNumber = (date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
    const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1)/7);
    return weekNo;
};
```

---

## 📱 UI Components

### **Week Selector**
- Previous/Next week buttons
- Current week range display
- Circular buttons with hover effects

### **Stats Cards**
- 4 cards in responsive grid
- Icon + Value + Label
- Gradient text for values
- Hover lift effect

### **Highlights Section**
- Auto-generated list
- Icon + Text format
- Left border accent
- Hover slide effect

### **Reflection Section**
- 3 textarea inputs
- Auto-save to localStorage
- Per-week storage
- Placeholder text guidance

---

## 🎯 Benefits

✅ **Self-Awareness** - Lihat progress mingguan dengan jelas
✅ **Motivation** - Highlights otomatis memotivasi
✅ **Improvement** - Refleksi membantu continuous improvement
✅ **Goal Setting** - Set goals untuk minggu depan
✅ **Historical Data** - Navigate ke minggu-minggu sebelumnya
✅ **Automatic** - Stats dihitung otomatis dari data existing

---

## 🚀 Future Enhancements

Potential improvements:
- [ ] Export review as PDF
- [ ] Share review (image/link)
- [ ] Monthly review aggregation
- [ ] Trend analysis (week-over-week)
- [ ] Custom highlight rules
- [ ] Reflection templates
- [ ] AI-powered insights

---

**Status:** ✅ Implemented
**Date:** 2025-12-13
**Module:** `weekly-review.js`
**Styles:** `weekly-review.css`
