import { useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { MediaItem } from '../data/portfolio'
import { formatCount } from '../data/portfolio'
import { Icon } from './Icon'

const orientation = (film: MediaItem) =>
  film.width && film.height && film.height > film.width ? 'Vertical' : 'Widescreen'

/**
 * One diary film: a poster that turns into a player on click. Nothing is
 * downloaded until the visitor asks for it, and the native controls keep
 * fullscreen, scrubbing and sound intact.
 */
const FilmRow = ({ film, index }: { film: MediaItem; index: number }) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)

  const play = () => {
    const video = videoRef.current
    if (!video) return
    setStarted(true)
    const result = video.play()
    if (result && typeof result.catch === 'function') result.catch(() => undefined)
  }

  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) play()
    else video.pause()
  }

  return (
    <article className="film" data-reveal>
      <div className="film-media">
        <div
          className="film-frame"
          style={
            {
              '--film-ratio': `${film.width ?? 3} / ${film.height ?? 4}`,
            } as CSSProperties
          }
        >
          <video
            ref={videoRef}
            className="film-video"
            src={film.videoSrc}
            poster={film.poster}
            preload="none"
            playsInline
            controls={started}
            tabIndex={started ? 0 : -1}
            aria-hidden={!started}
            aria-label={`${film.title} — ${film.duration}`}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => {
              setStarted(false)
              setPlaying(false)
            }}
          />

          {started ? null : (
            <button
              type="button"
              className="film-poster"
              onClick={play}
              aria-label={`Play film ${index + 1} — ${film.title}`}
            >
              <img
                className="film-poster-image"
                src={film.src}
                alt={film.alt}
                width={film.width}
                height={film.height}
                loading="lazy"
                decoding="async"
              />
              <span className="film-scrim" aria-hidden="true" />
              <span className="film-play" aria-hidden="true">
                <Icon name="play" size={16} />
              </span>
              <span className="film-time">{film.duration}</span>
            </button>
          )}
        </div>
      </div>

      <div className="film-info">
        <span className="film-index">
          Film {formatCount(index + 1)} — {orientation(film)}
        </span>
        <h2 className="film-title">{film.title}</h2>
        <p className="film-note">{film.note}</p>

        <dl className="film-facts">
          <div>
            <dt>Runtime</dt>
            <dd>{film.duration}</dd>
          </div>
          <div>
            <dt>Format</dt>
            <dd>{orientation(film)}</dd>
          </div>
          <div>
            <dt>Sound</dt>
            <dd>On</dd>
          </div>
        </dl>

        <button type="button" className="film-action" onClick={toggle}>
          {playing ? 'Pause film' : started ? 'Resume film' : 'Play film'}
          <Icon name={playing ? 'pause' : 'play'} size={12} />
        </button>
      </div>
    </article>
  )
}

export const FilmGallery = ({ films }: { films: MediaItem[] }) => (
  <div className="films">
    {films.map((film, index) => (
      <FilmRow film={film} index={index} key={film.videoSrc ?? film.src} />
    ))}
  </div>
)
