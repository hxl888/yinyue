import type { InstrumentId } from '~/utils/samples'

export type TunerString = {
  /** Display letter on the circle (E / A / …) */
  label: string
  /** Full scientific pitch, e.g. E2 */
  note: string
  /** Short tip shown when selected */
  tip: string
}

export type TuningMode = {
  id: string
  name: string
  strings: TunerString[]
}

export type InstrumentTuning = {
  instrument: InstrumentId
  kind: 'strings' | 'chromatic'
  modes: TuningMode[]
}

/** A4 = 440 Hz equal temperament helpers */
export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const

export function parseNoteName(note: string): { name: string; octave: number } | null {
  const m = note.match(/^([A-G]#?)(-?\d+)$/)
  if (!m) return null
  return { name: m[1], octave: Number(m[2]) }
}

export function noteToMidi(note: string): number | null {
  const parsed = parseNoteName(note)
  if (!parsed) return null
  const idx = NOTE_NAMES.indexOf(parsed.name as (typeof NOTE_NAMES)[number])
  if (idx < 0) return null
  return (parsed.octave + 1) * 12 + idx
}

export function midiToNote(midi: number): string {
  const n = ((midi % 12) + 12) % 12
  const octave = Math.floor(midi / 12) - 1
  return `${NOTE_NAMES[n]}${octave}`
}

export function freqToMidi(freq: number, a4 = 440): number {
  return 69 + 12 * Math.log2(freq / a4)
}

export function midiToFreq(midi: number, a4 = 440): number {
  return a4 * 2 ** ((midi - 69) / 12)
}

export function noteToFreq(note: string, a4 = 440): number | null {
  const midi = noteToMidi(note)
  if (midi == null) return null
  return midiToFreq(midi, a4)
}

/** Nearest note + cents offset from equal temperament. */
export function analyzeFrequency(freq: number, a4 = 440) {
  if (!Number.isFinite(freq) || freq < 20 || freq > 5000) return null
  const midiFloat = freqToMidi(freq, a4)
  const midi = Math.round(midiFloat)
  const cents = (midiFloat - midi) * 100
  return {
    midi,
    note: midiToNote(midi),
    cents,
    freq,
  }
}

export const INSTRUMENT_TUNINGS: Partial<Record<InstrumentId, InstrumentTuning>> = {
  guitar: {
    instrument: 'guitar',
    kind: 'strings',
    modes: [
      {
        id: 'standard',
        name: '标准调弦',
        strings: [
          { label: 'E', note: 'E2', tip: '六弦 · 最粗' },
          { label: 'A', note: 'A2', tip: '五弦' },
          { label: 'D', note: 'D3', tip: '四弦' },
          { label: 'G', note: 'G3', tip: '三弦' },
          { label: 'B', note: 'B3', tip: '二弦' },
          { label: 'e', note: 'E4', tip: '一弦 · 最细' },
        ],
      },
      {
        id: 'drop-d',
        name: 'Drop D',
        strings: [
          { label: 'D', note: 'D2', tip: '六弦降 D' },
          { label: 'A', note: 'A2', tip: '五弦' },
          { label: 'D', note: 'D3', tip: '四弦' },
          { label: 'G', note: 'G3', tip: '三弦' },
          { label: 'B', note: 'B3', tip: '二弦' },
          { label: 'e', note: 'E4', tip: '一弦' },
        ],
      },
      {
        id: 'dadgad',
        name: 'DADGAD',
        strings: [
          { label: 'D', note: 'D2', tip: '六弦' },
          { label: 'A', note: 'A2', tip: '五弦' },
          { label: 'D', note: 'D3', tip: '四弦' },
          { label: 'G', note: 'G3', tip: '三弦' },
          { label: 'A', note: 'A3', tip: '二弦' },
          { label: 'd', note: 'D4', tip: '一弦' },
        ],
      },
    ],
  },
  bass: {
    instrument: 'bass',
    kind: 'strings',
    modes: [
      {
        id: 'standard',
        name: '标准调弦',
        strings: [
          { label: 'E', note: 'E1', tip: '四弦 · 最粗' },
          { label: 'A', note: 'A1', tip: '三弦' },
          { label: 'D', note: 'D2', tip: '二弦' },
          { label: 'G', note: 'G2', tip: '一弦 · 最细' },
        ],
      },
      {
        id: 'drop-d',
        name: 'Drop D',
        strings: [
          { label: 'D', note: 'D1', tip: '四弦降 D' },
          { label: 'A', note: 'A1', tip: '三弦' },
          { label: 'D', note: 'D2', tip: '二弦' },
          { label: 'G', note: 'G2', tip: '一弦' },
        ],
      },
    ],
  },
  violin: {
    instrument: 'violin',
    kind: 'strings',
    modes: [
      {
        id: 'standard',
        name: '标准调弦',
        strings: [
          { label: 'G', note: 'G3', tip: '四弦 · 最粗' },
          { label: 'D', note: 'D4', tip: '三弦' },
          { label: 'A', note: 'A4', tip: '二弦' },
          { label: 'E', note: 'E5', tip: '一弦 · 最细' },
        ],
      },
    ],
  },
  piano: {
    instrument: 'piano',
    kind: 'chromatic',
    modes: [
      {
        id: 'chromatic',
        name: '半音调音',
        strings: [
          { label: 'A', note: 'A4', tip: '标准音 A4 = 440 Hz' },
          { label: 'C', note: 'C4', tip: '中央 C' },
          { label: 'E', note: 'E4', tip: '参考音' },
          { label: 'G', note: 'G4', tip: '参考音' },
        ],
      },
    ],
  },
  suona: {
    instrument: 'suona',
    kind: 'chromatic',
    modes: [
      {
        id: 'chromatic',
        name: '半音调音',
        strings: [
          { label: 'A', note: 'A4', tip: '标准音 A4 = 440 Hz' },
          { label: 'D', note: 'D5', tip: '常用筒音附近' },
          { label: 'G', note: 'G4', tip: '参考音' },
          { label: 'D', note: 'D4', tip: '低八度参考' },
        ],
      },
    ],
  },
}

export function getInstrumentTuning(id: InstrumentId): InstrumentTuning | null {
  return INSTRUMENT_TUNINGS[id] ?? null
}

export function hasTuner(id: InstrumentId): boolean {
  return id in INSTRUMENT_TUNINGS
}

/** 首页 / 调音页展示顺序：弦乐优先，再半音参考 */
export const TUNER_INSTRUMENT_IDS: InstrumentId[] = [
  'guitar',
  'bass',
  'violin',
  'piano',
  'suona',
]

/** Pick nearest open string within ±semitoneLimit of detected pitch. */
export function nearestString(
  freq: number,
  strings: TunerString[],
  a4 = 440,
  semitoneLimit = 1.2,
): { index: number; cents: number } | null {
  let best: { index: number; cents: number; dist: number } | null = null
  for (let i = 0; i < strings.length; i++) {
    const target = noteToFreq(strings[i].note, a4)
    if (target == null) continue
    const cents = 1200 * Math.log2(freq / target)
    const dist = Math.abs(cents)
    if (dist > semitoneLimit * 100) continue
    if (!best || dist < best.dist) best = { index: i, cents, dist }
  }
  return best ? { index: best.index, cents: best.cents } : null
}
