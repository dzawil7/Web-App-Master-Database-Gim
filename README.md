# 🎮 Indonesian Game Industry Database

![HTML5](https://img.shields.io/badge/html5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E)
![Google Sheets API](https://img.shields.io/badge/Google%20Sheets-34A853?style=for-the-badge&logo=google-sheets&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Gemini%20AI-8E75B2?style=for-the-badge&logo=google-gemini&logoColor=white)

Sebuah aplikasi web interaktif yang berfungsi sebagai pusat direktori dan *database* untuk ekosistem industri *game* di Indonesia. Proyek ini menampilkan daftar produk *game*, profil studio komprehensif, dan jadwal acara (*events*), lengkap dengan integrasi asisten AI cerdas bertenaga Google Gemini untuk pencarian data yang dinamis.

---

## 📑 Daftar Isi
- [✨ Fitur Utama](#-fitur-utama)
- [🚀 Teknologi yang Digunakan](#-teknologi-yang-digunakan)
- [📂 Struktur Direktori](#-struktur-direktori)
- [🛠️ Cara Instalasi & Penggunaan](#️-cara-instalasi--penggunaan)
- [🤖 Konfigurasi AI Insight](#-konfigurasi-ai-insight)
- [🗺️ Roadmap Pengembangan](#️-roadmap-pengembangan)

---

## ✨ Fitur Utama

- **Navigasi Multitab Mulus**: Perpindahan instan antara kategori *Game Products*, *Game Studios*, dan *Events*.
- **Pencarian & Filter Lanjut**: Kemampuan menyaring data secara spesifik berdasarkan judul, platform, studio, kategori, dan kota.
- **Auto-Ekstraksi Events**: Sistem secara cerdas membaca data studio dan mengekstraknya menjadi daftar acara gabungan di tab *Events*.
- **Cross-Relational Linking**: Mengklik nama studio pada tab *Games* akan langsung membawa pengguna ke profil lengkap studio tersebut.
- **AI Insight Assistant**: *Chatbot* terintegrasi yang "membaca" seluruh data di halaman dan menjawab pertanyaan analitis pengguna secara ringkas dan *real-time*.
- **Glassmorphism UI**: Antarmuka modern, responsif, dan estetis menggunakan *utility classes* dari Tailwind CSS.

---

## 🚀 Teknologi yang Digunakan

- **Frontend:** HTML5, Vanilla JavaScript, Tailwind CSS (via CDN)
- **Backend / Database:** Google Sheets (sebagai *database*), Google Apps Script (untuk API *endpoint*)
- **AI Engine:** Google Gemini API (`gemini-3-flash-preview` / `gemini-1.5-flash`)

---

## 📂 Struktur Direktori

Proyek ini dibangun dengan pendekatan modular yang ringan agar mudah dikembangkan tanpa *build tools* yang rumit:

```text
├── index.html       # Struktur DOM utama, UI layout, dan styling CSS bawaan
├── script.js        # Logika aplikasi (State, Fetching, Sorting, Filtering, AI)
└── code.gs          # Skrip Google Apps Script untuk backend data
```

## 🛠️ Cara Instalasi & Penggunaan

Proyek ini menggunakan Vanilla JavaScript murni. Anda tidak perlu menginstal npm atau *package manager* lainnya.

### 1. Menyiapkan Database Backend
1. Buat *spreadsheet* baru di Google Sheets.
2. Buka **Extensions > Apps Script**.
3. Salin seluruh isi file `code.gs` ke dalam editor Apps Script.
4. Klik **Deploy > New Deployment**, pilih tipe **Web App**, atur akses ke **"Anyone"**.
5. Salin URL Web App yang dihasilkan.

### 2. Konfigurasi Frontend Lokal
1. *Clone* repositori ini ke komputer Anda:
```bash
git clone [https://github.com/username-anda/indonesian-game-database.git](https://github.com/username-anda/indonesian-game-database.git)
cd indonesian-game-database
```
2. Buka file `script.js` di *code editor* (seperti VS Code).
3. Ganti nilai variabel `SCRIPT_URL` dengan Web App URL yang Anda dapatkan pada Langkah 1:
```javascript
// Buka script.js, edit baris 1:
const SCRIPT_URL = '[https://script.google.com/macros/s/KODE_UNIK_ANDA_DI_SINI/exec](https://script.google.com/macros/s/KODE_UNIK_ANDA_DI_SINI/exec)';
```

### 3. Menjalankan Aplikasi
Anda dapat langsung membuka file `index.html` di *browser*, atau untuk pengalaman terbaik, gunakan ekstensi **Live Server** di VS Code.

---

## 🤖 Konfigurasi AI Insight

Untuk mengaktifkan fitur asisten AI Gemini, Anda memerlukan API Key yang valid.

1. Kunjungi [Google AI Studio](https://aistudio.google.com/app/apikey) dan buat API Key baru secara gratis.
2. Masukkan kunci tersebut ke dalam file `script.js`:
```javascript
// Temukan fungsi fetchGeminiAPI di script.js
const apiKey = "AIzaSy_MASUKKAN_KUNCI_ANDA_DI_SINI"; 
```

> **⚠️ Peringatan Keamanan:** Menyimpan API Key di *frontend* (JS) hanya disarankan untuk tahap *development* atau penggunaan personal. Untuk versi *production*, sangat disarankan menggunakan *backend proxy* untuk menyembunyikan API Key.

---

## 🗺️ Roadmap Pengembangan

- [x] Menerapkan UI Glassmorphism dengan Tailwind CSS
- [x] Integrasi dan optimasi batas Token Gemini AI
- [x] Pemisahan struktur file (Modularisasi HTML & JS)
- [x] Integrasi kolom "Province" pada data Studio
- [ ] Menambahkan Dark Mode (Theme Switcher)
- [ ] Membangun Backend Server ringan (misal: Node.js/Express atau Cloudflare Workers) untuk mengamankan API Key Gemini.
