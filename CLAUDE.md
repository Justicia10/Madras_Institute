# CLAUDE.md — Madras Institute

> Pedoman utama untuk Claude Code saat merancang, mengimplementasikan, menguji, dan memelihara website Madras Institute.
>
> **Prinsip tertinggi:** bangun produk yang sesuai dengan kebutuhan Madras hari ini, dengan fondasi yang cukup rapi untuk tumbuh di masa depan. Jangan mengubah proyek ini menjadi platform akademik besar sebelum memang dibutuhkan.

---

## 0. Cara menggunakan dokumen ini

Dokumen ini adalah sumber konteks dan aturan kerja utama proyek. Baca seluruh bagian yang relevan sebelum mengubah arsitektur, data model, desain, atau alur publikasi.

**Mode kerja default proyek ini adalah end-to-end implementation dalam satu pass.** Ketika pengguna meminta pembangunan website, jangan berhenti pada audit, proposal, wireframe, atau fase pertama. Pahami repository, tetapkan asumsi yang aman untuk detail yang belum diputuskan, lalu implementasikan seluruh ruang lingkup MVP yang telah disepakati sampai dapat dijalankan dan diuji. Fase pada roadmap adalah urutan internal pengerjaan, bukan gerbang persetujuan. Pengguna akan meninjau hasil yang sudah jadi dan meminta revisi setelahnya.

### Aturan untuk Claude Code

1. **Pahami repository sebelum mengubahnya.** Periksa struktur direktori, `package.json`, lockfile, konfigurasi, dokumentasi, dan implementasi yang sudah ada. Jangan mengasumsikan proyek masih kosong.
2. **Jangan mengarang kebutuhan.** Jika informasi belum ditetapkan, pilih solusi paling sederhana yang aman, dokumentasikan asumsi, dan jangan menyajikan asumsi sebagai keputusan Madras.
3. **Jangan melakukan overengineering.** Madras saat ini merupakan komunitas kecil yang dijalankan oleh empat mahasiswa. Implementasikan kebutuhan nyata terlebih dahulu.
4. **Pertahankan keputusan yang telah disepakati** dalam dokumen ini. Jangan mengganti stack atau arah produk tanpa alasan teknis yang kuat. Jika ada detail yang belum diputuskan, gunakan default paling sederhana dan aman, catat asumsi di `docs/DECISIONS.md`, lalu lanjutkan implementasi. Jangan menghentikan pekerjaan hanya untuk meminta persetujuan atas keputusan kecil yang dapat dibalik.
5. **Gunakan dokumentasi resmi versi yang benar-benar terpasang.** Next.js, Payload CMS, GSAP, dan paket terkait berkembang cepat. Periksa kompatibilitas versi sebelum memasang atau mengubah dependency. Jangan menebak API dari tutorial versi lama.
6. **Jangan memasang dependency hanya karena populer.** Setiap dependency harus menyelesaikan kebutuhan yang jelas. Hindari dua library untuk pekerjaan yang sama.
7. **Kerjakan seluruh MVP yang disepakati dalam satu rangkaian implementasi.** Bagi pekerjaan secara internal menjadi unit-unit kecil, tetapi jangan berhenti di akhir setiap fase untuk meminta persetujuan. Jalankan lint, typecheck, test, dan build pada titik yang relevan; perbaiki error yang ditemukan; lalu lanjutkan sampai seluruh ruang lingkup MVP selesai. Hindari refactor luas yang tidak berhubungan dengan produk.
8. **Jangan menghapus atau menimpa pekerjaan pengguna.** Periksa `git status` terlebih dahulu. Jangan menjalankan perintah destruktif, reset, force-push, atau menghapus data tanpa persetujuan eksplisit.
9. **Jangan menaruh secret di source code.** Gunakan environment variables dan pastikan `.env*` yang berisi rahasia tidak di-commit.
10. **Berikan laporan yang jujur.** Sebutkan file yang diubah, pengujian yang benar-benar dijalankan, hasilnya, dan hal yang belum selesai. Jangan mengklaim build/test berhasil bila belum dijalankan.

### Autonomous end-to-end implementation mode

Saat pengguna meminta Claude Code membangun website/aplikasi Madras, ikuti aturan berikut:

1. Lakukan repository audit singkat terlebih dahulu, lalu langsung lanjut implementasi. Jangan hanya mengembalikan rencana atau meminta persetujuan untuk memulai.
2. Implementasikan **seluruh MVP yang telah disepakati** dalam satu rangkaian kerja: fondasi Next.js + Payload, database integration, autentikasi dan akses CMS, public website, halaman kelembagaan, Programs, Writings, editor konten, media handling, responsive/mobile experience, cinematic animation, PWA, SEO dasar, testing, dan dokumentasi setup/deployment.
3. Urutan fase dalam dokumen ini adalah urutan teknis internal. Selesaikan semuanya dalam satu run sejauh lingkungan dan kredensial memungkinkan. Jangan berhenti setelah Phase 0 atau Phase 1 hanya untuk meminta approval.
4. Untuk keputusan kecil yang belum tersedia (misalnya detail spacing, bentuk komponen, nama field tambahan, atau kategori awal), pilih opsi yang konsisten dengan design system dan paling sederhana. Catat asumsi di `docs/DECISIONS.md`. Jangan mengarang fakta kelembagaan, nama pengurus baru, kontak, kegiatan, program aktif, atau isi tulisan yang diklaim nyata.
5. Jika aset resmi seperti logo SVG, foto, font berlisensi, credential database, token storage, atau domain belum tersedia, implementasikan integrasi dan fallback yang berfungsi. Gunakan placeholder yang jelas dan mudah diganti; jangan membuat aset/fakta palsu seolah resmi.
6. Jika kredensial eksternal belum tersedia, selesaikan semua pekerjaan lokal yang tidak bergantung padanya, siapkan `.env.example`, instruksi setup, dan laporkan dengan tepat apa yang perlu dihubungkan pengguna. Jangan berhenti mengerjakan bagian lain.
7. Jangan implementasikan fitur yang secara eksplisit masuk daftar future features/non-goals hanya karena secara teknis menarik. “Bangun semuanya” berarti seluruh MVP yang disepakati, bukan semua ide jangka panjang.
8. Minta keputusan pengguna hanya bila benar-benar menjadi blocker yang tidak dapat diatasi dengan default aman, atau ketika tindakan berisiko/destruktif/berbiaya nyata memerlukan otorisasi (misalnya menghapus data, menimpa pekerjaan, force-push, membuat resource berbayar, atau mengubah database production).
9. Jangan melakukan deployment production, pembelian domain, provisioning layanan berbayar, atau migration destruktif secara otomatis tanpa kredensial dan otorisasi yang jelas. Namun, siapkan konfigurasi Vercel, preview workflow, migration, dan dokumentasinya agar siap dijalankan.
10. Setelah implementasi selesai, berikan ringkasan hasil, daftar fitur yang benar-benar selesai, cara menjalankan lokal, hasil pemeriksaan, asumsi yang dibuat, serta blocker eksternal yang tersisa. Jangan meminta review fase demi fase; pengguna akan memberikan feedback pada hasil terintegrasi.

### Urutan prioritas ketika ada konflik

1. Keamanan, privasi, dan integritas data.
2. Kebenaran informasi dan identitas Madras.
3. Kebutuhan produk yang telah disepakati.
4. Aksesibilitas, responsivitas, dan performa.
5. Konsistensi design system.
6. Efek visual dan preferensi implementasi.

---

## 1. Ringkasan proyek

### 1.1 Identitas proyek

- **Nama:** Madras Institute
- **Jenis produk:** website kelembagaan/komunitas, ruang publikasi tulisan, dan pusat informasi digital.
- **Pengelola saat ini:** tim kecil yang terdiri dari empat mahasiswa.
- **Pengguna:** masyarakat umum sebagai pembaca/pengunjung dan tim internal sebagai pengelola konten.
- **Publikasi:** tulisan lepas/orisinal yang dibuat oleh tim internal, dengan tema dan karakter penulisan masing-masing.
- **Pengembangan:** Claude Code.
- **Version control:** Git dan GitHub.
- **Deployment:** Vercel.

### 1.2 Visi produk digital

Website harus memperkenalkan identitas dan cita-cita Madras, menyediakan informasi program dan aktivitas, serta menjadi ruang digital yang nyaman untuk menerbitkan dan membaca tulisan para kontributor Madras.

