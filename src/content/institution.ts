/**
 * Konten kelembagaan resmi Madras Institute.
 *
 * Sumber: dokumen "PROFILE MADRAS INSTITUTE", "LATAR BELAKANG",
 * "Sebuah Esai Filosofis Untuk Madras Institute", dan "Penjelasan Logo"
 * yang diberikan tim. Rumusan dipertahankan sedekat mungkin dengan sumber.
 * Jangan menambah klaim (status hukum, jumlah anggota, mitra, program aktif)
 * tanpa konfirmasi tim.
 */

export const SITE_NAME = 'Madras Institute'

export const SITE_TAGLINE = 'Ruang belajar yang tidak mengenal kata selesai'

export const SITE_DESCRIPTION =
  'Madras Institute adalah ikhtiar keilmuan untuk merawat tradisi (ngaderes) dan mengkaji persoalan zaman (dirasah) — menjaga akar, sembari terus menumbuhkan cabang.'

export const MOTTO = {
  arabic: 'بالعلم نحيي الأمة',
  translation: 'Dengan ilmu kami menghidupkan umat.',
}

/** Tanggal yang tercantum pada dokumen identitas logo ("Since 17/11/2026"). */
export const SINCE_LABEL = 'Since 17/11/2026'

export const ABOUT_PARAGRAPHS = [
  'Madras Institute merupakan lembaga pendidikan Islam yang berkomitmen melahirkan thaifah mutafaqqihuna fid diin melalui tarbiyah dan ta’lim yang berlandaskan Al-Quran dan As-Sunnah. Kami meyakini bahwa kemajuan umat bertumpu pada lahirnya insan berilmu, berakhlak, dan mampu mengemban amanah dakwah dengan ikhlas, hikmah, dan integritas.',
  'Sebagai lembaga yang berorientasi pada pengembangan keilmuan Islam, Madras Institute membangun empat pilar utama sebagai fondasi pengabdian kepada umat, yaitu pendidikan, penelitian, kaderisasi ulama, dan publikasi ilmiah.',
  'Dengan semangat qiraah, ta’allum, dan tabligh, Madras Institute terus berupaya menjadi pusat pendidikan dan pengembangan ilmu yang melahirkan generasi pembelajar, peneliti, dan pewaris ilmu yang memberikan manfaat bagi umat, bangsa, dan peradaban Islam.',
]

export type Pillar = {
  numeral: string
  title: string
  arabic: string
  description: string
}

/** Empat pilar pengabdian — orientasi lembaga, bukan daftar layanan aktif. */
export const PILLARS: Pillar[] = [
  {
    numeral: 'I',
    title: 'Pendidikan',
    arabic: 'التعليم',
    description:
      'Proses pembelajaran yang sistematis untuk membentuk karakter, memperdalam pemahaman syariat, menguasai bahasa Arab, serta menumbuhkan kecintaan terhadap Al-Quran dan khazanah keilmuan Islam.',
  },
  {
    numeral: 'II',
    title: 'Penelitian',
    arabic: 'البحث العلمي',
    description:
      'Mendorong lahirnya tradisi ilmiah melalui kajian, riset, penulisan, tahqiq manuskrip, penerjemahan, dan pengembangan pemikiran Islam yang berlandaskan dalil serta metodologi ilmiah yang kokoh.',
  },
  {
    numeral: 'III',
    title: 'Kaderisasi Ulama',
    arabic: 'إعداد العلماء',
    description:
      'Berupaya mencetak generasi ulama, pendidik, peneliti, dan muballigh yang memiliki kedalaman ilmu, keluhuran akhlak, keluasan wawasan, serta kesiapan untuk membimbing umat dan menjawab tantangan zaman.',
  },
  {
    numeral: 'IV',
    title: 'Publikasi Ilmiah',
    arabic: 'النشر العلمي',
    description:
      'Menyebarluaskan khazanah keilmuan Islam melalui penerbitan buku, jurnal ilmiah, media digital, karya multimedia, dan berbagai sarana edukasi yang dapat diakses oleh masyarakat luas.',
  },
]

export const VISION = {
  arabic:
    'أن تكون مؤسسة رائدة في تنمية العلوم الإسلامية، متميزة في التعليم، والبحث العلمي، وإعداد العلماء، والنشر العلمي على هدي الكتاب والسنة؛ تحقيقا لقيام طائفة متفقهين في الدين.',
  text: 'Menjadi lembaga pengembangan ilmu Islam yang unggul dalam pendidikan, penelitian, kaderisasi ulama, dan publikasi ilmiah berdasarkan Al-Quran dan As-Sunnah demi terwujudnya thaifah mutafaqqihuna fid diin.',
}

