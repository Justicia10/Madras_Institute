/**
 * Ilustrasi orisinal: tangan kanan (siluet navy, pinggiran cahaya emas) menulis
 * dengan pena bermata emas, dilihat dari depan-atas. Ujung pena di kiri
 * (PEN_TIP), badan pena mengarah ke kanan-atas (menjauhi penulis), pergelangan &
 * lengan baju ke kanan-bawah. Sengaja tanpa wajah/sosok utuh (keputusan tim, Des 2026).
 */
export const PEN_TIP = { x: 20, y: 125, width: 240, height: 240 }

export function WritingHand({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${PEN_TIP.width} ${PEN_TIP.height}`}
      width={PEN_TIP.width}
      height={PEN_TIP.height}
      className={className}
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="mi-skin" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#3d5a80" />
          <stop offset="1" stopColor="#162a46" />
        </linearGradient>
        <linearGradient id="mi-sleeve" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1f416c" />
          <stop offset="1" stopColor="#0b1d35" />
        </linearGradient>
        <linearGradient id="mi-pen" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#0a1420" />
          <stop offset="0.5" stopColor="#24384f" />
          <stop offset="1" stopColor="#0a1420" />
        </linearGradient>
        <linearGradient id="mi-gold" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#8a6a1f" />
          <stop offset="0.5" stopColor="#e9d498" />
          <stop offset="1" stopColor="#bb9436" />
        </linearGradient>
      </defs>

      {/* Lengan baju (ke arah penulis, kanan-bawah) */}
      <path
        d="M150 168 C175 150 215 150 240 160 L240 240 L165 240 C160 215 152 190 150 168 Z"
        fill="url(#mi-sleeve)"
      />
      <path
        d="M150 168 C175 150 215 150 240 160"
        fill="none"
        stroke="#d6bd7f"
        strokeOpacity="0.75"
        strokeWidth="1.4"
      />

      {/* Punggung tangan */}
      <path
        d="M70 120 C90 100 135 98 160 118 C185 138 190 176 172 196 C152 216 112 214 90 196 C76 184 66 164 66 146 C66 136 66 128 70 120 Z"
        fill="url(#mi-skin)"
      />
      {/* Ibu jari di bawah pena */}
      <path
        d="M100 138 C86 142 70 142 58 138 C50 136 46 142 50 146 C60 154 82 154 100 150 Z"
        fill="url(#mi-skin)"
      />

      {/* Badan pena: dari mata pena ke kanan-atas */}
      <path d="M36 110 L196 20 L204 32 L46 122 Z" fill="url(#mi-pen)" />
      <path d="M196 20 L204 32" stroke="#d6bd7f" strokeWidth="2" />
      <path d="M150 46 L157 58" stroke="url(#mi-gold)" strokeWidth="4" />

      {/* Jari telunjuk di atas pena */}
      <path
        d="M104 110 C88 110 70 112 56 116 C48 118 44 124 48 128 C54 132 66 128 80 126 C94 124 108 122 120 120 Z"
        fill="url(#mi-skin)"
      />

      {/* Pinggiran cahaya lampu (dari atas) */}
      <path
        d="M70 120 C90 100 135 98 160 118 C176 131 184 150 184 166"
        fill="none"
        stroke="#d6bd7f"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M104 110 C88 110 70 112 56 116 C48 118 44 124 48 128"
        fill="none"
        stroke="#d6bd7f"
        strokeOpacity="0.85"
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      {/* Mata pena emas — ujungnya = PEN_TIP */}
      <path d="M36 110 L46 122 L20 125 Z" fill="url(#mi-gold)" />
      <path d="M41 116 L22 124" stroke="#0a1420" strokeWidth="0.9" />
      <circle cx="41" cy="116" r="1.6" fill="#0a1420" />
    </svg>
  )
}
