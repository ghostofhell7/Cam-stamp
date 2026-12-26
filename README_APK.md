# Paket APK Cam Stamp
Isi zip ini ditimpa ke root repo (sejajar dengan index.html):
- settings.gradle.kts, build.gradle.kts, gradle.properties (menimpa yang lama)
- folder apk/ (proyek Android pembungkus WebView)
- app.js (versi terbaru, mendukung simpan ke galeri HP)
- .github/workflows/build.yml (isi workflow, ditempel lewat editor GitHub)
File web (index.html, app.js, sw.js, dll.) disalin otomatis ke APK saat build.
