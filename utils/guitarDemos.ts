/** Chord-progression practice (not song melodies — those live in songs.ts). */

export type GuitarProg = {
  id: string
  name: string
  tip: string
  chords: string[]
}

export const GUITAR_PROGS: GuitarProg[] = [
  {
    id: 'em-am-c-g',
    name: 'Em–Am–C–G',
    tip: '民谣入门万能进行',
    chords: ['Em', 'Am', 'C', 'G'],
  },
  {
    id: 'c-g-am-f',
    name: 'C–G–Am–F',
    tip: '流行歌最常见四和弦',
    chords: ['C', 'G', 'Am', 'F'],
  },
  {
    id: 'am-f-c-g',
    name: 'Am–F–C–G',
    tip: '情歌 / 抒情常用',
    chords: ['Am', 'F', 'C', 'G'],
  },
  {
    id: 'g-em-c-d',
    name: 'G–Em–C–D',
    tip: '民谣另一路经典',
    chords: ['G', 'Em', 'C', 'D'],
  },
]
