# Anirban Creates — photography portfolio

A cinematic, editorial portfolio for Anirban Creates. Warm cream paper, charcoal
ink, one burnt-sienna accent, Fraunces for display type and Inter Tight for the
quiet interface text. Photographs lead; motion supports them.

## The experience

- **Opening titles** — a short wordmark curtain on first visit, skipped on repeat
  visits and for visitors who prefer reduced motion.
- **Hero** — a framed photograph beside the headline. Scrolling pins the opening
  shot and expands the frame to full bleed while the type steps away.
- **Selected work** — three preview frames with gentle parallax, each linking to
  the matching body of work.
- **About** — the biography as an editorial block with a drop cap, portrait and
  a quiet pulled quote.
- **Bodies of work** — six full-bleed covers (concerts, model photoshoot,
  photographs, wedding, product shoot, shoot diaries), each opening its own page.
  Galleries are untitled masonry columns with one gutter everywhere, so no frame
  is cropped and the rhythm stays clean.
- **Between the frames** — behind-the-scenes films that load and play only when
  visible, with a play/pause control and a speaker button on each film. They
  start muted; one tap brings the set sound in, and only one film can be
  audible at a time.
- **Shoot diaries** — a film-first archive. Each diary keeps its native aspect
  ratio inside a charcoal matte, shows a poster until you press play, then hands
  over to native controls with sound.
- **Contact** — one obvious invitation listing email
  (`creatsbyanirban@gmail.com`), WhatsApp (`+91 89448 39676`) and Instagram as
  equal, labelled rows. The same three links close the footer on every page.
- **Category pages** — cover, introduction, frame or film count, cinematic
  gallery, keyboard-accessible full-screen viewer, a closing commissions strip
  with email · WhatsApp · Instagram, and previous/next stories.
- **Concert page** — photographs grouped by artist with sticky artist headings.
  The page's music follows the artist in front of you, crossfading as you scroll.
- **Shoot diaries page** — a stacked film programme for portrait-format work:
  no crop, lazy source loading, runtime and format recorded beside each film.
- **Music** — archives with a track loop it quietly under the photographs
  (model photoshoot, photographs, product shoot, wedding, and each concert
  artist); everything else stays silent. Sound waits for a deliberate tap —
  the speaker in the nav or the small "Sound on" pill — then follows you
  across pages.

## Stack

React 19 · TypeScript · Vite · GSAP + ScrollTrigger · Lenis · self-hosted
Fraunces and Inter Tight fonts. Plain CSS with design tokens; no Tailwind.

## Project structure

```
src/
  App.tsx                 routing shell, smooth scroll, intro, page transitions
  index.css               design tokens, reset, typography, shared utilities
  App.css                 page and component composition
  data/portfolio.ts       galleries, categories, copy — the content source
  data/music.ts           which track belongs to which archive and artist
  data/media-dimensions.ts  generated intrinsic sizes (width/height attributes)
  lib/                    gsap setup, scroll helpers, reveal system, router,
                          music engine
  components/             nav, hero, sections, gallery, lightbox, footer
scripts/optimize-media.mjs  generates web derivatives of the photographs
src/assets/               original media (never modified)
  _optimized/             generated long-edge 1800px WebP
  _optimized-small/       generated long-edge 860px WebP
  _optimized-video/       web-weight H.264 films and their WebP posters
  MUSIC/                  one folder per archive, one MP3 per concert artist
public/                   favicon, film grain, SPA redirect rule
```

## Editing content

All copy and structure live in `src/data/portfolio.ts` (and the biography source
`src/assets/ABOUTME/aboutme.md`). The six categories are typed objects:

```ts
{
  id: 'wedding',
  path: '/work/wedding',
  title: 'Wedding',
  eyebrow: 'Meaningful moments',
  intro: '…',
  cover: media('../assets/COVER_PICTURES/weeding-cover/weeding.jpg', '…'),
  items: weddingImages,
}
```

Galleries are discovered from the asset folders with `import.meta.glob`, sorted
deterministically. Concert artists are grouped by their folder name and get
proper display names from the `artistNames` map.

### Adding photographs

1. Drop the new files into the relevant folder under `src/assets/` (keep the
   existing folder spelling, including `CONCERT MOMENT` and `weeding-cover`).
