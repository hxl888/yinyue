<script setup lang="ts">
/**
 * Per-instrument headstock — must look obviously different:
 * - guitar: classic 3+3
 * - bass: Fender-style 4-inline (one side)
 * - violin: scroll + pegbox (wooden pegs)
 */
defineProps<{
  kind: 'guitar' | 'bass' | 'violin'
  activeIndex: number
  count: number
}>()

/** Guitar peg: left D/A/E = idx 2,1,0 → rows 0,1,2 */
function guitarPeg(i: number) {
  if (i < 3) return { side: 0 as const, row: 2 - i }
  return { side: 1 as const, row: i - 3 }
}

/** Bass 4-inline top→bottom = E A D G (idx 0..3) */
function bassPegY(i: number) {
  return 58 + i * 38
}

/** Violin pegbox: G D left (rows 1,0), A E right (rows 0,1) toward scroll */
function violinPeg(i: number) {
  // 0=G bottom-left, 1=D top-left, 2=A top-right, 3=E bottom-right
  if (i === 0) return { side: 0 as const, row: 1 }
  if (i === 1) return { side: 0 as const, row: 0 }
  if (i === 2) return { side: 1 as const, row: 0 }
  return { side: 1 as const, row: 1 }
}
</script>

<template>
  <!-- ========== GUITAR 3+3 ========== -->
  <svg
    v-if="kind === 'guitar'"
    class="hs"
    viewBox="0 0 280 320"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="g-wood" x1="0.15" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stop-color="#e0b07a" />
        <stop offset="35%" stop-color="#c8894a" />
        <stop offset="70%" stop-color="#a86a32" />
        <stop offset="100%" stop-color="#7a4520" />
      </linearGradient>
      <linearGradient id="g-neck" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#b8783c" />
        <stop offset="100%" stop-color="#5c3214" />
      </linearGradient>
      <linearGradient id="g-chrome" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stop-color="#ffffff" />
        <stop offset="40%" stop-color="#d8d5ce" />
        <stop offset="100%" stop-color="#8a8680" />
      </linearGradient>
      <linearGradient id="g-nut" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f5f0e6" />
        <stop offset="100%" stop-color="#c4bba8" />
      </linearGradient>
      <pattern id="g-grain" width="8" height="28" patternUnits="userSpaceOnUse">
        <path d="M1 0 Q4 14 1 28 M5 0 Q8 12 5 28" fill="none" stroke="rgba(60,30,10,0.14)" stroke-width="1.1" />
      </pattern>
      <filter id="g-glow" x="-40" y="-40" width="360" height="400" filterUnits="userSpaceOnUse">
        <feGaussianBlur stdDeviation="3.2" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="g-soft" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity="0.45" />
      </filter>
    </defs>

    <path d="M112 312 L112 216 Q112 204 140 204 Q168 204 168 216 L168 312 Z" fill="url(#g-neck)" filter="url(#g-soft)" />
    <rect x="118" y="220" width="44" height="92" fill="url(#g-grain)" opacity="0.55" />

    <path
      d="M108 216 C86 196 68 164 64 128 C60 96 68 70 88 52 C104 40 122 34 140 32 C158 34 176 40 192 52 C212 70 220 96 216 128 C212 164 194 196 172 216 Z"
      fill="url(#g-wood)"
      filter="url(#g-soft)"
    />
    <path
      d="M108 216 C86 196 68 164 64 128 C60 96 68 70 88 52 C104 40 122 34 140 32 C158 34 176 40 192 52 C212 70 220 96 216 128 C212 164 194 196 172 216 Z"
      fill="url(#g-grain)"
    />

    <rect x="116" y="210" width="48" height="8" rx="1.5" fill="url(#g-nut)" />

    <g v-for="side in ([0, 1] as const)" :key="'gm-' + side">
      <g v-for="row in 3" :key="'gr-' + side + row">
        <circle :cx="side === 0 ? 72 : 208" :cy="62 + (row - 1) * 46" r="13.5" fill="url(#g-chrome)" stroke="rgba(30,28,24,0.5)" />
        <circle :cx="side === 0 ? 72 : 208" :cy="62 + (row - 1) * 46" r="3.2" fill="#4a4640" />
        <rect :x="side === 0 ? 84 : 180" :y="58.5 + (row - 1) * 46" width="16" height="7" rx="2" fill="#b0aba3" />
        <circle :cx="side === 0 ? 102 : 178" :cy="62 + (row - 1) * 46" r="5.5" fill="url(#g-chrome)" />
      </g>
    </g>

    <g v-for="i in count" :key="'gs-' + (i - 1)">
      <template v-if="activeIndex === i - 1">
        <line :x1="122 + (i - 1) * 7.2" y1="312" :x2="122 + (i - 1) * 7.2" y2="218" stroke="#ffd54a" stroke-width="7" stroke-opacity="0.35" stroke-linecap="round" />
        <line :x1="122 + (i - 1) * 7.2" y1="214" :x2="guitarPeg(i - 1).side === 0 ? 102 : 178" :y2="62 + guitarPeg(i - 1).row * 46" stroke="#ffd54a" stroke-width="6" stroke-opacity="0.35" stroke-linecap="round" />
      </template>
      <line :x1="122 + (i - 1) * 7.2" y1="312" :x2="122 + (i - 1) * 7.2" y2="218" :stroke="activeIndex === i - 1 ? '#ffd54a' : 'rgba(245,240,230,0.78)'" :stroke-width="activeIndex === i - 1 ? 3 : 1.05 + (5 - (i - 1)) * 0.2" stroke-linecap="round" />
      <line :x1="122 + (i - 1) * 7.2" y1="214" :x2="guitarPeg(i - 1).side === 0 ? 102 : 178" :y2="62 + guitarPeg(i - 1).row * 46" :stroke="activeIndex === i - 1 ? '#ffd54a' : 'rgba(245,240,230,0.78)'" :stroke-width="activeIndex === i - 1 ? 2.8 : 1.05 + (5 - (i - 1)) * 0.18" stroke-linecap="round" />
      <circle v-if="activeIndex === i - 1" :cx="guitarPeg(i - 1).side === 0 ? 72 : 208" :cy="62 + guitarPeg(i - 1).row * 46" r="16" fill="none" stroke="#ffd54a" stroke-width="2.2" filter="url(#g-glow)" />
    </g>
  </svg>

  <!-- ========== BASS 4-inline (Fender style) ========== -->
  <svg
    v-else-if="kind === 'bass'"
    class="hs hs-bass"
    viewBox="0 0 260 320"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="b-wood" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#3a3a3c" />
        <stop offset="45%" stop-color="#1e1e20" />
        <stop offset="100%" stop-color="#0c0c0e" />
      </linearGradient>
      <linearGradient id="b-neck" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#c49a62" />
        <stop offset="100%" stop-color="#6e4520" />
      </linearGradient>
      <linearGradient id="b-chrome" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fff" />
        <stop offset="55%" stop-color="#c8c4bc" />
        <stop offset="100%" stop-color="#7a7670" />
      </linearGradient>
      <filter id="b-soft" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity="0.5" />
      </filter>
      <filter id="b-glow" x="-40" y="-40" width="340" height="400" filterUnits="userSpaceOnUse">
        <feGaussianBlur stdDeviation="3" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <!-- maple neck -->
    <path d="M108 312 L108 200 Q108 188 130 188 Q152 188 152 200 L152 312 Z" fill="url(#b-neck)" filter="url(#b-soft)" />

    <!-- elongated paddle head (black) — pegs all on LEFT -->
    <path
      d="
        M100 200
        L92 188
        L78 120
        L76 70
        Q76 48 98 42
        L168 38
        Q196 40 200 68
        L198 188
        L168 200
        Z
      "
      fill="url(#b-wood)"
      filter="url(#b-soft)"
      stroke="rgba(255,255,255,0.08)"
    />
    <!-- logo stub -->
    <text x="155" y="95" fill="rgba(255,213,74,0.35)" font-size="11" font-family="Georgia, serif" font-style="italic">Bass</text>

    <rect x="112" y="194" width="36" height="7" rx="1" fill="#d8d0c4" />

    <!-- 4 inline machines on left -->
    <g v-for="i in count" :key="'bm-' + (i - 1)">
      <circle :cx="68" :cy="bassPegY(i - 1)" r="12" fill="url(#b-chrome)" stroke="rgba(0,0,0,0.45)" />
      <circle :cx="68" :cy="bassPegY(i - 1)" r="3" fill="#333" />
      <rect x="78" :y="bassPegY(i - 1) - 3.5" width="18" height="7" rx="2" fill="#aaa" />
      <circle :cx="100" :cy="bassPegY(i - 1)" r="5" fill="url(#b-chrome)" />
    </g>

    <g v-for="i in count" :key="'bs-' + (i - 1)">
      <template v-if="activeIndex === i - 1">
        <line :x1="118 + (i - 1) * 7.5" y1="312" :x2="118 + (i - 1) * 7.5" y2="201" stroke="#ffd54a" stroke-width="7" stroke-opacity="0.35" stroke-linecap="round" />
        <line :x1="118 + (i - 1) * 7.5" y1="198" x2="100" :y2="bassPegY(i - 1)" stroke="#ffd54a" stroke-width="6" stroke-opacity="0.35" stroke-linecap="round" />
      </template>
      <line :x1="118 + (i - 1) * 7.5" y1="312" :x2="118 + (i - 1) * 7.5" y2="201" :stroke="activeIndex === i - 1 ? '#ffd54a' : 'rgba(245,240,230,0.72)'" :stroke-width="activeIndex === i - 1 ? 3.2 : 1.4 + (3 - (i - 1)) * 0.25" stroke-linecap="round" />
      <line :x1="118 + (i - 1) * 7.5" y1="198" x2="100" :y2="bassPegY(i - 1)" :stroke="activeIndex === i - 1 ? '#ffd54a' : 'rgba(245,240,230,0.72)'" :stroke-width="activeIndex === i - 1 ? 2.8 : 1.3" stroke-linecap="round" />
      <circle v-if="activeIndex === i - 1" cx="68" :cy="bassPegY(i - 1)" r="15" fill="none" stroke="#ffd54a" stroke-width="2.2" filter="url(#b-glow)" />
    </g>
  </svg>

  <!-- ========== VIOLIN scroll + pegbox ========== -->
  <svg
    v-else
    class="hs hs-violin"
    viewBox="0 0 240 320"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="v-wood" x1="0.2" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stop-color="#d4a06a" />
        <stop offset="40%" stop-color="#b86a32" />
        <stop offset="100%" stop-color="#6a3818" />
      </linearGradient>
      <linearGradient id="v-neck" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#c88848" />
        <stop offset="100%" stop-color="#5a3014" />
      </linearGradient>
      <linearGradient id="v-peg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#8b5a2b" />
        <stop offset="100%" stop-color="#3e2210" />
      </linearGradient>
      <filter id="v-soft" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity="0.45" />
      </filter>
      <filter id="v-glow" x="-40" y="-40" width="320" height="400" filterUnits="userSpaceOnUse">
        <feGaussianBlur stdDeviation="3" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <!-- fingerboard / neck -->
    <path d="M102 312 L102 210 Q102 198 120 198 Q138 198 138 210 L138 312 Z" fill="url(#v-neck)" filter="url(#v-soft)" />
    <rect x="108" y="212" width="24" height="100" rx="2" fill="#1a120c" opacity="0.55" />

    <!-- pegbox -->
    <path
      d="
        M98 210
        L92 170
        L90 118
        Q90 102 108 96
        L132 96
        Q150 102 150 118
        L148 170
        L142 210
        Z
      "
      fill="url(#v-wood)"
      filter="url(#v-soft)"
    />

    <!-- scroll (volute) — signature violin look -->
    <path
      d="
        M120 96
        C148 92 168 78 166 58
        C164 38 146 28 128 32
        C112 36 104 50 110 64
        C116 76 132 78 138 68
        C142 60 136 52 126 54
        C118 56 116 64 122 68
      "
      fill="url(#v-wood)"
      stroke="rgba(40,20,8,0.35)"
      stroke-width="1.2"
      filter="url(#v-soft)"
    />
    <circle cx="128" cy="62" r="4" fill="#5a3014" />

    <!-- nut -->
    <rect x="106" y="204" width="28" height="6" rx="1" fill="#e8e0d4" />

    <!-- wooden pegs 2+2 -->
    <g v-for="i in count" :key="'vp-' + (i - 1)">
      <!-- shaft -->
      <ellipse
        :cx="violinPeg(i - 1).side === 0 ? 78 : 162"
        :cy="118 + violinPeg(i - 1).row * 36"
        rx="16"
        ry="7"
        fill="url(#v-peg)"
        stroke="rgba(20,10,4,0.4)"
      />
      <circle
        :cx="violinPeg(i - 1).side === 0 ? 62 : 178"
        :cy="118 + violinPeg(i - 1).row * 36"
        r="9"
        fill="url(#v-peg)"
        stroke="rgba(255,220,160,0.15)"
      />
      <circle
        :cx="violinPeg(i - 1).side === 0 ? 62 : 178"
        :cy="118 + violinPeg(i - 1).row * 36"
        r="3"
        fill="#2a1608"
      />
      <!-- post on face -->
      <circle
        :cx="violinPeg(i - 1).side === 0 ? 100 : 140"
        :cy="118 + violinPeg(i - 1).row * 36"
        r="4.5"
        fill="#5a3014"
      />
    </g>

    <g v-for="i in count" :key="'vs-' + (i - 1)">
      <template v-if="activeIndex === i - 1">
        <line :x1="112 + (i - 1) * 5.2" y1="312" :x2="112 + (i - 1) * 5.2" y2="210" stroke="#ffd54a" stroke-width="6" stroke-opacity="0.35" stroke-linecap="round" />
        <line :x1="112 + (i - 1) * 5.2" y1="207" :x2="violinPeg(i - 1).side === 0 ? 100 : 140" :y2="118 + violinPeg(i - 1).row * 36" stroke="#ffd54a" stroke-width="5" stroke-opacity="0.35" stroke-linecap="round" />
      </template>
      <line :x1="112 + (i - 1) * 5.2" y1="312" :x2="112 + (i - 1) * 5.2" y2="210" :stroke="activeIndex === i - 1 ? '#ffd54a' : 'rgba(245,240,230,0.75)'" :stroke-width="activeIndex === i - 1 ? 2.6 : 1.15" stroke-linecap="round" />
      <line :x1="112 + (i - 1) * 5.2" y1="207" :x2="violinPeg(i - 1).side === 0 ? 100 : 140" :y2="118 + violinPeg(i - 1).row * 36" :stroke="activeIndex === i - 1 ? '#ffd54a' : 'rgba(245,240,230,0.75)'" :stroke-width="activeIndex === i - 1 ? 2.4 : 1.1" stroke-linecap="round" />
      <circle
        v-if="activeIndex === i - 1"
        :cx="violinPeg(i - 1).side === 0 ? 62 : 178"
        :cy="118 + violinPeg(i - 1).row * 36"
        r="14"
        fill="none"
        stroke="#ffd54a"
        stroke-width="2"
        filter="url(#v-glow)"
      />
    </g>
  </svg>
</template>

<style scoped>
.hs {
  width: min(78%, 15rem);
  height: auto;
  display: block;
  margin: 0.1rem auto 0;
  position: relative;
  z-index: 1;
}

.hs-bass {
  width: min(72%, 13.5rem);
}

.hs-violin {
  width: min(64%, 12rem);
}
</style>
