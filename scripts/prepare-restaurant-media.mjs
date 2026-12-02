import sharp from 'sharp'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { basename } from 'node:path'

// Original photographs are archived locally; this import is intentionally separate
// from production builds, which only need the optimized assets in public/.
const originals = JSON.parse(await readFile('.reference/restaurant-source-manifest.json', 'utf8'))
const selections = [
  [1, 'entrance', 'Atmosferă', 'Intrarea vilei, la lumina lumânărilor'],
  [2, 'cocktails-bar', 'La bar', 'Culori și citrice la bar'],
  [3, 'warm-light', 'Atmosferă', 'Lumină caldă'],
  [4, 'amber-reflections', 'Atmosferă', 'Reflexe de lumină'],
  [5, 'bottles', 'La bar', 'Detalii de la bar'],
  [6, 'fresh-orange', 'La bar', 'Pahare cu suc de portocale'],
  [7, 'canapes', 'Bucătărie', 'Aperitive pentru masa împreună'],
  [8, 'mici', 'Bucătărie', 'Mici și garnitură'],
  [9, 'grilled-sausage', 'Bucătărie', 'Cârnat la grătar, cu garnitură'],
  [10, 'sausage-plate', 'Bucătărie', 'Platou cu cârnați și muștar'],
  [11, 'american-burger', 'Bucătărie', 'Burger și cartofi, pe platou de lemn'],
  [13, 'cocktails-citrus', 'La bar', 'Pahare cu mentă, citrice și gheață'],
  [14, 'cappuccino', 'La bar', 'O ceașcă de cappuccino'],
  [15, 'espresso', 'La bar', 'Cafea, de sus'],
  [16, 'coffee-table', 'La bar', 'Pauza de cafea'],
  [17, 'coffee-fire', 'La bar', 'O cafea, în tihnă'],
  [18, 'double-burger', 'Bucătărie', 'Burger dublu cu brânză și cartofi'],
  [19, 'fireplace', 'Atmosferă', 'În jurul șemineului'],
  [20, 'piano', 'Atmosferă', 'Pianul din interiorul vilei'],
  [22, 'candlelight', 'Atmosferă', 'Lumânări pe treptele de la intrare'],
  [23, 'flower', 'Atmosferă', 'Un detaliu floral'],
  [25, 'hot-burger', 'Bucătărie', 'Burger cu brânză, alături de cartofi'],
  [27, 'lime', 'La bar', 'Citrice, în detaliu'],
  [28, 'ice', 'La bar', 'Gheață pentru un pahar răcoritor'],
  [29, 'grilled-chicken', 'Bucătărie', 'Piept de pui cu legume la grătar'],
  [30, 'wings', 'Bucătărie', 'Aripioare cu cartofi și sosuri'],
  [31, 'crispy-chicken', 'Bucătărie', 'Șnițel de pui cu cartofi wedges'],
]

await mkdir('public/media/restaurant', { recursive: true })
const photos = []
let bytes = 0
for (const [sourceIndex, id, category, caption] of selections) {
  const original = originals.find(image => image.index === sourceIndex)
  const variants = []
  for (const width of [480, 960, 1600, ...(id === 'american-burger' ? [1920] : [])]) {
    const file = `${id}-${width}.webp`
    const output = await sharp(`.reference/restaurant-originals/${basename(original.file)}`)
      .rotate().resize({ width, withoutEnlargement: true })
      .webp({ quality: 80, effort: 6 }).toFile(`public/media/restaurant/${file}`)
    variants.push({ src: `/media/restaurant/${file}`, width: output.width })
    bytes += output.size
  }
  photos.push({ id, category, caption, width: original.width, height: original.height,
    sources: originals.filter(image => image.hash === original.hash).map(image => image.source), variants })
}
await writeFile('src/restaurant-photos.json', `${JSON.stringify(photos, null, 2)}\n`)
console.log(`Prepared ${photos.length} unique photographs from ${originals.length} source entries (${(bytes / 1e6).toFixed(2)} MB across all responsive sizes).`)
