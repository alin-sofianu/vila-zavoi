import sharp from 'sharp'
import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises'
import { captions, descriptions } from './gallery-captions.mjs'

const source = JSON.parse(await readFile('.reference/gallery-source-manifest.json', 'utf8'))
const previous = await readFile('src/gallery-media.json', 'utf8').then(JSON.parse).catch(() => null)
const optimized = new Map()
// Reuse existing restaurant/accommodation assets for byte-identical originals.
for (const name of ['restaurant', 'accommodation']) {
  const originals = JSON.parse(await readFile(`.reference/${name}-source-manifest.json`, 'utf8'))
  const photos = JSON.parse(await readFile(`src/${name}-photos.json`, 'utf8'))
  for (const photo of photos) {
    const original = originals.find(image => image.source === photo.source || photo.sources?.includes(image.source))
    if (original) optimized.set(original.hash, photo.variants)
  }
}
await mkdir('public/media/gallery', { recursive: true })
let bytes = 0
async function prepare(photo, hero = false) {
  if (!hero && optimized.has(photo.hash)) return optimized.get(photo.hash)
  const variants = []
  const widths = [...new Set((hero ? [480, 960, 1600, 1920] : [480, 960, 1600]).map(width => Math.min(width, photo.width)))]
  for (const width of widths) {
    const file = `${hero ? 'hero' : photo.hash.slice(0, 14)}-${width}.webp`
    const output = await sharp(photo.file).rotate().resize({ width, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 }).toFile(`public/media/gallery/${file}`)
    variants.push({ src: `/media/gallery/${file}`, width: output.width })
    bytes += output.size
  }
  optimized.set(photo.hash, variants)
  return variants
}
const hero = { source: source.hero.source, width: source.hero.width, height: source.hero.height, variants: await prepare(source.hero, true) }
const categories = []
for (const category of source.categories) {
  if (captions[category.id].length !== category.photos.length) throw new Error(`Caption count mismatch: ${category.id}`)
  const photos = []
  for (const [index, photo] of category.photos.entries()) {
    photos.push({ id: `${category.id}-${index + 1}`, caption: captions[category.id][index], source: photo.source, width: photo.width, height: photo.height, variants: await prepare(photo) })
  }
  categories.push({ id: category.id, fragment: category.fragment, label: category.label, description: descriptions[category.id], photos })
  console.log(`${category.label}: ${photos.length} photographs`)
}
await writeFile('src/gallery-media.json', `${JSON.stringify({ source: source.source, hero, categories }, null, 2)}\n`)
if (previous) {
  const currentFiles = new Set([hero, ...categories.flatMap(category => category.photos)].flatMap(photo => photo.variants.map(variant => variant.src)))
  const previousFiles = new Set([previous.hero, ...previous.categories.flatMap(category => category.photos)].flatMap(photo => photo.variants.map(variant => variant.src)))
  for (const file of previousFiles) {
    if (!currentFiles.has(file) && /^\/media\/gallery\/(?:hero|[a-f0-9]{14})-\d+\.webp$/.test(file)) await unlink(`public${file}`)
  }
}
console.log(`Prepared gallery: ${(bytes / 1e6).toFixed(2)} MB of new responsive files; matching existing assets reused.`)
