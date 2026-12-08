# LKPD Online — Jembatan Tanpa Menyeberang

Aplikasi web interaktif berbasis React + Vite + Tailwind CSS + GeoGebra untuk LKPD **Jembatan Tanpa Menyeberang: Taksir Lebar Sungai dari Satu Tepi!**.

## Cara Deploy ke Netlify
1. Ekstrak file ZIP ini ke folder proyek Anda (atau unggah ke repositori GitHub).
2. Jika menggunakan **Netlify Drop** (tanpa GitHub):
   - Jalankan `npm install` lalu `npm run build` di komputer Anda.
   - Seret (*drag & drop*) folder `dist` ke [app.netlify.com/drop](https://app.netlify.com/drop).
3. Jika menggunakan **GitHub + Netlify**:
   - Push seluruh isi folder ini ke repositori GitHub.
   - Buka Netlify → **Add new site** → **Import an existing project** → pilih repositori Anda.
   - Build command: `npm run build` | Publish directory: `dist` (otomatis terbaca dari `netlify.toml`).
