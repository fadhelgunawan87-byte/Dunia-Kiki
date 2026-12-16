# Components: Dunia Kiki

Token di `tokens.json`. App memakai `src/theme.ts`, yang membaca file ini lewat salinan `src/tokens.json`. Tidak ada hex mentah di layar. Pengecualian: warna dari isi game (palet krayon, warna barang), karena itu konten, bukan UI.

Aturan umum untuk anak 2+: tidak ada teks yang wajib dibaca anak, target sentuh min `touch.min` 64, dan target game `touch.game` 88. Tidak ada gesture tersembunyi. Setiap aksi berbunyi. Tidak ada kondisi kalah.

```
IconButton (bulat putih)
  variants  back, next, prev, settings, search, favourites, sound, close
  size      64 (touch.min), ikon 32
  states    default, pressed (scale .92), disabled (opacity .4)
  tokens    bg surface, ikon text, shadow card, radius pill
  a11y      accessibilityRole button + accessibilityLabel (bahasa Indonesia)
  used on   S01-S17

ActivityTile
  variants  per mekanik (tile-pairs, tile-jigsaw, ...)
  size      lebar (layar - gutter) / 3, rasio 4:3
  states    default, pressed, favorit on/off, terkunci (di bawah overlay timer)
  parts     ilustrasi SVG mekanik + label sm/600 + HeartToggle kanan atas
  tokens    bg tile-*, text text, radius md, shadow card
  a11y      button, label = judul aktivitas. HeartToggle tombol terpisah
  used on   S02, S03, S04

HeartToggle
  size      44 visual, hitSlop sampai 64
  states    off (heart-off, garis), on (heart-on, penuh) + pop
  used on   ActivityTile

PrimaryButton
  size      tinggi 64, padding x 32
  states    default, pressed, disabled
  tokens    bg accent, text on-accent, type lg, radius pill
  used on   S06, S07, S05

Modal (gelap)
  parts     potret Kiki, judul xl, teks base, PrimaryButton
  tokens    bg overlay .92, text on-accent, radius lg
  a11y      fokus ke judul, menutup seluruh layar (anak tidak bisa tap di belakang)
  used on   S07

HeaderBanner
  tokens    bg accent, text on-accent, type xl, radius pill
  used on   S03, S04, S05

ParentGate
  isi       "Tekan dan tahan angka N selama 2 detik" (N acak 1-9 dari 3 pilihan)
  states    menunggu, menahan (progress ring), salah (goyang), benar
  why       balita bisa tap, tapi belum bisa membaca angka + menahan
  used on   S05, S07

CardFlip (pairs)
  states    tertutup (motif bintang), terbuka (gambar), cocok (bounce + tetap terbuka)
  tokens    tutup bg accent, isi surface, radius md
  used on   S10

DragItem + DropTarget
  states    idle, dragging (scale 1.12 + bayangan pop), snap benar (spring ke target),
            salah (spring balik + goyang target), terkunci setelah benar
  rule      snapRadius default 90, toleran untuk jari balita
  used on   S11, S13, S15, S16, sticker di S12

ToolRail / ColourPalette / StickerTray (colouring)
  ToolRail  kuas, spidol, krayon, penghapus. Ukuran 72, terpilih = ring accent
  Palette   12 swatch bulat 56. Terpilih = ring + scale
  Stickers  6 stiker SVG, di-drag ke canvas
  used on   S12

Celebration (S17)
  parts     Kiki melompat, konfeti SVG, suara "Hebat!", 2 tombol: ulangi, ke hub
  used on   akhir semua game
```
