import type { Event } from '@/payload-types'

type EventDates = Pick<Event, 'startsAt' | 'endsAt'>

/** Memisahkan kegiatan mendatang (urut terdekat) dan yang telah berlangsung. */
export function partitionEvents<T extends EventDates>(events: T[], now: number = Date.now()) {
  const endOf = (e: T) => new Date(e.endsAt || e.startsAt).getTime()
  const upcoming = events
    .filter((e) => endOf(e) >= now)
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())
  const past = events.filter((e) => endOf(e) < now)
  return { upcoming, past }
}
