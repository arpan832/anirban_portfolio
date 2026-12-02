#!/usr/bin/env node
/**
 * Generates web-ready derivatives of every photograph and film in src/assets.
 *
 *   src/assets/_optimized/<same path>.webp       long edge 1800px  (hero, covers, lightbox)
 *   src/assets/_optimized-small/<same path>.webp long edge 860px   (grids, thumbnails)
 *   src/assets/_optimized-video/<name>.mp4       H.264, faststart  (loops and films)
 *   src/assets/_optimized-video/<name>.webp      poster frame
 *
 * Originals are never modified. The portfolio data module automatically uses a
 * derivative when one exists, so the site keeps working when new photographs are
 * dropped in. Re-run this script (npm run media) to optimise new files.
 *
 * Requires ImageMagick (`convert`) for stills and ffmpeg for films. If ffmpeg is
 * missing the stills are still processed and the video step is skipped.
 */
import { execFile } from 'node:child_process'
import { mkdir, readdir, stat, unlink, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceRoot = path.join(root, 'src/assets')
const videoRoot = path.join(sourceRoot, '_optimized-video')
const variants = [
  { dir: '_optimized', longEdge: 1800, quality: 78 },
  { dir: '_optimized-small', longEdge: 860, quality: 72 },
]
const skipDirs = new Set(['_optimized', '_optimized-small', '_optimized-video'])
const imageExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp'])

/**
 * Films are listed explicitly because the source filenames (WhatsApp, camera
 * exports) are not stable enough to slug automatically. Output names are what
 * the data module imports; posters are pulled from `posterAt` seconds in.
 */
const videoJobs = [
  { input: 'BTS/bts-01.mp4', output: 'bts-01', maxEdge: 640, crf: 29, posterAt: 2, audio: false },
  {
    input: 'BTS/AFTER MOVIE/lv_0_20251230132800.mp4',
    output: 'bts-after-movie',
    maxEdge: 640,
    crf: 29,
    posterAt: 2,
    audio: false,
  },
  { input: 'BTS/bts-02.mp4', output: 'bts-02', maxEdge: 640, crf: 29, posterAt: 2, audio: false },
  {
    input: 'SHOOT_DIARIES/VID-20251030-WA0053.mp4',
    output: 'shoot-diaries-01',
    maxEdge: 720,
    crf: 29,
    posterAt: 12,
    audio: true,
  },
  {
    input: 'SHOOT_DIARIES/Video-98693.mp4',
    output: 'shoot-diaries-02',
    maxEdge: 720,
    crf: 29,
    posterAt: 2,
    audio: true,
  },
  {
    input: 'COVER_PICTURES/shoot_diaries-cover/shootdiaries-cover.mp4',
    output: 'shoot-diaries-cover',
    maxEdge: 640,
    crf: 29,
    posterAt: 2,
    audio: false,
  },
]

const walk = async (dir) => {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (skipDirs.has(entry.name)) continue
      files.push(...(await walk(full)))
    } else if (imageExtensions.has(path.extname(entry.name).toLowerCase())) {
      files.push(full)
    }
  }
  return files
}

const exec = (file, args, options = {}) =>
  new Promise((resolve, reject) => {
    execFile(file, args, { maxBuffer: 1024 * 1024 * 8, ...options }, (error, stdout) => {
      if (error) reject(error)
      else resolve(stdout)
    })
  })

const convert = (args) => exec('convert', args)

const hasFfmpeg = async () => {
  try {
    await exec('ffmpeg', ['-version'])
    return true
  } catch {
    return false
  }
}

/**
 * Fit inside a square of `maxEdge` without upscaling, always even pixels so
 * H.264 is happy. Landscape and portrait both use the same expression.
 */
const fitFilter = (maxEdge) =>
  `scale=w='if(gt(iw,ih),min(${maxEdge},iw),-2)':h='if(gt(iw,ih),-2,min(${maxEdge},ih))'`

const isFresh = async (output, input) =>
  existsSync(output) && (await stat(output)).mtimeMs > (await stat(input)).mtimeMs

