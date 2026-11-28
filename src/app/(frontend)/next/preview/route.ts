import config from '@payload-config'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { safeInternalPath } from '@/lib/urls'

/**
 * Masuk mode pratinjau dari tombol "Preview" di CMS. Hanya user CMS aktif
 * (diverifikasi via cookie sesi Payload) yang dapat mengaktifkannya.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const path = safeInternalPath(searchParams.get('path'), '')
  if (!path) return new Response('Parameter path tidak valid.', { status: 400 })

  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user || (user as { active?: boolean }).active === false) {
    return new Response('Silakan masuk ke CMS terlebih dahulu.', { status: 403 })
  }

  const draft = await draftMode()
  draft.enable()
  redirect(path)
}
