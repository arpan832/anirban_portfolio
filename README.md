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
  visible, with a play/pause control and silence by design.
- **Shoot diaries** — a film-first archive. Each diary keeps its native aspect
  ratio inside a charcoal matte, shows a poster until you press play, then hands
  over to native controls with sound.
- **Contact** — one obvious invitation listing email
  (`creatsbyanirban@gmail.com`), WhatsApp (`+91 91539 10966`) and Instagram as
  equal, labelled rows. The same three links close the footer on every page.
- **Category pages** — cover, introduction, frame or film count, cinematic
  gallery, keyboard-accessible full-screen viewer, a closing commissions strip
  with email · WhatsApp · Instagram, and previous/next stories.
- **Concert page** — photographs grouped by artist with sticky artist headings.
- **Shoot diaries page** — a stacked film programme for portrait-format work:
  no crop, lazy source loading, runtime and format recorded beside each film.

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
  data/media-dimensions.ts  generated intrinsic sizes (width/height attributes)
  lib/                    gsap setup, scroll helpers, reveal system, router
  components/             nav, hero, sections, gallery, lightbox, footer
scripts/optimize-media.mjs  generates web derivatives of the photographs
src/assets/               original media (never modified)
  _optimized/             generated long-edge 1800px WebP
  _optimized-small/       generated long-edge 860px WebP
  _optimized-video/       web-weight H.264 films and their WebP posters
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
   `audio: true` keeps AAC 96 k for the film archive.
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
- Videos are muted, `playsInline` and never autoplay sound.
- The full-screen viewer uses the native dialog element for focus trapping and
  `Escape`; arrow keys step through frames and focus returns to the photograph
  that opened it. Images are contained inside the stage, so the whole frame is
  always visible — no crop on open or while stepping.
- Semantic headings, landmarks, a skip link, visible focus states and descriptive
  alt text are in place; muted text colours meet WCAG AA contrast.
- Section links account for the fixed navigation bar with `scroll-margin-top`
  and a matching Lenis offset.
- Below 900px the text Instagram link leaves the nav and two 44px icon links
  (email, WhatsApp) take its place, so contact stays one tap away on a phone.

## Performance

The production build is about 35 MB in total: roughly 21 MB of video, 14 MB of
WebP across both responsive sizes, and one CSS and one JS bundle (about 43 kB /
9.1 kB gzipped and 426 kB / 136 kB gzipped). Archive films carry no `src` until
they are played; loops stream with `preload="metadata"`, posters paint first, and
only the players near the viewport ever receive a source. Phones and
reduced-motion visitors get a responsive still instead of the cover film.
