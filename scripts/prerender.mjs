import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { render, pages } from '../dist-ssr/entry-server.js'

const template = await readFile('dist/index.html', 'utf8')
const siteURL = process.env.SITE_URL?.replace(/\/$/, '')
if (siteURL && !/^https:\/\//.test(siteURL)) throw new Error('SITE_URL must be an absolute HTTPS URL.')
const escape = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

for (const [route, page] of Object.entries(pages)) {
  const directory = route === '/' ? 'dist' : `dist${route}`
  let html = template
    .replace('<!--app-html-->', render(route))
    .replace(/<title>.*?<\/title>/, `<title>${escape(page.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${escape(page.description)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${escape(page.title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${escape(page.description)}`)
  if (siteURL) {
    html = html.replace('</head>', `  <link rel="canonical" href="${escape(siteURL + route)}" />\n    <meta property="og:url" content="${escape(siteURL + route)}" />\n  </head>`)
      .replaceAll('content="/og-image.jpg"', `content="${escape(siteURL)}/og-image.jpg"`)
  }
  await mkdir(directory, { recursive: true })
  await writeFile(`${directory}/index.html`, html)
}

const notFound = template.replace('<!--app-html-->', render('/404'))
  .replace(/<title>.*?<\/title>/, '<title>Pagină negăsită | Vila Zăvoi</title>')
  .replace('</head>', '<meta name="robots" content="noindex" /></head>')
await writeFile('dist/404.html', notFound)
if (siteURL) {
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(pages).map(route => `<url><loc>${escape(siteURL + route)}</loc></url>`).join('')}</urlset>`)
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${siteURL}/sitemap.xml\n`)
} else {
  await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\n')
}
console.log(`Prerendered ${Object.keys(pages).length} pages and 404.html.${siteURL ? ' Canonicals and sitemap generated.' : ' Set SITE_URL at build time for canonical URLs and sitemap.'}`)
