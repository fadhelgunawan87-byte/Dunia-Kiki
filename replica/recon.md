# Recon map: Bing: Let's Play (iOS + Android)

Scope: hub aktivitas + 6 mekanik inti (memori pasangan, jigsaw, mewarnai + stiker, sortir bentuk/warna, motorik/timing, rutinitas tidur). Mekanik saja, dengan karakter, seni, suara dan nama buatan sendiri.
For: pemakaian sendiri (anak sendiri). Tanpa toko, tanpa pembayaran.
Date: 2026-12-15

> Aplikasi asli dibangun di atas IP berlisensi (serial Bing, Acamar Films).
> Yang dipetakan di sini hanya genre dan mekaniknya: koleksi mini-game balita 2+.
> Karakter (Bing, Sula, Pando, Flop, Coco, Hoppity), nama game, art, musik,
> suara dan level tidak dibawa ke clone. Lihat "Out of scope".

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | app store listing (ID) | https://apps.apple.com/id/app/bing-lets-play/id1565421647 | deskripsi, harga Rp 39ribu sekali bayar, 4+, v1.0.2 (2023-10-30), rilis 2021-07-15, 324 MB, hanya EN, rating 5.0 dari 6 |
| 2 | iTunes lookup API | https://itunes.apple.com/lookup?id=1565421647&country=id | metadata terstruktur + URL screenshot. Tidak ada di toko US (resultCount 0) |
| 3 | screenshot App Store | `screens/appstore-iphone-01..04.jpg`, `screens/appstore-ipad-01..04.jpg` | hub, favorit, mewarnai, modal timer. Gambar marketing, jadi sebagian layar terpotong |
| 4 | video gameplay publik (thumbnail) | https://www.youtube.com/watch?v=gGHs3UDZxjw , https://www.youtube.com/watch?v=nc3vo9gLg2Q , https://www.youtube.com/watch?v=dACIbTp00Xg , https://www.youtube.com/watch?v=1gpsAxrYldw | `screens/yt-bedtime.jpg`, `yt-jigsaw.jpg`, `yt-dressup.jpg`, `yt-lunch.jpg`. Judul video pertama menyebut "on Android", jadi ada versi Android. Isi video tidak ditonton (YouTube minta captcha) |
| 5 | halaman resmi app | https://us.bingbunny.com/apps/bing-lets-play | BELUM dibaca: host diblokir jaringan sesi ini |
| 6 | Google Play | https://play.google.com/store/search?q=bing%20lets%20play&c=apps | BELUM dibaca: host diblokir |
| 7 | help / FAQ | https://uk.bingbunny.com/hello/ | BELUM dibaca: host diblokir |
| 8 | akun sendiri | - | tidak dipakai. Kalau Anda punya app-nya, klik-tembus sendiri untuk memastikan layar bertanda "guess" |

Jangan tertukar dengan app lain dari penerbit yang sama: "Bing: Play" (id1594210537) juga punya Skipping, Lunch dan Mr Rainybow.

## Core loop

Anak membuka app, memilih satu kartu aktivitas bergambar di hub, memainkan mini-game singkat tanpa teks, lalu kembali ke hub untuk memilih yang lain. Orang tua membatasi waktu main dengan screen timer.

## Screens

Nama aktivitas yang terlihat di screenshot: Night Night Bing, Flop Puzzle, Dress Up Bing, Drawing Sula, Bed Bath Pairs, Bing Puzzle, Coco Puzzle, Sula Puzzle, Leaf Pairs, Outdoors Pairs, Toys Pairs, Skipping, Helping Hoppity. Dari deskripsi: Lunch, Buttons, Leaf, Shopping, Mr Rainybow, dan artboard Bing/Sula/Pando. Total 24.

