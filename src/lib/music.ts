import type { MusicTrack } from '../data/music'

/**
 * Background music engine.
 *
 * Two voices crossfade into each other, so a change of artist or archive never
 * clicks or cuts. Everything is routed through Web Audio for smooth gain ramps
 * (iOS ignores HTMLMediaElement.volume) and a gentle lowpass that takes the
 * edge off the top end — the music should sit under the photographs, not over
 * them.
 *
 * Playback is only ever unlocked by a real user gesture: browsers refuse audio
 * until then, and the site should not shout at someone who just wants to look.
 */

type Listener = () => void

export type MusicState = {
  /** The visitor's preference. Defaults to on; persisted once they choose. */
  enabled: boolean
  /** True only while a track is audibly playing. */
  playing: boolean
  /** True when the current page has a track, whether or not it is playing. */
  hasTrack: boolean
}

type Voice = {
  el: HTMLAudioElement
  gain: GainNode
  src: string | null
}

const STORAGE_KEY = 'anirban-creates:music'
const MASTER_LEVEL = 0.34
const CROSSFADE = 2.2
const FADE_OUT = 1.2
const SILENT = 0.000001

const canUseDom = typeof window !== 'undefined'

const readEnabled = () => {
  if (!canUseDom) return false
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

const persist = (value: boolean) => {
  if (!canUseDom) return
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? 'on' : 'off')
  } catch {
    /* private mode — the choice lasts for this page load */
  }
}

const prefersLighterData = () => {
  if (!canUseDom) return false
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string }
    }
  ).connection
  return Boolean(connection?.saveData) || /(^|-)2g$/.test(connection?.effectiveType ?? '')
}

let enabled = readEnabled()
let snapshot: MusicState = { enabled, playing: false, hasTrack: false }

const listeners = new Set<Listener>()

let context: AudioContext | null = null
let master: GainNode | null = null
let voices: Voice[] = []
let activeIndex = -1
let activeKey: string | null = null
let desired: MusicTrack | null = null
let desiredKey: string | null = null
let pausedForVisibility = false
let generation = 0
let pendingPreload: MusicTrack | null = null
let preloadTimer: number | null = null

const emit = (patch: Partial<MusicState>) => {
  const next = { ...snapshot, ...patch }
  if (
    next.enabled === snapshot.enabled &&
    next.playing === snapshot.playing &&
    next.hasTrack === snapshot.hasTrack
  ) {
    return
  }
  snapshot = next
  listeners.forEach((listener) => listener())
}

export const getMusicState = () => snapshot

export const subscribeMusic = (listener: Listener) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const ramp = (param: AudioParam, value: number, seconds: number) => {
  if (!context) return
  const now = context.currentTime
  const target = Math.max(value, SILENT)
  param.cancelScheduledValues(now)
  param.setValueAtTime(param.value, now)
  param.linearRampToValueAtTime(target, now + seconds)
}

function handleVisibility() {
  if (!context || !master) return

  if (document.hidden) {
    if (!snapshot.playing) return
    pausedForVisibility = true
    ramp(master.gain, 0, 0.35)
    window.setTimeout(() => {
      if (!document.hidden || !pausedForVisibility) return
      voices.forEach((voice) => voice.el.pause())
      emit({ playing: false })
    }, 420)
    return
  }

  if (!pausedForVisibility) return
  pausedForVisibility = false
  if (enabled) unlockMusic(true)
}

const ensureAudio = (): AudioContext | null => {
  if (!canUseDom) return null
  if (context) return context

  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null

  try {
    context = new Ctor()
  } catch {
    return null
  }

  master = context.createGain()
  master.gain.value = 1

  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 8800
  filter.Q.value = 0.5

  const compressor = context.createDynamicsCompressor()
  compressor.threshold.value = -20
  compressor.knee.value = 20
  compressor.ratio.value = 2
  compressor.attack.value = 0.01
  compressor.release.value = 0.3

  master.connect(filter)
  filter.connect(compressor)
  compressor.connect(context.destination)

  voices = [0, 1].map(() => {
    const el = new Audio()
    el.loop = true
    el.preload = 'none'

    const source = context!.createMediaElementSource(el)
    const gain = context!.createGain()
    gain.gain.value = 0
    source.connect(gain)
    gain.connect(master!)

    return { el, gain, src: null }
  })

  document.addEventListener('visibilitychange', handleVisibility)
  return context
}

