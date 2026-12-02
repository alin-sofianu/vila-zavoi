import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import ffmpeg from 'ffmpeg-static'
import sharp from 'sharp'
import { prepareFavicons } from './prepare-favicons.mjs'

const source = resolve('src/assets/video/vila-zavoi-hero-compressed.mp4')
const temporary = resolve('.reference/hero-video')
const output = resolve('public/media/vila-zavoi-hero.mp4')
const videoKey = createHash('sha256').update('compressed-loop-stream-copy-v1').update(await readFile(source)).digest('hex')
await Promise.all([
  mkdir(temporary, { recursive: true }),
  mkdir('public/brand', { recursive: true }),
  mkdir('public/media', { recursive: true }),
])

function run(args) {
  const result = spawnSync(ffmpeg, ['-hide_banner', '-y', ...args], { encoding: 'utf8', windowsHide: true })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(result.stderr)
  return result.stderr
}

// The supplied compressed file already contains the forward/reverse sequence.
// Copy its compressed streams unchanged; only move MP4 playback metadata to
// the beginning. Do not encode again or append another reverse pass.
const info = run([
  '-i', source, '-map', '0:v:0', '-map', '0:a?', '-c', 'copy',
  '-movflags', '+faststart', output,
])
const hasAudio = /Stream #0:\d[^\n]*Audio:/.test(info)
const firstFrame = resolve(temporary, 'poster.png')
run(['-i', output, '-frames:v', '1', firstFrame])

for (const [name, width] of [['hero-poster', 1920], ['hero-poster-mobile', 900]]) {
  await Promise.all([
    sharp(firstFrame).resize({ width }).webp({ quality: 78, effort: 6 }).toFile(`public/media/${name}.webp`),
    sharp(firstFrame).resize({ width }).avif({ quality: 48, effort: 5 }).toFile(`public/media/${name}.avif`),
  ])
}

for (const color of ['white', 'brown']) {
  await sharp(`src/assets/logo-${color}.png`).resize({ width: 384, withoutEnlargement: true })
    .webp({ lossless: true, effort: 6 }).toFile(`public/brand/logo-${color}.webp`)
}

await prepareFavicons()

await writeFile('src/hero-media.json', `${JSON.stringify({
  video: `/media/vila-zavoi-hero.mp4?v=${videoKey.slice(0, 12)}`,
  hasAudio,
  playback: 'forward-reverse',
}, null, 2)}\n`)
console.log(`Prepared compressed hero without re-encoding, matching posters, and both logos. Audio track: ${hasAudio ? 'present' : 'absent'}.`)
