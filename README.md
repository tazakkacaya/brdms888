# BRDMS (template v0.1)

Personal site for BOREDOMS / BRDMS. Astro, static output, dummy content.

## Jalankan lokal

    npm install
    npm run dev        # http://localhost:4321
    npm run build      # hasil di dist/

Perlu Node 22.23.4 atau lebih baru.

## Ganti konten dummy

| Mau ubah | Edit di |
| --- | --- |
| Tulisan diary | `src/content/diary/*.md` |
| Album dan foto | `src/content/albums/*.md` + file di `public/img/` |
| Culture dan Boredom Meter | `src/content/culture/*.md` (`meter` 1 sampai 5, `boredAtStart`) |
| Info issue zine | `src/content/zine/issue-01.md` |
| Bio, link, tampilan beranda | `src/pages/index.astro`, `src/pages/about.astro` |
| Warna, font, jarak | `src/styles/global.css` (variabel di `:root`) |
| Doodle | `public/doodles/` (placeholder, ganti dengan gambar zine) |

Semua foto di `public/img/photo-*.svg` dan sampul zine adalah placeholder.

## Yang belum ada

- Guestbook masih demo: form belum tersambung ke penyimpanan dan moderasi.
- Domain: belum diset. Isi `site` di `astro.config.mjs` setelah ada domain.

## Deploy ke Cloudflare (Workers static assets)

1. Push repo ke GitHub.
2. Dasbor Cloudflare: Workers & Pages, buat Worker dari repo GitHub.
3. Build command: `npm run build`. Deploy command: `npx wrangler deploy`.
4. `wrangler.jsonc` sudah mengarahkan assets ke `./dist`.

Setiap push ke branch utama tayang otomatis, branch lain jadi preview.