const start = (track: MusicTrack, key: string) => {
  const audio = context
  if (!audio || !enabled) return

  const token = ++generation

  if (activeKey === key && activeIndex >= 0) {
    const voice = voices[activeIndex]
    if (voice) {
      const play = voice.el.play()
      if (play) {
        void play
          .then(() => emit({ playing: true }))
          .catch(() => emit({ playing: false }))
      } else {
        emit({ playing: true })
      }
      ramp(voice.gain.gain, MASTER_LEVEL * track.gain, CROSSFADE)
      return
    }
  }

  const previousIndex = activeIndex
  const previousKey = activeKey
  const previous = previousIndex >= 0 ? voices[previousIndex] : null
  const nextIndex = previousIndex === 0 ? 1 : 0
  const next = voices[nextIndex]
  if (!next) return

  if (next.src !== track.src) {
    next.src = track.src
    next.el.src = track.src
    next.el.load()
  }

  try {
    next.el.currentTime = 0
  } catch {
    /* the browser has not buffered enough to seek yet */
  }

  next.gain.gain.cancelScheduledValues(audio.currentTime)
  next.gain.gain.setValueAtTime(0, audio.currentTime)

  activeIndex = nextIndex
  activeKey = key

  const begin = () => {
    if (token !== generation || activeKey !== key) return

    ramp(next.gain.gain, MASTER_LEVEL * track.gain, CROSSFADE)
    if (previous && previous !== next) ramp(previous.gain.gain, 0, CROSSFADE)

    window.setTimeout(() => {
      if (token !== generation) return
      voices.forEach((voice) => {
        if (voice !== next) voice.el.pause()
      })
    }, CROSSFADE * 1000 + 140)

    emit({ playing: true })
  }

  const play = next.el.play()
  if (play) {
    void play.then(begin).catch(() => {
      if (token !== generation) return
      /* The gesture was not enough (or the file could not decode). Leave the
         previous track running and wait for the visitor to try again. */
      activeIndex = previousIndex
      activeKey = previousKey
      emit({ playing: Boolean(previous) })
    })
  } else {
    begin()
  }
}

export const setMusicTrack = (track: MusicTrack | null, key: string) => {
  if (!track) {
    stopMusic()
    return
  }
  if (desiredKey === key && desired) return

  desired = track
  desiredKey = key
  emit({ hasTrack: true })

  if (!enabled) return
  if (context && context.state === 'running') start(track, key)
}

export const preloadTrack = (track: MusicTrack | null) => {
  pendingPreload = track
  if (!track || !enabled || !context || context.state !== 'running') return
  if (prefersLighterData()) return

  const index = activeIndex === 0 ? 1 : 0
  const voice = voices[index]
  if (!voice) return

  /* Never pull the rug out of a voice that is still fading out; try again once
     the crossfade has landed. */
  if (!voice.el.paused) {
    if (preloadTimer === null) {
      preloadTimer = window.setTimeout(() => {
        preloadTimer = null
        preloadTrack(pendingPreload)
      }, (CROSSFADE + 0.4) * 1000)
    }
    return
  }

  if (voice.src === track.src) return

  voice.src = track.src
  voice.el.preload = 'auto'
  voice.el.src = track.src
  voice.el.load()
}

export const stopMusic = () => {
  desired = null
  desiredKey = null
  pendingPreload = null
  generation += 1
  const token = generation

  if (snapshot.hasTrack || snapshot.playing) emit({ hasTrack: false, playing: false })
  if (!canUseDom || !context) return

  const voice = activeIndex >= 0 ? voices[activeIndex] : null
  if (voice) ramp(voice.gain.gain, 0, FADE_OUT)

  window.setTimeout(() => {
    if (token !== generation) return
    voices.forEach((entry) => entry.el.pause())
    activeIndex = -1
    activeKey = null
  }, FADE_OUT * 1000 + 140)
}

export const setMusicEnabled = (value: boolean) => {
  if (enabled === value) return
  enabled = value
  persist(value)
  emit({ enabled: value })

  if (!value) {
    if (context && master) ramp(master.gain, 0, 0.4)
    window.setTimeout(() => {
      if (enabled) return
      voices.forEach((voice) => voice.el.pause())
      activeIndex = -1
      activeKey = null
      emit({ playing: false })
    }, 520)
    return
  }

  unlockMusic()
}

/**
 * Call from a user gesture the first time. Everything that matters — creating
 * the context, resuming it, starting the element — happens synchronously inside
 * that gesture, which is what Safari insists on. A scroll is not a gesture, so
 * `fromGesture: false` quietly returns false and leaves the invitation on screen.
 */
export const unlockMusic = (fromGesture = true): boolean => {
  if (!enabled || !canUseDom) return false
  /* A scroll is not an activation: do not even build the graph for it. */
  if (!fromGesture && !context) return false

  const audio = context ?? ensureAudio()
  if (!audio) return false

  if (audio.state !== 'running') {
    if (!fromGesture) return false
    void audio.resume().catch(() => undefined)
  }

  if (master) ramp(master.gain, 1, 0.6)
  if (desired && desiredKey) start(desired, desiredKey)
  if (pendingPreload) preloadTrack(pendingPreload)
  return true
}
