import { notFound } from 'next/navigation'

/** Menangkap alamat bertingkat yang tidak dikenal agar memakai 404 bergaya situs. */
export default function CatchAll() {
  notFound()
}
