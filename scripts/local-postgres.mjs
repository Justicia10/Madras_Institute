/**
 * PostgreSQL lokal opsional untuk development, memakai binary PostgreSQL yang
 * sudah terpasang (initdb/pg_ctl di PATH). Data disimpan di ./.local/pgdata
 * (diabaikan git), port 54329, auth "trust" hanya untuk localhost.
 *
 *   node scripts/local-postgres.mjs start
 *   node scripts/local-postgres.mjs stop
 *
 * DATABASE_URL lokal: postgres://postgres@localhost:54329/madras
 * Alternatif: gunakan Neon (branch development) — lihat docs/DEPLOYMENT.md.
 */
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import path from 'node:path'

const PORT = '54329'
const dataDir = path.resolve('.local', 'pgdata')
const logFile = path.resolve('.local', 'postgres.log')
const cmd = process.argv[2]

const run = (bin, args) => execFileSync(bin, args, { stdio: 'inherit' })

if (cmd === 'start') {
  if (!existsSync(dataDir)) {
    mkdirSync(path.dirname(dataDir), { recursive: true })
    run('initdb', ['-D', dataDir, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C'])
  }
  // pg_ctl dijalankan terlepas agar terminal tidak tertahan.
  const child = spawn('pg_ctl', ['-D', dataDir, '-o', `-p ${PORT} -c listen_addresses=localhost`, '-l', logFile, 'start'], {
    detached: true,
    stdio: 'ignore',
  })
  child.unref()
  // Tunggu server siap, lalu pastikan database tersedia.
  let ready = false
  for (let i = 0; i < 30 && !ready; i++) {
    try {
      execFileSync('pg_isready', ['-h', 'localhost', '-p', PORT], { stdio: 'ignore' })
      ready = true
    } catch {
      await new Promise((r) => setTimeout(r, 500))
    }
  }
  if (!ready) {
    console.error('PostgreSQL tidak merespons. Lihat', logFile)
    process.exit(1)
  }
  for (const db of ['madras', 'madras_test']) {
    try {
      execFileSync('psql', ['-h', 'localhost', '-p', PORT, '-U', 'postgres', '-c', `create database ${db}`], { stdio: 'ignore' })
      console.log(`Database ${db} dibuat.`)
    } catch {
      // sudah ada
    }
  }
  console.log(`PostgreSQL lokal aktif di port ${PORT}.`)
} else if (cmd === 'stop') {
  run('pg_ctl', ['-D', dataDir, 'stop'])
} else {
  console.log('Pemakaian: node scripts/local-postgres.mjs <start|stop>')
  process.exit(1)
}
