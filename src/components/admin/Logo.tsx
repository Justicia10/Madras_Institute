/* eslint-disable @next/next/no-img-element -- komponen admin Payload, bukan halaman publik */
import React from 'react'

/** Logo pada layar login CMS (aset resmi, versi teks gelap). */
export function Logo() {
  return (
    <img
      src="/brand/logo-vertical-dark.png"
      alt="Madras Institute"
      width={180}
      height={180}
      style={{ width: 180, height: 'auto' }}
      className="madras-admin-logo"
    />
  )
}

/** Emblem kecil di navigasi CMS. */
export function Icon() {
  return (
    <img
      src="/brand/emblem.png"
      alt="Madras Institute"
      width={28}
      height={24}
      style={{ width: 28, height: 'auto' }}
    />
  )
}
