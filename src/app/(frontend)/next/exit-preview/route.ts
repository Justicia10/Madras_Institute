import { draftMode } from 'next/headers'
import { NextResponse } from 'next/server'

import { safeInternalPath } from '@/lib/urls'

/** Keluar dari mode pratinjau (POST dari banner pratinjau). */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null)
  const path = safeInternalPath(form?.get('path'), '/')
  const draft = await draftMode()
  draft.disable()
  return NextResponse.redirect(new URL(path, request.url), 303)
}