| ID | screen | route / how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Home / judul | buka app | layar pembuka, karakter melambai | logo, karakter animasi, IconButton gear, IconButton search | loaded. guess: tap untuk mulai |
| S02 | Hub aktivitas | dari S01 | pilih aktivitas | grid 2x3 ActivityTile per halaman (24 aktivitas, sekitar 4 halaman), PageArrow kiri/kanan, gear kanan atas, search kanan bawah, tombol hati kiri bawah (ke favorit), background ruangan berganti per halaman | default, hati on/off per tile, terkunci oleh timer (diredupkan di bawah S07) |
| S03 | My Favourites | tombol hati di S02 | aktivitas favorit saja | HeaderBanner pink "My Favourites", grid ActivityTile dengan hati merah, back | filled (5 tile). empty: tidak terlihat, harus didesain |
| S04 | Search | ikon search di S02 | cari aktivitas | guess: filter per karakter/jenis, bukan teks (pengguna 2 tahun) | tidak terlihat |
| S05 | Settings | gear di S02 | pengaturan orang tua | guess: screen timer, suara/musik, info | tidak terlihat |
| S06 | Parent gate | sebelum S05, dan tombol Unlock di S07 | cegah anak masuk ke area orang tua | guess: soal/gesture yang sulit untuk balita | tidak terlihat |
| S07 | Time's Up (modal) | timer habis, di layar mana pun | kunci app | Modal gelap, potret karakter, judul "Time's Up!", teks "Your timer has finished, this app is now locked.", PrimaryButton oranye "Unlock" | locked |
| S10 | Pairs (memori) | tile *Pairs di S02 | balik dua kartu, cocokkan pasangan | grid kartu tertutup (sekitar 12-18 di thumbnail), CardFlip | varian tema: bed/bath, leaf, outdoors, toys. selesai: guess |
| S11 | Jigsaw | tile *Puzzle di S02 | susun potongan gambar | bingkai gambar, PuzzlePiece yang bisa di-drag, snap ke posisi | varian per karakter (4). selesai: guess |
| S12 | Mewarnai / artboard | tile Drawing * di S02 | warnai line art, tempel stiker, simpan/bagikan | canvas line art, ToolRail kiri (kuas, spidol, krayon, cat), ColourPalette bawah (scroll), StickerTray kanan, tombol speaker kanan atas, back | kosong, sedang diwarnai. simpan/bagikan: dari deskripsi, layar tidak terlihat |
| S13 | Sortir bentuk/warna | Lunch, Buttons, Leaf, Shopping | pindahkan benda ke tempat yang cocok (bentuk/warna) | piring + potongan makanan (Lunch), DragItem, DropTarget, jari penunjuk sebagai petunjuk | sedang main. aturan persis: guess |
| S14 | Motorik / timing | Skipping, Mr Rainybow | tap tepat waktu / koordinasi mata-tangan | guess: karakter melompat tali saat anak tap pada ritme | tidak terlihat selain tile |
| S15 | Rutinitas tidur | Night Night | bantu karakter bersiap tidur langkah demi langkah | adegan kamar, buku cerita (thumbnail), langkah berurutan | guess: mandi, piyama, sikat gigi, cerita |
| S16 | Dress up | Dress Up | drag baju ke karakter | karakter di tengah, ClothingCarousel bawah dengan panah, panah petunjuk drag, roda kategori kiri, back | sedang main |
| S17 | Selesai / hadiah | akhir tiap game | rayakan, kembali ke hub | guess: animasi + suara | tidak terlihat |

## Flows

```
F01 Anak memainkan satu aktivitas
    S01 -> S02 -> S10..S16 -> S17 -> S02
    happy path clicks: 2 (mulai, tap tile). guess untuk tap di S01
    edge: tap back tanpa sengaja di tengah game, timer habis di tengah game,
          tile di halaman lain (geser panah), app di-background lalu dibuka lagi

F02 Simpan dan buka favorit
    S02 (tap hati di tile) -> S02 (tombol hati) -> S03 -> tap tile -> game
    happy path clicks: 3
    edge: belum ada favorit (empty state), lepas favorit dari S03

F03 Orang tua menyetel screen timer
    S02 -> gear -> S06 -> S05 -> pilih durasi -> back -> S02
    happy path clicks: 4-5 (guess, layar tidak terlihat)
    edge: anak menekan gear (gate harus menahan), durasi diubah saat timer berjalan

F04 Timer habis dan dibuka lagi
    layar apa pun -> S07 -> Unlock -> S06 -> S02 (atau S05 untuk tambah waktu)
    happy path clicks: 2 + gate
    edge: app ditutup paksa lalu dibuka lagi (kunci harus tetap), jam perangkat diubah

F05 Anak mewarnai dan menyimpan karya
    S02 -> S12 -> pilih alat -> pilih warna -> warnai -> tempel stiker -> simpan/bagikan
    happy path clicks: 3 + menggambar
    edge: canvas kosong, izin galeri ditolak, karya lama dibuka lagi (guess)

F06 Cari aktivitas
    S02 -> search -> S04 -> tap hasil -> game
    happy path clicks: 3 (guess)
    edge: tidak ada hasil
```

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| ActivityTile | normal, favorit | default, pressed, hati off (abu), hati on (merah), terkunci | S02, S03, S04 |
| IconButton (bulat putih) | gear, search, back, panah kiri/kanan, hati, speaker | default, pressed, disabled | semua |
| PrimaryButton | oranye | default, pressed | S07 |
| Modal | gelap dengan potret karakter | open | S07 |
| HeaderBanner | pink dengan hati | - | S03 |
| CardFlip | tertutup, terbuka, cocok | flip, match, mismatch | S10 |
| PuzzlePiece + slot | - | idle, dragging, snapped | S11 |
| DragItem + DropTarget | baju, makanan, benda | idle, dragging, benar (snap), salah (kembali) | S13, S16 |
| ToolRail | kuas, spidol, krayon, cat | terpilih, tidak terpilih | S12 |
| ColourPalette | swatch bulat, scroll | terpilih | S12 |
| StickerTray | stiker karakter | idle, dragging, ditempel | S12 |
| ClothingCarousel | - | halaman kiri/kanan | S16 |
| ParentGate | - | ditanya, benar, salah | S06 (guess) |
| Celebration | - | play | S17 (guess) |

