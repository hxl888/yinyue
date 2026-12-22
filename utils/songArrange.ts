import { transposeNote, type Song, type SongNote } from '~/utils/songs'
import type { InstrumentId } from '~/utils/samples'

/** Open-ish voicings for acoustic guitar song demos. */
export const GUITAR_CHORD_NOTES: Record<string, string[]> = {
  C: ['C3', 'E3', 'G3', 'C4', 'E4'],
  G: ['G2', 'B2', 'D3', 'G3', 'B3', 'G4'],
  Am: ['A2', 'E3', 'A3', 'C4', 'E4'],
  Em: ['E2', 'B2', 'E3', 'G3', 'B3', 'E4'],
  F: ['F2', 'C3', 'F3', 'A3', 'C4'],
  Dm: ['D3', 'A3', 'D4', 'F4'],
  D: ['D3', 'A3', 'D4', 'F#4'],
  E: ['E2', 'B2', 'E3', 'G#3', 'B3', 'E4'],
  E7: ['E2', 'B2', 'D3', 'G#3', 'B3'],
  B7: ['B2', 'D#3', 'A3', 'B3'],
  Bb: ['A#2', 'F3', 'A#3', 'D4'],
}

/** Default climax progressions by song key label. */
export function progressionForKey(key: string): string[] {
  if (key.startsWith('Am') || key === 'a小调') return ['Am', 'F', 'C', 'G', 'Am', 'Dm', 'E7', 'Am']
  if (key.startsWith('Em')) return ['Em', 'C', 'G', 'D', 'Em', 'Am', 'B7', 'Em']
  if (key.startsWith('G')) return ['G', 'Em', 'C', 'D', 'G', 'C', 'D', 'G']
  if (key.startsWith('F')) return ['F', 'C', 'Dm', 'Am', 'F', 'Bb', 'C', 'F']
  return ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'C']
}

function noteAbs(note: string): number {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  const match = note.match(/^([A-G]#?)(-?\d+)$/)
  if (!match) return 48
  const idx = names.indexOf(match[1])
  if (idx < 0) return 48
  return Number(match[2]) * 12 + idx
}

function clampOctave(note: string, minOct: number, maxOct: number): string {
  const m = note.match(/^([A-G]#?)(-?\d+)$/)
  if (!m) return note
  let n = note
  let oct = Number(m[2])
  while (oct < minOct) {
    n = transposeNote(n, 12)
    oct++
  }
  while (oct > maxOct) {
    n = transposeNote(n, -12)
    oct--
  }
  return n
}

/** Guitar melody sits in the sweet pluck range. */
function arrangeGuitarMelody(melody: SongNote[]): SongNote[] {
  return melody.map((n) => ({
    ...n,
    note: clampOctave(n.note, 3, 4),
  }))
}

/** Bass: low register, thin out fast runs → groove not piano line. */
function arrangeBass(melody: SongNote[]): SongNote[] {
  const out: SongNote[] = []
  let carry = 0
  melody.forEach((n, i) => {
    const low = clampOctave(transposeNote(n.note, -12), 1, 3)
    const keep = i === 0 || n.gap >= 0.4 || i % 2 === 0 || !melody[i + 1]
    if (keep) {
      out.push({
        note: low,
        gap: n.gap + carry,
        vel: Math.min(0.95, (n.vel ?? 0.84) * 1.05),
      })
      carry = 0
    } else {
      carry += n.gap
    }
  })
  return out.length ? out : melody.map((n) => ({ ...n, note: transposeNote(n.note, -12) }))
}

/** Violin: mid-high singing range. */
function arrangeViolin(melody: SongNote[]): SongNote[] {
  return melody.map((n) => {
    let note = n.note
    const abs = noteAbs(note)
    // Prefer G3–A5
    if (abs < noteAbs('G3')) note = transposeNote(note, 12)
    if (abs > noteAbs('A5')) note = transposeNote(note, -12)
    if (noteAbs(note) < noteAbs('G3')) note = transposeNote(note, 12)
    return { ...n, note }
  })
}

/**
 * Arrange the same song so each instrument has distinct register & density.
 * (Same tune, different “编配” — not the same MIDI dump.)
 */
export function arrangeForInstrument(song: Song, instrument: InstrumentId): SongNote[] {
  const melody = song.melody
  if (instrument === 'bass') return arrangeBass(melody)
  if (instrument === 'guitar') return arrangeGuitarMelody(melody)
  if (instrument === 'violin') return arrangeViolin(melody)
  if (instrument === 'drums') return melody
  // piano — keep written climax, gentle clamp
  return melody.map((n) => ({ ...n, note: clampOctave(n.note, 3, 6) }))
}

export function chordCycleForSong(song: Song): string[] {
  return song.chords?.length ? song.chords : progressionForKey(song.key)
}

/** Pick chord for a time offset along the song (phrase-ish). */
export function chordAtIndex(chords: string[], index: number, melody: SongNote[]): string {
  if (!chords.length) return 'C'
  let t = 0
  for (let i = 0; i < index; i++) t += melody[i]?.gap ?? 0.3
  const slot = Math.floor(t / 1.6) % chords.length
  return chords[slot]
}
