/** Banner mode pratinjau draft, dengan tombol keluar (POST). */
export function PreviewBanner({ path }: { path: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] border-t border-gold/40 bg-night text-ivory">
      <div className="container-x flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
        <p>
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-gold align-middle" aria-hidden />
          Mode pratinjau: Anda melihat versi draft yang belum tentu terbit.
        </p>
        <form action="/next/exit-preview" method="post">
          <input type="hidden" name="path" value={path} />
          <button type="submit" className="btn btn-gold min-h-10 py-2">
            Keluar pratinjau
          </button>
        </form>
      </div>
    </div>
  )
}
