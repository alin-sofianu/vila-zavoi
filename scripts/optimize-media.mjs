import sharp from 'sharp'
import { readdir, mkdir } from 'node:fs/promises'
import { resolve, parse } from 'node:path'

const source = resolve(process.argv[2] || '.reference/processed-jpg')
const destination = resolve(process.argv[3] || 'public/media')
await mkdir(destination, { recursive: true })
for (const name of await readdir(source)) {
  if (!/\.(jpe?g|png)$/i.test(name)) continue
  const stem = parse(name).name
  const width = stem === 'hero-poster' ? 1920 : stem === 'hero-poster-mobile' ? 900 : 1280
  const info = await sharp(resolve(source, name)).rotate().resize({ width, withoutEnlargement: true })
    .webp({ quality: 80, effort: 6 }).toFile(resolve(destination, `${stem}.webp`))
  console.log(`${stem}.webp: ${Math.round(info.size / 1024)} KB`)
  if (stem === 'hero-poster' || stem === 'hero-poster-mobile') {
    await sharp(resolve(source, name)).rotate()
      .resize({ width: stem === 'hero-poster' ? 1600 : 900, withoutEnlargement: true })
      .avif({ quality: stem === 'hero-poster' ? 48 : 45, effort: 5 })
      .toFile(resolve(destination, `${stem}.avif`))
  }
}