export const MISSIONS = [
  {
    title: 'Pendidikan',
    arabic:
      'تقديم تعليم إسلامي منهجي، قائم على القرآن الكريم، والسنة النبوية، والتراث الإسلامي؛ لبناء شخصية سليمة العقيدة، صحيحة العبادة، راقية المعاملة.',
    text: 'Menyelenggarakan pendidikan Islam yang sistematis, berbasis Al-Quran, As-Sunnah, dan turats untuk membentuk pribadi yang salimatul aqidah, shahihatul ibadah, dan raqiyatul muamalah.',
  },
  {
    title: 'Penelitian',
    arabic:
      'تنمية ثقافة البحث العلمي، والدراسات الأكاديمية، وتحقيق التراث، والترجمة، وتطوير الخزانة العلمية الإسلامية؛ إسهاما في نهضة المعرفة وتقدم العلوم.',
    text: 'Mengembangkan tradisi penelitian, kajian ilmiah, tahqiq, penerjemahan, dan pengembangan khazanah keilmuan Islam sebagai kontribusi bagi kemajuan ilmu pengetahuan.',
  },
  {
    title: 'Kaderisasi Ulama',
    arabic:
      'إعداد العلماء، والمربين، والباحثين، والمبلغين، إعدادا علميا وتربويا؛ ليكونوا راسخي العلم، ذوي نزاهة أخلاقية، وكفاءة قيادية، واستعداد لخدمة الأمة.',
    text: 'Mempersiapkan kader ulama, pendidik, peneliti, dan muballigh yang memiliki kedalaman ilmu, integritas moral, kemampuan kepemimpinan, serta kesiapan mengabdi kepada umat.',
  },
  {
    title: 'Publikasi',
    arabic:
      'نشر العلم من خلال إصدار الكتب، والمجلات العلمية، والوسائط الرقمية، والإنتاج العلمي الرصين، بما يحقق الجودة، وسهولة الوصول، وتعظيم النفع للمجتمع.',
    text: 'Menyebarluaskan ilmu melalui penerbitan buku, jurnal, media digital, dan karya ilmiah yang berkualitas, mudah diakses, dan bermanfaat bagi masyarakat.',
  },
]

export const CORE_VALUES = [
  { arabic: 'الإخلاص', name: 'Al-Ikhlas', meaning: 'Keikhlasan' },
  { arabic: 'الأمانة العلمية', name: "Al-Amanah al-'Ilmiyyah", meaning: 'Integritas Ilmiah' },
  { arabic: 'الإتقان', name: 'Al-Itqan', meaning: 'Profesionalisme' },
  { arabic: 'التحقيق', name: 'At-Tahqiq', meaning: 'Ketelitian Ilmiah' },
  { arabic: 'الخدمة', name: 'Al-Khidmah', meaning: 'Khidmat kepada Umat' },
]

/** Struktur kepengurusan sesuai dokumen profil. */
export const TEAM = [
  { role: 'Executive Director', name: 'Rifqy Fathin Al-Bukhariy' },
  { role: 'Academic Development', name: 'Rabbani Abdurrahman' },
  { role: 'Media & Communication', name: 'Yusran Mafazan' },
  { role: 'Publication & Publishing', name: 'Matahari Dhia Alwafy' },
]

/** Ringkasan esai filosofis — dipakai di beranda & halaman Tentang. */
export const NAME_PHILOSOPHY = {
  statement:
    'Madras berakar dari kata darasa: belajar yang menuntut ketekunan — dibaca, diulang, ditelaah, hingga kitab-kitab lusuh karena sering dikaji.',
  why: [
    'Dalam penggunaan sehari-hari kita lebih akrab dengan madrasah, lembaga pendidikan formal dengan batas ruang, jenjang, dan masa belajar tertentu. Kami justru memilih Madras, tanpa akhiran ta marbuthah.',
    'Dalam morfologi Arab, madras dapat dibaca sebagai isim zaman, isim makan, dan mashdar mimi — ketiganya berakar dari darasa. Al-Mu’jam Al-Wasith menjelaskannya sebagai al-maudhi’u yudrasu fihi: tempat untuk mengkaji atau mempelajari sesuatu.',
    'Belajar tidak mengenal batas ruang dan waktu. Madras Institute diharapkan menjadi ruang belajar yang tidak mengenal kata selesai — bahkan setelah masa pendidikan formal di pesantren usai.',
  ],
  ngaderes:
    'Merawat tradisi keilmuan klasik yang diwariskan para ulama: membaca, mengkaji, dan menelaah kembali khazanah keilmuan yang telah diwariskan.',
  dirasah:
    'Penelitian, pengkajian, dan pembacaan kritis terhadap berbagai persoalan kontemporer, agar khazanah keilmuan Islam tetap mampu menjawab tantangan zaman.',
  position:
    'Di antara warisan dan pembaruan, Madras Institute ingin mengambil posisi: menjaga akar, sembari terus menumbuhkan cabang.',
  positionReason:
    'Sebab, tradisi yang tidak pernah dikembangkan berisiko menjadi kenangan, sementara pembaruan yang tercerabut dari akar hanya akan kehilangan arah.',
}

