# Derry Parmanto — Multiversal 3D Portfolio V20

Adaptasi kode sumber MIT dari https://github.com/HasnainIrfan/3d-portfolio (arsip commit dd0c9b18902c0d96144d62038652848b442795ef). `LICENSE` dan `NOTICE` asli dipertahankan. Globe shader, geometri instanced, orbit, path scrolling, pointer, dan postprocessing asli digunakan serta disesuaikan. Seluruh karya pribadi, model astronaut GLB, logo dan screenshot milik upstream tidak disertakan. Ilustrasi pengganti dan adegan collapse dibuat secara prosedural. Tidak perlu Supabase, akun admin, atau environment variable untuk versi ini. Dependency upstream tetap dikunci di package-lock.json untuk kompatibilitas.

## Menjalankan secara lokal

Node.js 20.9+ (disarankan 22 LTS):

```sh
npm ci
npm run dev
```

Buka http://localhost:3000. Untuk mengecek produksi: `npm run build`, lalu `npm start`. Jika npm ci gagal karena koneksi, periksa akses registry.npmjs.org. Build dan WebGL live belum diverifikasi di lingkungan pembuatan karena tidak tersedia akses registry npm; pemeriksaan sintaks 30 file TypeScript/TSX, import relatif, 4 bab/14 bagian/22 nilai statistik, dan integritas MP3 serta lisensi berhasil. Full type-check, build produksi, tampilan responsif, pemutaran browser, dan WebGL live belum diuji.

## GitHub & Vercel

1. Buat repository baru (disarankan private). Jangan campurkan dengan file HTML statis V19 tanpa menghapus/menyesuaikan konfigurasi lama.
2. Ekstrak ZIP ini. Upload seluruh isi hasil ekstrak, termasuk package.json, package-lock.json, app, components, constants, lib, hooks, helpers, animations, types, public, LICENSE, dan NOTICE; index.html bukan entry point proyek ini. Commit ke main.
3. Di Vercel, Add New > Project > Import repository. Framework Preset **Next.js**, Root Directory `./`, Build/Install/Output **default**. Tidak perlu env var. Klik Deploy. Jika build gagal, baca build log sebelum memublikasikan.
4. Uji production URL pada browser desktop & HP, navigasi, preview, audio, progres, dan ending. Jika ingin memakai URL Vercel lama, setelah pengujian pindahkan domain yang sesuai dari proyek lama, atau gunakan deployment project baru pada Google Sites. Jangan hapus situs lama sebelum proyek baru siap.
5. Google Sites: Insert > Embed > By URL, gunakan URL production Vercel. Autoplay audio bersuara tetap bergantung pada izin browser/iframe. WebGL dapat diganti ilustrasi fallback pada perangkat yang tidak mendukungnya.

## Konten dan aset

- `constants/derry-portfolio.json`: seluruh data 4 bab / 14 bagian diambil dari V19. Ubah di sini bila diperlukan. Media sosial, Drive, YouTube, dan gambar eksternal tetap mengandalkan akses/izin penyedia asal. Preview TikTok digantikan tautan ke profil; preview lain dimuat jika diklik.
- `components/derry/data.ts`: nama empat realitas, aksen dan keterangan ringkas.
- `public/audio/backsound.mp3`: file backsound yang disediakan pengguna; loop native dengan percobaan autoplay + klik pertama, tombol pause/resume.
- File desain/video dari folder Windows belum disalin. Tambahkan file terpilih ke `public/media/` atau storage yang memiliki izin; gunakan URL/relative path, jangan path C:\\ atau D:\\. File besar sebaiknya memakai layanan video atau storage. `imgs` data lama berisi ID Drive, `photos` dan `badges` berisi URL.
- Akses dan hak publikasi media sekolah, logo, foto, dan audio perlu diperiksa sebelum deploy. Repository private tidak otomatis membuat situs Vercel private. Robots metadata noindex tidak melindungi akses; jika konten privat, gunakan pembatasan akses nyata. Tidak ada data akun atau kredensial yang diperlukan untuk versi ini.


## V21 theme update

- Hero globe replaced with a loaded STL Doctor Doom mask from `public/models/doom-mask.stl`.
- Background uses `public/images/doom-bg.webp`.
- Multiversal Collapse scene now uses four Doom masks instead of abstract spheres.
- If Vercel shows stale visuals, redeploy after confirming the new `public/models` and `public/images` assets exist in GitHub.
