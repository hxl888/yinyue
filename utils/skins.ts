export type SkinId = 'stage' | 'night' | 'jazz' | 'folk' | 'rock' | 'sakura'

export type Skin = {
  id: SkinId
  name: string
  tip: string
  /** Preview swatch */
  swatch: [string, string]
  vars: Record<string, string>
}

export const SKIN_STORAGE_KEY = 'yinyue-skin'

export const SKINS: Skin[] = [
  {
    id: 'stage',
    name: '青台',
    tip: '默认 · 清爽练习台',
    swatch: ['#2f6b5c', '#e85d3b'],
    vars: {
      '--bg': '#e8eef2',
      '--bg-deep': '#d5e0e8',
      '--ink': '#142018',
      '--ink-soft': '#3a4a42',
      '--muted': '#6a7a72',
      '--line': 'rgba(20, 32, 24, 0.12)',
      '--panel': 'rgba(255, 255, 255, 0.62)',
      '--panel-solid': '#f4f7f9',
      '--accent': '#e85d3b',
      '--accent-deep': '#c4472a',
      '--teal': '#2f6b5c',
      '--teal-soft': '#4f8f7d',
      '--wood': '#8b5e3c',
      '--shadow': '0 24px 60px rgba(20, 32, 24, 0.12)',
      '--header-bg': 'rgba(232, 238, 242, 0.82)',
      '--glow-a': 'rgba(232, 93, 59, 0.14)',
      '--glow-b': 'rgba(47, 107, 92, 0.16)',
      '--bg-top': '#f2f6f8',
    },
  },
  {
    id: 'night',
    name: '夜场',
    tip: '暗场 · 舞台感',
    swatch: ['#1a2430', '#5ec4a8'],
    vars: {
      '--bg': '#121820',
      '--bg-deep': '#0c1016',
      '--ink': '#e8eef4',
      '--ink-soft': '#b7c4d0',
      '--muted': '#7f8f9e',
      '--line': 'rgba(232, 238, 244, 0.12)',
      '--panel': 'rgba(28, 36, 46, 0.72)',
      '--panel-solid': '#1c2430',
      '--accent': '#ff7a59',
      '--accent-deep': '#e85d3b',
      '--teal': '#5ec4a8',
      '--teal-soft': '#7dd6bc',
      '--wood': '#c49a6c',
      '--shadow': '0 24px 60px rgba(0, 0, 0, 0.45)',
      '--header-bg': 'rgba(18, 24, 32, 0.88)',
      '--glow-a': 'rgba(255, 122, 89, 0.16)',
      '--glow-b': 'rgba(94, 196, 168, 0.14)',
      '--bg-top': '#18202a',
    },
  },
  {
    id: 'jazz',
    name: '爵士',
    tip: '暖金 · 酒吧灯光',
    swatch: ['#3d2a1a', '#d4a017'],
    vars: {
      '--bg': '#f3ebe0',
      '--bg-deep': '#e5d5c2',
      '--ink': '#2a1c12',
      '--ink-soft': '#5a4332',
      '--muted': '#8a705c',
      '--line': 'rgba(42, 28, 18, 0.12)',
      '--panel': 'rgba(255, 250, 243, 0.7)',
      '--panel-solid': '#fff8f0',
      '--accent': '#c45c26',
      '--accent-deep': '#a3481c',
      '--teal': '#6b4e2e',
      '--teal-soft': '#8a6a42',
      '--wood': '#a0672e',
      '--shadow': '0 24px 60px rgba(42, 28, 18, 0.14)',
      '--header-bg': 'rgba(243, 235, 224, 0.88)',
      '--glow-a': 'rgba(212, 160, 23, 0.18)',
      '--glow-b': 'rgba(196, 92, 38, 0.12)',
      '--bg-top': '#faf4eb',
    },
  },
  {
    id: 'folk',
    name: '民谣',
    tip: '木色 · 户外小调',
    swatch: ['#4a6741', '#c4a574'],
    vars: {
      '--bg': '#eef2ea',
      '--bg-deep': '#dce5d4',
      '--ink': '#1c2418',
      '--ink-soft': '#3f4a38',
      '--muted': '#6f7a66',
      '--line': 'rgba(28, 36, 24, 0.12)',
      '--panel': 'rgba(255, 255, 255, 0.58)',
      '--panel-solid': '#f6f8f3',
      '--accent': '#b85c38',
      '--accent-deep': '#9a4a2c',
      '--teal': '#4a6741',
      '--teal-soft': '#6a8a5e',
      '--wood': '#9a7348',
      '--shadow': '0 24px 60px rgba(28, 36, 24, 0.12)',
      '--header-bg': 'rgba(238, 242, 234, 0.88)',
      '--glow-a': 'rgba(184, 92, 56, 0.12)',
      '--glow-b': 'rgba(74, 103, 65, 0.14)',
      '--bg-top': '#f5f7f1',
    },
  },
  {
    id: 'rock',
    name: '摇滚',
    tip: '炭黑 · 强节奏',
    swatch: ['#1a1214', '#e23d3d'],
    vars: {
      '--bg': '#161214',
      '--bg-deep': '#0e0b0c',
      '--ink': '#f2e9ea',
      '--ink-soft': '#cbb6ba',
      '--muted': '#8f7a7e',
      '--line': 'rgba(242, 233, 234, 0.12)',
      '--panel': 'rgba(32, 24, 28, 0.75)',
      '--panel-solid': '#22181c',
      '--accent': '#e23d3d',
      '--accent-deep': '#c22e2e',
      '--teal': '#d4a0a8',
      '--teal-soft': '#e0b8be',
      '--wood': '#b88858',
      '--shadow': '0 24px 60px rgba(0, 0, 0, 0.5)',
      '--header-bg': 'rgba(22, 18, 20, 0.9)',
      '--glow-a': 'rgba(226, 61, 61, 0.18)',
      '--glow-b': 'rgba(180, 80, 100, 0.12)',
      '--bg-top': '#1e1618',
    },
  },
  {
    id: 'sakura',
    name: '樱音',
    tip: '浅樱 · 轻柔弹奏',
    swatch: ['#d4849a', '#6b8f9e'],
    vars: {
      '--bg': '#f7eef2',
      '--bg-deep': '#ecdfe6',
      '--ink': '#2a1820',
      '--ink-soft': '#5a3a46',
      '--muted': '#8a6874',
      '--line': 'rgba(42, 24, 32, 0.1)',
      '--panel': 'rgba(255, 255, 255, 0.68)',
      '--panel-solid': '#fff7fa',
      '--accent': '#d4849a',
      '--accent-deep': '#b86880',
      '--teal': '#6b8f9e',
      '--teal-soft': '#84a8b6',
      '--wood': '#a87868',
      '--shadow': '0 24px 60px rgba(42, 24, 32, 0.1)',
      '--header-bg': 'rgba(247, 238, 242, 0.88)',
      '--glow-a': 'rgba(212, 132, 154, 0.16)',
      '--glow-b': 'rgba(107, 143, 158, 0.12)',
      '--bg-top': '#fcf6f8',
    },
  },
]

export function getSkin(id: string | null | undefined): Skin {
  return SKINS.find((s) => s.id === id) ?? SKINS[0]
}

export function applySkin(id: SkinId | string) {
  if (typeof document === 'undefined') return
  const skin = getSkin(id)
  const root = document.documentElement
  root.setAttribute('data-skin', skin.id)
  for (const [k, v] of Object.entries(skin.vars)) {
    root.style.setProperty(k, v)
  }
}
