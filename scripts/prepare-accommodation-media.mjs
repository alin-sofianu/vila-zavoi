import sharp from 'sharp'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { basename } from 'node:path'

// Import from the local source archive; production builds use public/ directly.
const originals = JSON.parse(await readFile('.reference/accommodation-source-manifest.json', 'utf8'))
const selections = [
  [2, 'room-overview', 'Camere', 'Cameră cu pat dublu, birou și fotoliu'],
  [1, 'hall-skylight', 'Spații comune', 'Holul vilei, sub ferestrele din acoperiș'],
  [15, 'room-bed', 'Camere', 'Patul dublu și mobilierul camerei'],
  [14, 'room-window', 'Camere', 'Camera, cu vedere spre ferestre'],
  [16, 'room-desk', 'Camere', 'Zona de birou, lângă fereastră'],
  [17, 'room-headboard', 'Camere', 'Un detaliu al patului dublu'],
  [10, 'room-wardrobe', 'Camere', 'Dulapul din cameră'],
  [11, 'room-entry', 'Camere', 'Intrarea în cameră'],
  [12, 'bathroom-shower', 'Băi', 'Baie cu cabină de duș'],
  [13, 'bathroom-overview', 'Băi', 'Baia, văzută dinspre ușă'],
  [3, 'stair-landing', 'Spații comune', 'Palierul scării, cu tablouri și plante'],
  [4, 'hall-artwork', 'Spații comune', 'Tablouri și uși din lemn, pe hol'],
  [5, 'stairs-mirror', 'Spații comune', 'Scara interioară și oglinda de pe palier'],
  [6, 'stair-gallery', 'Spații comune', 'Tablourile din casa scării'],
  [7, 'landing-window', 'Spații comune', 'Palierul cu fereastră înaltă'],
  [8, 'hall-staircase', 'Spații comune', 'Treptele din lemn și holul de la etaj'],
  [9, 'hall-rooms', 'Spații comune', 'Holul de acces spre camere'],
  [18, 'conference-door', 'Spații comune', 'Spre sala de conferințe'],
]

await mkdir('public/media/accommodation', { recursive: true })
const photos = []
let bytes = 0
for (const [sourceIndex, id, category, caption] of selections) {
  const original = originals.find(image => image.index === sourceIndex)
  const variants = []
  for (const width of [480, 960, 1600]) {
    const file = `${id}-${width}.webp`
    const output = await sharp(`.reference/accommodation-originals/${basename(original.file)}`)
      .rotate().resize({ width, withoutEnlargement: true })
      .webp({ quality: 82, effort: 6 }).toFile(`public/media/accommodation/${file}`)
    variants.push({ src: `/media/accommodation/${file}`, width: output.width })
    bytes += output.size
  }
  photos.push({ id, category, caption, width: original.width, height: original.height, source: original.source, variants })
}
await writeFile('src/accommodation-photos.json', `${JSON.stringify(photos, null, 2)}\n`)
console.log(`Prepared ${photos.length} accommodation photos (${(bytes / 1e6).toFixed(2)} MB across all responsive sizes).`)