Website bukan sekadar halaman profil organisasi. Namun, jangan pula membuatnya seolah-olah sudah menjadi universitas, jurnal ilmiah, penerbit akademik formal, atau lembaga besar dengan layanan yang belum tersedia.

### 1.3 Prinsip produk

- **Build for today, leave room for tomorrow.** Kebutuhan sekarang didahulukan; struktur dibuat mudah dikembangkan.
- **Content before complexity.** Pengelolaan tulisan harus mudah bagi empat pengelola.
- **Editorial, not corporate-template.** Pengalaman membaca dan identitas visual lebih penting daripada dashboard penuh fitur yang belum diperlukan.
- **Meaningful motion.** Animasi memperkuat narasi, bukan menghalangi pembacaan.
- **Mobile is a first-class experience.** Mobile bukan versi desktop yang diperkecil.
- **Truthful institutional representation.** Jangan menambahkan klaim, program, status hukum, akreditasi, capaian, atau jumlah anggota tanpa sumber/konfirmasi.

---

## 2. Konteks kelembagaan dan filosofi Madras

### 2.1 Makna nama

Nama **Madras** dipilih dengan merujuk pada akar kata Arab `darasa`, yang berkaitan dengan belajar, mengkaji, menelaah, dan mempelajari. Pemilihan bentuk *Madras*, bukan *Madrasah*, dimaksudkan untuk menyampaikan gagasan ruang belajar yang tidak dibatasi oleh jenjang pendidikan formal, ruang, atau masa tertentu.

Esai filosofis Madras menghubungkan gagasan tersebut dengan dua semangat:

- **Ngaderes:** merawat tradisi keilmuan dengan membaca, mengulang, menyimak, mengkaji, dan menelaah khazanah yang diwariskan.
- **Dirasah:** melakukan penelitian, pengkajian, dan pembacaan kritis terhadap persoalan kontemporer.

Posisi yang ingin dijaga adalah merawat akar tradisi keilmuan sambil memberi ruang bagi pertumbuhan gagasan. Jangan menggambarkan tradisi dan modernitas sebagai dua hal yang harus saling meniadakan.

### 2.2 Landasan pemikiran

Latar belakang Madras menekankan pentingnya:

- Memahami Al-Quran dan As-Sunnah secara bertanggung jawab melalui perangkat keilmuan.
- Menghindari pemahaman parsial, subjektivisme penafsir, fanatisme, dan penggunaan teks agama untuk membenarkan kepentingan yang telah ditentukan sebelumnya.
- Memperhatikan teks, konteks, dan realitas ketika mengkaji persoalan.
- Menghidupkan khazanah keilmuan Islam dan mempertemukannya secara kritis dengan persoalan masa kini.
- Menumbuhkan budaya membaca, berdiskusi, meneliti, memverifikasi, menyusun argumentasi, dan terbuka terhadap perbedaan yang memiliki dasar.

Tiga pendekatan yang disebut dalam dokumen latar belakang:

1. `Dirasah nassiyyah` — kajian tekstual terhadap teks/wahyu.
2. `Dirasah siyaqiyyah` — kajian konteks dan keterkaitan teks.
3. `Dirasah waqi'iyyah` — kajian terhadap realitas kehidupan.

Gunakan istilah Arab secara cermat. Pertahankan ejaan/transliterasi yang digunakan pada konten resmi Madras bila tersedia. Jangan menambah atribusi, dalil, atau kutipan yang tidak ada dalam materi sumber tanpa verifikasi dan persetujuan editorial.

### 2.3 Visi dan misi kelembagaan

Profil Madras memuat visi:

> Menjadi lembaga pengembangan ilmu Islam yang unggul dalam pendidikan, penelitian, kaderisasi ulama, dan publikasi ilmiah berdasarkan Al-Quran dan As-Sunnah demi terwujudnya *thaifah mutafaqqihuna fid diin*.

Empat pilar pengabdian yang digunakan dalam profil:

1. **Pendidikan** — pendidikan Islam sistematis, pemahaman syariat, bahasa Arab, Al-Quran, dan turats.
2. **Penelitian** — kajian, riset, penulisan, tahqiq, penerjemahan, dan pengembangan pemikiran Islam.
3. **Kaderisasi Ulama** — ikhtiar menyiapkan ulama, pendidik, peneliti, dan muballigh yang berilmu serta berakhlak.
4. **Publikasi Ilmiah** — penyebarluasan ilmu melalui buku, majalah, media digital, dan karya edukatif.

**Penting:** empat pilar tersebut adalah orientasi/cita-cita kelembagaan. Jangan menyimpulkan bahwa semua layanan atau unit formalnya sudah berjalan aktif. Tampilkan program atau aktivitas sebagai sesuatu yang tersedia hanya jika informasinya telah dikonfirmasi.

### 2.4 Flagship programs

Profil menyebut empat program unggulan:

- **I'dad al-'Ulama** — program kaderisasi calon ulama, pendidik, peneliti, dan muballigh.
- **Arabic Studies** — pengembangan kompetensi bahasa Arab dan ilmu pendukungnya.
- **Islamic Research** — riset, penulisan, tahqiq manuskrip, penerjemahan, dan kajian multidisipliner.
- **Madras Publishing** — penyebarluasan ilmu melalui karya tulis, buku, media digital, website, dan karya edukatif.

Program-program ini dapat ditampilkan sebagai program unggulan dalam profil lembaga. Namun, jangan membuat halaman pendaftaran, jadwal, kurikulum, biaya, sertifikasi, atau klaim program aktif sebelum datanya disediakan.

### 2.5 Motto

`بالعلم نحيي الأمة`

Terjemahan yang digunakan dalam profil:

**Dengan ilmu kami menghidupkan umat.**

Jaga penulisan Arab dan terjemahannya. Pada implementasi, gunakan font Arab yang terbaca dan dukungan arah teks RTL.

### 2.6 Core values

- **Al-Ikhlas** — keikhlasan.
- **Al-Amanah al-'Ilmiyyah** — integritas ilmiah.
- **Al-Itqan** — profesionalisme dan kualitas kerja.
- **At-Tahqiq** — ketelitian serta verifikasi ilmiah.
- **Al-Khidmah** — khidmat kepada umat.

Nilai-nilai ini harus tercermin dalam kualitas produk: konten jujur, proses editorial bertanggung jawab, pekerjaan rapi, informasi terverifikasi, dan akses yang bermanfaat.

### 2.7 Identitas visual logo

Filosofi logo yang dijelaskan dalam dokumen Madras:

- Mata pena tegak mengarah ke atas: keteguhan prinsip, integritas moral, dan kepemimpinan keilmuan.
- Titik di atas pena: titik tinta, hidayah, dan pencerahan yang lahir dari proses menuntut ilmu.
- Buku terbuka: Al-Quran, As-Sunnah, serta khazanah intelektual Islam.
- Halaman buku: transformasi melalui literasi, kajian, bahasa Arab, dan penggalian ilmu.
- Biru dongker: keluasan wawasan, kedalaman ilmu, ketenangan berpikir.
- Emas: kemuliaan akhlak, warisan peradaban, keikhlasan, dan kebermanfaatan.
- Fondasi geometris: empat pilar pengabdian.
- Garis presisi: itqan dan ketelitian.

Gunakan logo asli yang disediakan tim. Jangan menggambar ulang, mendistorsi, mengubah proporsi, atau mengganti simbol logo dengan ilustrasi generik. Versi horizontal, vertikal, emblem, dan monokrom hanya digunakan sesuai aset resmi yang tersedia.

### 2.8 Fakta pengurus

Profil yang diberikan mencantumkan susunan berikut:

- Executive Director — Rifqy Fathin Al-Bukhariy
- Academic Development — Rabbani Abdurrahman
- Media & Communication — Yusran Mafazan
- Publication & Publishing — Matahari Dhia Alwafy

Perlakukan data ini sebagai informasi dari profil yang diberikan. Jangan menambah jabatan, gelar, riwayat pendidikan, biografi, foto, atau tanggung jawab personal tanpa data yang disetujui. Jika status struktur berubah, gunakan informasi terbaru dari pengguna.

### 2.9 Ketepatan representasi

