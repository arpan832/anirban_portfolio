import concertCoverVideo from '../assets/_optimized-video/concert-cover.mp4'
import bts01Video from '../assets/_optimized-video/bts-01.mp4'
import bts01Poster from '../assets/_optimized-video/bts-01.webp'
import bts02Video from '../assets/_optimized-video/bts-02.mp4'
import bts02Poster from '../assets/_optimized-video/bts-02.webp'
import btsAfterMovieVideo from '../assets/_optimized-video/bts-after-movie.mp4'
import btsAfterMoviePoster from '../assets/_optimized-video/bts-after-movie.webp'
import shootDiariesCoverVideo from '../assets/_optimized-video/shoot-diaries-cover.mp4'
import shootDiariesCoverPoster from '../assets/_optimized-video/shoot-diaries-cover.webp'
import shootDiaries01Video from '../assets/_optimized-video/shoot-diaries-01.mp4'
import shootDiaries01Poster from '../assets/_optimized-video/shoot-diaries-01.webp'
import shootDiaries02Video from '../assets/_optimized-video/shoot-diaries-02.mp4'
import shootDiaries02Poster from '../assets/_optimized-video/shoot-diaries-02.webp'
import { mediaDimensions } from './media-dimensions'

/**
 * Portfolio content model.
 *
 * Photographs are discovered from the asset tree with Vite's import.meta.glob.
 * The site serves optimised derivatives (src/assets/_optimized*) and enumerates
 * them directly, which keeps a deploy light: 610 MB of originals become ~14 MB
 * of web images. After adding new photographs run `npm run media` to generate
 * derivatives — they then appear in the matching gallery automatically.
 *
 * media() also accepts an original path, so covers and the hero can be authored
 * with the exact filenames from the asset map.
 */

export type MediaItem = {
  src: string
  srcSet?: string
  alt: string
  kind?: 'image' | 'video'
  /** Video source for cover items that play a silent loop. */
  videoSrc?: string
  poster?: string
  /** How a cover film should sit in its band. Defaults to filling it. */
  coverFit?: 'cover' | 'contain'
  /** Film metadata — used by the Shoot Diaries archive. */
  title?: string
  note?: string
  duration?: string
  /** Intrinsic size of the large derivative, for width/height attributes. */
  width?: number
  height?: number
}

export type PortfolioCategory = {
  id: string
  path: string
  number: string
  title: string
  eyebrow: string
  summary: string
  intro: string
  cover: MediaItem
  items: MediaItem[]
  /** What the archive counts. Films default to "frames". */
  unit?: 'frames' | 'films'
}

export type ArtistGroup = {
  id: string
  name: string
  items: MediaItem[]
}

