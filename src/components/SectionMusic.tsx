import { useEffect } from 'react'
import type { ArtistGroup } from '../data/portfolio'
import { trackForArtist, trackForCategory } from '../data/music'
import { preloadTrack, setMusicTrack } from '../lib/music'

const ConcertMusic = ({ artists }: { artists: ArtistGroup[] }) => {
  useEffect(() => {
    if (!artists.length) {
      setMusicTrack(null, 'concerts')
      return
    }

    const trackFor = (artist: ArtistGroup | undefined) =>
      artist ? trackForArtist(artist.id) : null

    const first = artists[0]
    setMusicTrack(trackFor(first), `concert:${first.id}`)
    preloadTrack(trackFor(artists[1]))

    const nodes = artists
      .map((artist) => document.getElementById(`artist-${artist.id}`))
      .filter((node): node is HTMLElement => node instanceof HTMLElement)
    if (!nodes.length) return

    const visible = new Set<string>()

    const choose = () => {
      const middle = window.innerHeight / 2

      /* Above the first artist, return to their track rather than carrying the
         last artist's song up to the page header. */
      if (!visible.size) {
        const firstRect = nodes[0]?.getBoundingClientRect()
        if (firstRect && firstRect.top > middle && first.id) {
          setMusicTrack(trackFor(first), `concert:${first.id}`)
        }
        return
      }

      let bestIndex = -1
      let bestDistance = Number.POSITIVE_INFINITY

      nodes.forEach((node) => {
        if (!visible.has(node.id)) return
        const index = artists.findIndex((artist) => `artist-${artist.id}` === node.id)
        if (index < 0) return
        const rect = node.getBoundingClientRect()
        const distance = Math.abs(rect.top + rect.height / 2 - middle)
        if (distance < bestDistance) {
          bestDistance = distance
          bestIndex = index
        }
      })

      if (bestIndex < 0) return
      const artist = artists[bestIndex]
      setMusicTrack(trackFor(artist), `concert:${artist.id}`)
      preloadTrack(trackFor(artists[bestIndex + 1]))
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        })
        choose()
      },
      /* A thin band through the middle of the viewport: whichever artist is in
         front of the visitor owns the music. */
      { rootMargin: '-38% 0px -38% 0px', threshold: 0 },
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [artists])

  return null
}

/**
 * Chooses the track for a page. Concerts hand over to per-artist music;
 * everything else either loops its own track or fades into silence.
 */
export const SectionMusic = ({
  categoryId,
  artists,
}: {
  categoryId: string
  artists: ArtistGroup[]
}) => {
  useEffect(() => {
    if (categoryId === 'concerts') return
    setMusicTrack(trackForCategory(categoryId), `category:${categoryId}`)
  }, [categoryId])

  return categoryId === 'concerts' ? <ConcertMusic artists={artists} /> : null
}
