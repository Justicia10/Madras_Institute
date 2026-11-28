'use client'

import { useEffect, useRef } from 'react'

/**
 * Indikator progres membaca yang tipis di bawah header. Memakai transform
 * (tanpa re-render React per scroll) agar tidak membebani INP.
 */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const barRef = useRef<HTMLDivElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const target = document.getElementById(targetId)
    const bar = barRef.current
    const wrap = wrapRef.current
    if (!target || !bar || !wrap) return
    let frame = 0
    let lastStep = -1
    const update = () => {
      frame = 0
      const rect = target.getBoundingClientRect()
      const total = rect.height - window.innerHeight
      const progress = total <= 0 ? 1 : Math.min(1, Math.max(0, -rect.top / total))
      bar.style.transform = `scaleX(${progress})`
      const step = Math.round(progress * 10) * 10
      if (step !== lastStep) {
        lastStep = step
        wrap.setAttribute('aria-valuenow', String(step))
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [targetId])

  return (
    <div
      ref={wrapRef}
      role="progressbar"
      aria-label="Progres membaca"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      className="no-print fixed inset-x-0 top-[var(--header-h)] z-40 h-[3px] bg-transparent"
    >
      <div ref={barRef} className="h-full origin-left scale-x-0 bg-gold" />
    </div>
  )
}
