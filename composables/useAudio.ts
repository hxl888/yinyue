import { shallowRef, ref } from 'vue'
import type * as ToneType from 'tone'
import {
  BASS_URLS,
  DRUM_BASE,
  DRUM_KITS,
  GUITAR_URLS,
  PIANO_URLS,
  SAMPLE_BASE,
  SUONA_URLS,
  VIOLIN_URLS,
  type DrumKitId,
} from '~/utils/samples'

type ToneModule = typeof ToneType
type Melodic = 'piano' | 'guitar' | 'bass' | 'violin' | 'suona'

const ready = ref(false)
const loading = ref(false)
const error = ref<string | null>(null)
const started = ref(false)
const loaded = ref<Record<string, boolean>>({})
const masterVolume = ref(0.85)
const bpm = ref(100)
const metroOn = ref(false)
const recording = ref(false)

let Tone: ToneModule | null = null
let reverb: ToneType.Reverb | null = null
let masterGain: ToneType.Gain | null = null
let recorder: ToneType.Recorder | null = null
let metroSynth: ToneType.MembraneSynth | null = null
let metroId: number | null = null
let crashSynth: ToneType.MetalSynth | null = null
let rideSynth: ToneType.MetalSynth | null = null
let openHatSynth: ToneType.NoiseSynth | null = null
/** Song demo uses the real instrument Sampler through a mute-able gain. */
let demoGain: ToneType.Gain | null = null
let demoEndTimer: number | null = null
let demoColor: Melodic | null = null
let demoGen = 0
/** Transport.schedule ids — cleared on stop so pending notes never fire. */
let demoSchedIds: number[] = []
/** Where the sampler was connected before a demo hijack. */
let demoPrevDest: ToneType.ToneAudioNode | null = null

const piano = shallowRef<ToneType.Sampler | null>(null)
const guitar = shallowRef<ToneType.Sampler | null>(null)
const bass = shallowRef<ToneType.Sampler | null>(null)
const violin = shallowRef<ToneType.Sampler | null>(null)
const suona = shallowRef<ToneType.Sampler | null>(null)
const drums = shallowRef<ToneType.Players | null>(null)
const activeDrumKit = ref<DrumKitId>('acoustic')

/** Prevent unlock + auto-ensure from racing two Samplers for the same kit. */
let startInflight: Promise<void> | null = null
const melodicInflight: Partial<Record<Melodic, Promise<void>>> = {}
let drumInflight: Promise<void> | null = null
let busInflight: Promise<void> | null = null

const MELODIC_SPEC: Record<
  Melodic,
  { dir: string; urls: Record<string, string>; release: number; wet: boolean; attack?: number }
> = {
  // Longer release so demo melodies don't get chopped between notes
  piano: { dir: 'piano', urls: PIANO_URLS, release: 2.2, wet: true },
  guitar: { dir: 'guitar-acoustic', urls: GUITAR_URLS, release: 0.7, wet: false },
  bass: { dir: 'bass-electric', urls: BASS_URLS, release: 1.15, wet: false },
  violin: { dir: 'violin', urls: VIOLIN_URLS, release: 2.8, wet: true },
  // 录音簧片干声：稍慢起吹减电子感，短收气
  suona: { dir: 'suona', urls: SUONA_URLS, release: 0.28, wet: false, attack: 0.02 },
}

const refs: Record<Melodic, typeof piano> = { piano, guitar, bass, violin, suona }

function melodicDest(name: Melodic): ToneType.ToneAudioNode {
  if (MELODIC_SPEC[name].wet && reverb) return reverb
  return masterGain!
}

function loadSampler(
  T: ToneModule,
  dir: string,
  urls: Record<string, string>,
  release = 1,
  attack = 0,
): Promise<ToneType.Sampler> {
  return new Promise((resolve, reject) => {
    let settled = false
    const timer = window.setTimeout(() => {
      if (settled) return
      settled = true
      sampler.dispose()
      reject(new Error(`加载超时：${dir}`))
    }, 45000)

    const sampler = new T.Sampler({
      urls,
      baseUrl: `${SAMPLE_BASE}${dir}/`,
      attack,
      release,
      onload: () => {
        if (settled) return
        settled = true
        window.clearTimeout(timer)
        resolve(sampler)
      },
      onerror: (e) => {
        if (settled) return
        settled = true
        window.clearTimeout(timer)
        sampler.dispose()
        reject(e instanceof Error ? e : new Error(`采样加载失败：${dir}`))
      },
    })
  })
}

