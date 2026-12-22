/** Short melody demos for violin (bow-like held notes via duration). */

export type ViolinDemoEvent = {
  note: string
  /** Hold time before release (seconds) */
  hold: number
  /** Gap after release before next note */
  gap: number
  vel?: number
}

export type ViolinDemo = {
  name: string
  events: ViolinDemoEvent[]
}

type Beat = [note: string, hold: number, gap?: number]

function melody(beats: Beat[]): ViolinDemoEvent[] {
  return beats.map(([note, hold, gap]) => ({
    note,
    hold,
    gap: gap ?? 0.06,
    vel: 0.8,
  }))
}

export const VIOLIN_DEMOS: ViolinDemo[] = [
  {
    name: 'G 大调音阶',
    events: melody([
      ['G3', 0.32],
      ['A3', 0.32],
      ['B3', 0.32],
      ['C4', 0.32],
      ['D4', 0.32],
      ['E4', 0.32],
      ['F#4', 0.32],
      ['G4', 0.55],
    ]),
  },
  {
    name: '梁祝',
    events: melody([
      ['E5', 0.55],
      ['D5', 0.4],
      ['C5', 0.5],
      ['A4', 0.75],
      ['G4', 0.4],
      ['A4', 0.4],
      ['C5', 0.55],
      ['D5', 0.45],
      ['E5', 0.9],
      ['A4', 0.4],
      ['C5', 0.4],
      ['D5', 0.55],
      ['C5', 0.4],
      ['A4', 0.5],
      ['G4', 0.4],
      ['E4', 1.0],
    ]),
  },
  {
    name: '天空之城',
    events: melody([
      ['A3', 0.32],
      ['B3', 0.32],
      ['C4', 0.32],
      ['B3', 0.32],
      ['A3', 0.32],
      ['B3', 0.32],
      ['E3', 0.75],
      ['A3', 0.32],
      ['B3', 0.32],
      ['C4', 0.32],
      ['D4', 0.32],
      ['E4', 0.32],
      ['D4', 0.32],
      ['E4', 0.8],
      ['G4', 0.32],
      ['A4', 0.32],
      ['B4', 0.32],
      ['A4', 0.32],
      ['G4', 0.32],
      ['A4', 0.32],
      ['E4', 0.75],
      ['D4', 0.32],
      ['E4', 0.32],
      ['G4', 0.32],
      ['E4', 0.32],
      ['D4', 0.32],
      ['C4', 0.32],
      ['A3', 0.85],
    ]),
  },
  {
    name: '上海滩',
    events: melody([
      ['A3', 0.2],
      ['A3', 0.2],
      ['C4', 0.38],
      ['D4', 0.55],
      ['E4', 0.28],
      ['D4', 0.28],
      ['C4', 0.28],
      ['A3', 0.62],
      ['G3', 0.28],
      ['A3', 0.28],
      ['C4', 0.38],
      ['D4', 0.55],
      ['E4', 0.28],
      ['G4', 0.28],
      ['E4', 0.28],
      ['D4', 0.85],
      ['A3', 0.2],
      ['A3', 0.2],
      ['C4', 0.38],
      ['D4', 0.55],
      ['E4', 1.0],
    ]),
  },
  {
    name: '女儿情',
    events: melody([
      ['A4', 0.55],
      ['G4', 0.4],
      ['E4', 0.55],
      ['D4', 0.8],
      ['E4', 0.4],
      ['G4', 0.5],
      ['A4', 0.75],
      ['C5', 0.45],
      ['A4', 0.45],
      ['G4', 0.85],
      ['E4', 0.4],
      ['D4', 0.4],
      ['C4', 0.55],
      ['A3', 0.45],
      ['G3', 0.6],
      ['A3', 1.0],
    ]),
  },
]
