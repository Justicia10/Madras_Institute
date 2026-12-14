'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { type GsapModules, INTRO_DONE_EVENT, isIntroPlaying, loadGsap } from './gsap'
import type { WritingScene } from './intro3d/scene'
import { PEN_TIP, WritingHand } from './WritingHand'

/**
 * Baris tulisan (Arab, kanan → kiri). Semua dari dokumen resmi Madras:
 * akar kata darasa, empat pilar, lima nilai inti, dan motto (baris terakhir,
 * tujuan "kamera" sebelum beranda tampil).
 */
const LINES = [
  { text: 'دَرَسَ', big: false },
  { text: 'التعليم · البحث العلمي', big: false },
  { text: 'إعداد العلماء · النشر العلمي', big: false },
  { text: 'الإخلاص · الأمانة العلمية · الإتقان', big: false },
  { text: 'التحقيق · الخدمة', big: false },
  { text: 'بالعلم نحيي الأمة', big: true },
]

const HOLD_SECONDS = 2.6 // waktu tahan dari kosong sampai penuh
const DECAY_SECONDS = 1.6 // waktu turun dari penuh sampai kosong saat dilepas
const IDLE_TARGET = 1 / LINES.length // tanpa ditekan: baris pertama ditulis perlahan
const GAUGE_BARS = 6

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** WebGL tersedia & pengguna tidak meminta hemat data → pakai adegan 3D. */
function canUse3D(): boolean {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  if (conn?.saveData) return false
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** Memuat adegan 3D (three.js + model tangan) secara dinamis; gagal → null. */
async function create3D(canvas: HTMLCanvasElement): Promise<WritingScene | null> {
  const lowPower =
    window.matchMedia('(max-width: 767px)').matches || (navigator.hardwareConcurrency ?? 8) <= 4
  const font =
    getComputedStyle(document.documentElement).getPropertyValue('--font-amiri').trim() || 'serif'
  await document.fonts.load(`64px ${font}`, 'بالعلم').catch(() => undefined)
  const { createWritingScene } = await import('./intro3d/scene')
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000))
  return Promise.race([
    createWritingScene(canvas, { lines: LINES, arabicFont: font, lowPower }),
    timeout,
  ])
}

/**
 * Entrance scene interaktif "tekan & tahan": tangan menulis di halaman kitab
 * (2.5D). Menahan klik/sentuh/Spasi/Enter membuat tulisan makin banyak; saat
 * penuh, kamera menyelam ke motto lalu beranda tampil. Tetap dapat dilewati,
 * tampil sekali per sesi, dan tidak diputar untuk reduced-motion (lihat layout).
 */
