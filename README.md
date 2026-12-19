# Akuarium Terminal

Akuarium ASCII berwarna 256 warna yang hidup di terminal — tanpa dependensi, tanpa build step, cukup Node.js.
Ikan berenang bolak-balik, gelembung naik dari dasar, tanaman bergoyang, dan kamu bisa menabur makanan,
menambah ikan, atau mengganti suasana palet sambil menikmati layar.

```bash
node aquarium.js
```

```
 Akuarium Terminal | Ikan: 9 | Makanan: 0 | Palet: Samudra
 ...
          ><((o)    >-        .---.             <o><
    <o)><     <(oo)>          ( o o )      ><(((o>
     /|    \|/   vvvv           / | \        /  |
 ~~~~~~~~~~~~~ dasar laut ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
```

## Cara menjalankan

Butuh Node.js 16+ (dites di Node 26). Tidak ada paket yang perlu diinstal.

```bash
# interaktif di terminal (butuh TTY)
node aquarium.js

# palet awal tertentu
node aquarium.js --palette neon

# cetak satu frame lalu keluar (bisa dipipa ke berkas)
node aquarium.js --once
node aquarium.js --once --cols 100 --rows 30 --palette senja
```

Jika dijalankan tanpa TTY (misalnya lewat pipa) tanpa `--once`, program memberi pesan dan menyarankan `--once`.

## Kontrol

| Tombol | Fungsi |
| --- | --- |
| `+` atau `=` | Tambah ikan acak (maksimal 24 ekor) |
| `-` atau `_` | Hapus ikan terakhir (kalau ada) |
| `f` | Taburkan makanan untuk ikan |
| `c` | Ganti palet warna (berputar) |
| `q` atau `Ctrl+C` | Keluar dengan rapi (layar & kursor dipulihkan) |

## Fitur

- **Empat palet 256 warna**: `Samudra` (biru laut), `Senja` (ungu-magenta), `Hutan` (hijau-teal), `Neon` (gelap-neon).
  Mengganti palet langsung mewarnai ulang air, pasir, tanaman, karang, ikan, gelembung, dan HUD.
- **Enam spesies ASCII** dengan bentuk dan gaya renang berbeda:
  - **Sarden** (`><o>`) — kecil dan cepat, suka berkumpul.
  - **Ikan** (`><(((o>`) — ukuran sedang.
  - **Koki** (`><((o)    >-` dengan sirip punggung) — berbintik warna hangat.
  - **Buntal** (`<(oo)>` berduri) — lambat dan lucu.
  - **Ubur-ubur** (bell `( o o )` + tentakel bergoyang) — melayang naik-turun.
  - **Kepiting** — berjalan di dasar pasir dan ikut berebut makanan yang mendarat.
- **Pemandangan hidup**: gelembung naik dari tanaman, tanaman laut bergoyang mengikuti sinus, karang di dasar,
  pasir bertekstur, dan kilau permukaan air yang beranimasi.
- **Memberi makan**: makanan jatuh dari permukaan, ikan dalam jarak pandang berenang mengejar lalu menyantapnya
  (`Nom nom!`). Makanan yang mendarat di pasir bisa disantap kepiting atau menghilang sendiri.
- **Resize ramah**: `SIGWINCH` ditangani; tata letak, tanaman, karang, dan posisi ikan menyesuaikan ukuran baru.
  Jika terminal lebih kecil dari **40×14**, muncul pesan sopan *"Terminal terlalu kecil"* (bukan crash) dan
  akuarium kembali normal begitu jendela diperbesar.
- **Anti-flicker & efisien**: sekitar 10 FPS, layar tidak digambar ulang penuh — hanya sel yang berubah yang
  ditulis (diff rendering) dalam satu tumpukan tulis per frame, dibungkus synchronized output
  (`ESC[?2026h`/`ESC[?2026l`) bila didukung terminal.
- **Bersih saat keluar**: memakai alternate screen (`ESC[?1049h`/`ESC[?1049l`), menyembunyikan lalu
  menampilkan kembali kursor, mematikan raw mode, dan mengembalikan warna ke default — termasuk saat `Ctrl+C`,
  `SIGTERM`, atau `SIGHUP`.
- **Mode `--once`**: mencetak satu frame penuh lalu keluar, cocok untuk tangkapan layar, README, atau pipa.
  Dengan `--seed`, hasilnya deterministik.

## Opsi CLI

| Opsi | Keterangan |
| --- | --- |
| `--once` | Cetak satu frame lalu keluar |
| `--cols N` / `--width N` | Lebar frame untuk `--once` (10–300, bawaan 80) |
| `--rows N` / `--height N` | Tinggi frame untuk `--once` (8–120, bawaan 24) |
| `--palette N\|nama` / `-p` | Palet awal: `1` Samudra, `2` Senja, `3` Hutan, `4` Neon (atau namanya) |
| `--seed N` | Seed RNG untuk hasil yang deterministik |
| `-h`, `--help` | Tampilkan bantuan |
| `-v`, `--version` | Tampilkan versi |

Contoh:

```bash
node aquarium.js --once --cols 80 --rows 24 --seed 7
node aquarium.js --once --cols 120 --rows 34 --palette neon > neon.ans
node aquarium.js --help
```

## Catatan teknis

- Semua warna memakai foreground/background 256 warna (`ESC[38;5;Nm`, `ESC[48;5;Nm`); tidak butuh truecolor.
  Terminal yang mendukung 256 warna dan alternate screen (xterm, GNOME Terminal, Konsole, kitty, Alacritty,
  WezTerm, iTerm2, Windows Terminal) memberi pengalaman terbaik.
- Semua state (ikan, makanan, gelembung, tanaman) berada di memori; tidak ada berkas atau dependensi eksternal.
- Struktur kode ada di satu berkas `aquarium.js`: palet & spesies, simulasi, penggambaran, lalu renderer
  diff dan penanganan terminal.

## Uji cepat

```bash
node --check aquarium.js
node aquarium.js --once --cols 30 --rows 10   # harus menampilkan pesan terminal terlalu kecil
node aquarium.js --once --seed 42 | wc -c     # deterministik untuk --seed yang sama
```
