/**
 * Seed data awal Madras Institute — idempoten (aman dijalankan berulang).
 *
 * Yang diisi HANYA konten bersumber dokumen resmi tim:
 * - 4 program unggulan (rumusan profil lembaga)
 * - halaman "nama-madras" (esai filosofis) & "latar-belakang"
 * - kategori awal (contoh dari CLAUDE.md, dapat diubah/dihapus di CMS)
 * - kontak WhatsApp resmi di Pengaturan situs (bila masih kosong)
 * - admin pertama, hanya bila SEED_ADMIN_EMAIL & SEED_ADMIN_PASSWORD diisi
 *
 * TIDAK membuat tulisan, penulis, atau kegiatan fiktif.
 *
 * Jalankan: pnpm seed
 */
import 'dotenv/config'

import config from '@payload-config'
import { getPayload } from 'payload'

import { BACKGROUND_PAGE_SLUG, ESSAY_PAGE_SLUG } from '../src/content/institution'
import { textToLexical } from '../src/lib/lexical-builder'
import { BACKGROUND_SUMMARY, BACKGROUND_TEXT, BACKGROUND_TITLE } from './seed-data/background'
import { ESSAY_SUMMARY, ESSAY_TEXT, ESSAY_TITLE } from './seed-data/essay'

const PROGRAMS = [
  {
    slug: 'idad-al-ulama',
    title: 'I’dad al-‘Ulama',
    order: 1,
    summary:
      'Program kaderisasi ulama yang berfokus pada pembinaan calon ulama, pendidik, peneliti, dan muballigh melalui pendidikan syar’iy yang mendalam, pembinaan karakter, penguasaan bahasa Arab, metodologi penelitian, serta penguatan kemampuan dakwah dan kepemimpinan.',
    focus: ['Pendidikan syar’iy', 'Pembinaan karakter', 'Bahasa Arab', 'Metodologi penelitian', 'Dakwah & kepemimpinan'],
  },
  {
    slug: 'arabic-studies',
    title: 'Arabic Studies',
    order: 2,
    summary:
      'Program pengembangan kompetensi bahasa Arab yang mencakup keterampilan mendengar, berbicara, membaca, dan menulis, serta pendalaman ilmu-ilmu bahasa seperti nahwu, sharaf, balaghah, dan kajian turats. Program ini bertujuan menjadikan bahasa Arab sebagai instrumen utama dalam memahami khazanah keilmuan Islam.',
    focus: ['Istima’, kalam, qira’ah, kitabah', 'Nahwu & sharaf', 'Balaghah', 'Kajian turats'],
  },
  {
    slug: 'islamic-research',
    title: 'Islamic Research',
    order: 3,
    summary:
      'Program penelitian dan pengembangan ilmu Islam yang mendorong lahirnya budaya akademik melalui riset, penulisan ilmiah, tahqiq manuskrip, penerjemahan, serta kajian multidisipliner yang berlandaskan Al-Quran, As-Sunnah, dan metodologi ilmiah yang kokoh.',
    focus: ['Riset', 'Penulisan ilmiah', 'Tahqiq manuskrip', 'Penerjemahan', 'Kajian multidisipliner'],
  },
  {
    slug: 'madras-publishing',
    title: 'Madras Publishing',
    order: 4,
    summary:
      'Unit publikasi dan penerbitan Madras Institute yang berfungsi sebagai media diseminasi ilmu melalui penerbitan buku dan majalah, website, jurnal ilmiah, modul pembelajaran, media digital, serta berbagai karya edukatif yang berkualitas guna memperluas akses masyarakat terhadap khazanah keilmuan Islam.',
    focus: ['Buku & majalah', 'Website & media digital', 'Modul pembelajaran', 'Karya edukatif'],
  },
]

/** Kanal kontak resmi yang sudah dikonfirmasi pemilik proyek. */
const WHATSAPP = { number: '0896-0885-6721', url: 'https://wa.me/6289608856721' }

const CATEGORIES = ['Esai', 'Refleksi', 'Pemikiran', 'Literasi', 'Opini', 'Catatan']

async function main() {
  const payload = await getPayload({ config })
  const context = { disableRevalidate: true }
  const log = (msg: string) => payload.logger.info(`[seed] ${msg}`)

  // Admin pertama (opsional)
  const { totalDocs: userCount } = await payload.count({ collection: 'users' })
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (userCount === 0 && email && password) {
    await payload.create({
      collection: 'users',
      data: { name: 'Admin Madras', email, password, role: 'admin', active: true },
      context,
    })
    log(`Admin pertama dibuat: ${email}`)
  } else if (userCount === 0) {
    log('Belum ada akun. Buat admin pertama di /admin (layar "Create first user").')
  }

  for (const name of CATEGORIES) {
    const exists = await payload.find({ collection: 'categories', where: { name: { equals: name } }, limit: 1 })
    if (exists.totalDocs === 0) {
      await payload.create({ collection: 'categories', data: { name, slug: '' }, context })
      log(`Kategori: ${name}`)
    }
  }

  for (const program of PROGRAMS) {
    const exists = await payload.find({
      collection: 'programs',
      where: { slug: { equals: program.slug } },
      limit: 1,
      draft: true,
    })
    if (exists.totalDocs === 0) {
      await payload.create({
        collection: 'programs',
        data: {
          title: program.title,
          slug: program.slug,
          order: program.order,
          summary: program.summary,
          focus: program.focus.map((item) => ({ item })),
          _status: 'published',
        },
        context,
      })
      log(`Program: ${program.title}`)
    }
  }

  const pages = [
    {
      slug: ESSAY_PAGE_SLUG,
      title: ESSAY_TITLE,
      kicker: 'Esai filosofis Madras Institute',
      summary: ESSAY_SUMMARY,
      content: textToLexical(ESSAY_TEXT),
    },
    {
      slug: BACKGROUND_PAGE_SLUG,
      title: BACKGROUND_TITLE,
      kicker: 'Landasan pemikiran',
      summary: BACKGROUND_SUMMARY,
      content: textToLexical(BACKGROUND_TEXT),
    },
  ]
  for (const page of pages) {
    const exists = await payload.find({ collection: 'pages', where: { slug: { equals: page.slug } }, limit: 1, draft: true })
    if (exists.totalDocs === 0) {
      await payload.create({
        collection: 'pages',
        // Struktur Lexical dibangun oleh textToLexical dan sesuai skema editor.
        data: { ...page, content: page.content as never, _status: 'published' },
        context,
      })
      log(`Halaman: /${page.slug}`)
    }
  }

  // Kontak resmi: hanya diisi bila belum ada media sosial yang tercatat.
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  if (!settings.socialLinks || settings.socialLinks.length === 0) {
    await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        socialLinks: [{ platform: 'whatsapp', label: `WhatsApp ${WHATSAPP.number}`, url: WHATSAPP.url }],
      },
      context,
    })
    log(`Kontak WhatsApp: ${WHATSAPP.number}`)
  }

  log('Selesai.')
  process.exit(0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
