/**
 * Microphone pitch detector (autocorrelation + parabolic interpolation).
 * Independent from Tone.js playback — only uses Web Audio API.
 */

export type TunerPermission = 'idle' | 'pending' | 'granted' | 'denied' | 'unsupported'

export type TunerReading = {
  freq: number
  clarity: number
  rms: number
}

const BUF = 2048
const MIN_HZ = 55
const MAX_HZ = 1200

function rmsOf(buf: Float32Array) {
  let sum = 0
  for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
  return Math.sqrt(sum / buf.length)
}

/** Autocorrelation pitch estimate. Returns Hz or null. */
function detectPitch(buf: Float32Array, sampleRate: number): { freq: number; clarity: number } | null {
  const size = buf.length
  const rms = rmsOf(buf)
  if (rms < 0.008) return null

  // Difference function (YIN-ish)
  const maxLag = Math.min(Math.floor(sampleRate / MIN_HZ), size - 1)
  const minLag = Math.max(2, Math.floor(sampleRate / MAX_HZ))
  const diff = new Float32Array(maxLag + 1)

  for (let tau = minLag; tau <= maxLag; tau++) {
    let sum = 0
    for (let i = 0; i < size - tau; i++) {
      const d = buf[i] - buf[i + tau]
      sum += d * d
    }
    diff[tau] = sum
  }

  // Cumulative mean normalized difference
  const cmnd = new Float32Array(maxLag + 1)
  cmnd[0] = 1
  let running = 0
  for (let tau = 1; tau <= maxLag; tau++) {
    running += diff[tau]
    cmnd[tau] = running > 0 ? (diff[tau] * tau) / running : 1
  }

  const threshold = 0.15
  let tauEstimate = -1
  for (let tau = minLag; tau <= maxLag; tau++) {
    if (cmnd[tau] < threshold) {
      while (tau + 1 <= maxLag && cmnd[tau + 1] < cmnd[tau]) tau++
      tauEstimate = tau
      break
    }
  }
  if (tauEstimate < 0) {
    // fallback: absolute minimum
    let best = minLag
    for (let tau = minLag + 1; tau <= maxLag; tau++) {
      if (cmnd[tau] < cmnd[best]) best = tau
    }
    if (cmnd[best] >= 0.35) return null
    tauEstimate = best
  }

  // Parabolic interpolation around tau
  const x0 = tauEstimate > 0 ? cmnd[tauEstimate - 1] : cmnd[tauEstimate]
  const x1 = cmnd[tauEstimate]
  const x2 = tauEstimate + 1 <= maxLag ? cmnd[tauEstimate + 1] : cmnd[tauEstimate]
  const denom = 2 * (2 * x1 - x2 - x0)
  const better = denom !== 0 ? tauEstimate + (x2 - x0) / denom : tauEstimate

  const freq = sampleRate / better
  if (freq < MIN_HZ || freq > MAX_HZ) return null
  const clarity = Math.max(0, 1 - x1)
  return { freq, clarity }
}

export function useTuner() {
  const permission = ref<TunerPermission>('idle')
  const listening = ref(false)
  const reading = ref<TunerReading | null>(null)
  const errorMsg = ref('')

  let stream: MediaStream | null = null
  let ctx: AudioContext | null = null
  let analyser: AnalyserNode | null = null
  let source: MediaStreamAudioSourceNode | null = null
  let buf: Float32Array | null = null
  let raf = 0
  let smoothFreq = 0

  async function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctx = new AC()
    }
    if (ctx.state === 'suspended') await ctx.resume()
    return ctx
  }

  async function start() {
    if (listening.value) return
    errorMsg.value = ''

    if (!navigator.mediaDevices?.getUserMedia) {
      permission.value = 'unsupported'
      errorMsg.value = '当前环境不支持麦克风'
      return
    }

    permission.value = 'pending'
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false,
      })
      permission.value = 'granted'

      const audio = await ensureContext()
      analyser = audio.createAnalyser()
      analyser.fftSize = BUF * 2
      analyser.smoothingTimeConstant = 0.2
      source = audio.createMediaStreamSource(stream)
      source.connect(analyser)
      buf = new Float32Array(analyser.fftSize)
      listening.value = true
      tick()
    } catch {
      permission.value = 'denied'
      errorMsg.value = '需要麦克风权限才能听音调弦'
      stop()
    }
  }

  function tick() {
    if (!listening.value || !analyser || !buf || !ctx) return
    // DOM typings use Float32Array<ArrayBuffer>; cast keeps TS + runtime happy
    analyser.getFloatTimeDomainData(buf as Float32Array<ArrayBuffer>)
    const rms = rmsOf(buf)
    const hit = detectPitch(buf, ctx.sampleRate)

    if (hit && hit.clarity > 0.55 && rms > 0.01) {
      // Light smoothing to calm the needle
      smoothFreq = smoothFreq > 0 ? smoothFreq * 0.65 + hit.freq * 0.35 : hit.freq
      reading.value = { freq: smoothFreq, clarity: hit.clarity, rms }
    } else if (rms < 0.006) {
      smoothFreq = 0
      reading.value = null
    }

    raf = requestAnimationFrame(tick)
  }

  function stop() {
    listening.value = false
    reading.value = null
    smoothFreq = 0
    if (raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
    try {
      source?.disconnect()
    } catch {
      /* ignore */
    }
    source = null
    analyser = null
    buf = null
    if (stream) {
      stream.getTracks().forEach((t) => t.stop())
      stream = null
    }
  }

  onUnmounted(stop)

  return {
    permission,
    listening,
    reading,
    errorMsg,
    start,
    stop,
  }
}