async function ensureTone() {
  if (Tone) return Tone
  Tone = await import('tone')
  return Tone
}

async function ensureBus(T: ToneModule) {
  if (masterGain && reverb && metroSynth) return
  if (busInflight) {
    await busInflight
    return
  }
  busInflight = (async () => {
    if (!masterGain) {
      masterGain = new T.Gain(masterVolume.value).toDestination()
    }
    if (!recorder) {
      recorder = new T.Recorder()
      masterGain.connect(recorder)
    }
    if (!reverb) {
      reverb = new T.Reverb({ decay: 2.4, wet: 0.18 })
      await reverb.generate()
      reverb.connect(masterGain)
    }
    if (!crashSynth) {
      crashSynth = new T.MetalSynth({
        envelope: { attack: 0.001, decay: 1.6, release: 0.3 },
        harmonicity: 5.1,
        modulationIndex: 40,
        resonance: 3500,
        octaves: 1.4,
      })
      crashSynth.volume.value = -14
      crashSynth.connect(masterGain)
    }
    if (!rideSynth) {
      rideSynth = new T.MetalSynth({
        envelope: { attack: 0.001, decay: 0.7, release: 0.25 },
        harmonicity: 4.2,
        modulationIndex: 18,
        resonance: 2800,
        octaves: 0.9,
      })
      rideSynth.volume.value = -16
      rideSynth.connect(masterGain)
    }
    if (!openHatSynth) {
      openHatSynth = new T.NoiseSynth({
        noise: { type: 'white' },
        envelope: { attack: 0.001, decay: 0.28, sustain: 0, release: 0.08 },
      })
      openHatSynth.volume.value = -12
      openHatSynth.connect(masterGain)
    }
    if (!metroSynth) {
      metroSynth = new T.MembraneSynth({
        pitchDecay: 0.008,
        octaves: 2,
        envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.04 },
      })
      metroSynth.volume.value = -8
      metroSynth.connect(masterGain)
    }
  })()
  try {
    await busInflight
  } finally {
    busInflight = null
  }
}

function clampVel(v: number) {
  return Math.min(1, Math.max(0.12, v))
}

