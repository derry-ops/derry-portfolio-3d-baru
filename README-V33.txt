V33 - Subtle Scroll Motion
Patch untuk portfolio V32 Emerald Reveal yang sudah terpasang.

PEMASANGAN
1. Ekstrak ZIP ini.
2. Dari halaman utama repository yang sama, pilih Add file > Upload files.
3. Seret folder components dari hasil ekstrak. Pertahankan struktur subfoldernya.
4. Commit changes. Periksa deployment terbaru di Vercel.
Tidak perlu mengunggah ulang folder public, gambar, STL, atau audio.
Tidak ada dependency baru atau perubahan package.json.

ISI PATCH (5 FILE SOURCE)
components/derry/portfolio.tsx       - diperbarui dari versi V32
components/derry/about-me.tsx        - diperbarui dari versi V32
components/derry/content.tsx         - markup konten diberi target animasi
components/derry/scroll-motion.tsx   - komponen pengaktif animasi baru
components/derry/scroll-motion-engine.ts - pengendali animasi baru

PERILAKU
- Judul/bio/konten muncul dengan fade dan gerakan vertikal 14px di desktop,
  8px di mobile; durasi dasar 540ms / 420ms.
- Skill orbit muncul dengan fade saja agar posisi logo tidak bergeser.
- Jeda antaritem singkat, maksimal 180ms (lebih pendek di mobile).
- Entrance berjalan sekali per elemen selama halaman tidak dimuat ulang.
- Konten baru ketika berpindah tab juga mendapat entrance ringan.
- Konten yang sudah ada di layar saat halaman pertama dimuat tidak disembunyikan.
- Tidak menambahkan parallax, rotasi, blur, kilatan, atau scroll hijacking.
- Animasi count-up Numbers yang sudah ada tetap digunakan.
- Reveal foto + glow hijau + suara V32, suara Collapse, navigasi tengah,
  progres empat realitas, warna, dan model 3D tidak diganti.

AKSESIBILITAS
- Animasi scroll baru tidak dijalankan saat prefers-reduced-motion: reduce aktif.
- Perubahan preferensi selama halaman terbuka juga dihormati.
- Konten yang menerima fokus keyboard/pointer langsung diperlihatkan.
- Tanpa JS / IntersectionObserver / Web Animations API, isi tetap terlihat.
- Tidak ada pemaksaan kecepatan atau posisi scroll.

PEMERIKSAAN YANG DILAKUKAN
- TypeScript strict untuk pengendali DOM scroll-motion-engine.ts: lulus.
- Transpilasi/pemeriksaan sintaks untuk kelima file source: lulus.
- 24 pemeriksaan pada fixture DOM terpisah di Chromium 144: lulus.
- Fixture menggunakan CSS portfolio dan engine animasi baru yang sebenarnya;
  ukuran 1440x900, 390x844, dan 320x700 diperiksa.
- Diuji: entrance satu kali, posisi orbit tetap, klik portrait, konten tab baru,
  fokus keyboard, Reduced Motion awal/dinamis, cleanup, dan fallback.
- Fixture memakai inisial software sebagai pengganti permintaan gambar eksternal.
  Mapping logo pada website asli tidak diubah oleh patch ini.

BATAS VERIFIKASI
Fixture pengujian bukan aplikasi Next.js lengkap. Full production build,
integrasi React/Next.js secara menyeluruh, WebGL, audio, embed eksternal,
dan deployment Vercel langsung tidak diuji pada sesi ini.
Akses registry npm dari lingkungan ini tidak tersedia, jadi keberhasilan
build Vercel tidak diklaim.

REFERENSI TEKNIS
https://developer.mozilla.org/en-US/docs/Web/API/Element/animate
https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
