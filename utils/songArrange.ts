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

/** Suona: bright mid-high reed range (roughly D4–D6). */
function arrangeSuona(melody: SongNote[]): SongNote[] {
  return melody.map((n) => {
    let note = n.note
    if (noteAbs(note) < noteAbs('D4')) note = transposeNote(note, 12)
    if (noteAbs(note) < noteAbs('D4')) note = transposeNote(note, 12)
    if (noteAbs(note) > noteAbs('D6')) note = transposeNote(note, -12)
    if (noteAbs(note) > noteAbs('D6')) note = transposeNote(note, -12)
    return { ...n, note, vel: Math.min(0.96, (n.vel ?? 0.86) * 1.04) }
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
  if (instrument === 'suona') return arrangeSuona(melody)
  if (instrument === 'drums') return melody
  // piano — keep written climax, gentle clamp
  return melody.map((n) => ({ ...n, note: clampOctave(n.note, 3, 6) }))
}

export type DrumHit = { pad: string; at: number; vel: number }

/** Per-song groove identity — drums have no key; styles must differ by tune. */
export type DrumStyle =
  | 'bounce'
  | 'march'
  | 'drama'
  | 'ballad'
  | 'disco'
  | 'dream'
  | 'folk'
  | 'rock'

export const DRUM_STYLE_LABEL: Record<DrumStyle, string> = {
  bounce: '弹跳童谣',
  march: '进行曲',
  drama: '戏剧慢板',
  ballad: '抒情半拍',
  disco: '迪斯科',
  dream: '空灵感',
  folk: '民乐锣鼓',
  rock: '摇滚四拍',
}

/** Explicit map so swapping songs never collapses to one Rock backbeat. */
export const SONG_DRUM_STYLE: Record<string, DrumStyle> = {
  twinkle: 'bounce',
  birthday: 'bounce',
  'ode-joy': 'march',
  'shanghai-tan': 'drama',
  yueliang: 'ballad',
  tianmimi: 'disco',
  hulwa: 'bounce',
  songbie: 'ballad',
  'sky-castle': 'dream',
  liangzhu: 'ballad',
  bainiao: 'folk',
  canghai: 'folk',
  'two-tigers': 'bounce',
}

export function drumStyleForSong(song: Song): DrumStyle {
  return SONG_DRUM_STYLE[song.id] ?? 'rock'
}

function melodyTiming(melody: SongNote[]) {
  const gaps = melody.map((n) => Math.max(0.08, n.gap))
  const total = gaps.reduce((s, g) => s + g, 0)
  const quarters = gaps.filter((g) => g >= 0.22 && g <= 0.55)
  const beat =
    quarters.length > 0
      ? quarters.reduce((a, b) => a + b, 0) / quarters.length
      : Math.max(0.28, Math.min(0.45, total / Math.max(8, melody.length)))
  return { gaps, total, beat, eighth: beat / 2, sixteenth: beat / 4 }
}

function phraseAccents(hits: DrumHit[], melody: SongNote[], mode: DrumStyle) {
  let acc = 0
  melody.forEach((n, i) => {
    const g = Math.max(0.08, n.gap)
    const prev = melody[i - 1]
    if (i === 0) {
      hits.push({
        pad: mode === 'dream' || mode === 'ballad' ? 'ride' : 'crash',
        at: 0,
        vel: mode === 'folk' ? 0.78 : 0.68,
      })
    } else if (prev && prev.gap >= 0.85) {
      if (mode === 'folk') {
        hits.push({ pad: 'tom1', at: acc, vel: 0.8 })
        hits.push({ pad: 'tom3', at: acc + 0.08, vel: 0.72 })
      } else if (mode === 'drama') {
        hits.push({ pad: 'tom2', at: acc, vel: 0.78 })
        hits.push({ pad: 'crash', at: acc, vel: 0.55 })
      } else if (mode !== 'ballad') {
        hits.push({ pad: 'kick', at: acc, vel: 0.86 })
      }
    }
    if (g >= 1.0) {
      if (mode === 'folk') {
        hits.push({ pad: 'tom2', at: acc + g * 0.35, vel: 0.74 })
        hits.push({ pad: 'tom1', at: acc + g * 0.55, vel: 0.7 })
        hits.push({ pad: 'tom3', at: acc + g * 0.72, vel: 0.76 })
      } else if (mode === 'drama') {
        hits.push({ pad: 'tom3', at: acc + g * 0.4, vel: 0.7 })
        hits.push({ pad: 'snare', at: acc + g * 0.62, vel: 0.55 })
      } else if (mode === 'dream') {
        hits.push({ pad: 'ride', at: acc + g * 0.5, vel: 0.45 })
      } else {
        hits.push({ pad: 'tom2', at: acc + g * 0.45, vel: 0.7 })
      }
    }
    acc += g
  })
}

function buildStyleGroove(style: DrumStyle, beat: number, eighth: number, sixteenth: number, total: number): DrumHit[] {
  const hits: DrumHit[] = []
  const push = (pad: string, at: number, vel: number) => {
    if (at >= 0 && at < total - 0.01) hits.push({ pad, at, vel })
  }

  if (style === 'bounce') {
    for (let t = 0, i = 0; t < total; t += eighth, i++) {
      push('hihat', t, i % 2 === 0 ? 0.7 : 0.42)
    }
    for (let t = 0, i = 0; t < total; t += beat, i++) {
      const s = i % 4
      if (s === 0) push('kick', t, 0.94)
      if (s === 1) push('snare', t, 0.8)
      if (s === 2) {
        push('kick', t, 0.78)
        push('kick', t + sixteenth, 0.62)
      }
      if (s === 3) push('snare', t, 0.84)
    }
  } else if (style === 'march') {
    for (let t = 0, i = 0; t < total; t += beat, i++) {
      push('snare', t, i % 2 === 0 ? 0.88 : 0.72)
      push('snare', t + eighth * 0.92, 0.55)
      if (i % 2 === 0) push('kick', t, 0.9)
      else push('kick', t + eighth, 0.7)
    }
    for (let t = 0, i = 0; t < total; t += eighth, i++) {
      if (i % 2 === 0) push('hihat', t, 0.5)
    }
  } else if (style === 'drama') {
    // Sparse, cinematic — half-time pulse, tom color, not busy rock
    for (let t = 0, i = 0; t < total; t += beat * 2, i++) {
      push('kick', t, 0.9)
      push('snare', t + beat, 0.78)
      push('ride', t + eighth, 0.38)
      push('ride', t + beat + eighth, 0.34)
      if (i % 2 === 1) push('tom2', t + beat * 1.5, 0.62)
    }
  } else if (style === 'ballad') {
    for (let t = 0, i = 0; t < total; t += beat * 2, i++) {
      push('kick', t, 0.82)
      push('snare', t + beat, 0.68)
      push('ride', t, 0.4)
      push('ride', t + beat, 0.32)
      if (i % 2 === 0) push('hihat', t + beat * 1.5, 0.28)
    }
  } else if (style === 'disco') {
    for (let t = 0; t < total; t += beat) push('kick', t, 0.9)
    for (let t = 0, i = 0; t < total; t += beat, i++) {
      if (i % 2 === 1) push('snare', t, 0.86)
    }
    for (let t = 0, i = 0; t < total; t += eighth, i++) {
      if (i % 2 === 1) push('hihat', t, 0.72)
      else push('hihat', t, 0.4)
    }
  } else if (style === 'dream') {
    for (let t = 0, i = 0; t < total; t += beat, i++) {
      push('ride', t, i % 2 === 0 ? 0.48 : 0.36)
      if (i % 4 === 0) push('kick', t, 0.7)
      if (i % 4 === 2) push('snare', t, 0.45)
      if (i % 8 === 6) push('tom1', t + eighth, 0.4)
    }
  } else if (style === 'folk') {
    // Chinese festive percussion feel — toms lead, light kick, sparse snare
    for (let t = 0, i = 0; t < total; t += eighth, i++) {
      const s = i % 8
      if (s === 0) {
        push('tom3', t, 0.88)
        push('kick', t, 0.7)
      } else if (s === 2) push('tom2', t, 0.72)
      else if (s === 3) push('tom1', t, 0.55)
      else if (s === 4) {
        push('snare', t, 0.78)
        push('tom2', t, 0.5)
      } else if (s === 6) push('tom1', t, 0.68)
      else if (s === 7) push('tom3', t, 0.6)
      if (s === 1 || s === 5) push('hihat', t, 0.35)
    }
  } else {
    // rock fallback
    for (let t = 0, i = 0; t < total; t += eighth, i++) {
      push('hihat', t, i % 2 === 0 ? 0.62 : 0.48)
    }
    for (let t = 0, i = 0; t < total; t += beat, i++) {
      const slot = i % 4
      if (slot === 0 || slot === 2) push('kick', t, slot === 0 ? 0.92 : 0.82)
      if (slot === 1 || slot === 3) push('snare', t, 0.86)
    }
  }

  return hits
}

/**
 * Build a song-length drum groove. Style is per-song so demos don't all sound like
 * the same Rock 1–2–3–4 backbeat.
 */
export function drumGrooveFromMelody(melody: SongNote[], style: DrumStyle = 'rock'): DrumHit[] {
  if (!melody.length) return []
  const { total, beat, eighth, sixteenth } = melodyTiming(melody)
  const hits = buildStyleGroove(style, beat, eighth, sixteenth, total)
  phraseAccents(hits, melody, style)
  hits.sort((a, b) => a.at - b.at || a.pad.localeCompare(b.pad))
  return hits
}

export function drumGrooveForSong(song: Song): DrumHit[] {
  return drumGrooveFromMelody(song.melody, drumStyleForSong(song))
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