const optimiseVideos = async () => {
  if (!(await hasFfmpeg())) {
    console.warn('ffmpeg not found — skipped films. Install ffmpeg to refresh them.')
    return
  }

  for (const job of videoJobs) {
    const input = path.join(sourceRoot, job.input)
    if (!existsSync(input)) {
      console.warn(`  missing ${job.input} — skipped`)
      continue
    }

    const mp4 = path.join(videoRoot, `${job.output}.mp4`)
    const poster = path.join(videoRoot, `${job.output}.webp`)

    if (!(await isFresh(mp4, input))) {
      await mkdir(videoRoot, { recursive: true })
      await exec('ffmpeg', [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        input,
        '-vf',
        fitFilter(job.maxEdge),
        '-c:v',
        'libx264',
        '-crf',
        String(job.crf),
        '-preset',
        'slow',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        ...(job.audio ? ['-c:a', 'aac', '-b:a', '96k'] : ['-an']),
        mp4,
      ])
      console.log(`  ${job.output}.mp4`)
    }

    if (!(await isFresh(poster, input))) {
      await exec('ffmpeg', [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-ss',
        String(job.posterAt),
        '-i',
        input,
        '-frames:v',
        '1',
        '-vf',
        fitFilter(1200),
        '-c:v',
        'libwebp',
        '-quality',
        '80',
        poster,
      ])
      console.log(`  ${job.output}.webp`)
    }
  }
}

/**
 * Removes derivatives whose original has been deleted or moved. Keeping this
 * in sync matters because the galleries enumerate _optimized, not the sources.
 */
const pruneOrphans = async () => {
  let removed = 0

  for (const variant of variants) {
    const dir = path.join(sourceRoot, variant.dir)
    if (!existsSync(dir)) continue

    for (const file of await walk(dir)) {
      const relative = path.relative(dir, file)
      const stem = path.join(sourceRoot, relative.replace(/\.[^.]+$/, ''))
      const source = [...imageExtensions].some((extension) =>
        [extension, extension.toUpperCase()].some((candidate) =>
          existsSync(`${stem}${candidate}`),
        ),
      )
      if (!source) {
        await unlink(file)
        removed += 1
      }
    }
  }

  if (removed) console.log(`Pruned ${removed} orphaned derivatives.`)
}

const optimiseImages = async () => {
  const files = await walk(sourceRoot)
  console.log(`Optimising ${files.length} images…`)

  let done = 0
  const queue = [...files]

  const worker = async () => {
    while (queue.length) {
      const file = queue.shift()
      if (!file) break
      const relative = path.relative(sourceRoot, file)
      const base = relative.replace(/\.[^.]+$/, '.webp')

      for (const variant of variants) {
        const output = path.join(sourceRoot, variant.dir, base)
        if (await isFresh(output, file)) continue
        await mkdir(path.dirname(output), { recursive: true })
        await convert([
          file,
          '-auto-orient',
          '-strip',
          '-colorspace',
          'sRGB',
          '-resize',
          `${variant.longEdge}x${variant.longEdge}>`,
          '-quality',
          String(variant.quality),
          '-define',
          'webp:method=5',
          output,
        ])
      }

      done += 1
      if (done % 10 === 0) console.log(`  ${done}/${files.length}`)
    }
  }

  await Promise.all(Array.from({ length: 4 }, worker))
  console.log('Still frames done.')
}

/**
 * Records the intrinsic size of every generated WebP so the app can emit
 * width/height attributes and reserve space before an image loads.
 */
const writeDimensions = async () => {
  const optimizedRoot = path.join(sourceRoot, '_optimized')
  const files = await walk(optimizedRoot)
  const entries = []

  for (const file of files) {
    if (path.extname(file).toLowerCase() !== '.webp') continue
    const stdout = await exec('identify', ['-format', '%w %h', file])
    const [width, height] = stdout.trim().split(/\s+/).map(Number)
    const key = path.relative(optimizedRoot, file).split(path.sep).join('/')
    entries.push([key, width, height])
  }

  entries.sort(([a], [b]) => a.localeCompare(b))

  const body = [
    '/**',
    ' * Intrinsic dimensions of the generated WebP derivatives.',
    ' * Written by scripts/optimize-media.mjs (npm run media) — do not edit by hand.',
    ' * Used for width/height attributes so galleries reserve space before loading.',
    ' */',
    'export const mediaDimensions: Record<string, [number, number]> = {',
    ...entries.map(
      ([key, width, height]) => `  ${JSON.stringify(key)}: [${width}, ${height}],`,
    ),
    '}',
    '',
  ].join('\n')

  await writeFile(path.join(root, 'src/data/media-dimensions.ts'), body)
  console.log(`Wrote dimensions for ${entries.length} images.`)
}

const run = async () => {
  await optimiseImages()
  await pruneOrphans()
  console.log('Optimising films…')
  await optimiseVideos()
  await writeDimensions()
  console.log('Done.')
}

run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