Madras saat ini adalah komunitas/ikhtiar intelektual kecil yang sedang bertumbuh. Dokumen profil menggunakan bahasa kelembagaan dan memuat cita-cita pengembangan ilmu Islam. Gunakan materi tersebut dengan hormat, tetapi jangan membuat klaim legal atau operasional yang tidak didukung.

Jangan mengklaim atau mengarang hal-hal berikut:

- Status badan hukum, akreditasi, izin, atau pengakuan resmi.
- Jumlah santri, mahasiswa, alumni, anggota, dosen, atau peneliti di luar informasi yang diberikan.
- Kerja sama, mitra, sponsor, atau afiliasi.
- Program yang sudah berjalan, jadwal, biaya, kuota, hasil, atau sertifikat.
- Jurnal peer-reviewed, ISSN, DOI, indeksasi, atau standar akademik formal.
- Penerbitan buku/jurnal yang belum benar-benar dilakukan.

Jika informasi belum ada, tampilkan hanya bagian yang sudah pasti atau gunakan placeholder editorial yang jelas untuk diisi tim.

---

## 3. Keputusan produk yang sudah disepakati

### 3.1 Pengalaman visual

- **Design direction:** Hybrid Editorial.
- **Animation intensity:** Cinematic.
- Kombinasikan section terang dan gelap dengan transisi visual yang konsisten.
- Pertahankan nuansa intelektual, editorial, tenang, elegan, dan berwibawa.
- Hindari tampilan template startup, dashboard SaaS generik, atau website gaming.

### 3.2 Loading / entrance scene

Website harus mempunyai entrance scene sebelum pengalaman homepage dimulai.

Arah konsep:

1. Latar Deep Navy atau gelap.
2. Titik emas muncul.
3. Emblem pena/buku Madras direveal.
4. Nama MADRAS INSTITUTE tampil dengan transisi tipografi.
5. Scene berpindah secara halus ke hero homepage.

Aturan implementasi:

- Gunakan aset logo resmi; jika perlu animasi bagian logo, gunakan SVG berizin/bersumber dari file asli, bukan tracing sembarangan.
- Entrance scene tidak boleh menjadi fake loading progress.
- Jangan menunggu request yang lambat atau semua aset halaman selesai dimuat hanya demi menahan layar.
- Tampilkan sekali pada kunjungan awal atau sekali per session sesuai keputusan UX; jangan memutar ulang pada setiap navigasi internal.
- Sediakan skip/continue yang dapat diakses dan jangan memblokir keyboard.
- Bila `prefers-reduced-motion: reduce`, tampilkan versi statis atau transisi sangat ringan.
- Bila JavaScript gagal, konten utama tetap harus dapat diakses.
- Jangan membuat loader berulang yang membuat pengunjung menunggu pada kunjungan berikutnya.

### 3.3 Layered parallax dan scroll-triggered animation

Gunakan GSAP dan ScrollTrigger untuk interaksi sinematik yang kompleks.

Pola yang diinginkan:

- Layered parallax pada hero: background, ornamen, emblem, dan tipografi bergerak dengan kecepatan berbeda.
- Text reveal pada narasi filosofi.
- Staggered reveal untuk empat pilar dan flagship programs.
- Image reveal pada karya/publikasi.
- Scroll storytelling atau pinning hanya pada section yang benar-benar mendapat manfaat dari narasi berurutan.
- Transisi antarbagian yang mendukung perubahan cerita dan palet visual.

Aturan teknis:

- Hindari scroll-jacking. Pertahankan scrolling native browser.
- Jangan membuat seluruh halaman pinned atau membuat scroll terasa berat.
- Utamakan `transform` dan `opacity`; hindari animasi properti layout/paint berat secara terus-menerus.
- Gunakan GSAP dalam Client Components yang terisolasi. Halaman dan komponen konten tetap Server Components secara default.
- Gunakan cleanup yang benar untuk timeline dan ScrollTrigger saat komponen unmount.
- Gunakan media query GSAP untuk menyesuaikan animasi desktop/mobile dan reduced motion.
- Kurangi amplitude, jumlah layer, dan efek pin pada layar kecil.
- Jangan menjalankan animasi intensif ketika tab tidak aktif.
- Pastikan konten masih terbaca jika animasi tidak berjalan.
- Hindari menambahkan Motion/Framer Motion atau smooth-scroll library tanpa kebutuhan nyata; GSAP adalah mesin utama animasi kompleks.

### 3.4 Responsive dan mobile-first

Website harus berfungsi baik pada:

- Smartphone kecil dan besar.
- Tablet.
- Laptop.
- Desktop lebar.

Ketentuan:

- Rancang layout mobile secara sengaja, bukan sekadar mengecilkan desktop.
- Navigasi mobile mudah dioperasikan dengan satu tangan.
- Target sentuh nyaman dan tidak berdekatan secara membingungkan.
- Hindari horizontal overflow.
- Tipografi, line length, spacing, dan gambar harus disesuaikan per breakpoint.
- Pastikan menu, modal, CMS admin, form, tabel, dan editor konten tetap dapat digunakan pada layar kecil.
- Uji pada browser mobile nyata atau emulator; jangan hanya mengandalkan responsive preview desktop.

### 3.5 PWA

Website publik harus mendukung Progressive Web App.

Persyaratan:

- Web App Manifest dengan `name`, `short_name`, deskripsi, `start_url`, `scope`, `display`, `theme_color`, `background_color`, dan ikon yang sesuai.
- Ikon aplikasi minimal ukuran 192×192 dan 512×512; buat aset maskable jika desain ikon mendukung.
- HTTPS pada deployment.
- Service Worker untuk caching dan offline fallback.
- Offline page yang menjelaskan keterbatasan koneksi dan memberi jalan kembali ke halaman yang tersedia.
- Periksa pembaruan service worker dan hindari pengguna tertahan pada versi aset yang tidak konsisten.
- Uji installability pada browser/perangkat yang mendukung.

Strategi cache:

- Static assets dengan nama ber-hash: cache-first sesuai header cache.
- Halaman/konten publik: gunakan strategi network-first atau stale-while-revalidate setelah diuji agar konten tidak terlalu usang.
- Halaman `/admin`, halaman internal, draft, endpoint autentikasi, respons personal, dan data sensitif: **jangan dimasukkan ke cache publik**.
- Jangan pernah cache respons privat lintas pengguna.
- Jangan mengklaim seluruh website/CMS dapat bekerja offline. Operasi baca/tulis database dan penerbitan tetap membutuhkan koneksi.

Implementasi PWA harus mengikuti dokumentasi Next.js yang kompatibel dengan versi proyek. Pilih implementasi service worker yang stabil. Jika menggunakan Serwist atau plugin lain, verifikasi kompatibilitas dengan versi Next.js dan bundler yang dipakai sebelum mengadopsinya.

Push notification bukan kebutuhan MVP. Jangan meminta izin notifikasi secara otomatis.

---

## 4. Pengertian publikasi — keputusan sangat penting

### 4.1 Arti publikasi di Madras saat ini

**Publikasi Madras saat ini adalah tulisan lepas/orisinal yang dibuat oleh tim internal.** Setiap penulis dapat mempunyai tema, minat, sudut pandang, dan karakter penulisan masing-masing.

Bentuk tulisan dapat berupa esai, refleksi, opini, pemikiran, catatan, tulisan literasi, atau topik lain yang sesuai dengan identitas Madras.

Konten tidak harus berbentuk karya ilmiah formal. Tulisan dapat bersifat populer, reflektif, personal, konseptual, atau argumentatif sesuai pilihan penulis.

### 4.2 Hal yang tidak boleh diasumsikan

Jangan memperlakukan Madras Writings sebagai:

- Jurnal ilmiah formal.
- Platform peer review akademik.
- Repositori skripsi/tesis/disertasi.
- Sistem pengajuan artikel dari masyarakat umum.
- Penerbit yang membutuhkan DOI atau ISSN pada setiap tulisan.
- Sistem sitasi akademik wajib.
- Repositori penelitian formal dengan metadata yang kompleks.

Jangan menambahkan DOI, ISSN, volume, nomor edisi jurnal, reviewer eksternal, status indeksasi, citation count, ORCID, atau form submission publik kecuali diminta secara eksplisit di masa depan.

### 4.3 Konsep editorial

Nama sementara yang direkomendasikan untuk ruang tulisan: **Madras Writings**. Nama ini dapat diubah oleh pemilik proyek.

