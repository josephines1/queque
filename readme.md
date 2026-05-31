# 🎫 Sistem Antrian Monitor Real-Time (Client-Side)

Aplikasi sistem antrian berbasis web modern, ringan, dan responsif yang dibuat menggunakan HTML5, CSS3, dan JavaScript Vanilla. Sistem ini dirancang khusus untuk berjalan secara real-time pada satu perangkat utama tanpa memerlukan koneksi internet, server backend, ataupun database eksternal.

## ✨ Fitur Utama

- Real-Time Synchronization: Sinkronisasi instan antara Halaman Kontrol dan Layar Monitor Utama menggunakan Storage Event Listener bawaan browser.
- Logika Perkiraan Waktu Akurat: Menggunakan algoritma Round-Robin Parallel Slot untuk menghitung estimasi waktu tunggu secara logis berdasarkan jumlah loket aktif dan sisa antrian di lapangan.
- Multi-Layout Monitor:
  1. Full Antrian: Fokus penuh pada pemanggilan nomor antrian.
  2. Side-by-Side: Tampilan informasi antrian bersandingan dengan media promosi/iklan.
  3. Full Iklan Overlay: Media iklan memenuhi layar dengan informasi antrian yang melayang di pojok kanan bawah.
- Media Upload: Operator dapat mengunggah gambar atau video promosi secara langsung dari halaman kontrol untuk ditampilkan pada monitor ruang tunggu.
- Desain Modern & Profesional: Tampilan berbasis Dark-Mode dengan sentuhan Glassmorphism yang bersih, kontras tinggi, dan mudah dibaca dari jarak jauh.

---

## 📂 Struktur Berkas

```
sistem-antrian/
│
├── assets/
│ ├── admin.js # Logika kendali antrian & upload media
│ ├── display.js # Logika kalkulasi waktu & render layout monitor
│ └── style.css # Desain webapp (SaaS-style UI)
│
├── index.html # Halaman kendali untuk operator/kasir
└── display.html # Tampilan monitor besar untuk ruang tunggu pelanggan
```

---

## ⚙️ Cara Menjalankan & Setup di Lokasi (1 Device + HDMI)

Sistem ini bekerja optimal menggunakan 1 Perangkat Utama (Laptop/PC Admin) dengan memanfaatkan fitur Extend Display via kabel HDMI/VGA ke TV atau Monitor Ruang Tunggu.

1. Hubungkan PC/Laptop Admin ke monitor luar (TV Ruang Tunggu) menggunakan kabel HDMI.
2. Atur pengaturan proyeksi layar di Sistem Operasi kamu (Windows/macOS) ke mode Extend (Perpanjang Layar / Bukan Duplicate).
3. Buka website di browser utama, lalu letakkan jendela browser ini di layar laptop kamu (Sisi Operator).
4. Klik tombol `Buka Layar Monitor (Display)` untuk membuka tampilan display di tab baru, lalu tarik tab tersebut ke layar TV luar. Tekan tombol F11 pada keyboard untuk mengaktifkan mode Fullscreen.
5. Sistem siap digunakan! Silakan operasikan nomor dari layar laptop kamu, maka tampilan di TV luar akan berubah secara otomatis dan instan tanpa perlu memuat ulang (refresh) halaman.

Tips Multi-Loket dengan 1 Device:
Jika kamu memiliki lebih dari 1 loket aktif namun hanya menggunakan 1 komputer admin, kamu cukup membuka dua jendela browser `Pusat Kendali Antrian` berukuran kecil secara berdampingan di layar laptopmu. Atur Jendela Admin 1 ke "Loket 1" dan Jendela Admin 2 ke "Loket 2". Keduanya akan saling bersinkronisasi ke layar TV yang sama secara bergantian saat dipanggil.

---

## 🧠 Algoritma Estimasi Waktu (Paralel Slot)

Aplikasi ini menggunakan algoritma pembulatan siklus paralel untuk memastikan estimasi waktu tunggu tetap logis ketika ada beberapa loket yang melayani sekaligus:

Rumus:

```
Estimasi Waktu = Ceil((Nomor Terakhir - Nomor Sekarang) / Jumlah Loket) * Waktu Pelayanan
```

Contoh Kasus: Jika terdapat 2 loket aktif dengan durasi pelayanan 6 menit per orang:

- Saat nomor yang sedang dipanggil adalah 2 dan nomor tiket terakhir tercetak adalah 3 (sisa 1 antrian belum dipanggil), maka nomor 3 akan mendapatkan estimasi waktu tunggu 6 menit (menunggu salah satu dari dua loket aktif tersebut mengosongkan slotnya).
- Jika loket belum memanggil satu pun pelanggan (Nomor Sekarang = 0), waktu tunggu akan otomatis dihitung penuh dari total tiket yang sudah tercetak sebagai estimasi awal sebelum loket dibuka secara efektif.
