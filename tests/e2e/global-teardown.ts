import { rmSync } from 'node:fs'

import { CREDENTIALS_FILE } from './fixtures'

/** Hapus file kredensial uji. Data di database e2e dibiarkan untuk inspeksi. */
export default async function globalTeardown() {
  rmSync(CREDENTIALS_FILE, { force: true })
}
