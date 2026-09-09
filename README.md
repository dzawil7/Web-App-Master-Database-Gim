# Web-App-Master-Database-Gim
Deskripsi Proyek

Web-App-Master-Database-Gim adalah aplikasi berbasis web yang dirancang untuk mengelola, menampilkan, dan mengorganisasi data master database gim. Aplikasi ini beroperasi sepenuhnya di sisi klien (client-side) tanpa memerlukan dependensi server backend atau proses kompilasi yang rumit, sehingga responsif, cepat, serta mudah disebarkan melalui layanan hosting statis seperti GitHub Pages.

Arsitektur dan Alur Sistem

Sistem ini menggunakan arsitektur front-end tiga lapis yang sederhana:

Antarmuka Pengguna (UI Layer): Ditangani oleh berkas index.html yang menyediakan struktur visual aplikasi, elemen formulir input, serta tabel atau komponen tampilan untuk menampilkan daftar data gim.

Logika Bisnis (Logic Layer): Ditangani oleh berkas script.js yang mengatur interaksi pengguna, manipulasi data (penambahan, pembacaan, pembaruan, dan penghapusan data gim), pemrosesan fungsi pencarian, serta penyaringan kriteria data secara langsung pada halaman.

Penyimpanan Data (Data Layer): Mengelola penyimpanan data gim secara terstruktur di sisi lokal peramban (in-memory state atau LocalStorage) sehingga data dapat diakses dengan cepat tanpa melakukan kueri ke basis data eksternal.

Struktur Berkas Utama

Proyek ini terdiri dari beberapa berkas utama, yaitu index.html sebagai pondasi struktur antarmuka, script.js sebagai pusat logika dan pemrosesan data, .gitattributes serta .gitignore untuk konfigurasi alur kerja repositori Git, dan README.md sebagai dokumentasi teknis sistem.

Fitur Utama dan Keunggulan

Aplikasi ini dilengkapi dengan fungsi manajemen master data gim yang mencakup penambahan, pembaruan, dan penghapusan record. Selain itu, terdapat fitur pencarian dan penyaringan instan yang memudahkan pengguna dalam menemukan data gim spesifik berdasarkan kriteria tertentu seperti nama atau kategori. Pendekatan ini membuat aplikasi sangat ringan, hemat daya komputasi, dan mudah dikembangkan lebih lanjut.

Cara Menjalankan

Untuk menjalankan aplikasi, pengguna cukup mengkloning repositori ini ke komputer lokal, lalu membuka berkas index.html langsung menggunakan peramban web standar seperti Google Chrome, Mozilla Firefox, atau Microsoft Edge.
