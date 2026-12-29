import { computed, onUnmounted, provide, reactive, ref, watch } from 'vue'

export const timerKey = Symbol('timer')
export function formatElapsed(ms, precise = true) {
  const seconds = Math.floor(ms / 1000)
  const parts = [Math.floor(seconds / 60) % 60, seconds % 60]
  if (seconds >= 3600) parts.unshift(Math.floor(seconds / 3600))
  const clock = parts.map((n) => String(n).padStart(2, '0')).join(':')
  return precise ? clock + ',' + String(Math.floor(ms / 10) % 100).padStart(2, '0') : clock
}

export function elapsedAt(stopwatch, now) {
  return (
    stopwatch.accumulated +
    (stopwatch.startedAt === null ? 0 : Math.max(0, now - stopwatch.startedAt))
  )
}

export function stopwatchState(saved, now) {
  const initial = { accumulated: 0, startedAt: null, laps: [] }
  if (
    !Number.isSafeInteger(saved?.accumulated) ||
    saved.accumulated < 0 ||
    (saved.startedAt !== null && (!Number.isSafeInteger(saved.startedAt) || saved.startedAt < 0))
  )
    return initial
  const elapsed = elapsedAt(saved, now)
  if (
    !Array.isArray(saved.laps) ||
    !saved.laps.every(
      (value, i) =>
        Number.isSafeInteger(value) && value >= (saved.laps[i - 1] ?? 0) && value <= elapsed,
    )
  )
    return initial
  return { accumulated: saved.accumulated, startedAt: saved.startedAt, laps: saved.laps }
}

function useStopwatch(saved) {
  const clock = reactive(stopwatchState(saved, Date.now()))
  const now = ref(Date.now())
  const elapsed = computed(() => elapsedAt(clock, now.value))
  const timing = computed(() => clock.startedAt !== null)
  const precise = ref(false)
  function tick() {
    now.value = Date.now()
  }
  watch(
    [timing, precise],
    ([running, detailed], _, cleanup) => {
      if (!running) return
      tick()
      const interval = setInterval(tick, detailed ? 50 : 250)
      cleanup(() => clearInterval(interval))
    },
    { immediate: true },
  )
  function toggle() {
    tick()
    if (timing.value) {
      clock.accumulated = elapsed.value
      clock.startedAt = null
    } else clock.startedAt = now.value
  }
  function lap() {
    if (!timing.value) return
    tick()
    clock.laps.push(elapsed.value)
  }
  function clear() {
    Object.assign(clock, stopwatchState())
  }
  return { clock, elapsed, timing, precise, toggle, lap, clear }
}
export function formatTime(ms) {
  const seconds = Math.ceil(ms / 1000)
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0')).join(':')
}
export function durationMs(minutes, seconds) {
  if (
    !Number.isInteger(minutes) ||
    minutes < 0 ||
    minutes > 99 ||
    !Number.isInteger(seconds) ||
    seconds < 0 ||
    seconds > 59
  )
    return 0
  return (minutes * 60 + seconds) * 1000
}
export function timerState(saved, now) {
  const duration = saved?.duration
  if (!Number.isInteger(duration) || duration < 1000 || duration > 5999000 || duration % 1000 !== 0)
    return { duration: 60000, remaining: 60000, end: 0, status: 'ready', sound: true }
  const state = {
    duration,
    remaining: duration,
    end: 0,
    status: 'ready',
    sound: saved.sound !== false,
  }
  if (saved.status === 'running' && Number.isFinite(saved.end)) {
    state.remaining = Math.max(0, Math.min(duration, saved.end - now))
    state.end = saved.end
    state.status = state.remaining ? 'running' : 'finished'
  } else if (
    saved.status === 'paused' &&
    saved.remaining > 0 &&
    saved.remaining <= duration &&
    Number.isFinite(saved.remaining)
  ) {
    state.remaining = saved.remaining
    state.status = 'paused'
  } else if (saved.status === 'finished') {
    state.remaining = 0
    state.status = 'finished'
  }
  return state
}

export function provideTimer() {
  const key = 'questboard:timer:' + localStorage.getItem('email')
  let saved
  try {
    saved = JSON.parse(sessionStorage.getItem(key))
  } catch {
    saved = null
  }
  const state = reactive(timerState(saved, Date.now()))
  const stopwatch = useStopwatch(saved?.stopwatch)
  const mode = ref(saved?.mode === 'stopwatch' ? 'stopwatch' : 'timer')
  const display = computed(() => formatTime(state.remaining))
  let interval, audio
  function enableSound() {
    if (!state.sound || !window.AudioContext) return
    try {
      audio ??= new AudioContext()
      audio.resume().catch(() => {})
    } catch {
      audio = null
    }
  }
  function ring() {
    if (!state.sound || audio?.state !== 'running') return
    const start = audio.currentTime
    for (const offset of [0, 0.36, 0.72]) {
      const tone = audio.createOscillator()
      const volume = audio.createGain()
      tone.frequency.value = 740
      volume.gain.setValueAtTime(0, start + offset)
      volume.gain.linearRampToValueAtTime(0.12, start + offset + 0.015)
      volume.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.3)
      tone.connect(volume).connect(audio.destination)
      tone.start(start + offset)
      tone.stop(start + offset + 0.31)
    }
  }
  function tick() {
    if (state.status !== 'running') return
    state.remaining = Math.max(0, Math.min(state.duration, state.end - Date.now()))
    if (!state.remaining) {
      state.status = 'finished'
      ring()
    }
  }
  function reset(duration = state.duration) {
    Object.assign(state, { duration, remaining: duration, end: 0, status: 'ready' })
  }
  function start() {
    if (state.status === 'running') return
    enableSound()
    if (!state.remaining) reset()
    state.end = Date.now() + state.remaining
    state.status = 'running'
  }
  function pause() {
    tick()
    if (state.status === 'running') state.status = 'paused'
  }
  watch(
    () => state.status,
    (status) => {
      clearInterval(interval)
      if (status === 'running') interval = setInterval(tick, 200)
    },
    { immediate: true },
  )
  watch(
    () => [
      state.status,
      state.duration,
      state.sound,
      state.end,
      mode.value,
      stopwatch.clock.startedAt,
      stopwatch.clock.accumulated,
      stopwatch.clock.laps.length,
    ],
    () => {
      try {
        sessionStorage.setItem(
          key,
          JSON.stringify({ ...state, mode: mode.value, stopwatch: stopwatch.clock }),
        )
      } catch {
        /* A contagem continua sem armazenamento. */
      }
    },
  )
  document.addEventListener('visibilitychange', tick)
  onUnmounted(() => {
    clearInterval(interval)
    document.removeEventListener('visibilitychange', tick)
    audio?.close()
  })
  provide(timerKey, { state, display, start, pause, reset, enableSound, mode, stopwatch })
}
