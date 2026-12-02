import { useEffect, useState } from 'react'
import { Icon } from './Icon'
import { unlockMusic } from '../lib/music'
import { useMusic } from '../lib/useMusic'

/**
 * A quiet invitation, shown only when the page has a track and the browser has
 * not let it start yet. One tap starts the music; then it is gone for good.
 */
export const SoundPrompt = () => {
  const { enabled, playing, hasTrack } = useMusic()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 1800)
    return () => window.clearTimeout(timer)
  }, [])

  if (!ready || !enabled || playing || !hasTrack) return null

  return (
    <button
      type="button"
      className="sound-prompt"
      onClick={() => unlockMusic()}
      aria-label="Play ambient music for this section"
    >
      <Icon name="sound-on" size={15} />
      <span>Sound on</span>
    </button>
  )
}