Deskripsi kerja:

> A space for ideas, reflections, and writings.

Madras Writings adalah ruang untuk membaca gagasan, refleksi, esai, dan tulisan para kontributor Madras Institute.

Jangan memaksakan satu gaya penulisan. Halaman harus memberi ruang bagi keunikan suara setiap penulis.

### 4.4 Kebijakan publikasi

- Penulis/pengelola konten berasal dari tim internal Madras.
- Tidak ada public submission pada MVP.
- Tidak ada registrasi penulis publik.
- Tulisan disusun oleh kontributor internal melalui CMS.
- Pemeriksaan editorial boleh dilakukan secara sederhana dan internal.
- Proses review tidak boleh diberi label peer review atau penilaian akademik formal.
- Admin/editor yang berwenang menerbitkan konten.

### 4.5 Pengalaman membaca

Halaman tulisan harus mengutamakan kenyamanan membaca:

- Judul yang jelas dan tipografi editorial.
- Nama penulis dan tanggal publikasi.
- Kategori/topik.
- Gambar sampul bila tersedia.
- Estimasi waktu baca bila dapat dihitung secara wajar.
- Daftar isi untuk tulisan panjang bila heading tersedia.
- Reading progress indicator yang tidak mengganggu.
- Layout isi dengan lebar baris yang nyaman.
- Gaya kutipan, list, heading, gambar, dan caption yang konsisten.
- Navigasi ke tulisan terkait atau tulisan lain dari penulis yang sama.

Jangan menampilkan elemen akademik seperti sitasi otomatis apabila tidak ada kebutuhan.

---

## 5. Sitemap dan cakupan produk

### 5.1 Navigasi publik awal

Sitemap awal yang direkomendasikan:

- **Home** — pengenalan Madras, narasi utama, pilar, program unggulan, tulisan terbaru.
- **About** — filosofi nama, latar belakang, visi, misi, core values, identitas lembaga, tim.
- **Programs** — I’dad al-‘Ulama, Arabic Studies, Islamic Research, Madras Publishing.
- **Writings** — daftar tulisan, kategori, penulis, dan halaman detail tulisan.
- **Activities** — informasi kegiatan yang benar-benar tersedia.
- **Contact** — kanal komunikasi yang telah dikonfirmasi.

Sitemap dapat berkembang, tetapi jangan membuat halaman kosong hanya untuk memenuhi daftar.

### 5.2 Halaman internal

CMS Admin merupakan kebutuhan internal utama pada MVP.

Pengguna internal yang dimaksud saat ini terutama empat pengelola/kontributor yang membuat dan mengelola konten.

Target produk mencakup masyarakat umum dan kebutuhan internal Madras. Namun, untuk MVP, kebutuhan internal utama adalah **CMS bagi empat pengelola/kontributor**. Jangan mengasumsikan bahwa semua anggota/peserta memerlukan portal akun. Portal member-facing terpisah, dashboard anggota, progres belajar, pembayaran, pendaftaran program, atau fitur komunitas tetap menjadi future feature sampai proses dan kebutuhan sebenarnya diberikan oleh pengguna.

### 5.3 Non-goals MVP

Jangan implementasikan hal berikut tanpa instruksi baru:

- LMS atau platform kursus.
- Online examination atau grading.
- Pendaftaran dan pembayaran program.
- Membership subscription.
- Social network, feed anggota, atau direct messaging.
- Public author registration atau public article submission.
- Komentar publik pada artikel.
- Digital journal management system.
- DOI/ISSN dan integrasi indeks jurnal.
- Academic peer-review workflow.
- Kompleksitas multi-tenant.
- AI chatbot atau semantic search.
- Push notification.
- Offline editing/synchronization CMS.

Bangun extensibility seperlunya, tetapi jangan implementasikan future feature lebih awal.

---

## 6. Rekomendasi arsitektur dan technology stack

### 6.1 Arsitektur utama

Gunakan **Modular Monolith** dalam satu repository dan satu aplikasi utama:

- Next.js App Router sebagai frontend dan application framework.
- Payload CMS terintegrasi ke aplikasi Next.js sebagai CMS/admin/API.
- PostgreSQL sebagai database relasional.
- Vercel Blob melalui adapter Payload untuk file upload.
- Vercel untuk deployment.

Hindari microservices pada tahap ini. Tim kecil tidak memerlukan biaya operasional dan kompleksitas distribusi layanan.

### 6.2 Stack yang disepakati sebagai rekomendasi

| Area | Teknologi | Catatan |
|---|---|---|
| Framework | Next.js App Router | Website dan backend dalam satu aplikasi |
| Language | TypeScript | Strict typing |
| UI | React | Server Components sebagai default |
| Styling | Tailwind CSS | Design tokens konsisten |
| UI primitives | shadcn/ui | Terutama untuk CMS-adjacent UI atau komponen fungsional; jangan memaksakan semua visual publik menjadi komponen generik |
| CMS | Payload CMS | Admin panel, content model, auth, access control |
| Database | PostgreSQL | Sumber data utama |
| Database hosting | Neon | Managed PostgreSQL; pisahkan database local/preview/production |
| Media storage | Vercel Blob | Gunakan Payload storage adapter |
| Rich text | Lexical melalui Payload | Editor tulisan |
| Animation | GSAP + ScrollTrigger | Animasi kompleks dan scroll-based |
| Validation | Zod bila dibutuhkan pada boundary aplikasi | Jangan menduplikasi validasi Payload tanpa alasan |
| Unit/component tests | Vitest (dan Testing Library bila relevan) | Uji logic dan komponen |
| E2E | Playwright | Uji alur pengguna dan CMS |
| Version control | Git + GitHub | Pull request dan review |
| Hosting | Vercel | Preview dan production deployment |

Gunakan package manager yang konsisten. **pnpm direkomendasikan** untuk proyek ini; commit lockfile (`pnpm-lock.yaml`). Jangan mencampur npm, pnpm, dan yarn pada repository yang sama.

### 6.3 Versi dan kompatibilitas

- Gunakan versi stabil yang kompatibel antara Next.js, Payload CMS, adapter PostgreSQL, Payload storage adapter, dan Node.js.
- Sebelum scaffold/install, baca ulang persyaratan resmi Payload dan Next.js saat itu.
- Gunakan `create-payload-app` atau template resmi Payload yang cocok dengan target deployment bila itu menghasilkan baseline paling kompatibel.
- Jangan menginstal versi `latest` secara membabi buta setelah proyek terbentuk.
- Simpan versi Node dalam `.nvmrc` atau pengaturan yang konsisten dengan package manager.
- Saat penulisan dokumen ini, dokumentasi Payload yang diperiksa mencantumkan persyaratan Node `^22.23.5 || ^24.22.3 || >=26.13.1` dan rentang Next.js kompatibel tertentu. **Angka tersebut dapat berubah; verifikasi halaman installation resmi sebelum instalasi.**
- Lingkungan pengguna terakhir yang pernah dilaporkan menggunakan Node `v22.23.4`; periksa versi aktual dan perbarui bila tidak memenuhi persyaratan versi Payload yang dipilih.

Dokumentasi utama:

- Next.js: https://nextjs.org/docs
- Payload installation: https://payloadcms.com/docs/getting-started/installation
- Payload concepts: https://payloadcms.com/docs/getting-started/concepts
- Payload access control: https://payloadcms.com/docs/access-control/overview
- Payload drafts: https://payloadcms.com/docs/versions/drafts
- Payload upload storage adapters: https://payloadcms.com/docs/upload/storage-adapters
- Next.js PWA guide: https://nextjs.org/docs/app/guides/progressive-web-apps
- GSAP ScrollTrigger: https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- Neon: https://neon.com/docs
- Vercel: https://vercel.com/docs

### 6.4 Database dan storage

- Gunakan Payload Postgres adapter dan migration workflow yang sesuai.
- Jangan menambahkan Prisma/Drizzle sebagai ORM kedua tanpa alasan arsitektural yang disetujui.
- Gunakan Neon sebagai managed PostgreSQL jika dipilih saat provisioning.
- Gunakan connection string dan pooling yang direkomendasikan Neon untuk runtime; ikuti petunjuk koneksi untuk migration/CLI jika jalurnya berbeda.
- Gunakan `@payloadcms/storage-vercel-blob` untuk collection upload yang memang perlu disimpan di Blob.
- Periksa konfigurasi `clientUploads` untuk upload besar karena Vercel Functions memiliki batas body request. Jangan menganggap upload PDF besar akan selalu berhasil melalui server action biasa.
- Pisahkan aset publik (logo, cover, gambar publik) dari file internal/private jika file privat kelak dibutuhkan.
- Jangan menaruh file upload permanen pada filesystem lokal Vercel.
- Jangan menyimpan binary besar dalam PostgreSQL.

