# Cam Stamp
GPS timestamp camera, tanpa iklan. Peta memakai OSMDroid (tanpa API key).

## Struktur
    .github/workflows/android.yml
    app/src/main/java/id/camstamp/
      data/      Room, StampConfig        (Fase 1)
      camera/ location/ render/           (Fase 2)
      ui/{home,list,add,custom,setting} export/  (Fase 3)

## Build
Push ke GitHub, lalu unduh APK/AAB dari tab Actions. Lokal: buka di Android Studio
(JDK 17, Gradle 8.13).

## Secrets (opsional, untuk release bertanda tangan)
`KEYSTORE_BASE64` (`base64 -w0 release.jks`), `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`.
Tanpa ini APK release tidak bisa di-install; pakai APK debug.

## Izin runtime (diminta mulai Fase 2)
- [ ] CAMERA
- [ ] Lokasi presisi + kasar (tetap jalan bila hanya kasar)
- [ ] ACCESS_MEDIA_LOCATION (GPS dari foto galeri, Android 10+)
- [ ] WRITE_EXTERNAL_STORAGE (hanya Android 8-9)

## Tes di HP
1. Aktifkan USB debugging, lalu `adb install app-debug.apk`.
2. Fase 1: aplikasi terbuka, tema ikut Light/Dark.
