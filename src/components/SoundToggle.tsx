import { Icon } from './Icon'
import { setMusicEnabled, unlockMusic } from '../lib/music'
import { useMusic } from '../lib/useMusic'

/**
 * The one always-visible control. Clicking it while sound is blocked is itself
 * the gesture that starts playback, so the first click never feels wasted.
 */
export const SoundToggle = () => {
  const { enabled, playing, hasTrack } = useMusic()

  const label = !enabled
    ? 'Turn ambient music on'
    : hasTrack && !playing
      ? 'Play ambient music'
      : 'Turn ambient music off'

  return (
    <button
      type="button"
      className={`nav-icon nav-sound${playing ? ' is-on' : ''}`}
      aria-pressed={playing}
      aria-label={label}
      title={label}
      onClick={() => {
        if (!enabled) {
          setMusicEnabled(true)
          return
        }
        if (hasTrack && !playing) {
          unlockMusic()
          return
        }
        setMusicEnabled(false)
      }}
    >
      <Icon name={enabled ? 'sound-on' : 'sound-off'} size={16} />
    </button>
  )
}
