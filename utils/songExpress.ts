import type { SongNote } from '~/utils/songs'
import type { InstrumentId } from '~/utils/samples'

export type ExpressedNote = {
  note: string
  gap: number
  dur: number
  vel: number
  breath: number
}

/** Keep rhythm exact; duration nearly fills the beat. */
export function expressMelody(
  melody: SongNote[],
  instrument: InstrumentId,
): ExpressedNote[] {
  if (!melody.length) return []
  const isDrums = instrument === 'drums'

  return melody.map((ev) => {
    const gap = Math.max(0.2, ev.gap)
    const vel = Math.min(0.95, Math.max(0.6, ev.vel ?? 0.9))
    const dur = isDrums ? 0.08 : Math.max(0.14, gap * 0.92 + 0.05)
    return { note: ev.note, gap, dur, vel, breath: 0 }
  })
}