---

## 7. Model konten CMS

### 7.1 Collections MVP

Mulai dari model data berikut. Tambahkan collection baru hanya bila ada use case yang jelas.

#### `users`

Akun untuk masuk ke Payload Admin.

Field minimum:

- `name`
- `email` (auth identifier)
- `role` (`admin`, `editor`, `author`)
- `authorProfile` (opsional relationship ke `authors`)
- `active` atau mekanisme penonaktifan yang aman

Ketentuan:

- Tidak ada public sign-up.
- Akun dibuat oleh administrator.
- Terapkan akses berbasis role di server/Payload access control.
- Jangan mengandalkan conditional rendering di frontend sebagai kontrol keamanan.

#### `authors`

Profil publik penulis. Pisahkan profil penulis dari akun autentikasi agar nama/byline dapat ditampilkan secara publik tanpa mengekspos data akun.

Field minimum:

- `name`
- `slug`
- `bio` (opsional)
- `avatar` (opsional)
- `roleOrFocus` (opsional, label bidang/minat; jangan mengarang jabatan formal)
- `socialLinks` (opsional dan tervalidasi)
- `linkedUser` (opsional relationship ke `users`)

#### `posts`

Collection utama untuk Madras Writings.

Field minimum:

- `title`
- `slug`
- `excerpt`
- `coverImage` (opsional)
- `author` (relationship ke `authors`)
- `category` (opsional relationship ke `categories`)
- `tags` (opsional relationship ke `tags`)
- `content` (Lexical rich text)
- `featured` (boolean, default false)
- `publishedAt` (tanggal; hanya bermakna saat publish)
- `readingTime` (boleh dihitung dari konten; jangan meminta penulis mengisi manual kecuali ada alasan)
- status draft/published menggunakan fitur drafts Payload bila sesuai
- metadata SEO dasar yang opsional dan tidak berlebihan

Ketentuan:

- Slug unik, aman untuk URL, dan dapat diedit dengan validasi.
- Pastikan draft tidak pernah muncul di public query atau hasil pencarian publik.
- Author hanya dapat mengelola tulisannya sendiri jika kebijakan role tersebut diterapkan.
- Editor/Admin dapat melihat dan mengelola seluruh tulisan sesuai permission.
- Publik hanya dapat membaca tulisan berstatus published.
- Perubahan `publishedAt` dan status harus konsisten.
- Pertimbangkan redirect jika slug tulisan yang sudah terbit berubah; implementasikan bila diperlukan, jangan mengabaikan broken URL.

#### `categories`

Kategori tulisan yang dapat dikelola dari CMS. Contoh awal untuk didiskusikan, bukan kategori wajib:

- Esai
- Refleksi
- Pemikiran
- Literasi
- Opini
- Catatan

Jangan menetapkan kategori secara kaku di kode jika admin seharusnya dapat mengelolanya.

#### `tags`

Tag untuk topik spesifik. Gunakan slug unik dan hindari tag duplikat yang hanya berbeda kapitalisasi.

#### `pages`

Halaman editorial seperti About, Vision & Mission, Contact, dan halaman informasi lain yang memang perlu dikelola dari CMS.

#### `programs`

Data program unggulan Madras. Gunakan empat program pada profil sebagai data awal hanya setelah kontennya dikonfirmasi dan disetujui. Jangan membuat jadwal/pendaftaran palsu.

#### `events`

Opsional untuk menampilkan aktivitas/kegiatan yang nyata. Jika belum ada informasi kegiatan, collection boleh ditunda dan section tidak perlu dipaksakan.

#### `media`

Aset publik untuk cover, gambar, logo, dan materi yang memang boleh dilihat publik. Terapkan validasi MIME type, ukuran, alt text, dan metadata yang diperlukan.

### 7.2 Globals

Pertimbangkan Payload Globals untuk data tunggal seperti:

- `site-settings` — nama, deskripsi singkat, logo, default metadata.
- `header` — navigasi utama.
- `footer` — informasi footer dan tautan.
- `homepage` — konten section homepage yang memang perlu diedit dari CMS.

Jangan membuat semua section sebagai field CMS jika layout-nya lebih tepat dikelola lewat kode. Pilih keseimbangan editorial control dan konsistensi desain.

### 7.3 Relasi penting

- `posts.author` → `authors`
- `posts.category` → `categories`
- `posts.tags` → `tags`
- `authors.linkedUser` → `users` (opsional)
- `programs` dapat berelasi dengan `events` jika kebutuhan nyata muncul

Jangan menyamakan `authors` dengan `users`: author adalah identitas publik penulis, sedangkan user adalah akun untuk masuk CMS.

### 7.4 Model yang sengaja belum dibuat

Tidak perlu collection `journals`, `reviewers`, `citations`, `doi`, `issn`, `volumes`, `issues`, `submissions`, `peer-reviews`, `research-funding`, atau `institutional-repositories` pada MVP.

---

## 8. CMS roles dan alur kerja

### 8.1 Role sederhana

Gunakan tiga role awal:

- **Admin:** konfigurasi sistem, seluruh data, user management, seluruh konten.
- **Editor:** mengelola seluruh tulisan, kategori, tag, halaman, dan menerbitkan konten sesuai kewenangan.
- **Author:** membuat dan mengelola tulisannya sendiri; tidak otomatis dapat mengubah user, konfigurasi, atau konten milik penulis lain.

Jika pada praktiknya keempat anggota membutuhkan hak yang sama, role dapat disederhanakan atas persetujuan pengguna. Jangan membuat matriks permission rumit sebelum dibutuhkan.

### 8.2 Alur tulisan

Alur MVP:

1. Author membuat draft.
2. Author menyimpan atau mengajukan tulisan untuk diperiksa sesuai UI yang dipilih.
3. Editor dapat memeriksa dan memberi masukan secara internal.
4. Editor/Admin menerbitkan tulisan.
5. Tulisan muncul di halaman Writings dan detail tulisan publik.

Status sederhana yang dapat digunakan:

- `draft`
- `in_review` (opsional, custom field/workflow)
- `published`

Status revisi/penolakan dapat ditambahkan bila proses nyata memerlukannya. Jangan membuat workflow persetujuan banyak tahap.

### 8.3 UI CMS

- Dashboard harus bersih, cepat dipahami, dan responsif.
- Utamakan pekerjaan harian: tulis, edit, preview, publish, dan kelola gambar.
- Tampilkan status draft/published dengan jelas.
- Beri preview tulisan sebelum terbit.
- Gunakan label dan instruksi berbahasa Indonesia jika sesuai dengan pengelola.
- Jangan mengubah admin panel menjadi desain animasi sinematik. CMS harus mengutamakan produktivitas dan keterbacaan.

---

## 9. Design system dan art direction

### 9.1 Arah visual

**Hybrid Editorial × Cinematic.**

Gabungkan layout editorial modern, tipografi kuat, ruang kosong yang lega, komposisi asimetris yang terkontrol, serta pergantian section terang/gelap.

Website harus terasa:

- Intelektual.
- Hangat tetapi berwibawa.
- Reflektif.
- Elegan dan terkurasi.
- Kontemporer tanpa kehilangan akar tradisi.

Hindari:

- Template masjid/organisasi generik.
- Ornamen islami yang berlebihan atau tidak punya makna.
- Gradien mencolok di semua section.
- Glassmorphism sebagai gaya utama.
- Card grid yang monoton pada setiap halaman.
- Animasi berlebihan yang membuat konten sulit dibaca.
- Foto stok generik yang tidak berkaitan dengan Madras.

### 9.2 Warna

Warna identitas dalam penjelasan logo:

- Warm Gold.
- Deep Navy Blue.

Nilai hex berikut hanya **starting tokens sementara**, bukan kode warna resmi yang sudah diverifikasi dari file logo:

- Warm Gold: `#BC9636`
- Deep Navy: `#0B3459`
- Dark section candidate: `#101B29`
- Warm ivory candidate: `#F1EEE6`
- Main text candidate: `#18212B`

Sebelum finalisasi, sample ulang warna dari aset logo resolusi tinggi/original dan cek kontras WCAG. Jangan menganggap warna kandidat sebagai warna resmi tanpa validasi visual.

### 9.3 Tipografi

Gunakan sistem tipografi editorial:

- Serif yang berkarakter untuk display heading atau judul tertentu.
- Sans-serif yang sangat terbaca untuk body, navigasi, dan UI.
- Font Arab yang mendukung karakter Arab dan harakat dengan baik.

Gunakan font lokal/self-hosted jika lisensi mengizinkan dan performa lebih baik. Batasi jumlah keluarga dan weight. Jangan mengunduh atau memasukkan font tanpa memeriksa lisensi.

### 9.4 Logo dan imagery

- Gunakan logo asli yang disediakan tim.
- Pertahankan clear space, rasio, dan keterbacaan logo.
- Gunakan emblem untuk favicon/app icon hanya setelah memastikan detail masih terbaca pada ukuran kecil.
- Gunakan foto kegiatan/karya asli Madras ketika tersedia.
- Gunakan visual manuskrip, buku, pena, kertas, atau perpustakaan secara selektif dan relevan.
- Jangan memakai gambar yang menimbulkan klaim atau kesan bahwa Madras telah memiliki fasilitas yang sebenarnya belum ada.
- Setiap gambar informatif memiliki alt text; gambar dekoratif menggunakan alt kosong.

### 9.5 Layout dan komponen

- Gunakan container dan grid responsif yang konsisten.
- Atur panjang baris artikel agar nyaman dibaca.
- Gunakan section alternation light/dark secara terencana, bukan berganti warna tanpa alasan.
- Navigasi dan footer konsisten di seluruh halaman.
- Sediakan loading, empty, error, dan not-found state yang dirancang dengan baik.
- Hindari satu jenis card untuk semua konten; daftar tulisan editorial boleh memakai kombinasi feature article, compact list, dan grid.

---

## 10. Frontend architecture dan coding standards

### 10.1 Server/Client Components

- Server Components adalah default.
- Gunakan Client Components hanya untuk interaksi yang memerlukan state, browser API, GSAP, menu interaktif, atau PWA client behavior.
- Jangan menambahkan `'use client'` pada root layout tanpa kebutuhan.
- Pisahkan komponen animasi dari komponen konten agar konten tetap dapat dirender tanpa animasi.
- Hindari mengirim rich text dan data besar yang tidak diperlukan ke client.

### 10.2 Struktur folder yang disarankan

Sesuaikan dengan template Payload yang dipilih. Contoh struktur konseptual:

```text
madras-institute/
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   ├── BRAND_IDENTITY.md
│   ├── DESIGN_SYSTEM.md
│   ├── ARCHITECTURE.md
│   ├── CONTENT_MODEL.md
│   ├── CMS_WORKFLOW.md
│   ├── ANIMATION_GUIDELINES.md
│   ├── PWA_SPECIFICATION.md
│   └── DEPLOYMENT.md
├── public/
│   ├── images/
│   ├── logos/
│   ├── fonts/
│   ├── icons/
│   └── offline/
├── src/
│   ├── app/
│   │   ├── (frontend)/
│   │   └── (payload)/
│   ├── collections/
│   ├── globals/
│   ├── components/
│   │   ├── layout/
│   │   ├── sections/
│   │   ├── editorial/
│   │   ├── ui/
│   │   └── animation/
│   ├── lib/
│   ├── hooks/
│   ├── styles/
│   └── payload/
├── tests/
├── CLAUDE.md
├── payload.config.ts
├── next.config.ts
├── package.json
└── README.md
```

Jangan memaksa struktur ini apabila template resmi Payload menempatkan file tertentu pada lokasi berbeda. Ikuti konvensi resmi template, lalu pertahankan pemisahan tanggung jawab yang setara.

### 10.3 Konvensi kode

- TypeScript strict mode.
- Hindari `any`; gunakan tipe Payload yang dihasilkan/tersedia.
- Nama komponen React menggunakan PascalCase.
- Nama fungsi/variabel menggunakan camelCase.
- Gunakan nama file konsisten dan deskriptif.
- Hindari komponen raksasa. Pecah berdasarkan tanggung jawab dan reuse nyata.
- Jangan membuat abstraksi generik terlalu dini.
- Hindari duplikasi logic validasi dan permission.
- Tangani error secara eksplisit; jangan menelan error.
- Jangan meninggalkan `console.log`, debug markers, atau placeholder di production.
- Jangan menggunakan `@ts-ignore`/eslint disable tanpa komentar alasan yang spesifik.
- Jangan melakukan fetch publik untuk data yang sebenarnya bisa diambil dengan aman melalui Payload Local API di server.
- Jangan expose `PAYLOAD_SECRET`, `DATABASE_URL`, Blob token, atau secret lain ke variabel `NEXT_PUBLIC_*`.

### 10.4 Styling

- Gunakan Tailwind CSS dengan design tokens atau CSS variables untuk warna, spacing, typography, radius, dan container.
- Hindari hardcoded warna berbeda-beda yang melanggar token.
- Jangan menggunakan inline style untuk layout yang seharusnya ditangani design tokens kecuali nilainya benar-benar dinamis.
- Hindari `!important` sebagai jalan pintas.
- Pastikan focus state, hover, active, disabled, dan error state tersedia.

### 10.5 Rich text rendering

- Gunakan renderer resmi/kompatibel untuk struktur Lexical Payload.
- Jangan render rich text sebagai HTML mentah tanpa sanitasi.
- Pastikan heading, link, quote, list, image, caption, dan embed memiliki style yang konsisten.
- Terapkan kebijakan link eksternal dan keamanan rel yang sesuai.

---

## 11. Editorial UX dan content experience

### 11.1 Halaman Writings

Harus mendukung:

- Daftar tulisan terbaru.
- Featured writing bila dipilih editor.
- Filter kategori.
- Filter penulis.
- Pencarian sederhana berdasarkan judul, excerpt, dan konten bila performanya memadai.
- Pagination atau load-more yang memiliki URL/navigasi aksesibel.
- Empty state saat tidak ada tulisan.

Jangan menampilkan kategori atau tag kosong.

### 11.2 Detail tulisan

Tampilkan:

- Title.
- Excerpt bila tersedia.
- Author.
- Published date.
- Category dan tags bila ada.
- Cover image bila tersedia.
- Content.
- Reading time jika dihitung.
- Related writings bila ada data yang relevan.
- Share/copy link secara progresif.

Jangan mengarang biografi author atau tanggal publikasi.

### 11.3 Reading design

- Lebar konten dibatasi untuk keterbacaan.
- Body font size dan line-height nyaman pada mobile.
- Kontras teks cukup pada light maupun dark mode/section.
- Heading hierarchy benar (`h1` satu per halaman utama, lalu urutan heading logis).
- Reading progress bar harus memiliki aksesibilitas yang layak dan tidak menutupi konten.
- Daftar isi dapat dibangun otomatis dari heading untuk tulisan panjang; jangan memaksakan TOC pada tulisan pendek.
- Animasi di halaman artikel sangat minimal. Jangan menggunakan parallax berat di area body tulisan.

### 11.4 Tone of voice

- Bahasa Indonesia yang jernih, reflektif, cermat, dan tidak berlebihan.
- Pertahankan istilah Arab sesuai konteks.
- Hindari klaim bombastis, slogan generik, dan nada promosi berlebihan.
- Jangan mengubah substansi tulisan penulis ketika memformat konten.
- Jangan menulis atau menerbitkan tulisan atas nama penulis tanpa instruksi.

---

## 12. SEO, discoverability, dan sharing

MVP SEO mencakup:

- Metadata title dan description per halaman.
- Canonical URL.
- Open Graph dan social sharing image.
- `robots.txt` dan `sitemap.xml`.
- Slug yang stabil dan readable.
- Metadata artikel: headline, author, datePublished, dateModified bila tepat.
- Structured data `Organization`/`WebSite` dan `Article`/`BlogPosting` bila datanya benar.
- Alt text gambar informatif.
- Redirect untuk slug yang berubah bila diperlukan.

