import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { prefersReducedMotion } from '../lib/gsap'
import type { MediaItem } from '../data/portfolio'
import { Icon } from './Icon'

type SmartImageProps = {
  item: MediaItem
  /** Tell the browser how wide the image will be painted. */
  sizes?: string
  className?: string
  eager?: boolean
  style?: CSSProperties
}

export const SmartImage = ({
  item,
  sizes = '100vw',
  className,
  eager = false,
  style,
}: SmartImageProps) => (
  <img
    src={item.src}
    srcSet={item.srcSet}
    sizes={item.srcSet ? sizes : undefined}
    alt={item.alt}
    width={item.width}
    height={item.height}
    className={className}
    style={style}
    loading={eager ? 'eager' : 'lazy'}
    decoding="async"
    fetchPriority={eager ? 'high' : 'auto'}
    draggable={false}
  />
)

/**
 * Autoplay is best-effort: some browsers reject the promise, and a few webviews
 * throw synchronously. Neither should interrupt the page.
 */
const attemptPlay = (video: HTMLVideoElement) => {
  try {
    const result = video.play()
    if (result && typeof result.catch === 'function') result.catch(() => undefined)
  } catch {
    /* autoplay blocked — the poster stays */
  }
}

type SmartVideoProps = {
  src: string
  poster?: string
  label: string
  className?: string
  controls?: boolean
  /** Offer a sound control. Films always start muted; sound is opt-in. */
  sound?: boolean
  /** Controlled sound state; the parent decides which film is audible. */
  soundOn?: boolean
  onSoundChange?: (muted: boolean) => void
}

/**
 * Looping preview that only fetches its file when it approaches the viewport
 * and only plays while visible. Muted by default; `sound` adds an opt-in
 * speaker control whose state the parent owns. Reduced-motion visitors get
 * the poster.
 */
export const SmartVideo = ({
  src,
  poster,
  label,
  className,
  controls = false,
  sound = false,
  soundOn = false,
  onSoundChange,
}: SmartVideoProps) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const inView = useRef(false)
  const [near, setNear] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [reduced] = useState(prefersReducedMotion)
  const allowed = !reduced
  const muted = !sound || !soundOn

  /* Keep the element in step with the controlled state; sound is an external
     browser setting, not a render-time value. */
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = !sound || !soundOn
  }, [sound, soundOn])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !allowed) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView.current = entry.isIntersecting
        if (entry.isIntersecting) {
          setNear(true)
          if (!reduced) attemptPlay(video)
        } else {
          video.pause()
        }
      },
      { rootMargin: '220px 0px', threshold: 0.08 },
    )

    observer.observe(video)
    return () => {
      observer.disconnect()
      video.pause()
    }
  }, [allowed, reduced])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !allowed || !near || reduced) return
    if (!inView.current) return
    attemptPlay(video)
  }, [allowed, near, reduced])

  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) attemptPlay(video)
    else video.pause()
  }

  const toggleSound = () => {
    const video = videoRef.current
    if (!video || !onSoundChange) return
    const nextMuted = soundOn
    video.muted = nextMuted
    onSoundChange(nextMuted)
    if (!nextMuted && video.paused) attemptPlay(video)
  }

  return (
    <>
      <video
        ref={videoRef}
        className={className}
        src={allowed && near ? src : undefined}
        poster={poster}
        muted={muted}
        loop
        playsInline
        preload={near ? 'metadata' : 'none'}
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        tabIndex={-1}
      />
      {controls && allowed && !reduced ? (
        <>
          {sound ? (
            <button
              type="button"
              className={`video-sound${muted ? '' : ' is-on'}`}
              onClick={toggleSound}
              aria-pressed={!muted}
              aria-label={
                muted ? `Turn sound on for ${label}` : `Turn sound off for ${label}`
              }
            >
              <Icon name={muted ? 'sound-off' : 'sound-on'} size={14} />
            </button>
          ) : null}
          <button
            type="button"
            className="video-toggle"
            onClick={toggle}
            aria-label={playing ? `Pause ${label}` : `Play ${label}`}
          >
            <Icon name={playing ? 'pause' : 'play'} size={12} />
          </button>
        </>
      ) : null}
      {reduced ? <span className="sr-only">{label} — playing disabled for reduced motion</span> : null}
    </>
  )
}

/**
 * Category cover. Only wide screens with motion allowed receive the film;
 * phones and reduced-motion visitors get the same photograph as a responsive
 * `<img>`, which is cheaper and never depends on autoplay.
 */
export const CoverMedia = ({
  item,
  className,
  sizes = '100vw',
  eager = false,
}: {
  item: MediaItem
  className?: string
  sizes?: string
  eager?: boolean
}) => {
  const [allowVideo, setAllowVideo] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 900px)').matches &&
      !prefersReducedMotion(),
  )

  useEffect(() => {
    const query = window.matchMedia('(min-width: 900px)')
    const update = () =>
      setAllowVideo(query.matches && !prefersReducedMotion())
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  if (item.kind === 'video' && item.videoSrc && allowVideo) {
    const poster = item.poster ?? item.src

    /* Portrait films get a blurred matte so the frame is never cropped. */
    if (item.coverFit === 'contain') {
      return (
        <div className="cover-video-shell">
          {poster ? (
            <span
              className="cover-video-backdrop"
              style={{ backgroundImage: `url(${poster})` }}
              aria-hidden="true"
            />
          ) : null}
          <SmartVideo
            src={item.videoSrc}
            poster={poster}
            label={item.alt}
            className="cover-video"
          />
        </div>
      )
    }

    return (
      <SmartVideo
        src={item.videoSrc}
        poster={poster}
        label={item.alt}
        className={className}
      />
    )
  }

  if (item.coverFit === 'contain') {
    return (
      <div className="cover-video-shell">
        {item.src ? (
          <span
            className="cover-video-backdrop"
            style={{ backgroundImage: `url(${item.src})` }}
            aria-hidden="true"
          />
        ) : null}
        <SmartImage
          item={item}
          className="cover-still"
          sizes={sizes}
          eager={eager}
        />
      </div>
    )
  }

  return <SmartImage item={item} className={className} sizes={sizes} eager={eager} />
}
