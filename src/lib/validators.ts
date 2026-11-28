/** Validasi field Payload: kosong diperbolehkan, bila diisi harus https. */
export function validateHttpsUrl(value: unknown): true | string {
  if (value === null || value === undefined || value === '') return true
  try {
    const url = new URL(String(value))
    return url.protocol === 'https:' || 'Gunakan tautan yang diawali https://'
  } catch {
    return 'Tautan tidak valid.'
  }
}
