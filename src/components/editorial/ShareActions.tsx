'use client'

import { useState } from 'react'

/** Bagikan / salin tautan secara progresif (Web Share API bila tersedia). */
export function ShareActions({ title, url }: { title: string; url: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle')

  const share = async () => {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({ title, url })
        return
      } catch (error) {
        if ((error as DOMException)?.name === 'AbortError') return
      }
    }
    await copy()
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('copied')
    } catch {
      setStatus('error')
    }
    window.setTimeout(() => setStatus('idle'), 2500)
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={share} className="btn btn-ink">
        Bagikan tulisan
      </button>
      <button type="button" onClick={copy} className="btn btn-outline">
        Salin tautan
      </button>
      <p role="status" aria-live="polite" className="text-sm text-ink-soft">
        {status === 'copied' && 'Tautan disalin.'}
        {status === 'error' && 'Tidak dapat menyalin otomatis — salin dari bilah alamat.'}
      </p>
    </div>
  )
}
