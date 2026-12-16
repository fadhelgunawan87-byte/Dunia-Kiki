# Architecture: app mini-game balita (rebuild mekanik inti Bing: Let's Play)

Dasar: `replica/recon.md`, `replica/features.csv`. Dipakai sendiri, iOS + Android, offline, tanpa akun.

## Stack

| layer | choice | why |
| --- | --- | --- |
| app | Expo (React Native) + TypeScript, Expo Router | satu codebase untuk iOS dan Android. Bisa dicoba langsung di HP lewat Expo Go tanpa Xcode atau Android Studio |
| gesture + animasi | react-native-gesture-handler + react-native-reanimated | drag, snap dan flip kartu berjalan di UI thread, tetap mulus di HP murah. Sudah ada di Expo Go |
| canvas mewarnai | @shopify/react-native-skia | path kuas, line art sebagai overlay, snapshot ke PNG. Sudah ada di Expo Go |
| audio | expo-audio | musik, efek suara, narasi |
| penyimpanan | @react-native-async-storage/async-storage | datanya hanya 3 key kecil, jadi tidak perlu database |
| file karya | expo-file-system + expo-media-library | simpan PNG di app, lalu salin ke galeri kalau diminta |
| konten | file TS + aset di bundle (`require`) | 24 aktivitas = 7 komponen mekanik + data. Tidak perlu CMS atau server |
| database / auth / payments / email / jobs / hosting | tidak ada | tidak ada akun, toko, atau server, dan semuanya berjalan offline |
| build | EAS Build (APK Android). iOS lewat Expo Go saat dev | lihat "Distribusi iOS" di bawah |

Alternatif kalau Anda lebih suka engine game: Godot 4 (gratis, ekspor iOS/Android). Tukar hanya kalau sudah terbiasa dengannya.

## Schema

Tables: 0. Tidak ada SQL dan tidak ada `schema.sql`. Semua data hidup di satu perangkat dan isinya kecil, jadi cukup key-value. Access rules: tidak ada pengguna lain. Area orang tua dijaga parent gate di UI (S06).

Data statis, di-bundle (sumber: entitas Activity di recon):

```ts
type Mechanic = 'pairs' | 'jigsaw' | 'colouring' | 'sort' | 'motor' | 'bedtime' | 'dressup';

type Activity = {
  id: string;            // stabil, dipakai sebagai key favorit
  mechanic: Mechanic;
  title: string;         // label untuk orang tua dan search. Anak membaca gambarnya
  thumb: number;         // require('../assets/...png')
  content: unknown;      // dibaca oleh komponen mekaniknya, mis. { cards: [...] } atau { pieces: 9, image }
};
```

Data pengguna di AsyncStorage (sumber: Favourite, Settings, TimerState, Artwork):

| key | bentuk | ditulis oleh |
| --- | --- | --- |
| `favourites` | `string[]` berisi activity id, urutan = urutan ditambahkan | tap hati (S02, S03) |
| `settings` | `{ timerMinutes: number \| null, sound: boolean, music: boolean }` | S05 |
| `timer` | `{ endsAt: number /* epoch ms */ } \| null` | S05 saat mulai, S07 saat dibuka |
| karya | file `documentDirectory/artworks/<activityId>-<epochMs>.png` | S12 tombol simpan |

Karya disimpan sebagai PNG final dan tidak bisa diedit ulang. shortcut: simpan stroke + stiker sebagai JSON hanya kalau nanti butuh edit ulang.

## API

Tidak ada server, jadi tidak ada endpoint, webhook, atau job server. Yang ada hanya rute layar (Expo Router):

| route | does | who | input | output | flow |
| --- | --- | --- | --- | --- | --- |
| `/` | S01 layar judul, tap untuk mulai | anak | - | ke `/hub` | F01 |
| `/hub` | S02 grid 2x3 berhalaman, hati per tile | anak | `?page` | ke `/play/[id]`, `/favourites`, `/settings` | F01, F02, F03 |
| `/favourites` | S03 favorit + empty state | anak | key `favourites` | ke `/play/[id]` | F02 |
| `/play/[id]` | S10-S16: memilih komponen mekanik dari `activity.mechanic`, lalu S17 saat selesai | anak | `id` | kembali ke hub. Simpan PNG (colouring) | F01, F05 |
| `/settings` | S05 timer, suara, musik. Didahului S06 parent gate | orang tua | key `settings` | menulis `settings`, `timer` | F03 |
| `/search` (could) | S04 filter per mekanik, dengan ikon | anak | - | ke `/play/[id]` | F06 |
| overlay di root layout | S07 Time's Up. Menutup semua rute saat `now >= endsAt` | semua | key `timer` | Unlock, lalu S06, lalu reset `timer` | F04 |

Webhooks in: tidak ada. Webhooks out: tidak ada.
Jobs: satu `setInterval` 1 detik di root layout, ditambah cek saat AppState berubah ke `active`. Fungsinya membandingkan `Date.now()` dengan `timer.endsAt`.

## Arsitektur mekanik

Lima dari tujuh mekanik adalah pola yang sama, "drag benda ke target": jigsaw, sortir, dress up, langkah rutinitas tidur, dan stiker. Jadi buat satu primitif:

```
<DragItem id target snapRadius onDrop>  +  <DropTarget id accepts>
```

Primitif ini menangani snap toleran, kembali ke posisi awal kalau salah, dan efek suara benar/salah. Mekanik sisanya:
- `pairs`: grid CardFlip, maksimal 2 kartu terbuka, cocok = tetap terbuka.
- `motor`: tap sesuai ketukan. Jendela waktu lebar, tanpa kalah.
- `colouring`: Skia canvas. Stroke digambar di bawah line art PNG transparan, jadi tidak perlu flood fill.