const optimized = import.meta.glob<string>('../assets/_optimized/**/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

const optimizedSmall = import.meta.glob<string>(
  '../assets/_optimized-small/**/*.webp',
  { eager: true, query: '?url', import: 'default' },
)

const optimizedKey = (path: string) =>
  path.replace('../assets/', '../assets/_optimized/').replace(/\.[^.]+$/, '.webp')

const smallKey = (key: string) => key.replace('/_optimized/', '/_optimized-small/')

const sortKeys = (keys: string[]) => [...keys].sort((a, b) => a.localeCompare(b))

const buildMedia = (key: string, alt: string): MediaItem => {
  const largeSrc = optimized[key]
  const smallSrc = optimizedSmall[smallKey(key)]
  const size = mediaDimensions[key.replace('../assets/_optimized/', '')]

  return {
    src: largeSrc ?? '',
    srcSet:
      largeSrc && smallSrc ? `${smallSrc} 860w, ${largeSrc} 1800w` : undefined,
    alt,
    width: size?.[0],
    height: size?.[1],
  }
}

const media = (originalPath: string, alt: string) =>
  buildMedia(optimizedKey(originalPath), alt)

const galleryKeys = (prefix: string) => sortKeys(Object.keys(optimized).filter((key) => key.startsWith(prefix)))

const buildGallery = (
  prefix: string,
  describe: (key: string, index: number) => string,
): MediaItem[] =>
  galleryKeys(prefix)
    .map((key, index) => buildMedia(key, describe(key, index)))
    .filter((item) => item.src)

/* --------------------------------------------------------------------------
   Galleries
-------------------------------------------------------------------------- */

const CONCERT_PREFIX = '../assets/_optimized/CONCERT MOMENT/CONCERT MOMENT/'

/** Proper display names for the folders inside the concert archive. */
const artistNames: Record<string, string> = {
  'ANIRBAN BHATTACHARYA': 'Anirban Bhattacharya',
  'ARUNITA KANJILAL': 'Arunita Kanjilal',
  'NANDY SISTERS': 'Nandy Sisters',
  'SNIGDHAJIT BHOWMIK': 'Snigdhajit Bhowmik',
  'T.R.A.P': 'T.R.A.P',
}

const artistOf = (key: string) => {
  const folder = key.slice(CONCERT_PREFIX.length).split('/')[0]
  return { folder, name: artistNames[folder] ?? folder }
}

const buildArtistGroups = (): ArtistGroup[] => {
  const groups = new Map<string, MediaItem[]>()

  galleryKeys(CONCERT_PREFIX).forEach((key) => {
    const { name } = artistOf(key)
    const items = groups.get(name) ?? []
    items.push(
      buildMedia(
        key,
        `${name} live in concert, photographed by Anirban — frame ${items.length + 1}`,
      ),
    )
    groups.set(name, items)
  })

  return Array.from(groups, ([name, items]) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name,
    items,
  }))
}

const concertImages = buildGallery(CONCERT_PREFIX, (key, index) => {
  const { name } = artistOf(key)
  return `${name} live in concert, photographed by Anirban — frame ${index + 1}`
})

const modelImages = buildGallery(
  '../assets/_optimized/MODEL PHOTOSHOOT/MODEL PHOTOSHOOT/',
  (_key, index) => `Model photoshoot by Anirban — portrait frame ${index + 1}`,
)

const photographImages = buildGallery(
  '../assets/_optimized/PHOTOGRAPHS/PHOTOGRAPHS/',
  (_key, index) => `Documentary photograph by Anirban — frame ${index + 1}`,
)

const productImages = buildGallery(
  '../assets/_optimized/PRODUCT SHOOT/PRODUCT SHOOT/',
  (_key, index) => `Product photograph by Anirban — frame ${index + 1}`,
)

const weddingImages = buildGallery(
  '../assets/_optimized/WEDDING/WEDDING/',
  (_key, index) => `Wedding photograph by Anirban — frame ${index + 1}`,
)

/* --------------------------------------------------------------------------
   Content
-------------------------------------------------------------------------- */

const concertPoster = media(
  '../assets/COVER_PICTURES/concert-cover/T.R.A.P.jpg',
  'T.R.A.P performing under violet stage lights',
)

export const hero = {
  eyebrow: 'Freelancer — West Bengal, India',
  lede: 'Portraits, weddings, concerts, products and films — made for the atmosphere of a moment, the light falling through it, and the things that are easy to miss.',
  image: media(
    '../assets/Hero.jpg',
    'Two children pushing a bicycle across open ground in the early morning haze',
  ),
  meta: 'Portrait · Fashion · Wedding · Event · Concert · Product · Film',
}

export const previewHeading = {
  eyebrow: 'Selected work',
  note: 'Three frames from the archive — a stage in violet light, an unhurried afternoon, and a bride in her own quiet moment.',
}

export const previews: Array<MediaItem & { caption: string; label: string; href: string }> = [
  {
    ...media(
      '../assets/PREVIEWS/preview01.jpg',
      'Violinist performing on a stage washed in blue and violet light',
    ),
    caption: 'Live stage',
    label: 'Concerts',
    href: '/work/concerts',
  },
  {
    ...media(
      '../assets/PREVIEWS/preview02.jpg',
      'Three children resting by a tree beside a bicycle',
    ),
    caption: 'Unhurried hours',
    label: 'Photographs',
    href: '/work/photographs',
  },
  {
    ...media(
      '../assets/PREVIEWS/preview03.jpg',
      'A bride in red and gold, surrounded by henna, jewellery and flowers',
    ),
    caption: 'The bride',
    label: 'Wedding',
    href: '/work/wedding',
  },
]

