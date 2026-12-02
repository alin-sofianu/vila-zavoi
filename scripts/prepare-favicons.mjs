import sharp from 'sharp'
import { writeFile } from 'node:fs/promises'

export async function prepareFavicons() {
  // Keep the owner's complete artwork, on the same forest background as the navbar.
  const logo = await sharp('src/assets/logo-white.png').trim()
    .resize({ width: 464, height: 464, fit: 'inside' }).png().toBuffer()
  const { width, height } = await sharp(logo).metadata()
  const artwork = await sharp({ create: { width: 512, height: 512, channels: 4, background: '#102c23' } })
    .composite([{ input: logo, left: Math.round((512 - width) / 2), top: Math.round((512 - height) / 2) }])
    .png().toBuffer()
  const icons = []
  for (const size of [16, 32, 48, 180]) {
    const data = await sharp(artwork).resize(size, size).png().toBuffer()
    await writeFile(size === 180 ? 'public/apple-touch-icon.png' : `public/favicon-${size}x${size}.png`, data)
    if (size !== 180) icons.push({ size, data })
  }
  // PNG-backed ICO entries cover legacy tab and desktop shortcut requests.
  const header = Buffer.alloc(6 + icons.length * 16)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(icons.length, 4)
  let offset = header.length
  icons.forEach(({ size, data }, index) => {
    const entry = 6 + index * 16
    header[entry] = size
    header[entry + 1] = size
    header.writeUInt16LE(1, entry + 4)
    header.writeUInt16LE(32, entry + 6)
    header.writeUInt32LE(data.length, entry + 8)
    header.writeUInt32LE(offset, entry + 12)
    offset += data.length
  })
  await writeFile('public/favicon.ico', Buffer.concat([header, ...icons.map(icon => icon.data)]))
}
