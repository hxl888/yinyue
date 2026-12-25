/**
 * Song hooks from standard jianpu (简谱) contours.
 * Notes are played with local instrument samples — there is no per-song MP3.
 */

export type SongNote = {
  note: string
  /** Seconds until next note */
  gap: number
  vel?: number
}

export type Song = {
  id: string
  name: string
  key: string
  tip?: string
  chords?: string[]
  melody: SongNote[]
}

/** ~120 BPM — sung pace, not one-note-at-a-time. */
const q = 0.32
const h = 0.64
const e = 0.16
const w = 1.05

type Beat = [note: string, gap: number, vel?: number]

function m(beats: Beat[]): SongNote[] {
  return beats.map(([note, gap, vel]) => ({
    note,
    gap,
    vel: vel ?? 0.9,
  }))
}

/** Transpose note by semitones (e.g. bass −12). */
export function transposeNote(note: string, semitones: number): string {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  const match = note.match(/^([A-G]#?)(-?\d+)$/)
  if (!match) return note
  const idx = names.indexOf(match[1])
  if (idx < 0) return note
  const absolute = Number(match[2]) * 12 + idx + semitones
  const n = ((absolute % 12) + 12) % 12
  const oct = Math.floor(absolute / 12)
  return `${names[n]}${oct}`
}

/** @deprecated Prefer arrangeForInstrument */
export function melodyForInstrument(
  melody: SongNote[],
  instrument: 'piano' | 'guitar' | 'bass' | 'violin' | 'drums',
): SongNote[] {
  if (instrument === 'bass') {
    return melody.map((n) => ({ ...n, note: transposeNote(n.note, -12) }))
  }
  if (instrument === 'violin') {
    return melody.map((n) => {
      const oct = Number(n.note.match(/-?\d+$/)?.[0] ?? 4)
      if (oct < 3) return { ...n, note: transposeNote(n.note, 12) }
      return n
    })
  }
  if (instrument === 'guitar') {
    return melody.map((n) => {
      const oct = Number(n.note.match(/-?\d+$/)?.[0] ?? 4)
      if (oct >= 5) return { ...n, note: transposeNote(n.note, -12) }
      if (oct < 3) return { ...n, note: transposeNote(n.note, 12) }
      return n
    })
  }
  return melody
}

/**
 * Each entry = iconic opening only.
 * Jianpu comments use 1=C unless noted.
 */
export const SONGS: Song[] = [
  {
    id: 'twinkle',
    name: '小星星',
    key: 'C调',
    tip: '对照 · 一听就该听出来',
    chords: ['C', 'C', 'F', 'C'],
    // 1 1 5 5 | 6 6 5 —
    melody: m([
      ['C4', q],
      ['C4', q],
      ['G4', q],
      ['G4', q],
      ['A4', q],
      ['A4', q],
      ['G4', h],
      ['F4', q],
      ['F4', q],
      ['E4', q],
      ['E4', q],
      ['D4', q],
      ['D4', q],
      ['C4', w],
    ]),
  },
  {
    id: 'birthday',
    name: '生日快乐',
    key: 'C调',
    tip: '对照 · 人人都熟',
    chords: ['C', 'G', 'C', 'F'],
    melody: m([
      ['C4', e],
      ['C4', e],
      ['D4', q],
      ['C4', q],
      ['F4', q],
      ['E4', h],
      ['C4', e],
      ['C4', e],
      ['D4', q],
      ['C4', q],
      ['G4', q],
      ['F4', w],
    ]),
  },
  {
    id: 'ode-joy',
    name: '欢乐颂',
    key: 'C调',
    tip: '对照 · 贝多芬',
    chords: ['C', 'G', 'Am', 'C'],
    // 3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3· 2 2 —
    melody: m([
      ['E4', q],
      ['E4', q],
      ['F4', q],
      ['G4', q],
      ['G4', q],
      ['F4', q],
      ['E4', q],
      ['D4', q],
      ['C4', q],
      ['C4', q],
      ['D4', q],
      ['E4', q],
      ['E4', h],
      ['D4', e],
      ['D4', w],
    ]),
  },
  {
    id: 'shanghai-tan',
    name: '上海滩',
    key: 'C调',
    tip: '浪奔浪流 · 原版轮廓',
    chords: ['C', 'G', 'Am', 'Em', 'F', 'C', 'G', 'C'],
    /**
     * 1=C · ≈90BPM（q≈0.67）
     * 主歌：3 5 | 5— 3 5 | 2— 3 5 | 5 1̇ 5 5 | 1̇ 3 2—
     * 中句：5— 2 3 | 3 5̣— | 5̣ 1 2. 3 | 2 7̣ 5̣ 1 | 5̣—
     * 副歌：1̇ 1̇ 5 | 1̇— 5 1̇ 5 | 5— 5 3 | …
     */
    melody: m([
      // —— 浪奔 浪流 · 万里滔滔江水永不休 ——
      ['E4', 0.33],
      ['G4', 0.33],
      ['G4', 1.34],
      ['E4', 0.33],
      ['G4', 0.33],
      ['D4', 1.34],
      ['E4', 0.33],
      ['G4', 0.33],
      ['G4', 0.33],
      ['C5', 0.33],
      ['G4', 0.33],
      ['G4', 0.67],
      ['C5', 0.33],
      ['E4', 0.33],
      ['D4', 1.34],
      // —— 淘尽了世间事 · 混作滔滔一片潮流 ——
      ['G4', 1.34],
      ['D4', 0.33],
      ['E4', 0.33],
      ['E4', 0.67],
      ['G3', 1.0],
      ['G3', 0.33],
      ['C4', 0.33],
      ['D4', 0.5],
      ['E4', 0.33],
      ['D4', 0.33],
      ['B3', 0.33],
      ['G3', 0.33],
      ['C4', 0.33],
      ['G3', 1.67],
      // —— 是喜 是愁 · 浪里分不清欢笑悲忧 ——
      ['E4', 0.33],
      ['G4', 0.33],
      ['G4', 1.34],
      ['E4', 0.33],
      ['G4', 0.33],
      ['D4', 1.34],
      ['E4', 0.33],
      ['G4', 0.33],
      ['G4', 0.33],
      ['C5', 0.33],
      ['G4', 0.33],
      ['G4', 0.67],
      ['C5', 0.33],
      ['E4', 0.33],
      ['D4', 1.34],
      // —— 成功 失败 · 浪里看不出有未有 ——
      ['G4', 1.34],
      ['D4', 0.33],
      ['E4', 0.33],
      ['E4', 0.67],
      ['G3', 1.0],
      ['G3', 0.33],
      ['C4', 0.33],
      ['D4', 0.5],
      ['E4', 0.33],
      ['D4', 0.33],
      ['B3', 0.33],
      ['G3', 0.33],
      ['G3', 0.33],
      ['C4', 1.67],
      // —— 爱你恨你 问君知否 ——
      ['C5', 0.33],
      ['C5', 0.33],
      ['G4', 0.67],
      ['C5', 1.34],
      ['G4', 0.33],
      ['C5', 0.33],
      ['G4', 0.67],
      ['G4', 1.34],
      ['G4', 0.33],
      ['E4', 0.33],
      ['G4', 0.5],
      ['G4', 0.33],
      ['C4', 0.33],
      ['D4', 0.22],
      ['C4', 0.22],
      ['D4', 0.33],
      // —— 似大江一发不收 ——
      ['E4', 1.0],
      ['E4', 0.33],
      ['E4', 0.33],
      ['D4', 0.33],
      ['E4', 1.0],
      ['C5', 0.33],
      ['C5', 0.33],
      ['B4', 0.33],
      ['G4', 1.34],
      ['E4', 0.33],
      ['E4', 0.33],
      // —— 转千弯 转千滩 ——
      ['D4', 0.5],
      ['E4', 0.33],
      ['C5', 0.33],
      ['B4', 0.33],
      ['G4', 0.33],
      ['E4', 0.33],
      ['G4', 1.34],
      ['E4', 0.33],
      ['G4', 0.33],
      // —— 仍愿翻百千浪 · 收 ——
      ['G4', 1.34],
      ['E4', 0.33],
      ['G4', 0.33],
      ['D4', 1.34],
      ['E4', 0.33],
      ['G4', 0.33],
      ['G4', 0.33],
      ['C5', 0.33],
      ['G4', 0.33],
      ['G4', 0.67],
      ['C5', 0.33],
      ['E4', 0.33],
      ['D4', 1.34],
      ['G4', 1.0],
      ['D4', 0.33],
      ['E4', 0.33],
      ['E4', 0.67],
      ['G3', 1.0],
      ['G3', 0.33],
      ['C4', 0.33],
      ['D4', 0.5],
      ['E4', 0.33],
      ['D4', 0.33],
      ['B3', 0.33],
      ['G3', 0.33],
      ['C4', 2.0],
    ]),
  },
  {
    id: 'yueliang',
    name: '月亮代表我的心',
    key: 'C调',
    tip: '你问我爱你有多深',
    chords: ['C', 'G', 'Am', 'F'],
    // 3 5 6 5 | 3 2 1 2
    melody: m([
      ['E4', q],
      ['G4', q],
      ['A4', q],
      ['G4', h],
      ['E4', q],
      ['D4', q],
      ['C4', q],
      ['D4', h],
      ['E4', q],
      ['G4', q],
      ['A4', q],
      ['C5', h],
      ['A4', q],
      ['G4', q],
      ['E4', q],
      ['D4', w],
    ]),
  },
  {
    id: 'tianmimi',
    name: '甜蜜蜜',
    key: 'C调',
    tip: '你笑得甜蜜蜜',
    chords: ['C', 'G', 'Am', 'F'],
    // 5 3 5 6 | 5 3 2 3
    melody: m([
      ['G4', q],
      ['E4', q],
      ['G4', q],
      ['A4', h],
      ['G4', q],
      ['E4', q],
      ['D4', q],
      ['E4', h],
      ['C4', q],
      ['D4', q],
      ['E4', q],
      ['G4', h],
      ['A4', q],
      ['G4', w],
    ]),
  },
  {
    id: 'hulwa',
    name: '葫芦娃',
    key: 'C调',
    tip: '金刚葫芦娃',
    chords: ['C', 'G', 'Am', 'F'],
    // 5 5 6 5 3 2 | 5 5 6 5 3 2
    melody: m([
      ['G4', e],
      ['G4', e],
      ['A4', e],
      ['G4', e],
      ['E4', q],
      ['D4', h],
      ['G4', e],
      ['G4', e],
      ['A4', e],
      ['G4', e],
      ['E4', q],
      ['D4', h],
      ['C4', e],
      ['D4', e],
      ['E4', q],
      ['G4', q],
      ['A4', q],
      ['G4', w],
    ]),
  },
  {
    id: 'songbie',
    name: '送别',
    key: 'C调',
    tip: '长亭外古道边',
    chords: ['C', 'G', 'Am', 'F'],
    // 5 3 5 3 | 2 1 2 —
    melody: m([
      ['G4', q],
      ['E4', q],
      ['G4', q],
      ['E4', h],
      ['D4', q],
      ['C4', q],
      ['D4', h],
      ['G4', q],
      ['E4', q],
      ['G4', q],
      ['A4', h],
      ['G4', q],
      ['E4', q],
      ['D4', w],
    ]),
  },
  {
    id: 'sky-castle',
    name: '天空之城',
    key: 'Am',
    tip: '久石让主题',
    chords: ['Am', 'Em', 'F', 'C'],
    // 6 7 1 7 | 6 7 3 —
    melody: m([
      ['A4', q],
      ['B4', q],
      ['C5', q],
      ['B4', q],
      ['A4', q],
      ['B4', q],
      ['E4', h],
      ['A4', q],
      ['B4', q],
      ['C5', q],
      ['D5', q],
      ['E5', q],
      ['D5', q],
      ['E5', w],
    ]),
  },
  {
    id: 'liangzhu',
    name: '梁祝',
    key: 'Am',
    tip: '化蝶主题',
    chords: ['Am', 'Em', 'F', 'E7'],
    // 3 2 1 6 | 5 6 1 2 | 3 —
    melody: m([
      ['E5', q],
      ['D5', q],
      ['C5', q],
      ['A4', h],
      ['G4', q],
      ['A4', q],
      ['C5', q],
      ['D5', h],
      ['E5', h],
      ['A4', q],
      ['C5', q],
      ['D5', q],
      ['C5', q],
      ['A4', w],
    ]),
  },
  {
    id: 'bainiao',
    name: '百鸟朝凤',
    key: 'D调',
    tip: '唢呐名曲 · 春回大地',
    chords: ['D', 'A', 'G', 'D'],
    /**
     * 1=D · 任同祥版「春回大地」主题轮廓（喜庆短高潮）
     * 5 6 | 1̇ 2̇ 3̇ 5̇ | 3̇ 2̇ 1̇ 6 | 5 —
     * 6 1̇ | 2̇ 3̇ 5̇ 6̇ | 5̇ 3̇ 2̇ 1̇ | 6 5 6 —
     */
    melody: m([
      ['A4', e, 0.88],
      ['B4', e, 0.9],
      ['D5', q, 0.92],
      ['E5', q],
      ['F#5', q, 0.94],
      ['A5', q, 0.96],
      ['F#5', q],
      ['E5', q],
      ['D5', q],
      ['B4', q],
      ['A4', h, 0.9],
      ['B4', e, 0.9],
      ['D5', e],
      ['E5', q],
      ['F#5', q, 0.94],
      ['A5', q, 0.96],
      ['B5', q, 0.94],
      ['A5', q],
      ['F#5', q],
      ['E5', q],
      ['D5', q],
      ['B4', e],
      ['A4', e],
      ['B4', w, 0.92],
    ]),
  },
  {
    id: 'canghai',
    name: '沧海一声笑',
    key: 'C调',
    tip: '沧海一声笑 · 黄沾五声',
    chords: ['C', 'G', 'Am', 'F'],
    // 6 5 3 2 1 | 3 2 1 | 6̣ 5̣ | 5̣ 6̣ 5̣ 6̣ | 1 2 3 5 | 6 5 3 2 1 2 | 再起收在 1
    melody: m([
      ['A4', q],
      ['G4', q],
      ['E4', q],
      ['D4', q],
      ['C4', h],
      ['E4', q],
      ['D4', q],
      ['C4', h],
      ['A3', q],
      ['G3', q],
      ['G3', e],
      ['A3', e],
      ['G3', e],
      ['A3', e],
      ['C4', q],
      ['D4', q],
      ['E4', q],
      ['G4', h],
      ['A4', q],
      ['G4', q],
      ['E4', q],
      ['D4', q],
      ['C4', q],
      ['D4', h],
      ['A4', q],
      ['G4', q],
      ['E4', q],
      ['D4', q],
      ['C4', h],
      ['E4', q],
      ['D4', q],
      ['C4', h],
      ['A3', q],
      ['G3', q],
      ['G3', e],
      ['A3', e],
      ['G3', e],
      ['A3', e],
      ['C4', q],
      ['D4', q],
      ['E4', q],
      ['G4', h],
      ['A4', q],
      ['G4', q],
      ['E4', q],
      ['D4', q],
      ['C4', w],
    ]),
  },
  {
    id: 'two-tigers',
    name: '两只老虎',
    key: 'C调',
    tip: '对照 · 童谣',
    chords: ['C', 'G', 'C'],
    // 1 2 3 1 | 1 2 3 1 | 3 4 5 —
    melody: m([
      ['C4', q],
      ['D4', q],
      ['E4', q],
      ['C4', q],
      ['C4', q],
      ['D4', q],
      ['E4', q],
      ['C4', q],
      ['E4', q],
      ['F4', q],
      ['G4', h],
      ['E4', q],
      ['F4', q],
      ['G4', w],
    ]),
  },
]

export function getSong(id: string): Song | undefined {
  return SONGS.find((s) => s.id === id)
}