export const about = {
  eyebrow: 'About Anirban',
  portrait: media(
    '../assets/ABOUTME/me.jpg',
    'Anirban holding a camera in an open field',
  ),
  paragraphs: [
    "Hi, I'm Anirban — an 18-year-old freelance photographer and cinematographer, passionate about capturing people, emotions and meaningful moments through my lens.",
    'I specialise in portrait, fashion, wedding, event, concert and product photography and videography, creating images and films that capture the atmosphere, personality and details of every subject.',
    "Whether it's documenting the energy of a live concert, preserving the emotions of a special occasion, or creating striking portraits, I aim to deliver photographs that are visually engaging and meaningful. I enjoy exploring creativity through light, composition and perspective, bringing every frame together with my own visual approach.",
  ],
  quote: "Make Every Frame Cinematic.",
  practices: ['Portrait', 'Fashion', 'Wedding', 'Event', 'Concert', 'Product', 'Videography'],
}

export const instagram = {
  url: 'https://www.instagram.com/anirban.creats/',
  handle: '@anirban.Creates',
}

export const contact = {
  email: 'creatsbyanirban@gmail.com',
  href: 'mailto:creatsbyanirban@gmail.com',
  whatsapp: 'https://wa.me/918944839676',
  whatsappLabel: '+91 89448 39676',
}

/* --------------------------------------------------------------------------
   Shoot diaries
-------------------------------------------------------------------------- */

/** Portrait-format cover film: Anirban lighting a young woman in a blue gown. */
const shootDiariesCover: MediaItem = {
  src: shootDiariesCoverPoster,
  alt: 'Anirban filming a young woman in a blue gown against a wood-panelled wall',
  kind: 'video',
  videoSrc: shootDiariesCoverVideo,
  poster: shootDiariesCoverPoster,
  coverFit: 'contain',
  width: 478,
  height: 850,
}

const shootDiariesFilms: MediaItem[] = [
  {
    src: shootDiaries01Poster,
    videoSrc: shootDiaries01Video,
    poster: shootDiaries01Poster,
    kind: 'video',
    alt: 'A young man sitting on the steps of an open-air amphitheatre with a satchel, graded in teal and cream',
    title: 'Steps, in the afternoon',
    note: 'A portrait session on the worn steps of an amphitheatre — a satchel, a green shirt, and the unhurried minute before the frame.',
    duration: '0:24',
    width: 720,
    height: 960,
  },
  {
    src: shootDiaries02Poster,
    videoSrc: shootDiaries02Video,
    poster: shootDiaries02Poster,
    kind: 'video',
    alt: 'A woman with long dark hair walking into a pink-lit beauty store',
    title: 'The beauty aisle',
    note: 'A cosmetics shoot filmed in one continuous walk — pink light, mirrored counters, and the small choreography of moving a model into position.',
    duration: '0:51',
    width: 676,
    height: 1200,
  },
]