Jangan menambahkan schema jurnal, scholarly article, DOI, atau ISSN yang tidak relevan.

Search MVP dapat menggunakan pencarian database sederhana yang aman dan diindeks dengan tepat. Jangan menambahkan Elasticsearch/Meilisearch/Algolia sebelum jumlah konten atau kebutuhan pencarian membenarkannya.

Multilingual:

- Bahasa Indonesia adalah bahasa utama MVP.
- Siapkan kode dan content model agar dapat dikembangkan untuk English dan Arabic.
- Jangan mengaktifkan sistem localization lengkap atau membuat halaman terjemahan palsu sebelum konten terjemahan tersedia.
- Untuk teks Arab yang benar-benar muncul, gunakan `lang="ar"`, `dir="rtl"`, font yang sesuai, dan layout yang diuji.

---

## 13. Security, privacy, dan data integrity

### 13.1 Authentication

- CMS hanya untuk user internal yang dibuat Admin.
- Matikan public registration untuk CMS.
- Gunakan session/auth flow resmi Payload.
- Terapkan secure cookies dan konfigurasi production yang sesuai HTTPS.
- Gunakan password hashing/authentication yang disediakan Payload; jangan membuat sistem password sendiri.
- Sediakan prosedur penonaktifan akun ketika pengelola tidak lagi memiliki akses.

### 13.2 Authorization

- Setiap operasi create/read/update/delete harus mematuhi access control server-side.
- Draft hanya dapat dibaca oleh user internal yang berwenang.
- Public API/query hanya mengembalikan konten published dan field yang aman.
- Author tidak boleh mengubah konten penulis lain kecuali diberi permission.
- Hanya role berwenang yang dapat publish/unpublish.
- Cegah mass assignment dan privilege escalation.
- Uji permission dengan request/API langsung, bukan hanya UI.

### 13.3 File upload

- Validasi MIME type, ekstensi, dan ukuran file.
- Tolak file executable atau jenis file yang tidak dibutuhkan.
- Sanitasi nama file dan metadata.
- Pisahkan media publik dan dokumen privat bila kebutuhan privat muncul.
- Jangan mengekspos file internal lewat URL public.
- Jangan percaya `Content-Type` dari browser tanpa validasi server/provider.

### 13.4 Data handling

- Jangan commit `.env.local`, `.env.production`, token, private key, database credentials, atau backup yang berisi data pribadi.
- Sediakan `.env.example` tanpa nilai rahasia.
- Batasi data personal yang dikumpulkan.
- Jangan menambahkan tracking/analytics invasif tanpa keputusan pengguna.
- Jika contact form dibuat, gunakan validasi server, rate limiting, spam protection, dan jangan tampilkan alamat pribadi tanpa persetujuan.

---

## 14. Performance, accessibility, dan resilience

### 14.1 Performance

Target Core Web Vitals lapangan pada persentil ke-75:

- LCP ≤ 2.5 detik.
- INP ≤ 200 ms.
- CLS ≤ 0.1.

Target ini harus diukur; jangan mengklaim tercapai hanya berdasarkan build lokal.

Praktik:

- Gunakan `next/image` atau mekanisme image optimization yang sesuai.
- Sediakan ukuran/responsive source gambar.
- Jangan memuat video berat otomatis di hero mobile.
- Lazy-load media di bawah fold.
- Preload hanya font/asset kritis.
- Batasi font family dan weight.
- Dynamic import komponen animasi berat bila sesuai.
- Jangan memuat GSAP di halaman yang tidak membutuhkan animasi.
- Hindari layout shift saat gambar/font dimuat.
- Cache konten publik secara bijak dan revalidate setelah publish/update.

### 14.2 Accessibility

Target minimal: WCAG 2.2 AA sebagai pedoman desain dan pengujian.

- Semantic HTML.
- Keyboard navigation.
- Visible focus state.
- Accessible labels untuk form dan tombol.
- Kontras teks memadai.
- Alt text sesuai konteks.
- Jangan menyampaikan informasi hanya melalui warna/animasi.
- Hormati `prefers-reduced-motion`.
- Hindari autoplay audio/video.
- Pastikan menu, dialog, dan mobile navigation dapat dioperasikan dengan keyboard/screen reader.

### 14.3 Motion accessibility

Bila reduced motion aktif:

- Matikan parallax berbasis scroll yang tidak esensial.
- Hindari pinning dan gerakan spasial besar.
- Tampilkan konten secara langsung atau gunakan opacity sederhana.
- Preloader menjadi static/short fade.
- Semua konten tetap hadir dan tidak bergantung pada event animasi.

### 14.4 Resilience

- Sediakan `error.tsx`, `not-found.tsx`, dan offline fallback yang relevan.
- Jika PWA tidak didukung, website tetap berfungsi normal sebagai website.
- Jika animasi gagal, layout dan konten tetap utuh.
- Jika gambar gagal, tampilkan fallback yang rapi.
- Hindari ketergantungan pada satu asset eksternal untuk menampilkan konten utama.

---

## 15. Testing dan Definition of Done

Jangan menyatakan fitur selesai hanya karena tampil pada satu screenshot.

### 15.1 Pemeriksaan dasar setiap perubahan

Jalankan perintah yang tersedia dalam `package.json`, setidaknya:

- Lint.
- Type check.
- Unit tests yang relevan.
- Build production.

Jangan mengarang nama script. Periksa `package.json` terlebih dahulu.

### 15.2 E2E journeys MVP

Playwright minimal harus memeriksa:

1. Pengunjung dapat membuka homepage.
2. Navigasi publik berfungsi pada desktop dan mobile viewport.
3. Halaman About/Programs/Writings dapat dibuka.
4. Daftar tulisan hanya menampilkan tulisan published.
5. Detail tulisan menampilkan author, tanggal, kategori, dan konten dengan benar.
6. Draft tidak bisa dibuka oleh pengunjung tanpa autentikasi.
7. CMS admin dapat diakses oleh user berwenang.
8. Author tidak dapat mengakses atau mengubah konten yang bukan haknya jika pembatasan tersebut diterapkan.
9. Editor/Admin dapat membuat, menyunting, preview, dan menerbitkan tulisan.
10. Unggah media bekerja dan media tampil dengan benar.
11. PWA manifest valid dan service worker terdaftar sesuai implementasi.
12. Offline fallback berfungsi saat jaringan diputus.
13. Tidak ada private/admin response yang tersimpan pada cache publik.
14. Reduced-motion membuat halaman tetap nyaman dan konten tetap terlihat.
15. Tidak ada horizontal overflow pada ukuran mobile yang diuji.

### 15.3 Acceptance criteria visual

- Layout sesuai Hybrid Editorial.
- Warna dan tipografi memakai design tokens.
- Logo tidak terdistorsi.
- Entrance scene dapat dilewati dan tidak menghambat konten.
- Parallax memiliki kedalaman yang jelas tetapi tidak berlebihan.
- Scroll-triggered animation hanya aktif pada section yang ditentukan.
- Pada mobile, animasi lebih ringan dan teks tetap menjadi fokus.
- Pada reduced motion, animasi besar tidak dijalankan.
- Loading, empty, error, dan not-found state tersedia.

### 15.4 Definition of Done

Sebuah fitur hanya dianggap selesai apabila:

- Kebutuhan dan perilaku sesuai instruksi.
- Implementasi TypeScript lolos type check.
- Lint/build/test relevan lulus atau kegagalan dijelaskan.
- Tidak membocorkan draft, data internal, atau secret.
- Responsif pada ukuran layar yang relevan.
- Aksesibilitas dasar diperiksa.
- Tidak menyebabkan regresi pada fitur terkait.
- Dokumentasi diperbarui bila arsitektur atau cara penggunaan berubah.

---

## 16. Git, GitHub, dan deployment

### 16.1 Branching

Strategi sederhana:

- `main` — production-ready.
- `develop` — integrasi fitur sebelum production, bila alur tim memerlukannya.
- `feature/<short-name>` — pekerjaan per fitur.
- `fix/<short-name>` — perbaikan bug.

Gunakan Pull Request untuk perubahan yang menyentuh schema, auth, deployment, atau fitur penting. Jangan force-push branch bersama.

### 16.2 Commit

Gunakan pesan commit yang jelas, misalnya:

- `feat: add writings collection`
- `feat: build cinematic homepage hero`
- `fix: prevent public access to drafts`
- `style: refine mobile navigation`
- `docs: update deployment guide`