Pola desain: tanpa teks yang perlu dibaca anak, target sentuh besar, tombol bulat putih di tepi layar, landscape.

## Inferred data model

Semua lokal di perangkat. Tidak ada akun dan tidak ada server.

```
Activity    id, mechanic (pairs|jigsaw|colouring|sort|motor|bedtime|dressup),
            title, thumbnail, theme, content (json: kartu, potongan, line art, item)
            evidence: label tile S02/S03, deskripsi "24 mini activities"
            confidence: high (field content: guess)

Favourite   activity_id, added_at
            evidence: hati di tile S02, layar S03
            confidence: high

Settings    timer_minutes (null = off), sound_on, music_on
            evidence: S07, gear di S02
            confidence: medium (field selain timer: guess)

TimerState  started_at, limit_minutes, locked (bool)
            evidence: S07 "this app is now locked"
            confidence: medium (harus bertahan saat app ditutup: guess)

Artwork     id, template_id, strokes atau bitmap, stickers [{sticker_id, x, y, scale}], updated_at
            evidence: S12, deskripsi "draw, colour, stick and personalise ... share"
            confidence: medium (disimpan antar sesi: guess)
```

Relationships: Activity 1-0..1 Favourite, Activity (colouring) 1-n Artwork.
Tidak terlihat progres, bintang atau level. Kemungkinan memang tidak ada (guess).

## Feature matrix

See `features.csv`. Must: 13, should: 10, could: 5, skip: 5.

## Out of scope (cannot or should not be cloned)

- Karakter Bing beserta nama, desain, suara, musik, logo, dan istilah "Bingster": IP berlisensi Acamar Films. Buat karakter dan dunia sendiri.
- Nama aktivitas asli (Night Night Bing, Flop Puzzle, dll.) dan adegan dari episode serial.
- Desain level spesifik: gambar puzzle, set kartu, line art. Mekaniknya boleh, kontennya buat baru.
- Pembelian sekali bayar, restore purchase, listing toko: tidak perlu untuk pemakaian sendiri.
- Notifikasi "konten baru": tidak perlu untuk pemakaian sendiri.

## Size

Screens 15, flows 6, entities 5.
Hard parts:
1. Aset orisinal: karakter, sekitar 6 set gambar, line art, stiker, suara dan musik. Ini pekerjaan terbesar, bukan kodenya.
2. Canvas mewarnai: alat berbeda per jenis kuas, line art di atas warna, stiker, simpan ke galeri di iOS dan Android.
3. Sentuhan ramah balita dan timer: drag yang memaafkan (snap toleran, target besar), cegah keluar tanpa sengaja, kunci timer yang tetap berlaku setelah app di-background atau ditutup.

Lintas platform iOS + Android dari satu codebase (pilihan stack di replica-architect).
Size: M (beberapa minggu) untuk hub + 6 mekanik dengan 1-2 varian konten per mekanik. Mendekati L kalau ingin 24 aktivitas dengan art orisinal.