export function useAudio() {
  async function start(instrument?: Melodic | 'drums') {
    if (startInflight) {
      await startInflight
      if (instrument && instrument !== 'drums') await ensureMelodic(instrument)
      else if (instrument === 'drums' && !drums.value) await loadDrumKit(activeDrumKit.value)
      return
    }

    loading.value = true
    error.value = null
    startInflight = (async () => {
      const T = await ensureTone()
      await T.start()
      started.value = true
      await ensureBus(T)

      if (!instrument || instrument === 'drums') {
        if (!drums.value) await loadDrumKit(activeDrumKit.value)
      }
      if (instrument && instrument !== 'drums') {
        await ensureMelodic(instrument)
      }
      if (!instrument) {
        await ensureMelodic('piano')
      }

      ready.value = true
    })()

    try {
      await startInflight
    } catch (e) {
      console.error(e)
      const msg = e instanceof Error ? e.message : String(e)
      error.value = msg.includes('超时')
        ? '音色加载超时，请检查网络后重试。'
        : '音色加载失败，请检查网络后重试。'
      throw e
    } finally {
      startInflight = null
      loading.value = false
    }
  }

  async function ensureMelodic(name: Melodic) {
    if (refs[name].value) {
      loaded.value = { ...loaded.value, [name]: true }
      return
    }
    if (melodicInflight[name]) {
      await melodicInflight[name]
      return
    }
    melodicInflight[name] = (async () => {
      const T = await ensureTone()
      await ensureBus(T)
      if (refs[name].value) return
      const spec = MELODIC_SPEC[name]
      const s = await loadSampler(T, spec.dir, spec.urls, spec.release, spec.attack ?? 0)
      s.connect(melodicDest(name))
      refs[name].value = s
      loaded.value = { ...loaded.value, [name]: true }
    })()
    try {
      await melodicInflight[name]
    } finally {
      delete melodicInflight[name]
    }
  }

  async function loadDrumKit(kit: DrumKitId) {
    if (drums.value && activeDrumKit.value === kit) {
      loaded.value = { ...loaded.value, drums: true }
      return
    }
    if (drumInflight) {
      await drumInflight
      if (drums.value && activeDrumKit.value === kit) return
    }
    drumInflight = (async () => {
      const T = await ensureTone()
      await ensureBus(T)
      const def = DRUM_KITS[kit]
      const urls: Record<string, string> = {}
      for (const [pad, file] of Object.entries(def.pads)) {
        urls[pad] = `${DRUM_BASE}${def.path}${file}`
      }
      let failed: unknown = null
      const players = new T.Players({
        urls,
        onerror: (e) => {
          failed = e
          console.error('drum load error', e)
        },
      })
      const timer = window.setTimeout(() => {
        failed = failed ?? new Error(`加载超时：drums/${kit}`)
      }, 45000)
      try {
        await T.loaded()
      } finally {
        window.clearTimeout(timer)
      }
      if (failed) {
        players.dispose()
        throw failed instanceof Error ? failed : new Error(`采样加载失败：drums/${kit}`)
      }
      players.connect(masterGain!)
      drums.value?.dispose()
      drums.value = players
      activeDrumKit.value = kit
      loaded.value = { ...loaded.value, drums: true }
    })()
    try {
      await drumInflight
    } finally {
      drumInflight = null
    }
  }

  function setMasterVolume(v: number) {
    masterVolume.value = clampVel(v)
    if (masterGain) masterGain.gain.rampTo(masterVolume.value, 0.05)
  }

  function playNote(
    instrument: Melodic,
    note: string,
    duration: number | string = '8n',
    velocity = 0.85,
    time?: number,
  ) {
    const s = refs[instrument].value
    if (!s || !Tone) return
    s.triggerAttackRelease(note, duration, time ?? Tone.now(), clampVel(velocity))
  }

  /** AudioContext current time (seconds). */
  function audioNow() {
    return Tone?.now() ?? 0
  }

  function attack(instrument: Melodic, note: string, velocity = 0.85) {
    const s = refs[instrument].value
    if (!s) return
    s.triggerAttack(note, Tone!.now(), clampVel(velocity))
  }

  function release(instrument: Melodic, note: string) {
    const s = refs[instrument].value
    if (!s) return
    s.triggerRelease(note, Tone!.now())
  }

  function releaseAll(instrument: Melodic) {
    const s = refs[instrument].value
    if (!s) return
    s.releaseAll(Tone!.now())
  }

  function restoreDemoSampler() {
    if (!demoColor) return
    const s = refs[demoColor].value
    if (s) {
      try {
        // Stay silent while reconnecting so any release tail doesn't jump to speakers
        s.volume.value = -Infinity
        s.releaseAll(Tone?.now())
        s.disconnect()
        if (demoPrevDest) s.connect(demoPrevDest)
        else if (masterGain) s.connect(melodicDest(demoColor))
        s.volume.value = 0
      } catch {
        /* ignore */
      }
    }
    demoColor = null
    demoPrevDest = null
  }

  function stopDemoSynth() {
    demoGen++
    if (demoEndTimer != null) {
      window.clearTimeout(demoEndTimer)
      demoEndTimer = null
    }
    // Drop pending Transport callbacks before reconnecting the sampler
    if (Tone && demoSchedIds.length) {
      for (const id of demoSchedIds) {
        try {
          Tone.Transport.clear(id)
        } catch {
          /* ignore */
        }
      }
      demoSchedIds = []
    }
    // Mute first so any voice still in envelope dies silently
    if (demoGain) {
      try {
        demoGain.gain.value = 0
      } catch {
        /* ignore */
      }
    }
    if (demoColor) {
      const s = refs[demoColor].value
      if (s) {
        try {
          s.releaseAll(Tone?.now())
        } catch {
          /* ignore */
        }
      }
    }
    restoreDemoSampler()
    if (demoGain) {
      try {
        demoGain.disconnect()
        demoGain.dispose()
      } catch {
        /* ignore */
      }
      demoGain = null
    }
  }

  /**
   * Play song on the real instrument samples (not a beep synth).
   * Notes are scheduled on Transport so stop can clear them; demoGain mutes tails.
   */
  async function playDemoMelody(
    events: { note: string; gap: number; dur: number; vel: number }[],
    color: Melodic = 'piano',
  ): Promise<number> {
    stopDemoSynth()
    if (!events.length) return 0
    const gen = demoGen
    const T = await ensureTone()
    await T.start()
    await ensureBus(T)
    await ensureMelodic(color)
    if (gen !== demoGen) return 0

    const s = refs[color].value
    if (!s) return 0

    const dest = melodicDest(color)
    demoGain = new T.Gain(1)
    demoGain.connect(dest)

    // Hijack sampler output so stop() can silence ringing notes instantly
    demoPrevDest = dest
    try {
      s.disconnect()
    } catch {
      /* ignore */
    }
    s.connect(demoGain)
    s.volume.value = 0
    demoColor = color

    if (T.Transport.state !== 'started') {
      T.Transport.start()
    }
    const t0 = T.Transport.seconds + 0.06
    let cursor = 0
    demoSchedIds = []
    for (const ev of events) {
      if (gen !== demoGen) {
        stopDemoSynth()
        return 0
      }
      // Honor expressMelody timing — do not re-quantize gaps/durs here
      const gap = Math.max(0.08, ev.gap)
      const dur = Math.max(0.1, ev.dur ?? gap * 1.05)
      const note = ev.note
      const vel = clampVel(ev.vel)
      const when = t0 + cursor
      const id = T.Transport.schedule((time) => {
        if (gen !== demoGen) return
        s.triggerAttackRelease(note, dur, time, vel)
      }, when)
      demoSchedIds.push(id)
      cursor += gap
    }

    demoEndTimer = window.setTimeout(() => {
      if (gen === demoGen) stopDemoSynth()
    }, (cursor + 1.2) * 1000)
    return cursor
  }

  function hitDrum(pad: string, velocity = 1, time?: number) {
    const vel = clampVel(velocity)
    const now = time ?? Tone!.now()

    if (pad === 'crash' && crashSynth) {
      crashSynth.triggerAttackRelease('C5', '2n', now, vel * 0.7)
      return
    }
    if (pad === 'ride' && rideSynth) {
      rideSynth.triggerAttackRelease('E4', '8n', now, vel * 0.55)
      return
    }
    if (pad === 'hatOpen' && openHatSynth) {
      openHatSynth.volume.value = Tone!.gainToDb(vel * 0.5)
      openHatSynth.triggerAttackRelease('16n', now)
      return
    }

    const sample = pad === 'hatClosed' ? 'hihat' : pad
    const p = drums.value
    if (!p || !p.has(sample)) return
    const player = p.player(sample)
    try {
      if (time == null && player.state === 'started') player.stop()
    } catch {
      /* ignore */
    }
    player.volume.value = Tone!.gainToDb(vel)
    player.start(now, 0)
  }

  async function startRecording() {
    if (!recorder || recording.value) return
    await recorder.start()
    recording.value = true
  }

  async function stopRecording(): Promise<Blob | null> {
    if (!recorder || !recording.value) return null
    const blob = await recorder.stop()
    recording.value = false
    return blob
  }

  function downloadRecording(blob: Blob, name = `yinyue-${Date.now()}.webm`) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    URL.revokeObjectURL(url)
  }

  function ensureTransport() {
    if (!Tone) return
    Tone.Transport.bpm.value = bpm.value
    if (Tone.Transport.state !== 'started') Tone.Transport.start()
  }

  function setBpm(value: number) {
    bpm.value = Math.min(200, Math.max(40, Math.round(value)))
    if (Tone) Tone.Transport.bpm.rampTo(bpm.value, 0.05)
    if (metroOn.value) {
      stopMetronome()
      startMetronome()
    }
  }

  function startMetronome() {
    if (!Tone || !metroSynth || metroOn.value) return
    ensureTransport()
    let beat = 0
    metroId = Tone.Transport.scheduleRepeat((time) => {
      const accent = beat % 4 === 0
      metroSynth!.triggerAttackRelease(accent ? 'C3' : 'G2', '32n', time, accent ? 0.9 : 0.45)
      beat++
    }, '4n')
    metroOn.value = true
  }

  function stopMetronome() {
    if (!Tone) return
    if (metroId != null) {
      Tone.Transport.clear(metroId)
      metroId = null
    }
    metroOn.value = false
  }

  function toggleMetronome() {
    if (metroOn.value) stopMetronome()
    else startMetronome()
  }

  return {
    ready,
    loading,
    error,
    started,
    loaded,
    activeDrumKit,
    masterVolume,
    bpm,
    metroOn,
    recording,
    start,
    ensureMelodic,
    loadDrumKit,
    setMasterVolume,
    playNote,
    audioNow,
    attack,
    release,
    releaseAll,
    playDemoMelody,
    stopDemoSynth,
    hitDrum,
    setBpm,
    toggleMetronome,
    startMetronome,
    stopMetronome,
    startRecording,
    stopRecording,
    downloadRecording,
    ensureTransport,
    getTone: () => Tone,
  }
}
