import concertAnirban from '../assets/MUSIC/CONCERTS/ANIRBAN_BHATTACHARYA/Anirban Bhattacharya.mp3'
import concertArunita from '../assets/MUSIC/CONCERTS/ARUNITA_KANJILAL/Arunita Kanjilal.mp3'
import concertNandy from '../assets/MUSIC/CONCERTS/NANDY_SISTERS/Nandy Sisters.mp3'
import concertSnigdhajit from '../assets/MUSIC/CONCERTS/SNIGDHAJIT_BHOWMIK/Snigdhajit_bhowmik.mp3'
import concertTrap from '../assets/MUSIC/CONCERTS/T.R.A.P/T.R.A.P.mp3'
import modelPhotoshoot from '../assets/MUSIC/MODEL_PHOTOSHOOT/Model_photoshoot.mp3'
import photographs from '../assets/MUSIC/PHOTGRAPHS/photographs.mp3'
import wedding from '../assets/MUSIC/WEEDING/wEEDING.mp3'

export type MusicTrack = {
  src: string
  /** Loudness trim, so one artist never arrives louder than the last. */
  gain: number
}

/** Measured with ffmpeg loudnorm and trimmed towards a common -12 LUFS. */
export const artistMusic: Record<string, MusicTrack> = {
  'anirban-bhattacharya': { src: concertAnirban, gain: 0.85 },
  'arunita-kanjilal': { src: concertArunita, gain: 1.25 },
  'nandy-sisters': { src: concertNandy, gain: 1.21 },
  'snigdhajit-bhowmik': { src: concertSnigdhajit, gain: 0.68 },
  't-r-a-p': { src: concertTrap, gain: 0.56 },
}

export const categoryMusic: Record<string, MusicTrack> = {
  'model-photoshoot': { src: modelPhotoshoot, gain: 0.89 },
  photographs: { src: photographs, gain: 0.71 },
  /* The wedding edit already sits at -16 LUFS and is deliberately left a
     touch quieter than the rest; it should feel like a room, not a song. */
  wedding: { src: wedding, gain: 1.15 },
}

export const trackForArtist = (artistId: string) => artistMusic[artistId] ?? null

export const trackForCategory = (categoryId: string) => categoryMusic[categoryId] ?? null

export const hasMusicForCategory = (categoryId: string) =>
  categoryId === 'concerts' || Boolean(categoryMusic[categoryId])