Komponen per mekanik berada di `src/mechanics/<mechanic>.tsx` dan menerima `content`.

## The parts that bite

- **Distribusi iOS:** tanpa toko, iPhone/iPad butuh salah satu dari tiga cara. (1) Expo Go, tapi butuh server dev dan tidak jalan saat jauh dari laptop. (2) Akun Apple Developer $99/tahun, lalu EAS internal distribution. (3) Xcode di Mac dengan Apple ID gratis, tapi harus dipasang ulang tiap 7 hari. Android cukup APK dari EAS Build. Putuskan sebelum M3.
- **Timer:** `endsAt` memakai jam dinding, disimpan, dan dicek saat app aktif kembali, jadi tetap terkunci walau app ditutup paksa. shortcut: mengubah jam perangkat bisa membobolnya; tidak masalah untuk balita, perbaiki dengan waktu monotonic kalau anak sudah lebih besar.
- **Sentuhan balita:** target minimal 64dp, snap radius besar, abaikan sentuhan ganda/telapak, dan tidak ada gesture tersembunyi. Tombol back Android (BackHandler) kembali ke hub, tidak keluar app. Back di layar game butuh tap sekali saja; ditekan tanpa sengaja tidak masalah.
- **Offline dan ukuran app:** semua aset di bundle dan tidak ada panggilan jaringan. Aslinya 324 MB, jadi kompres: gambar WebP/PNG seukuran tablet, audio AAC/MP3 (iOS tidak memutar OGG).
- **Canvas:** batasi jumlah titik per path dan ratakan stroke lama ke satu gambar setiap N stroke, supaya tidak lambat di HP murah. Simpan ke galeri butuh izin; kalau ditolak, karya tetap tersimpan di app.
- **Layar:** landscape terkunci (`app.json` orientation), safe area untuk notch, ukuran grid diskalakan antara HP dan tablet.
- **Audio:** di iOS, putuskan apakah tetap bunyi saat tombol silent aktif (opsi `playsInSilentMode`). Untuk app anak biasanya ya.
- **Privasi:** tanpa SDK analytics, iklan, atau crash reporter pihak ketiga.
- **Tidak berlaku:** zona waktu, idempotency, race condition, rate limit, realtime, email, multi-tenancy, penghapusan GDPR.

## Build order

1. **Vertical slice (M1):** `/hub` dengan 2 tile, `/play/[id]` untuk `pairs` dengan 6 kartu berisi placeholder (bentuk warna), S17 berupa animasi sederhana + suara, lalu kembali ke hub. Dicoba di HP lewat Expo Go. Ini membuktikan gesture, animasi, audio, dan routing. Belum memakai storage.
2. **Must-haves (M2):**
   - mekanik: primitif DragItem/DropTarget, lalu `jigsaw` (S11), `sort` (S13), `bedtime` (S15), `colouring` (S12), dan `motor` (S14)
   - hub: paging + panah (S02), `/` (S01)
   - platform: landscape, layout tablet, BackHandler, cek tanpa jaringan, build APK Android
3. **Should-haves (M3):**
   - hub: favorit + `/favourites` (S03), key `favourites`
   - orang tua: `/settings` (S05) + parent gate (S06) + overlay timer (S07), key `settings`, `timer`
   - mekanik: stiker di colouring, `dressup` (S16), memakai DragItem
   - ux: narasi, musik/SFX + mute, S17 dipoles
   - distribusi iOS sesuai pilihan di atas
4. **Could-haves (M4):** simpan karya ke galeri, `/search` (S04), varian konten tambahan sampai 24 aktivitas.
5. **Fixes dari replica-entrepreneur:** opsional untuk pemakaian sendiri. Kandidat yang sudah jelas: label dan narasi bahasa Indonesia (aslinya hanya EN).

## Penyimpangan saat build (realisasi)

Rencana di atas tetap jadi acuan. Yang berubah saat dibangun, beserta alasannya:

| rencana | jadinya | kenapa |
| --- | --- | --- |
| Expo Router | navigasi state machine di `App.tsx` (title, hub, favourites, search, settings, play) | 6 layar tanpa deep link. Satu `useState` lebih sederhana dan mudah dites |
| gesture-handler + reanimated | `PanResponder` + `Animated` bawaan RN | gesture-handler v3 dan reanimated v4 di SDK 58 menambah native dep dan worklets. Drag dan snap dengan PanResponder sudah cukup mulus dan jalan di web untuk tes e2e |
| Skia canvas untuk mewarnai | `react-native-svg`: stroke sebagai path SVG di bawah line art | satu lib grafis untuk semua seni (Kiki, item, scene, line art). Tidak butuh flood fill |
| expo-file-system untuk karya | `react-native-view-shot` → `expo-media-library` (`Asset.create`), web: unduh SVG | tidak menyimpan arsip di app, langsung ke galeri. Izin iOS hanya "tambah foto" |
| aset PNG | semua seni SVG dari kode (`src/art`), audio mp3 di `assets/` | ukuran app kecil, tajam di semua layar |

Konfigurasi native yang sengaja dikunci: `expo-audio` tanpa mikrofon dan tanpa background playback; `blockedPermissions` membuang RECORD_AUDIO, READ_MEDIA_AUDIO/VIDEO, SYSTEM_ALERT_WINDOW. Yang tersisa: INTERNET (bawaan RN), MODIFY_AUDIO_SETTINGS, VIBRATE, akses gambar untuk simpan karya.