2. Run `npm run media` to generate optimised derivatives and refresh
   `src/data/media-dimensions.ts`. This needs [ImageMagick](https://imagemagick.org/)
   (`convert` and `identify`) on your machine.
3. That's it — the image appears in its gallery, sorted by path. The recorded
   dimensions reserve space before lazy images load, so the masonry never jumps.

New galleries appear on the site only through `categories` in
`src/data/portfolio.ts`, so a new body of work stays a deliberate editorial
decision.

### Adding films

Camera originals are far too heavy to ship (the after-movie alone is 62 MB). The
site imports web copies from `src/assets/_optimized-video/`; originals stay in
`src/assets/` untouched.

Films are listed explicitly in `videoJobs` inside `scripts/optimize-media.mjs`,
because source filenames (WhatsApp exports, camera names) are not stable enough
to slug automatically:

```js
{ input: 'SHOOT_DIARIES/Video-98693.mp4', output: 'shoot-diaries-02',
  maxEdge: 720, crf: 29, posterAt: 2, audio: true }
```

1. Drop the film into its folder under `src/assets/`.
2. Add a job with a stable `output` name, the longest edge you want, and the
   second to grab the poster from. `audio: false` strips sound for silent loops;
   `audio: true` keeps AAC 96 k. The behind-the-scenes films and the film
   archive both use it; the cover loops stay silent.
3. Run `npm run media` with [ffmpeg](https://ffmpeg.org/) on your `PATH`. It
   writes the H.264 MP4 (`+faststart`, stripped metadata) and the WebP poster,
   skipping any file that is newer than its source.
4. Import the pair in `src/data/portfolio.ts` and add it to
   `btsSection.videos`, `shootDiariesFilms`, or a cover's `videoSrc` / `poster`.

Without ffmpeg the script still refreshes stills and leaves the existing video
files alone. Every film ships with a poster so reduced-motion and small-screen
visitors see a photograph instead of a blank frame.

Covers can opt into a matte with `coverFit: 'contain'` — the portrait Shoot
Diaries cover uses this to sit full-height against a blurred copy of its own
poster instead of being cropped into a wide band.

### Adding music

Background music lives in `src/assets/MUSIC`, one folder per archive:

| Page | File |
| --- | --- |
| `/work/model-photoshoot` | `MODEL_PHOTOSHOOT/Model_photoshoot.mp3` |
| `/work/photographs` | `PHOTGRAPHS/photographs.mp3` |
| `/work/product-shoot` | `PRODUCT_SHOOT/product.mp3` |
| `/work/wedding` | `WEEDING/weeding02.mp3` |
| `/work/concerts` | one track per artist folder under `CONCERTS/` |

Concert tracks are keyed by artist id (`anirban-bhattacharya`,
`arunita-kanjilal`, `nandy-sisters`, `snigdhajit-bhowmik`, `t-r-a-p`). Scroll
into an artist's section and their song crossfades in; leave the artists and the
last one keeps playing.

To add a track, import it in `src/data/music.ts` and add a mapping:

```ts
export const categoryMusic = {
  'model-photoshoot': { src: modelPhotoshoot, gain: 0.89 },
  'product-shoot': { src: productShoot, gain: 1 },
}
```

`gain` is a loudness trim, not a volume control — it stops one master arriving
much louder than the last. The values here came from `ffmpeg -af loudnorm`,
balanced towards −12 LUFS, and the overall bed sits at `MASTER_LEVEL = 0.34`
in `src/lib/music.ts` — lower it if the room should be quieter. Pages without an
entry stays silent on purpose, so the archive never plays music that was not
chosen for it. The wedding track (`weeding02.mp3`, 3:09) is trimmed a couple of
decibels under the rest so it stays a room rather than a song, and the product
clip is a short 20-second loop.

## Scripts

```bash
npm run dev      # local development
npm run build    # type-check + production build
npm run preview  # preview the build
npm run lint     # oxlint
npm run media    # regenerate optimised images (ImageMagick) and films (ffmpeg)
```

## Routing and deployment

The site uses the History API with direct-load support for `/`, `/work/concerts`,
`/work/model-photoshoot`, `/work/photographs`, `/work/wedding`,
`/work/product-shoot` and `/work/shoot-diaries`. Unknown paths render a graceful
not-found page.

Hosts must rewrite unknown paths to `index.html` so a deep link can boot the app.
`public/_redirects` covers Netlify and Cloudflare Pages; add an equivalent
rewrite rule on other static hosts.

## Motion and accessibility

- Every animation is scoped with `gsap.context` and reverted on unmount or route
  change. Lenis is destroyed and recreated per page.
- `prefers-reduced-motion: reduce` disables the intro, parallax, pinning, masked
  reveals and decorative video playback (a still frame is shown instead).
- Only visible or nearly-visible videos load and play; off-screen videos pause.
- Videos start muted, `playsInline` and never autoplay sound. Behind-the-scenes
  films have a per-film speaker button (`aria-pressed`); unmuting one silences
  the others, and muting returns the section to quiet.
- Music never autoplays. The nav speaker (or the "Sound on" pill) is the gesture
  that starts it; the choice is stored in `localStorage`, the button exposes
  `aria-pressed`, and audio fades out and pauses when the tab is hidden.
- Changing pages or artists crossfades over two seconds, so the room changes
  without a cut.
- The full-screen viewer uses the native dialog element for focus trapping and
  `Escape`; arrow keys step through frames and focus returns to the photograph
  that opened it. Images are contained inside the stage, so the whole frame is
  always visible — no crop on open or while stepping.
- Semantic headings, landmarks, a skip link, visible focus states and descriptive
  alt text are in place; muted text colours meet WCAG AA contrast.
- Section links account for the fixed navigation bar with `scroll-margin-top`
  and a matching Lenis offset.
- Below 900px the text Instagram link leaves the nav and three 44px icon
  buttons (sound, email, WhatsApp) take its place, so sound and contact stay
  one tap away on a phone.

## Performance

The production build is about 70 MB in total, almost all of it archive media:
about 22 MB of video, 14 MB of WebP across both responsive sizes, and 34 MB of
music. The music is streamed progressively, only the current page's track is
loaded, and the next concert track is buffered while you look at the current
artist — data-saver and 2G visitors skip that preload. The CSS and JS bundles
are about 47 kB / 9.7 kB and 437 kB / 139 kB gzipped.

Archive films carry no `src` until they are played; loops stream with
`preload="metadata"`, posters paint first, and only the players near the
viewport ever receive a source. Phones and reduced-motion visitors get a
responsive still instead of the cover film.
