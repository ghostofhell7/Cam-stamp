# CamStamp 📍🕒
Kamera stempel waktu + lokasi (PWA, tanpa build). Lokasi bisa diedit dari peta, waktu bisa diubah, semua tersimpan otomatis.

## Cara pakai (3 langkah)
1. Buat repo baru di GitHub (mis. `camstamp`), lalu unggah semua isi folder ini
   (atau jalankan `./deploy.sh https://github.com/USERNAME/camstamp.git`).
2. Repo → **Settings → Pages → Source: GitHub Actions**.
3. Buka `https://USERNAME.github.io/camstamp/` di Chrome Android → menu ⋮ → **Instal aplikasi**.

> Kamera & GPS hanya jalan lewat HTTPS (GitHub Pages sudah HTTPS). Jangan buka `index.html` langsung dari file.

## Fitur (v2: beranda dashboard, 6 tema, 12 font, bahasa Indonesia/English di Pengaturan)
- Stempel: waktu (8 format, EN/ID), alamat multi-baris, koordinat (desimal/DMS), catatan, nomor urut, mini peta (gelap/terang)
- Lokasi: GPS live, ketuk peta / geser pin, cari alamat, ketik koordinat, alamat otomatis (bisa diedit), riwayat otomatis + favorit
- Waktu: live / kustom, jalan terus dari waktu kustom, tombol ±1 jam/hari
- Gaya: warna, 6 ukuran, 7 posisi, latar teks, garis bantu, cermin kamera depan
- Opsi: resolusi hingga 12MP, kualitas JPEG, timer, unduh otomatis, awalan nama file, ekspor/impor pengaturan
- Galeri internal (unduh, bagikan, hapus) dan **Stamp foto galeri** (batch)
- Semua perubahan tersimpan otomatis; bisa offline setelah dibuka sekali (peta & alamat butuh internet)

## APK (eksperimental)
Actions → **Build APK** → Run workflow → unduh artifact `camstamp-apk`. Belum diuji; PWA adalah jalur utama.

Data peta © OpenStreetMap contributors, © CARTO. Alamat via Nominatim (batasi pemakaian wajar).