export function IntroScene() {
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const deskRef = useRef<HTMLDivElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const handRef = useRef<HTMLDivElement>(null)
  const holdRef = useRef<HTMLButtonElement>(null)
  const lineRefs = useRef<Array<HTMLParagraphElement | null>>([])
  const barRefs = useRef<Array<HTMLSpanElement | null>>([])
  const percentRef = useRef<HTMLSpanElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<WritingScene | null>(null)

  const gsapRef = useRef<GsapModules['gsap'] | null>(null)
  const holdingRef = useRef(false)
  const progressRef = useRef(0)
  const finishingRef = useRef(false)
  const doneRef = useRef(false)
  const [holding, setHolding] = useState(false)
  // 'loading' → menyiapkan adegan; '3d' → three.js; '2d' → ilustrasi SVG (cadangan).
  const [mode, setMode] = useState<'loading' | '3d' | '2d'>('loading')

  const finish = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    try {
      sessionStorage.setItem('madras:intro', '1')
    } catch {
      // sessionStorage bisa diblokir; abaikan.
    }
    document.documentElement.removeAttribute('data-intro')
    window.dispatchEvent(new Event(INTRO_DONE_EVENT))
  }, [])

  const skip = useCallback(() => {
    const root = rootRef.current
    const gsap = gsapRef.current
    finishingRef.current = true
    if (!root || !gsap) return finish()
    gsap.to(root, { autoAlpha: 0, duration: 0.35, ease: 'power2.out', onComplete: finish })
  }, [finish])

  const setHold = useCallback((value: boolean) => {
    if (finishingRef.current) return
    holdingRef.current = value
    setHolding(value)
  }, [])

  useEffect(() => {
    if (!isIntroPlaying()) return
    const root = rootRef.current
    if (!root) return finish()
    // Menandai JS aktif: pengaman CSS (auto-hilang 6 dtk) dimatikan karena
    // intro ini menunggu interaksi pengunjung.
    root.setAttribute('data-ready', '')
    holdRef.current?.focus({ preventScroll: true })

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return skip()
      if ((e.key === ' ' || e.key === 'Enter') && document.activeElement === holdRef.current) {
        e.preventDefault()
        if (!e.repeat) setHold(true)
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') setHold(false)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    let cancelled = false
    let cleanupExtra: (() => void) | null = null
    let tick: (() => void) | null = null
    let ctx: gsap.Context | null = null

    loadGsap().then(async ({ gsap }) => {
      if (cancelled) return
      gsapRef.current = gsap
      let scene: WritingScene | null = null
      if (canUse3D() && canvasRef.current) {
        scene = await create3D(canvasRef.current).catch(() => null)
      }
      if (cancelled) {
        scene?.dispose()
        return
      }
      sceneRef.current = scene
      setMode(scene ? '3d' : '2d')
      const stage = stageRef.current!
      const desk = deskRef.current!
      const page = pageRef.current!
      const hand = handRef.current!
      const lines = lineRefs.current.filter((l): l is HTMLParagraphElement => Boolean(l))
      const finalLine = lines[lines.length - 1]

      ctx = gsap.context(() => {
        gsap.from('[data-intro-ui]', { autoAlpha: 0, duration: 0.8, delay: 0.3 })
        if (scene) {
          gsap.from(canvasRef.current, { autoAlpha: 0, duration: 1.2, ease: 'power2.out' })
          return
        }
        // Masuk: meja naik dari bawah, tangan turun ke halaman.
        gsap.from(desk, { yPercent: 18, autoAlpha: 0, duration: 1.1, ease: 'expo.out' })
        gsap.from(hand.firstElementChild, {
          y: -60,
          autoAlpha: 0,
          duration: 1,
          delay: 0.35,
          ease: 'power3.out',
        })
      }, root)

      // Kemiringan halus mengikuti pointer → kesan kedalaman 3D.
      const tiltX = gsap.quickTo(desk, 'rotationY', { duration: 0.8, ease: 'power3.out' })
      const tiltY = gsap.quickTo(stage, 'y', { duration: 0.8, ease: 'power3.out' })
      const onMove = (e: PointerEvent) => {
        if (finishingRef.current) return
        const nx = e.clientX / window.innerWidth - 0.5
        const ny = e.clientY / window.innerHeight - 0.5
        if (scene) return scene.setPointer(nx, ny)
        tiltX(nx * 8)
        tiltY(ny * -14)
      }
      window.addEventListener('pointermove', onMove)
      const onResize = () => scene?.resize()
      window.addEventListener('resize', onResize)

      const updateGauge = (p: number) => {
        const filled = Math.round(p * GAUGE_BARS)
        barRefs.current.forEach((bar, i) => {
          if (bar) bar.dataset.on = String(GAUGE_BARS - 1 - i < filled)
        })
        if (percentRef.current) percentRef.current.textContent = `${Math.round(p * 100)}%`
      }

      const render = (p: number, holdingNow: boolean, time: number) => {
        // Progres tiap baris: baris ke-i terisi pada rentang [i/N, (i+1)/N].
        let active = 0
        lines.forEach((line, i) => {
          const r = clamp01(p * lines.length - i)
          line.style.clipPath = `inset(0 0 0 ${(1 - r) * 100}%)`
          if (r > 0) active = i
        })
        const line = lines[active]
        const r = clamp01(p * lines.length - active)
        // Ujung pena mengikuti tepi kiri tulisan yang sedang terisi (RTL).
        const x = line.offsetLeft + (1 - r) * line.offsetWidth
        const y = line.offsetTop + line.offsetHeight * 0.75
        // Gerak menulis: kecil saat santai, cepat & bergetar saat ditahan.
        const speed = holdingNow ? 38 : 9
        const amp = holdingNow ? 5 : 2
        const wobbleX = Math.sin(time * speed) * amp
        const wobbleY = Math.cos(time * speed * 1.3) * amp * 0.7
        hand.style.transform = `translate3d(${x - PEN_TIP.x + wobbleX}px, ${y - PEN_TIP.y + wobbleY}px, 0) rotateX(-10deg) translateZ(24px) rotateZ(${holdingNow ? Math.sin(time * 31) * 1.5 : 0}deg)`

        updateGauge(p)
      }

      const dive = () => {
        finishingRef.current = true
        holdingRef.current = false
        setHolding(false)
        if (scene) {
          gsap.to('[data-intro-ui]', { autoAlpha: 0, duration: 0.3 })
          scene
            .dive()
            .then(() =>
              gsap.to(root, {
                autoAlpha: 0,
                duration: 0.45,
                ease: 'power2.out',
                onComplete: finish,
              }),
            )
          return
        }
        const tl = gsap.timeline({ onComplete: finish })
        // 1) Tangan terangkat, kamera tegak di atas halaman.
        tl.to(hand, { y: '-=160', autoAlpha: 0, duration: 0.55, ease: 'power2.in' })
          .to(desk, { rotationX: 0, rotationY: 0, duration: 0.8, ease: 'power3.inOut' }, 0.1)
          .to(stage, { y: 0, duration: 0.8, ease: 'power3.inOut' }, 0.1)
          .to('[data-intro-ui]', { autoAlpha: 0, duration: 0.3 }, 0)
          .to(
            finalLine,
            { color: '#e2c98a', textShadow: '0 0 24px rgba(214,189,127,.65)', duration: 0.5 },
            0.5,
          )
          // 2) Kamera menyelam ke motto.
          .add(() => {
            const sr = stage.getBoundingClientRect()
            const fr = finalLine.getBoundingClientRect()
            gsap.set(stage, {
              transformOrigin: `${fr.left + fr.width / 2 - sr.left}px ${fr.top + fr.height / 2 - sr.top}px`,
            })
          }, 0.95)
          .to(stage, { scale: 9, duration: 1.05, ease: 'expo.in' }, 0.95)
          .to(page, { filter: 'blur(2px)', duration: 0.5 }, 1.45)
          // 3) Tirai terbuka ke beranda.
          .to(root, { autoAlpha: 0, duration: 0.45, ease: 'power2.out' }, 1.85)
      }

      // Progres berbasis waktu nyata (bukan jumlah frame): perangkat lambat tetap
      // penuh dalam ±${HOLD_SECONDS} dtk. Lonjakan frame dibatasi 0,5 dtk.
      let last = performance.now()
      tick = () => {
        if (finishingRef.current) return
        const now = performance.now()
        const dt = Math.min(0.5, (now - last) / 1000)
        last = now
        let p = progressRef.current
        if (holdingRef.current) p += dt / HOLD_SECONDS
        else if (p > IDLE_TARGET) p -= dt / DECAY_SECONDS
        else p = Math.min(IDLE_TARGET, p + dt / 6)
        p = clamp01(p)
        progressRef.current = p
        if (scene) {
          scene.render(p, holdingRef.current, gsap.ticker.time)
          updateGauge(p)
        } else render(p, holdingRef.current, gsap.ticker.time)
        if (p >= 1) dive()
      }
      gsap.ticker.add(tick)

      cleanupExtra = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('resize', onResize)
      }
    }, finish)

    return () => {
      cancelled = true
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      cleanupExtra?.()
      if (tick) gsapRef.current?.ticker.remove(tick)
      ctx?.revert()
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [finish, skip, setHold])

  return (
    <div
      ref={rootRef}
      className="intro-scene fixed inset-0 z-[90] select-none flex-col items-center justify-center overflow-hidden bg-night text-ivory"
      style={{ WebkitTouchCallout: 'none' }}
    >
      {/* Adegan 3D (three.js): meja belajar, kitab, tangan menulis */}
      <canvas
        ref={canvasRef}
        aria-hidden
        className={`pointer-events-none absolute inset-0 h-full w-full ${mode === '3d' ? '' : 'invisible'}`}
      />
      {mode === 'loading' && (
        <p
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1/2 text-center text-xs uppercase tracking-[0.3em] text-ivory/50"
        >
          Menyiapkan meja belajar…
        </p>
      )}

      {/* Cahaya lampu meja (versi 2D) */}
      <div
        aria-hidden
        className={`pointer-events-none absolute left-1/2 top-[28%] h-[70vmin] w-[90vmin] -translate-x-1/2 rounded-full bg-gold/20 blur-[100px] ${mode === '2d' ? '' : 'hidden'}`}
      />

      {/* Area tekan-tahan: seluruh adegan adalah satu tombol */}
      <button
        ref={holdRef}
        type="button"
        aria-label="Tekan dan tahan untuk masuk ke Madras Institute"
        aria-pressed={holding}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setHold(true)
        }}
        onPointerUp={() => setHold(false)}
        onPointerCancel={() => setHold(false)}
        onLostPointerCapture={() => setHold(false)}
        onContextMenu={(e) => e.preventDefault()}
        className="absolute inset-0 z-10 cursor-pointer touch-none outline-none focus-visible:outline-none"
      />

      <div
        ref={stageRef}
        aria-hidden
        className={`pointer-events-none relative z-0 -mt-[12vh] [perspective:1000px] ${mode === '2d' ? '' : 'invisible'}`}
      >
        <div
          ref={deskRef}
          className="relative [transform-style:preserve-3d]"
          style={{ transform: 'rotateX(28deg)' }}
        >
          {/* Halaman kitab */}
          <div
            ref={pageRef}
            className="relative flex aspect-[4/3] w-[min(90vw,40rem)] flex-col justify-end rounded-[3px] bg-[#efe6d0] px-[7%] pb-[7%] pt-[5%] shadow-[0_60px_80px_-30px_rgba(0,0,0,.8),inset_0_0_60px_rgba(122,92,24,.18)] [transform-style:preserve-3d]"
          >
            <div className="ruled-lines absolute inset-0 opacity-70" />
            <div className="absolute inset-y-0 left-1/2 w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/10 to-transparent" />
            <div className="relative flex flex-col items-end gap-[0.2em] pr-[16%] sm:pr-0 text-[clamp(1.1rem,3.6vw,1.85rem)] [transform-style:preserve-3d]">
              {LINES.map((line, i) => (
                <p
                  key={line.text}
                  ref={(el) => {
                    lineRefs.current[i] = el
                  }}
                  lang="ar"
                  dir="rtl"
                  className={`whitespace-nowrap font-arabic leading-[1.7] ${line.big ? 'mt-[0.3em] text-[1.5em] text-gold-deep' : 'text-navy-deep'}`}
                  style={{ clipPath: 'inset(0 0 0 100%)' }}
                >
                  {line.text}
                </p>
              ))}
              {/* Tangan menulis — di kontainer yang sama dengan baris (offset konsisten),
                  berdiri tegak dari halaman (counter-rotate). Skala di elemen dalam agar
                  tidak ikut memperbesar translasi. */}
              <div
                ref={handRef}
                className="pointer-events-none absolute left-0 top-0 w-[240px] [transform-style:preserve-3d]"
                style={{ transformOrigin: `${PEN_TIP.x}px ${PEN_TIP.y}px` }}
              >
                <div
                  className="scale-[0.62] sm:scale-[1.05]"
                  style={{ transformOrigin: `${PEN_TIP.x}px ${PEN_TIP.y}px` }}
                >
                  <WritingHand />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Meteran tinta — seperti RPM, bertema pena */}
      <div
        data-intro-ui
        aria-hidden
        className="pointer-events-none absolute bottom-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))] left-1/2 z-20 flex -translate-x-1/2 items-end gap-4 text-ivory"
      >
        <span className="pb-0.5 text-[0.7rem] font-semibold tracking-[0.25em] text-ivory/70">
          TINTA
        </span>
        <span className="flex flex-col gap-1.5">
          {Array.from({ length: GAUGE_BARS }, (_, i) => (
            <span
              key={i}
              ref={(el) => {
                barRefs.current[i] = el
              }}
              data-on="false"
              className="block h-2.5 w-20 border border-ivory/70 transition-colors duration-150 data-[on=true]:border-gold data-[on=true]:bg-gold"
            />
          ))}
        </span>
        <span
          ref={percentRef}
          className="w-10 pb-0.5 text-[0.7rem] font-semibold tabular-nums tracking-[0.15em] text-gold-soft"
        >
          0%
        </span>
      </div>
      <p
        data-intro-ui
        className={`pointer-events-none absolute bottom-[max(3rem,calc(env(safe-area-inset-bottom)+2rem))] left-1/2 z-20 -translate-x-1/2 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.3em] ${holding ? 'text-gold-soft' : 'animate-pulse text-ivory/80'}`}
      >
        <span className="hidden sm:inline">Klik &amp; tahan</span>
        <span className="sm:hidden">Sentuh &amp; tahan</span>
      </p>

      <button
        type="button"
        onClick={skip}
        className="absolute right-5 top-[max(1.25rem,env(safe-area-inset-top))] z-30 rounded-full sm:top-auto sm:right-6 sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ivory/70 transition-colors hover:border-gold hover:text-gold-soft"
      >
        Lewati intro
      </button>
      <p className="sr-only" role="status">
        Madras Institute. Tekan dan tahan tombol Spasi atau Enter untuk masuk, atau pilih Lewati
        intro.
      </p>
    </div>
  )
}
