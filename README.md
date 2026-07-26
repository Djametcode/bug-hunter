# 🐛 Bug Hunter Academy

Tutorial interaktif **bug hunting & web security dari nol sampai profesional**, dibangun dengan Vite + React.

Kurikulum lengkap, berurutan, dengan pelacakan progres tersimpan otomatis di browser. Semua materi berbahasa Indonesia dengan payload/kode standar industri.

## 🚀 Menjalankan

```bash
npm install     # sekali saja
npm run dev      # buka http://localhost:5173
```

Perintah lain:

```bash
npm run build    # build produksi ke folder dist/
npm run preview  # preview hasil build
```

## ✨ Fitur

- **Pencarian instan** (`⌘K` / `Ctrl+K`, atau `/`) — full-text lintas semua modul & sub-bab.
- **Daftar isi per-modul** dengan scroll-spy + anchor yang bisa di-deep-link.
- **Arena Latihan** — 30+ tantangan interaktif yang disimulasikan 100% di browser (tanpa backend, tanpa `eval`).
- **Progres tersimpan** per modul & per challenge, dengan ringkasan per grup di sidebar.
- **Mode terang/gelap**, navigasi keyboard (`←`/`→` antar-modul), syntax highlighting, dan aksesibilitas (skip-link, `aria-current`, fokus terlihat).

## 📚 Kurikulum

| Grup | Modul |
|------|-------|
| **Fondasi** | Selamat Datang · Mindset & Etika · Cara Kerja Web · Setup Lab |
| **Recon & Metodologi** | Reconnaissance |
| **Kerentanan Web (OWASP)** | XSS · SQL Injection · IDOR / Access Control · Auth & Session · CSRF · SSRF · Command/SSTI/XXE · Upload & Path Traversal · Kerentanan Sering Terlewat · File Inclusion (LFI/RFI) · Kelas Bug Klasik Terlewat |
| **Topik Lanjutan** | API & GraphQL · Business Logic |
| **Level Expert** | Server-Side Chains (smuggling/deserialization/cache) · Advanced Recon & Bypass · OAuth/SSO/CORS · Client-Side Deep Dive (prototype pollution/DOM clobbering/mXSS/CSP bypass) · Subdomain Takeover & Cloud Misconfig · Expert Mindset |
| **Tingkat Dewa (God Tier)** | Race Conditions & Single-Packet · HTTP/2 Desync & Tunneling · Menyerang Kripto Aplikasi (JWT/JWK) · GraphQL Deep & Supply Chain · Keamanan Aplikasi AI/LLM · Menemukan Kelas Bug Baru |
| **Frontier / Riset Terdepan** | XS-Leaks · Server-Side Prototype Pollution · Smuggling Frontier · URL Parser Confusion & DNS Rebinding · Cache Poisoning Lanjutan · Serangan Tanpa JS |
| **Arena Latihan** | Web Dasar · Lanjutan · Serangan Server · Modern & Logika |
| **Jadi Profesional** | Metodologi · Menulis Report · Toolbox · Roadmap & Resources |

## 🧩 Menambah / mengubah materi

Konten sepenuhnya di-drive by data — tidak perlu sentuh komponen React.
Edit file di `src/content/*.js`. Tiap modul adalah objek dengan `blocks` (array).

Tipe block yang tersedia: `h`, `h3`, `p`, `code`, `list`, `olist`, `callout`
(`info`/`tip`/`warn`/`danger`), `table`, `pills`, `divider`. Teks inline
mendukung `` `code` ``, `**bold**`, dan `[link](url)`.

## ⚖️ Legal & Etika

Materi ini untuk **pembelajaran keamanan defensif & bug bounty resmi**.
Hanya uji target yang mengizinkanmu secara eksplisit: lab latihan legal
(PortSwigger, OWASP Juice Shop, dsb), program bounty resmi, atau sistem
milikmu sendiri. Menyerang sistem tanpa izin adalah tindak pidana.

---

Selamat berburu — dengan bertanggung jawab. 🎯
