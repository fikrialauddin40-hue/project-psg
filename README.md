# Form Laporan Harian PSG

Aplikasi pencatatan laporan Praktik Kerja Lapangan (PKL) / Praktik Sistem Ganda (PSG) modern untuk siswa SMK.

## Fitur Utama

- Dashboard dengan statistik dan grafik
- Form laporan harian dengan auto-save
- Riwayat laporan dengan search, filter, dan pagination
- Dokumentasi kegiatan (foto & video)
- Export data (PDF, Excel)
- Dark Mode
- Desain glassmorphism premium
- Responsif mobile & desktop

## Teknologi

- HTML5
- CSS3 (Glassmorphism, CSS Variables)
- JavaScript (Vanilla JS)
- Chart.js
- SweetAlert2
- LocalStorage

## Struktur Folder

```
├── index.html           # Landing page
├── login.html           # Halaman login
├── dashboard.html        # Dashboard utama
├── laporan.html          # Form laporan harian
├── riwayat.html          # Riwayat laporan
├── detail-laporan.html   # Detail laporan
├── dokumentasi.html      # Galeri dokumentasi
├── profil.html           # Profil siswa
├── pengaturan.html       # Pengaturan
├── css/
│   ├── style.css         # Stylesheet utama & design system
│   ├── dashboard.css     # Dashboard, stat cards, charts
│   ├── laporan.css       # Form laporan, upload area
│   ├── dokumentasi.css   # Galeri & lightbox dokumentasi
│   ├── riwayat.css       # Filter, tabel, pagination
│   ├── profil.css        # Header profil & avatar
│   └── detail.css        # Detail laporan & lightbox
├── js/
│   ├── app.js            # Aplikasi utama (CRUD, export, auth)
│   ├── dashboard.js      # Dashboard & grafik Chart.js
│   ├── laporan.js        # Form laporan & auto-save
│   └── dokumentasi.js    # Galeri dokumentasi & upload
└── assets/
    ├── images/
    └── icons/
```

## Cara Menggunakan

1. Buka `index.html` atau langsung akses via web server
2. Klik "Masuk Sebagai Siswa" untuk login 1 klik
3. Dashboard akan menampilkan statistik PKL
4. Klik "Buat Laporan" untuk mengisi laporan harian
5. Data tersimpan otomatis di LocalStorage browser

## Pengembangan ke Database

Struktur kode sudah dipersiapkan untuk migrasi ke MySQL:
- Data dikelola melalui class `App` di `js/app.js`
- CRUD operations sudah terpisah dan bisa diganti dengan API calls
- Format data JSON siap untuk REST API
