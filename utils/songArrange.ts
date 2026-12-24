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

/** Bass: low register; keep contour, only thin very fast ornaments. */
function arrangeBass(melody: SongNote[]): SongNote[] {
  const out: SongNote[] = []
  let carry = 0
  melody.forEach((n, i) => {
    const low = clampOctave(transposeNote(n.note, -12), 1, 3)
    const next = melody[i + 1]
    // Drop only sub-16th chatter; keep sung rhythm intact
    const keep = i === 0 || n.gap >= 0.18 || !next || next.gap >= 0.4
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

export type DrumHit = { pad: string; at: number; vel: number }

/**
 * Build a song-length drum groove from melody timing — not pitch→pad chaos.
 * Kick/snare backbeat + hats follow the tune's pulse; phrase edges get accents.
 */
export function drumGrooveFromMelody(melody: SongNote[]): DrumHit[] {
  if (!melody.length) return []
  const gaps = melody.map((n) => n.gap)
  const total = gaps.reduce((s, g) => s + Math.max(0.08, g), 0)
  const quarters = gaps.filter((g) => g >= 0.22 && g <= 0.55)
  const beat =
    quarters.length > 0
      ? quarters.reduce((a, b) => a + b, 0) / quarters.length
      : Math.max(0.28, Math.min(0.4, total / Math.max(8, melody.length)))
  const eighth = beat / 2

  const hits: DrumHit[] = []
  for (let t = 0, i = 0; t < total - 0.01; t += eighth, i++) {
    hits.push({
      pad: 'hihat',
      at: t,
      vel: i % 2 === 0 ? 0.62 : 0.48,
    })
  }
  for (let t = 0, i = 0; t < total - 0.01; t += beat, i++) {
    const slot = i % 4
    if (slot === 0 || slot === 2) hits.push({ pad: 'kick', at: t, vel: slot === 0 ? 0.92 : 0.82 })
    if (slot === 1 || slot === 3) hits.push({ pad: 'snare', at: t, vel: 0.86 })
  }

  let acc = 0
  melody.forEach((n, i) => {
    const g = Math.max(0.08, n.gap)
    const prev = melody[i - 1]
    if (i === 0) hits.push({ pad: 'crash', at: 0, vel: 0.7 })
    else if (prev && prev.gap >= 0.85) hits.push({ pad: 'kick', at: acc, vel: 0.88 })
    if (g >= 1.0) hits.push({ pad: 'tom2', at: acc + g * 0.45, vel: 0.72 })
    acc += g
  })

  hits.sort((a, b) => a.at - b.at || a.pad.localeCompare(b.pad))
  return hits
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
