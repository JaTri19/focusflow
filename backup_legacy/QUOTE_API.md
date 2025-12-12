# 💡 Daily Quote API Integration

## Fitur Baru: Quote dari Internet dengan Offline Fallback

### 📝 Deskripsi
Daily quote sekarang diambil dari **API online** (quotable.io) setiap hari, dengan **fallback otomatis** ke quote lokal jika offline atau API gagal.

---

## 🌐 API yang Digunakan

**Quotable API** - Free Quote API
- URL: `https://api.quotable.io/random`
- Parameter: `maxLength=150` (membatasi panjang quote)
- Timeout: 5 detik
- No API key required
- Rate limit: Unlimited untuk personal use

---

## 🔄 Cara Kerja

### 1. **Cek Cache Harian**
```javascript
// Cek apakah sudah ada quote untuk hari ini
if (savedQuoteData && savedQuoteData.date === today) {
    // Gunakan quote yang sudah di-cache
    return cachedQuote;
}
```

### 2. **Fetch dari API** (Hari Baru)
```javascript
// Coba fetch dari API
const response = await fetch('https://api.quotable.io/random?maxLength=150', {
    signal: AbortSignal.timeout(5000) // 5 detik timeout
});

if (response.ok) {
    const data = await response.json();
    // Simpan quote dari API
    quoteData = {
        date: today,
        quote: { text: data.content, author: data.author },
        source: 'api'
    };
}
```

### 3. **Fallback ke Local** (Jika Gagal)
```javascript
catch (error) {
    // Jika offline atau API error, gunakan quote lokal
    const localQuote = Utils.getRandomQuote();
    quoteData = {
        date: today,
        quote: localQuote,
        source: 'local'
    };
}
```

### 4. **Cache di LocalStorage**
```javascript
// Simpan untuk digunakan sepanjang hari
localStorage.setItem('focusflow_daily_quote', JSON.stringify(quoteData));
```

---

## ✨ Keuntungan

### ✅ **Online Mode:**
- Quote **baru dan bervariasi** setiap hari dari database ribuan quote
- Lebih **inspiratif** karena tidak terbatas pada 15 quote lokal
- Otomatis **ter-cache** untuk performa

### ✅ **Offline Mode:**
- Tetap **berfungsi** meskipun tidak ada internet
- **Fallback otomatis** ke quote lokal
- **Tidak ada error** atau loading yang lama

### ✅ **Performance:**
- **Instant load** dari cache jika masih hari yang sama
- **5 detik timeout** untuk menghindari hanging
- **Minimal bandwidth** (hanya fetch sekali per hari)

---

## 📊 Console Log

### Saat Online (Hari Baru):
```
📝 Fetching new quote from API...
✅ Quote fetched from API
```

### Saat Offline atau API Error:
```
📝 Fetching new quote from API...
⚠️ API failed, using local quote: Failed to fetch
💡 Using offline quote
```

### Saat Masih Hari yang Sama:
```
(Tidak ada log - langsung gunakan cache)
```

---

## 🔍 Testing

### Test 1: Online Mode
1. Refresh halaman dengan internet aktif
2. Cek console → Seharusnya ada log "✅ Quote fetched from API"
3. Quote baru akan muncul di dashboard

### Test 2: Offline Mode
1. Matikan internet (atau block domain di DevTools)
2. Clear localStorage: `localStorage.removeItem('focusflow_daily_quote')`
3. Refresh halaman
4. Cek console → Seharusnya ada log "⚠️ API failed, using local quote"
5. Quote lokal akan muncul

### Test 3: Cache
1. Refresh halaman beberapa kali
2. Quote seharusnya **tetap sama** (dari cache)
3. Tidak ada log API fetch

### Test 4: Hari Berikutnya
1. Ubah tanggal sistem ke besok
2. Refresh halaman
3. Quote baru akan di-fetch dari API

---

## 🎯 Data Structure

### Stored in LocalStorage:
```json
{
  "date": "2025-12-13",
  "quote": {
    "text": "The only way to do great work is to love what you do.",
    "author": "Steve Jobs"
  },
  "source": "api"  // atau "local"
}
```

---

## 🔧 Customization

### Mengubah API Endpoint:
Jika ingin menggunakan API lain, edit di `app.js`:
```javascript
const response = await fetch('YOUR_API_URL_HERE');
```

### Mengubah Timeout:
```javascript
signal: AbortSignal.timeout(10000) // 10 detik
```

### Mengubah Max Length:
```javascript
'https://api.quotable.io/random?maxLength=200' // 200 karakter
```

---

## 📌 Notes

- ✅ **Privacy**: Hanya fetch quote, tidak ada data personal yang dikirim
- ✅ **Free**: API gratis tanpa batasan untuk personal use
- ✅ **Reliable**: Fallback memastikan selalu ada quote
- ✅ **Fast**: Cache membuat loading instant

---

**Status:** ✅ Implemented
**Date:** 2025-12-13
**API:** quotable.io
