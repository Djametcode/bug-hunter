# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Perintah

```bash
npm install       # sekali saja
npm run dev       # dev server, otomatis membuka http://localhost:5173
npm run build     # build produksi ke dist/
npm run preview   # preview hasil build
```

Tidak ada test runner maupun linter di proyek ini. **`npm run build` adalah satu-satunya gerbang verifikasi** — karena semua materi berupa modul JavaScript, build akan gagal pada kesalahan sintaks di `src/content/*.js`. Selalu jalankan setelah mengubah konten.

## Arsitektur

Aplikasi tutorial keamanan web berbahasa Indonesia. Vite + React 18, tanpa router, tanpa state library, tanpa backend. Seluruh isi materi **data-driven** — menambah atau mengubah materi tidak boleh menyentuh komponen React.

### Alur data materi

`src/content/NN-*.js` → tiap file mengekspor array objek modul → `src/content/index.js` meng-import dan menyebarnya ke `MODULES` → `App.jsx` merender modul aktif → `Block.jsx` men-dispatch tiap block berdasarkan `type`.

Dua invariant yang mudah dilanggar:

- **Urutan elemen `MODULES` = urutan belajar**, dan menentukan tombol Sebelumnya/Selanjutnya. Posisi spread di `index.js` menentukan urutan, bukan nomor nama file (mis. `11-missing` dan `13-classics` di-spread lebih awal daripada `05-advanced`).
- Field `group` tiap modul **harus sama persis** dengan salah satu `GROUPS[].title`. Jika tidak, modul tetap bisa diakses lewat URL tapi tidak pernah muncul di sidebar.

`id` modul harus unik — dipakai sebagai rute hash sekaligus kunci progres.

### Skema block

Setiap modul punya `blocks: []`. Tipe yang didukung `Block.jsx`:

`h` · `h3` · `p` · `code` · `list` · `olist` · `callout` · `table` · `pills` · `divider` · `challenge`

- `callout` memakai `variant`: `info` | `tip` | `warn` | `danger`
- `code` memakai `lang` untuk highlighting; bahasa yang dikenali ada di `src/lib/highlight.jsx`
- Tipe yang tidak dikenal akan **dirender diam-diam sebagai `null`** — salah ketik `type` tidak memunculkan error

Teks inline hanya mendukung tiga penanda, di-parse dengan regex di fungsi `inline()` pada `Block.jsx`: `` `code` ``, `**bold**`, dan `[teks](url)`. Sintaks markdown lain (italic, heading, list bersarang) tidak akan diproses.

### Sistem challenge

`src/components/Challenge.jsx` adalah file terbesar dan paling rawan. Block `challenge` membawa objek dengan field `kind` yang memilih komponen simulasi lewat `switch` di bagian bawah file. Kind yang tersedia:

`sqli` `nosqli` `ldap` `idor` `xss` `jwt` `ssrf` `urlparser` `cmdi` `ssti` `traversal` `lfi` `redirect` `massassign` `logic` `prompt` `promptguard` `promptindirect` `promptsmuggle` `promptmcp` `protopollution` `cssinjection` `cachepoison` `typejuggle` `quiz`

Aturan yang tidak boleh dilanggar:

1. **Semua simulasi murni analisis string di browser.** Dilarang `eval`, `new Function`, `innerHTML`, `dangerouslySetInnerHTML`, atau request jaringan. Materi secara eksplisit menjanjikan ke pembaca bahwa tidak ada payload yang benar-benar dieksekusi di mesin mereka — janji itu harus tetap benar.
2. **Deteksi harus menerima hanya eksploit sungguhan.** False positive adalah bug serius, bukan kelonggaran: memberi flag untuk input yang bukan serangan mengajarkan hal yang keliru. Contoh yang pernah salah dan sudah diperbaiki — `c.records[id]` tanpa `hasOwnProperty` membuat `__proto__` "menyelesaikan" IDOR; regex XSS yang menerima `<img>` polos tanpa event handler.
3. `id` tiap challenge harus unik secara global — dipakai sebagai kunci `localStorage`.
4. Untuk `kind: 'quiz'`, field `answer` adalah **indeks 0-based** ke dalam `options`.

### State & persistensi

Semua di `localStorage`, tanpa server:

| Kunci | Isi |
|---|---|
| `bha_progress_v1` | modul yang ditandai selesai |
| `bha_challenges_v1` | challenge yang terpecahkan |
| `bha_theme` | `dark` \| `light` |
| `bha_collapsed_groups` | grup sidebar yang dilipat |

Challenge yang terpecahkan disiarkan lewat custom event `bha-challenge` pada `window`. Ini yang menyinkronkan hitungan di sidebar (`App.jsx`) dengan status tiap kartu (`useSolved` di `Challenge.jsx`) tanpa state global. Setiap penulisan ke `bha_challenges_v1` wajib mem-`dispatchEvent` event tersebut, kalau tidak UI akan basi.

### Routing & anchor

Rute berbasis hash dengan dua bentuk: `#idModul` dan `#idModul#anchorHeading`.

`src/lib/content.js` adalah sumber tunggal untuk id heading. `moduleHeadings()` men-slug tiap block `h`/`h3` dan membubuhi sufiks bila bentrok; `headingIdMap()` memetakannya ke indeks block. TOC (`Toc.jsx`), hasil pencarian, dan atribut `id` heading di `Block.jsx` semuanya bergantung pada pemetaan indeks ini — kalau mengubah logika slug, ketiganya ikut berubah.

Indeks pencarian dibangun sekali saat modul dimuat (`buildSearchIndex` di `SearchPalette.jsx`), jadi biayanya nol saat mengetik.

### Styling

`src/styles.css`, CSS biasa tanpa framework. Semua warna melalui custom property yang didefinisikan dua kali: `:root[data-theme="dark"]` dan `:root[data-theme="light"]`. **Warna hardcode akan rusak di mode terang** — selalu tambahkan variabel baru di kedua blok.

## Konvensi konten

- Seluruh materi berbahasa Indonesia. Istilah teknis (payload, request, scope) dibiarkan dalam bahasa Inggris.
- Payload dan perintah harus akurat serta masih berlaku; sertakan catatan versi bila perilakunya berubah antar rilis (mis. perbandingan longgar PHP 8, default `SameSite=Lax` browser).
- Framing legal dan etis adalah bagian dari materi, bukan tempelan. Modul yang membahas teknik berdampak tinggi ditutup dengan panduan: buktikan dengan dampak minimal, tetap dalam scope, jangan sentuh data pengguna asli. Pertahankan pola ini pada materi baru.