### 16.3 Environments

Pisahkan:

- Local development.
- Preview/staging.
- Production.

Setiap environment harus menggunakan environment variables dan database yang sesuai. **Jangan arahkan Preview atau local ke database Production.** Jangan menjalankan migration destructive pada database production tanpa backup dan persetujuan.

### 16.4 Deployment Vercel

- Hubungkan GitHub repository ke Vercel.
- PR/branch preview digunakan untuk review.
- `main` digunakan untuk production deployment setelah pemeriksaan.
- Konfigurasi environment variables secara terpisah untuk Preview dan Production.
- Pastikan `NEXT_PUBLIC_SITE_URL`/site URL sesuai environment.
- Jalankan migration dengan prosedur aman dan terdokumentasi.
- Pastikan storage adapter memakai token yang benar pada masing-masing environment.
- Verifikasi domain, HTTPS, PWA manifest, service worker, metadata, dan sitemap setelah deployment.

### 16.5 Environment variables

Buat `.env.example` dengan nama variabel yang dibutuhkan. Nama aktual harus mengikuti konfigurasi yang dibuat.

Variabel yang mungkin diperlukan:

```env
# Application
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Payload
PAYLOAD_SECRET=

# Database
DATABASE_URL=

# Vercel Blob / Payload storage adapter
BLOB_READ_WRITE_TOKEN=
```

Jangan menambahkan semua variabel ini jika integrasi terkait belum dipasang. Jangan pernah menaruh nilai secret ke `.env.example`.

---

## 17. Urutan implementasi end-to-end

Urutan berikut adalah urutan kerja teknis untuk membangun keseluruhan MVP dalam satu rangkaian implementasi. **Jangan berhenti di antara fase untuk meminta persetujuan pengguna.** Kerjakan secara berurutan, validasi tiap bagian, perbaiki error, lalu lanjutkan hingga seluruh scope MVP selesai. Pengguna akan melakukan review terhadap hasil terintegrasi setelahnya.

### Phase 0 — Discovery dan repository audit

- Periksa repo dan status Git.
- Pastikan apakah repository baru atau sudah berisi pekerjaan.
- Periksa versi Node dan package manager.
- Baca dokumentasi kompatibilitas Next.js/Payload.
- Konfirmasi aset logo/foto/font yang tersedia.
- Buat daftar keputusan yang masih terbuka.

### Phase 1 — Technical foundation

- Scaffold Next.js + Payload menggunakan template kompatibel.
- Konfigurasi TypeScript, lint, format, dan package manager.
- Konfigurasi PostgreSQL.
- Konfigurasi Payload admin dan auth.
- Buat role access control minimum.
- Konfigurasi media storage.
- Tambahkan `.env.example` dan `.gitignore` yang benar.
- Buat README setup lokal.

### Phase 2 — Brand system dan public shell

- Implementasi logo dan asset.
- Definisikan warna, typography, spacing, grid, dan breakpoints.
- Buat header, mobile nav, footer, button, link, dan layout primitive.
- Bangun kerangka homepage tanpa animasi kompleks terlebih dahulu.
- Uji responsive dan accessibility dasar.

### Phase 3 — Cinematic interaction

- Implementasi entrance scene.
- Implementasi hero layered parallax.
- Tambahkan reveal untuk section terpilih.
- Tambahkan scroll storytelling jika dibutuhkan.
- Implementasikan reduced motion dan mobile variants.
- Uji performa dan cleanup animation.

### Phase 4 — Content model dan Writings

- Buat `users`, `authors`, `posts`, `categories`, `tags`, `media`, `pages`, dan `programs` sesuai kebutuhan.
- Konfigurasi drafts dan access control.
- Buat CMS form yang nyaman untuk penulis.
- Buat listing Writings dan detail artikel.
- Implementasikan preview dan publish.
- Verifikasi draft tidak dapat diakses publik.

### Phase 5 — PWA dan SEO

- Tambahkan manifest dan icon set.
- Implementasikan service worker/offline fallback.
- Tentukan cache policy berdasarkan tipe route/data.
- Tambahkan metadata, Open Graph, sitemap, robots, dan structured data yang sesuai.
- Uji instalasi dan offline di perangkat/browser yang tersedia.

### Phase 6 — Hardening dan production

- Uji E2E seluruh perjalanan utama.
- Uji keamanan auth, RBAC, draft, upload, dan private data.
- Periksa Core Web Vitals dan aksesibilitas.
- Konfigurasi production database/storage.
- Jalankan migration secara aman.
- Deploy preview, review, lalu production.
- Dokumentasikan prosedur backup, restore, dan update konten.

### Fitur masa depan — jangan masukkan ke implementasi MVP tanpa permintaan baru

- Portal anggota/peserta program.
- Digital library.
- Online book reader.
- Multilingual penuh (Indonesia/English/Arabic).
- Event registration.
- Push notification.
- LMS.
- Search yang lebih canggih.

---

## 18. Hal yang belum diputuskan

Claude Code tidak boleh mengarang jawaban untuk hal-hal berikut. Gunakan placeholder yang jelas atau tanyakan ketika keputusan tersebut dibutuhkan.

- Domain resmi Madras Institute.
- Logo final dalam format SVG/vector dan variasi yang diizinkan.
- Warna HEX resmi hasil sampling aset asli.
- Font final dan lisensinya.
- Foto pengurus, kegiatan, dan aset dokumentasi.
- Kontak resmi dan tautan media sosial.
- Copy final untuk setiap halaman.
- Nama final menu publikasi (Writings, Tulisan, atau nama lain).
- Kategori dan tag awal.
- Siapa dari empat orang yang mendapat role Admin, Editor, dan Author.
- Apakah semua Author harus meminta review sebelum publish atau sebagian boleh publish langsung.
- Apakah halaman Activities diperlukan saat launch.
- Apakah member portal memiliki kebutuhan konkret saat ini.
- Pilihan plan dan anggaran Neon/Vercel/Blob.
- Kebijakan privasi dan syarat penggunaan bila data pengguna mulai dikumpulkan.

Jika sebuah keputusan tidak menghalangi implementasi, pilih default sederhana dan catat di `docs/DECISIONS.md`. **Jangan jadikan daftar ini sebagai alasan untuk menghentikan implementasi.** Placeholder atau konfigurasi yang dapat diganti lebih baik daripada menunggu jawaban untuk detail non-blocking.

---

## 19. Aturan komunikasi dan pelaporan Claude Code

Setelah setiap unit pekerjaan yang berarti:

1. Ringkas tujuan perubahan.
2. Sebutkan file/area yang berubah.
3. Jelaskan keputusan teknis yang penting.
4. Laporkan lint/typecheck/test/build yang benar-benar dijalankan.
5. Sebutkan hal yang belum diuji atau asumsi yang masih terbuka.
6. Sarankan satu langkah berikutnya yang konkret.

Jika pengguna meminta implementasi, jangan hanya memberi tutorial atau pseudocode. Lakukan perubahan langsung pada repository bila akses tersedia.

Jika diminta membangun fitur yang bertentangan dengan dokumen ini, jelaskan konflik dan ajukan opsi sebelum mengubah fondasi proyek.

---

## 20. Definisi keberhasilan Madras Institute website

Website ini berhasil bukan karena jumlah animasi atau kompleksitas teknologinya, melainkan karena:

- Pengunjung memahami siapa Madras dan apa yang diperjuangkannya.
- Identitas visualnya khas, elegan, dan konsisten dengan filosofi logo.
- Pengalaman desktop dan mobile sama-sama diperhatikan.
- Entrance scene, parallax, dan scroll-triggered animation terasa sinematik tetapi tidak mengganggu.
- Pengunjung dapat membaca tulisan dengan nyaman.
- Empat pengelola dapat menulis, mengedit, dan menerbitkan konten tanpa proses teknis yang merepotkan.
- Draft dan area internal terlindungi.
- Konten yang tampil akurat dan tidak melebih-lebihkan status Madras.
- Website cepat, dapat diakses, dan dapat dipasang sebagai PWA pada perangkat yang mendukung.
- Fondasi teknis dapat diperluas tanpa memaksa Madras membangun sistem besar terlalu dini.

> **Build for the institution Madras is today, while leaving room for the institution Madras aspires to become.**