export const categories: PortfolioCategory[] = [
  {
    id: 'concerts',
    path: '/work/concerts',
    number: '01',
    title: 'Concerts',
    eyebrow: 'Live energy',
    summary: 'Sweat, spotlights and the hush before a chorus.',
    intro:
      'Music moves faster than the eye. Working with the light the stage gives me, I look for the moments between the notes — a held breath, a hand in the air, a crowd singing back.',
    cover: {
      ...concertPoster,
      alt: 'T.R.A.P performing under violet stage lights',
      kind: 'video',
      videoSrc: concertCoverVideo,
      poster: concertPoster.src,
    },
    items: concertImages,
  },
  {
    id: 'model-photoshoot',
    path: '/work/model-photoshoot',
    number: '02',
    title: 'Model Photoshoot',
    eyebrow: 'Portrait & fashion',
    summary: 'A portrait is a conversation, not a pose.',
    intro:
      'We find the light together, then wait for the expression that belongs to the person rather than the camera — the half-second where a portrait becomes someone you recognise.',
    cover: media(
      '../assets/COVER_PICTURES/modelpictures-cover/IMG_5332 (1).jpg',
      'Model seen through glass in soft, diffused light',
    ),
    items: modelImages,
  },
  {
    id: 'photographs',
    path: '/work/photographs',
    number: '03',
    title: 'Photographs',
    eyebrow: 'Everyday poetry',
    summary: 'The everyday, held still for a second.',
    intro:
      'Not commissioned, not staged. Frames collected while walking — morning haze on an open ground, a face in a crowd, a scene that asked quietly to be kept.',
    cover: media(
      '../assets/COVER_PICTURES/photograph-cover/IMG_0078.jpg',
      'A crowd with raised hands and flags in warm evening light',
    ),
    items: photographImages,
  },
  {
    id: 'wedding',
    path: '/work/wedding',
    number: '04',
    title: 'Wedding',
    eyebrow: 'Meaningful moments',
    summary: 'Vows, heirlooms and held breath.',
    intro:
      'Wedding days move in a blur of people and feeling. I look for the small, unposed truths inside it — a grandmother adjusting a veil, a stolen glance, the stillness just before the vows.',
    cover: media(
      '../assets/COVER_PICTURES/weeding-cover/IMG_8801.jpg',
      'Bride seated in a white and red lehenga beside a river',
    ),
    items: weddingImages,
  },
  {
    id: 'product-shoot',
    path: '/work/product-shoot',
    number: '05',
    title: 'Product Shoot',
    eyebrow: 'Details in focus',
    summary: 'Objects distilled into light and shadow.',
    intro:
      'Shape, texture and shadow arranged with intent, until a bottle or a box stops being an object and becomes a story about the people who make it.',
    cover: media(
      '../assets/COVER_PICTURES/Product-cover/1779813968611.jpg',
      'Amber glass bottle in dramatic studio light',
    ),
    items: productImages,
  },
  {
    id: 'shoot-diaries',
    path: '/work/shoot-diaries',
    number: '06',
    title: 'Shoot Diaries',
    eyebrow: 'Motion & film',
    summary: 'The shoot, from the inside.',
    intro:
      'Two films from recent sets — the walk to the light, the checks, the in-between minutes that rarely reach the final edit. Documented as they happened, with sound.',
    unit: 'films',
    cover: shootDiariesCover,
    items: shootDiariesFilms,
  },
]

export const btsSection = {
  eyebrow: 'Behind the scenes',
  note: 'The unposed hours — setting the light, waiting for the moment, and the slow work that makes a photograph look effortless.',
  videos: [
    {
      src: bts01Video,
      poster: bts01Poster,
      label: 'The mirror check',
      duration: '0:36',
      alt: 'Behind the scenes of a cosmetics shoot: Anirban filming a model at a lit vanity mirror inside a beauty store',
    },
    {
      src: btsAfterMovieVideo,
      poster: btsAfterMoviePoster,
      label: 'Arunita Kanjilal, live in Malda',
      duration: '0:52',
      alt: 'Concert after-movie: Arunita Kanjilal singing on stage under white light, framed by the crowd holding up phones',
    },
    {
      src: bts02Video,
      poster: bts02Poster,
      label: 'The blue gown',
      duration: '0:13',
      alt: 'Behind the scenes: Anirban filming a young woman in a blue gown against a wood-panelled wall',
    },
  ],
}

export const tickerWords = [
  'Portrait',
  'Fashion',
  'Wedding',
  'Event',
  'Concert',
  'Product',
  'Film',
  'Light',
  'Atmosphere',
]

export const artists = buildArtistGroups()

export const findCategory = (path: string) =>
  categories.find((category) => category.path === path)

export const formatCount = (value: number) => String(value).padStart(2, '0')

