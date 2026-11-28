import type { PayloadRequest } from 'payload'

/**
 * Merevalidasi path Next.js setelah konten berubah. Aman dipanggil di luar
 * runtime Next (mis. skrip seed): kegagalan hanya dicatat, tidak dilempar.
 */
export async function revalidatePaths(req: PayloadRequest, paths: Array<string | null | undefined>) {
  if (req.context?.disableRevalidate) return
  const unique = Array.from(new Set(paths.filter((p): p is string => Boolean(p))))
  if (unique.length === 0) return
  try {
    const { revalidatePath } = await import('next/cache')
    for (const path of unique) revalidatePath(path)
  } catch (error) {
    req.payload.logger.debug({ msg: 'Revalidate dilewati (di luar runtime Next)', error })
  }
}
