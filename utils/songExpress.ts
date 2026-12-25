import type { SongNote } from '~/utils/songs'
import type { InstrumentId } from '~/utils/samples'

export type ExpressedNote = {
  note: string
  gap: number
  dur: number
  vel: number
  breath: number
}

function noteAbs(note: string): number {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  const match = note.match(/^([A-G]#?)(-?\d+)$/)
  if (!match) return 48
  const idx = names.indexOf(match[1])
  if (idx < 0) return 48
  return Number(match[2]) * 12 + idx
}

/**
 * Humanize demo melodies so they feel sung / bowed — not equal-gap MIDI dumps.
 * - Keep written rhythm (don't floor short notes up to 0.2s)
 * - Slight rubato + phrase velocity
 * - Stepwise → legato overlap; leaps → clearer attack
 * - Violin / piano need more sustain overlap than guitar pluck
 */
export function expressMelody(
  melody: SongNote[],
  instrument: InstrumentId,
): ExpressedNote[] {
  if (!melody.length) return []
  if (instrument === 'drums') {
    return melody.map((ev) => ({
      note: ev.note,
      gap: Math.max(0.08, ev.gap),
      dur: 0.08,
      vel: Math.min(0.95, Math.max(0.55, ev.vel ?? 0.85)),
      breath: 0,
    }))
  }

  // Pluck instruments tolerate space; sustained / blown ones need overlap
  // 唢呐比小提琴少叠一点，避免示范糊成一片啸叫
  const legatoBias =
    instrument === 'violin'
      ? 1.22
      : instrument === 'suona'
        ? 0.94
        : instrument === 'piano'
          ? 1.12
          : instrument === 'bass'
            ? 1.05
            : 0.98
  const tempoScale =
    instrument === 'violin'
      ? 1.06
      : instrument === 'suona'
        ? 0.943
        : instrument === 'piano'
          ? 1.04
          : instrument === 'bass'
            ? 1.02
            : 1.0

  const out: ExpressedNote[] = []
  let phrasePos = 0

  for (let i = 0; i < melody.length; i++) {
    const ev = melody[i]
    const next = melody[i + 1]
    const written = Math.max(0.08, ev.gap)
    // Tiny rubato: lean into longer notes, nudge short runs
    const rubato = written >= 0.55 ? 1.04 : written <= 0.18 ? 0.97 : 1 + ((i % 5) - 2) * 0.006
    let gap = written * tempoScale * rubato

    const leap = next ? Math.abs(noteAbs(next.note) - noteAbs(ev.note)) : 0
    const isStep = !next || leap <= 2
    const isPhraseEnd = !next || written >= 0.85 || (next && next.gap >= 0.85)

    // Phrase shaping — soft attack, lift mid, settle at ends
    phrasePos += written
    const wave = 0.5 + 0.5 * Math.sin(phrasePos * 1.7)
    let vel = (ev.vel ?? 0.88) * (0.78 + 0.22 * wave)
    if (i === 0) vel *= 0.92
    if (isPhraseEnd) vel *= 0.9
    if (leap >= 7) vel *= 1.06
    vel = Math.min(0.96, Math.max(0.55, vel))

    let overlap = legatoBias
    if (!isStep) overlap *= 0.88
    if (instrument === 'violin' && isStep) overlap *= 1.08
    if (instrument === 'guitar') overlap = Math.min(overlap, 0.96)
    // 唢呐示范少叠音，避免听成两层声
    if (instrument === 'suona') overlap = Math.min(overlap, 0.92)

    let dur = Math.max(0.12, gap * overlap)
    // Don't let sustain crawl into the next phrase breath
    if (isPhraseEnd) dur = Math.min(dur, gap * 0.88)

    let breath = 0
    if (isPhraseEnd && next) {
      breath = Math.min(0.12, gap * 0.08)
      gap += breath
    }

    out.push({ note: ev.note, gap, dur, vel, breath })
  }

  return out
}
