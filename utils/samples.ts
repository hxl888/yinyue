/**
 * Sparse multi-samples from /public/samples.
 * Use page-relative paths — never import.meta.env.BASE_URL (Vite/Nuxt dev sets it to /_nuxt/,
 * which 404s public files). From /piano or /yinyue/piano, "samples/…" resolves correctly.
 */
export const SAMPLE_BASE = 'samples/'

export const PIANO_URLS: Record<string, string> = {
  C2: 'C2.mp3',
  A2: 'A2.mp3',
  C3: 'C3.mp3',
  'D#3': 'Ds3.mp3',
  'F#3': 'Fs3.mp3',
  A3: 'A3.mp3',
  C4: 'C4.mp3',
  'D#4': 'Ds4.mp3',
  'F#4': 'Fs4.mp3',
  A4: 'A4.mp3',
  C5: 'C5.mp3',
  'D#5': 'Ds5.mp3',
  'F#5': 'Fs5.mp3',
  A5: 'A5.mp3',
  C6: 'C6.mp3',
}

export const GUITAR_URLS: Record<string, string> = {
  E2: 'E2.mp3',
  'F#2': 'Fs2.mp3',
  A2: 'A2.mp3',
  C3: 'C3.mp3',
  'D#3': 'Ds3.mp3',
  'F#3': 'Fs3.mp3',
  A3: 'A3.mp3',
  C4: 'C4.mp3',
  'D#4': 'Ds4.mp3',
  'F#4': 'Fs4.mp3',
  A4: 'A4.mp3',
  C5: 'C5.mp3',
}

export const BASS_URLS: Record<string, string> = {
  'C#1': 'Cs1.mp3',
  E1: 'E1.mp3',
  G1: 'G1.mp3',
  'A#1': 'As1.mp3',
  'C#2': 'Cs2.mp3',
  E2: 'E2.mp3',
  G2: 'G2.mp3',
  'A#2': 'As2.mp3',
  'C#3': 'Cs3.mp3',
  E3: 'E3.mp3',
  G3: 'G3.mp3',
  'A#3': 'As3.mp3',
  E4: 'E4.mp3',
}

/** Violin library only ships natural notes — Sampler interpolates the rest. */
export const VIOLIN_URLS: Record<string, string> = {
  G3: 'G3.mp3',
  A3: 'A3.mp3',
  C4: 'C4.mp3',
  E4: 'E4.mp3',
  G4: 'G4.mp3',
  A4: 'A4.mp3',
  C5: 'C5.mp3',
  E5: 'E5.mp3',
  G5: 'G5.mp3',
  A5: 'A5.mp3',
  C6: 'C6.mp3',
}

/**
 * Suona multi-samples：sn7「有点意思」加性合成；高音不再贴百鸟录音（会漏进别的声）。
 * `sn20-*` 绕过旧缓存。
 */
export const SUONA_URLS: Record<string, string> = {
  'A#3': 'sn20-As3.wav',
  D4: 'sn20-D4.wav',
  F4: 'sn20-F4.wav',
  'A#4': 'sn20-As4.wav',
  D5: 'sn20-D5.wav',
  F5: 'sn20-F5.wav',
  'A#5': 'sn20-As5.wav',
  D6: 'sn20-D6.wav',
  F6: 'sn20-F6.wav',
}

export const DRUM_BASE = 'samples/drums/'

export const DRUM_KITS = {
  acoustic: {
    label: '原声套鼓',
    path: 'acoustic/',
    pads: {
      kick: 'kick.mp3',
      snare: 'snare.mp3',
      hihat: 'hihat.mp3',
      tom1: 'tom1.mp3',
      tom2: 'tom2.mp3',
      tom3: 'tom3.mp3',
    },
  },
  techno: {
    label: '电子 Techno',
    path: 'techno/',
    pads: {
      kick: 'kick.mp3',
      snare: 'snare.mp3',
      hihat: 'hihat.mp3',
      tom1: 'tom1.mp3',
      tom2: 'tom2.mp3',
      tom3: 'tom3.mp3',
    },
  },
  linn: {
    label: 'LinnDrum',
    path: 'linn/',
    pads: {
      kick: 'kick.mp3',
      snare: 'snare.mp3',
      hihat: 'hihat.mp3',
      tom1: 'tom1.mp3',
      tom2: 'tom2.mp3',
      tom3: 'tom3.mp3',
    },
  },
} as const

export type DrumKitId = keyof typeof DRUM_KITS

export const INSTRUMENTS = [
  {
    id: 'piano',
    name: '三角钢琴',
    short: '钢琴',
    en: 'Grand Piano',
    path: '/piano',
    blurb: '有力度与延音，还能听上海滩等经典曲目。',
    accent: '#e85d3b',
  },
  {
    id: 'drums',
    name: '架子鼓',
    short: '架子鼓',
    en: 'Drum Kit',
    path: '/drums',
    blurb: '镲片齐全，鼓机可编排 Rock 律动。',
    accent: '#2f6b5c',
  },
  {
    id: 'guitar',
    name: '木吉他',
    short: '吉他',
    en: 'Acoustic Guitar',
    path: '/guitar',
    blurb: 'Capo + 和弦指法点亮，扫弦更自然。',
    accent: '#8b5e3c',
  },
  {
    id: 'bass',
    name: '电贝斯',
    short: '贝斯',
    en: 'Electric Bass',
    path: '/bass',
    blurb: '根音五度与 Walking 短句，稳节奏。',
    accent: '#1f4e6b',
  },
  {
    id: 'violin',
    name: '小提琴',
    short: '小提琴',
    en: 'Violin',
    path: '/violin',
    blurb: '空弦高亮，按住如运弓。',
    accent: '#6b3a5a',
  },
  {
    id: 'suona',
    name: '唢呐',
    short: '唢呐',
    en: 'Suona',
    path: '/suona',
    blurb: '按住吹奏，喜庆高亮，适合民乐旋律。',
    accent: '#b83a2a',
  },
] as const

export type InstrumentId = (typeof INSTRUMENTS)[number]['id']
