# Dunia Kiki

24 mini-game untuk anak 2 tahun ke atas, dengan tokoh orisinal Kiki si anak ayam. Bisa jalan offline, tanpa iklan, tanpa akun. Data (favorit, pengaturan, timer) hanya disimpan di perangkat.

**Main langsung di browser:** https://fadhelgunawan87-byte.github.io/Dunia-Kiki/ (versi web; paling nyaman di tablet atau HP posisi landscape). Salinan lain: https://claude.ai/artifact/NXTn9eVpgMnQG5Gdkfmuqy (tombol "Simpan gambar" tidak berfungsi di sana).

**Kebijakan privasi:** https://fadhelgunawan87-byte.github.io/Dunia-Kiki/privasi.html (sumbernya `public/privasi.html`).

## Jalankan

```bash
npm install
npx expo start          # scan QR dengan Expo Go (Android / iOS)
npx expo start --web    # coba di browser
```

Semua lib yang dipakai sudah ada di Expo Go, jadi tidak perlu development build.

## Build APK / IPA

Pakai EAS (butuh akun Expo gratis):

```bash
npx eas-cli@latest build -p android --profile preview   # APK untuk dipasang langsung
npx eas-cli@latest build -p ios                         # butuh akun Apple Developer
```

## Versi web di GitHub Pages

Setiap push ke `main` membangun versi web dan menerbitkannya lewat `.github/workflows/pages.yml`. Persiapan sekali saja: Settings → Pages → Build and deployment → Source: **GitHub Actions**.
Build web untuk sub-path sendiri: `EXPO_BASE_URL=/Dunia-Kiki npx expo export -p web` (lihat `app.config.js`).

## Cek

```bash
npm test             # logika murni: kartu, grid, snap, timer, puzzle, lompat tali, data aktivitas
npx tsc --noEmit
npx expo lint
```

## Struktur

- `App.tsx`: navigasi (title → hub → play), timer kunci, gerbang orang tua.
- `src/activities.ts`: daftar 24 aktivitas. Tambah aktivitas baru di sini.
- `src/games/`: Pairs, Jigsaw, Colouring, Sort, Motor (gelembung, lompat tali, tebak warna), Bedtime, DressUp (dandan dan hujan).
- `src/art/`: semua gambar berupa SVG dari kode (Kiki, item, scene, line art).
- `src/logic.ts`: fungsi murni yang dites.
- `assets/voice`: narasi bahasa Indonesia (ElevenLabs). `assets/sfx` dan `assets/music` disintesis sendiri.

## Folder lain

- `replica/`: riset dan rencana (peta recon, matriks fitur, arsitektur, design tokens). Screenshot app asli sengaja tidak disimpan di sini.
- `e2e/`: tes Playwright untuk build web. Jalankan `npm run build:web`, sajikan `dist/` di port 8090 (misalnya `python3 -m http.server 8090 -d dist`), lalu `node e2e/interact.js` atau `node e2e/smoke.js`. Screenshot masuk ke `e2e-shots/`.
- `tools/audio/`: `sfx.py <folder>` menyintesis efek suara dan musik (butuh numpy dan ffmpeg). `tts.py lines.json <folder> <voice_id>` membuat narasi lewat ElevenLabs (butuh env `ELEVENLABS_API_KEY`).
- `tools/make-icons.js`: menggambar ulang ikon dan splash dari Kiki di build web yang sedang disajikan.

## Orang tua

Ikon roda gigi → tahan angka yang disebut dengan kata selama 2 detik → Pengaturan. Di sana ada timer main (5–30 menit; saat habis, app terkunci sampai dibuka orang tua), serta tombol suara, musik, dan narator.