/** Tiga pendekatan kajian dari dokumen Latar Belakang. */
export const APPROACHES = [
  {
    term: 'Dirāsah naṣṣiyyah',
    label: 'Kajian tekstual',
    description: 'Menggali kandungan teks wahyu (fahm al-naṣṣ) dengan perangkat keilmuan yang memadai.',
  },
  {
    term: 'Dirāsah siyāqiyyah',
    label: 'Kajian kontekstual',
    description:
      'Menelaah konteks pewahyuan, struktur kebahasaan, dan hubungan antarayat agar teks tidak dilepaskan dari konteksnya.',
  },
  {
    term: 'Dirāsah wāqi‘iyyah',
    label: 'Kajian realitas',
    description:
      'Membaca realitas secara kritis (fahm al-wāqi’) agar petunjuk wahyu dapat diaktualisasikan secara tepat dan bertanggung jawab.',
  },
]

export const BACKGROUND_SUMMARY = [
  'Universalitas dan relevansi Al-Quran tidak dengan sendirinya terwujud dalam kehidupan manusia. Keduanya menuntut proses pemahaman, pengkajian, penelitian, dan aktualisasi yang dilakukan secara bertanggung jawab melalui perangkat keilmuan yang memadai.',
  'Madras lahir sebagai wadah intelektual yang berorientasi pada pengkajian mendalam terhadap ilmu dan khazanah Islam, penelitian terhadap ayat-ayat Al-Quran, serta pengembangan pemikiran keislaman dalam merespons persoalan kontemporer — ruang bertemunya tradisi keilmuan Islam dengan dinamika kehidupan modern.',
  'Komunitas ini berupaya membangun budaya intelektual yang terbuka terhadap perbedaan pandangan, tetapi tetap memiliki keteguhan metodologis: menghidupkan semangat al-baḥth ‘an al-ḥaqq, al-inṣāf fī al-baḥth, dan al-amānah fī al-naẓar wa al-istidlāl.',
]

/** Makna logo dari dokumen "Penjelasan Logo". */
export const LOGO_MEANINGS = [
  {
    part: 'Titik di puncak',
    meaning:
      'Titik tinta yang memancarkan cahaya: hidayah dan pencerahan yang lahir dari proses menuntut ilmu.',
  },
  {
    part: 'Mata pena tegak',
    meaning:
      'Keteguhan prinsip (istiqamah), integritas moral, dan kepemimpinan ulama pewaris para nabi (waratsatul anbiya).',
  },
  {
    part: 'Buku terbuka',
    meaning:
      'Keterbukaan hati dan akal terhadap Al-Quran, As-Sunnah, serta khazanah warisan intelektual Islam (at-turats).',
  },
  {
    part: 'Halaman yang mengembang',
    meaning:
      'Transformasi jiwa melalui literasi, kajian mendalam, penguasaan bahasa Arab, dan penggalian hukum Islam yang sistematis.',
  },
  {
    part: 'Fondasi geometris',
    meaning:
      'Empat pilar pengabdian — Pendidikan, Penelitian, Kaderisasi Ulama, dan Publikasi Ilmiah — dengan garis presisi yang mencerminkan itqan.',
  },
]

export const BRAND_COLORS = [
  {
    name: 'Deep Navy Blue',
    hex: '#06325C',
    meaning:
      'Kebijaksanaan (hikmah), wibawa intelektual, integritas ilmiah, dan kedalaman samudra ilmu pengetahuan.',
  },
  {
    name: 'Warm Gold',
    hex: '#BB9436',
    meaning:
      'Kemuliaan akhlak, warisan keemasan peradaban Islam, kemurnian niat, dan kebermanfaatan yang abadi.',
  },
]

/** Slug halaman CMS berisi teks lengkap dokumen resmi (diisi oleh `pnpm seed`). */
export const ESSAY_PAGE_SLUG = 'nama-madras'
export const BACKGROUND_PAGE_SLUG = 'latar-belakang'
