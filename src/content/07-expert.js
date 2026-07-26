export const expert = [
  {
    id: 'server-side-chains',
    group: 'Level Expert',
    icon: '⛓️',
    navTitle: 'Server-Side Chains',
    title: 'Serangan Server-Side Tingkat Lanjut',
    subtitle: 'Request smuggling, deserialization, cache poisoning — kelas bug yang jadi pembeda hunter expert.',
    level: 'expert',
    blocks: [
      { type: 'p', text: 'Di level expert, bug jarang berdiri sendiri. Kamu **merangkai** kelemahan kecil menjadi dampak besar (RCE, account takeover massal). Modul ini merangkum tiga kelas serangan server-side yang paling bernilai dan paling sulit ditemukan otomatis.' },

      { type: 'h', text: 'HTTP Request Smuggling' },
      { type: 'p', text: 'Terjadi saat front-end (CDN/proxy) dan back-end **tidak sepakat** di mana sebuah request berakhir. Attacker menyelipkan request "hantu" ke antrean back-end untuk mem-poison request pengguna lain, bypass kontrol front-end, atau mencuri kredensial.' },
      { type: 'code', lang: 'http', code: `# Klasik CL.TE — front-end pakai Content-Length, back-end pakai Transfer-Encoding\nPOST / HTTP/1.1\nHost: target.com\nContent-Length: 6\nTransfer-Encoding: chunked\n\n0\n\nG\n# Byte "G" tertinggal → menempel di awal request korban berikutnya (GET -> GPOST...)\n# Modern: fokus ke CL.0, TE.CL, dan H2.CL desync (HTTP/2 downgrade).` },
      { type: 'callout', variant: 'warn', text: 'Smuggling itu bertenaga tapi berisiko merusak trafik pengguna nyata. Uji dengan hati-hati, gunakan payload non-destruktif (timing-based), dan patuhi aturan program. Ekstensi **HTTP Request Smuggler** (James Kettle) mengotomasi deteksi dengan aman.' },

      { type: 'h', text: 'Insecure Deserialization' },
      { type: 'p', text: 'Saat aplikasi men-deserialize data terkontrol attacker (Java, PHP, .NET, Python pickle, Ruby), objek berbahaya bisa memicu **RCE**. Kenali format: base64 diawali `rO0` (Java), `O:` (PHP), atau blob `pickle`/`yaml`.' },
      { type: 'list', items: [
        '**Java**: gadget chain via `ysoserial` (`CommonsCollections`, `URLDNS` untuk deteksi buta).',
        '**PHP**: manipulasi `__wakeup`/`__destruct`; `phpggc` untuk gadget siap pakai.',
        '**Python**: `pickle.loads` pada input eksternal ≈ RCE langsung.',
        '**.NET**: `ViewState` tanpa MAC → `ysoserial.net`.',
      ]},

      { type: 'h', text: 'Web Cache Poisoning & Deception' },
      { type: 'p', text: 'Manipulasi **unkeyed input** (header yang tidak masuk cache key tapi mempengaruhi respons) untuk menyimpan respons berbahaya yang lalu disajikan ke semua pengguna. Contoh: `X-Forwarded-Host` yang memantul ke `<script src>`.' },
      { type: 'code', lang: 'http', code: `GET /en?cb=1 HTTP/1.1\nHost: target.com\nX-Forwarded-Host: evil.com\n\n# Jika respons memuat: <script src="//evil.com/app.js"></script>\n# dan tersimpan di cache -> stored XSS ke seluruh pengunjung halaman itu.\n# Param "cb" hanya untuk uji tanpa meracuni cache produksi.` },
      { type: 'callout', variant: 'tip', text: 'Gunakan **Param Miner** untuk menemukan unkeyed headers/params secara otomatis. Selalu uji dengan cache-buster (`?cb=random`) agar tidak meracuni pengguna asli saat riset.' },

      { type: 'h', text: 'Referensi' },
      { type: 'list', items: [
        '[PortSwigger — HTTP Request Smuggling](https://portswigger.net/web-security/request-smuggling)',
        '[James Kettle — "Browser-Powered Desync Attacks"](https://portswigger.net/research/browser-powered-desync-attacks)',
        '[PortSwigger — Insecure Deserialization](https://portswigger.net/web-security/deserialization)',
        '[ysoserial (GitHub)](https://github.com/frohoff/ysoserial) · [phpggc](https://github.com/ambionics/phpggc)',
        '[PortSwigger — Web Cache Poisoning](https://portswigger.net/web-security/web-cache-poisoning)',
      ]},
      { type: 'h', text: 'Latihan — web cache poisoning' },
      { type: 'challenge', challenge: {
        kind: 'cachepoison',
        id: 'ch-cache-ssc',
        diff: 'expert',
        title: 'Racuni cache lewat X-Forwarded-Host',
        prompt: 'Header X-Forwarded-Host tidak masuk cache key (unkeyed) tapi dipantulkan ke <script src>. Racuni entri cache-nya.',
        hint: 'Isi header dengan domain yang kamu kontrol, mis. evil.com.',
        flag: 'BHA{cache_poison_xfh_xss_massal}',
        explain: 'Input unkeyed yang memengaruhi respons + tersimpan cache = XSS ke semua pengunjung. Pertahanan: masukkan header ke cache key atau jangan pantulkan. Param Miner menemukannya.',
      }},
    ],
  },
  {
    id: 'advanced-xss-recon',
    group: 'Level Expert',
    icon: '🧬',
    navTitle: 'Advanced Recon & Bypass',
    title: 'Recon Mendalam & Teknik Bypass',
    subtitle: 'Mining JS, secret hunting, dan menembus WAF — cara expert menemukan yang dilewatkan semua orang.',
    level: 'expert',
    blocks: [
      { type: 'p', text: 'Bug bernilai tinggi biasanya ada di aset yang **terlupakan** atau di balik pertahanan yang membuat hunter lain menyerah. Kuncinya adalah recon yang lebih dalam dan kesabaran menembus filter.' },

      { type: 'h', text: 'JavaScript Analysis (goldmine)' },
      { type: 'p', text: 'File JS front-end sering membocorkan endpoint tersembunyi, API key, feature flag, dan logika otorisasi client-side yang bisa dilewati. Kumpulkan semua JS, lalu tambang secret & rute.' },
      { type: 'code', lang: 'bash', code: `# Kumpulkan URL historis + JS lalu tambang endpoint & secret\ncat subs.txt | gau | grep '\\.js$' | sort -u > js.txt\n\n# Cari endpoint tersembunyi dan secret di dalam JS\ncat js.txt | while read u; do curl -s "$u"; done \\\n  | grep -Eo '(/api/[a-zA-Z0-9_/-]+|https?://[^"'\\'' ]+)' | sort -u\n\n# Tools khusus:\n# nuclei -t exposures/ | linkfinder | SecretFinder | trufflehog` },

      { type: 'h', text: 'Content Discovery pintar' },
      { type: 'list', items: [
        'Fuzz berbasis teknologi: kalau target Spring, uji `/actuator/*`; kalau Rails, `/rails/info`.',
        'Bandingkan **respons berbeda akun** — endpoint admin yang lupa di-hide.',
        'Uji `.git/`, `.env`, `/backup/`, `.DS_Store` — kebocoran source & kredensial.',
        'Rekonstruksi source dari `.git` terekspos dengan `git-dumper`.',
      ]},

      { type: 'h', text: 'WAF & Filter Bypass' },
      { type: 'p', text: 'WAF memblok payload "standar", bukan logika bug-nya. Bila kamu yakin ada bug tapi payload diblok, ubah **bentuknya**, bukan menyerah.' },
      { type: 'code', lang: 'text', code: `# XSS — variasi encoding & event handler tak umum\n<svg/onload=confirm()>          # tanpa spasi\n<img src=x onerror=confirm\`1\`>   # backtick, tanpa tanda kurung\n%3Cscript%3E ... double/URL encode\n\n# SQLi — comment inline & case mixing\nUNION/**/SELECT   uNiOn sEleCt   /*!50000UNION*/\n\n# Kunci: pahami DARI APA filter memblok (kata kunci? karakter? konteks?)\n# lalu capai hasil yang sama dengan jalur berbeda.` },
      { type: 'callout', variant: 'info', text: 'Bypass yang baik lahir dari memahami parser target (browser, DB, template engine), bukan menempel payload acak. Baca **PayloadsAllTheThings** untuk katalog teknik per konteks.' },

      { type: 'h', text: 'Automasi yang benar' },
      { type: 'list', items: [
        'Bangun pipeline recon berkelanjutan (subfinder → httpx → nuclei) yang berjalan terjadwal.',
        'Pantau aset baru (subdomain/endpoint baru = bug baru sebelum orang lain sadar).',
        'Tulis template **nuclei** sendiri untuk pola bug yang kamu spesialisasi.',
      ]},

      { type: 'h', text: 'Referensi' },
      { type: 'list', items: [
        '[PayloadsAllTheThings (GitHub)](https://github.com/swisskyrepo/PayloadsAllTheThings)',
        '[LinkFinder](https://github.com/GerbenJavado/LinkFinder) · [SecretFinder](https://github.com/m4ll0k/SecretFinder) · [trufflehog](https://github.com/trufflesecurity/trufflehog)',
        '[git-dumper](https://github.com/arthaud/git-dumper)',
        '[ProjectDiscovery (nuclei, subfinder, httpx)](https://github.com/projectdiscovery)',
        '[Assetnote Research](https://blog.assetnote.io/) — riset recon & bypass mendalam.',
      ]},
      { type: 'h', text: 'Latihan — tembus WAF' },
      { type: 'challenge', challenge: {
        kind: 'xss',
        id: 'ch-xss-recon',
        diff: 'expert',
        title: 'WAF memblok bentuk, bukan logika',
        prompt: 'Kamu yakin ada XSS tapi tag <script> dibuang filter. Capai eksekusi dengan bentuk lain.',
        hint: 'Ubah bentuknya: <svg onload=confirm(document.domain)> atau <img src=x onerror=...> — WAF memblok payload standar, bukan kelas bug-nya.',
        flag: 'BHA{waf_bypass_xss_bentuk_lain}',
        explain: 'WAF memblok bentuk payload, bukan logika bug. Ubah encoding/event handler untuk hasil sama. Kunci: pahami parser target, bukan menempel payload acak.',
      }},
    ],
  },
  {
    id: 'expert-mindset',
    group: 'Level Expert',
    icon: '🧠',
    navTitle: 'Expert Mindset',
    title: 'Pola Pikir & Karier Hunter Expert',
    subtitle: 'Yang membedakan top 1% bukan tools, tapi kedalaman, kolaborasi, dan disiplin riset.',
    level: 'expert',
    blocks: [
      { type: 'p', text: 'Setelah menguasai teknik, lompatan berikutnya bersifat **strategis**: memilih riset yang belum jenuh, membangun tooling sendiri, dan berkolaborasi. Ini yang mengubah hunter menjadi peneliti.' },

      { type: 'h', text: 'Dari hunter ke researcher' },
      { type: 'list', items: [
        'Kejar **kelas bug baru**, bukan sekadar instansi bug lama (mis. temukan varian desync baru).',
        'Publikasikan riset & writeup — reputasi membuka undangan program privat berbayar tinggi.',
        'Fokus pada teknologi yang kurang diteliti (protokol, cloud misconfig, mobile deep-link).',
      ]},

      { type: 'h', text: 'Kolaborasi & program privat' },
      { type: 'list', items: [
        'Berkolaborasi (split bounty) menggabungkan kekuatan recon + eksploitasi.',
        'Undangan program **privat** = lebih sedikit kompetisi, komunikasi lebih baik.',
        'Bangun hubungan baik dengan tim triase → triase lebih cepat & percaya.',
      ]},

      { type: 'h', text: 'Disiplin yang membedakan' },
      { type: 'table', headers: ['Kebiasaan', 'Dampak'], rows: [
        ['Dokumentasi setiap sesi', 'Intuisi terakumulasi, tak mengulang jalan buntu'],
        ['Membaca disclosed report tiap hari', 'Menyerap teknik & pola baru terus-menerus'],
        ['Membangun tools pribadi', 'Menemukan hal yang tools publik lewatkan'],
        ['Spesialisasi mendalam', 'Jadi rujukan di 1-2 kelas bug = bounty konsisten'],
      ]},
      { type: 'callout', variant: 'tip', text: 'Top hunter tidak "mencari bug lebih banyak" — mereka **mencari lebih dalam di tempat yang orang lain berhenti**. Kedalaman mengalahkan keluasan.' },

      { type: 'h', text: 'Referensi & bacaan lanjutan' },
      { type: 'list', items: [
        '[The Web Application Hacker\'s Handbook (buku)](https://portswigger.net/web-security/web-application-hackers-handbook) — fondasi klasik.',
        '[Real-World Bug Hunting — Peter Yaworski](https://nostarch.com/bughunting) — studi kasus report nyata.',
        '[PortSwigger Research](https://portswigger.net/research) — riset teknik terbaru (desync, gadget, dsb).',
        '[HackerOne Hacktivity](https://hackerone.com/hacktivity) — arsip report ter-disclose.',
        '[OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/) — metodologi pengujian menyeluruh.',
      ]},
      { type: 'divider' },
      { type: 'callout', variant: 'danger', text: 'Semua teknik expert ini berdaya rusak nyata. Gunakan **hanya** pada target yang mengizinkanmu (program bounty resmi, lab legal, sistem sendiri). Menguji tanpa izin = pidana. Etika adalah yang membuatmu tetap seorang profesional, bukan kriminal.' },
      { type: 'h', text: 'Latihan — pola pikir top 1%' },
      { type: 'challenge', challenge: {
        kind: 'quiz',
        id: 'ch-expert-depth',
        diff: 'expert',
        title: 'Apa yang membedakan hunter top 1%?',
        prompt: 'Menurut modul ini, apa yang paling membedakan hunter top 1% dari yang lain?',
        options: [
          'Menjalankan lebih banyak scanner otomatis',
          'Menghafal lebih banyak payload',
          'Mencari lebih DALAM di tempat orang lain berhenti — variant analysis + membangun tooling sendiri',
          'Menyerang lebih banyak target tanpa menunggu izin',
        ],
        answer: 2,
        flag: 'BHA{kedalaman_mengalahkan_keluasan}',
        explain: 'Kedalaman > keluasan: pahami akar bug, tulis detektor, buru variannya massal. Itu ruang yang kosong dari kompetitor — dan lahir dari membaca spec/source, bukan writeup.',
      }},
    ],
  },
]
