# Vila Zăvoi

Romanian website built in the existing React + Vite + Tailwind project. The six routes are `/`, `/restaurant`, `/cazare`, `/galerie`, `/contact`, and `/rezervari`. No hosting service is configured and nothing has been deployed.

## Local development

The existing development server remains under your control. Its preview is at `http://localhost:5173`.

```powershell
npm.cmd run dev
npm.cmd run build
```

The build produces a static `dist/` folder with pre-rendered HTML for every page and a `404.html`. `dist-ssr/` is an intermediate rendering bundle and is not the folder to publish. The project keeps the existing React compiler and Tailwind Vite plugins.

On screens up to 900 pixels wide, compact `Sună` and `Rezervă` controls appear once the page's hero has scrolled out of view. `Sună` calls the supplied business number; `Rezervă` opens `/rezervari` at the top of the page, carrying the restaurant/accommodation context when applicable and preserving form state when already on `/rezervari`. The bar hides over the hero, while the mobile menu or a photo viewer is open, and during input focus. Footer clearance, device safe areas, accessible tap targets, and reduced-motion preferences are respected. This is implemented in `src/MobileBookingBar.jsx` and `src/mobile-booking.css`.

## Hero film and supplied logos

The active, compressed hero file is:

```text
src/assets/video/vila-zavoi-hero-compressed.mp4
```

This owner-supplied file already includes the full forward/reverse sequence and audio. Earlier source clips remain in `src/assets/video/` as originals and are no longer used by the build.

Every production build runs `scripts/prepare-brand-media.mjs`. It copies the compressed video and audio streams to `public/media/vila-zavoi-hero.mp4` without re-encoding them, adding a reverse pass, or changing the duration. Only MP4 playback metadata is moved to the beginning for fast loading. The compressed source is preserved, and a source fingerprint in the video URL refreshes the browser when the file changes.

The delivered hero is approximately 4.02 MB, 19.92 seconds, 1920 x 1080 at 24 fps, with AAC audio. This is about 69% smaller than the previous 12.82 MB generated loop. Do future compression on the active source file above; the build will retain its compressed streams.

The original logo files are `src/assets/logo-white.png` and `src/assets/logo-brown.png`. The navbar and footer use white artwork over dark backgrounds, including the gallery's image hero. Brown artwork is used for accents over light backgrounds. Optimized transparent WebP copies are generated in `public/brand/`.

After replacing source assets while the development server is running, run:

```powershell
npm.cmd run prepare-media
```

Sound is requested on by default, with a far-right navbar toggle while the hero is available. If a browser rejects audible autoplay, the video continues muted and the toggle shows that actual state. The separate hero pause/play control remains available.

The player loops the already prepared forward/reverse sequence, pauses outside the viewport or when the tab is hidden, and uses the poster on failure. Native play, pause, and volume events keep its controls accurate. Reduced-motion visitors receive a still image and no video. Preparation extracts matching first-frame posters in AVIF and WebP for desktop and mobile, and optimizes both supplied logos.

## Content and assets

- Photos come from the business's [existing website](https://www.hotelcastel.ro/vilazavoi/), including its Restaurant, Cazare, and Galerie pages. Optimized files are local in `public/media/`.
- The phone (`0744 487 505`), address (`Strada Știrbei Vodă 11, 245900 Râmnicu Vâlcea`), and Google rating snapshot (`4.0`, `717` reviews) use the supplied Google Maps information. The old site's conflicting hotel contact details were omitted.
- The eight featured reviews retain their supplied wording and each show five stars and a numeric 5/5 rating. `src/google-reviews.json` contains two Google-attributed reviews confirmed in public Restaurant Guru markup (kundzu csm and gabi), plus six reviews supplied directly by the owner (Stefan Gogoase, marian massage therapy, Lucian M, Adrian Buru, Laurentiu Bogdan Novacescu, and SORIN BABICIU). Owner-supplied reviews carry their provided Local Guide label; no reviewer profile links are invented. The public source URLs remain in the data, while source captions are hidden at the owner's request. `src/Reviews.jsx` uses a responsive horizontal carousel with swipe, previous/next buttons, keyboard controls, and reduced-motion support to keep the page compact. Full quotes remain visible and are not translated. Maria Ologu's former quote was excluded because its source rating is 4/5. Four more reviews would reach the original request for twelve.
- Accommodation amenities and restaurant categories come from the existing site. Accommodation lists six room amenities and three bathroom amenities with individual icons. At the owner's request, the shared pricing section reproduces the original accommodation page's 160 / 180 / 200 RON nightly rates on `/cazare`, prominently labeled as 2020 prices. On `/rezervari`, the same design appears below the form with the original reservations page's different rates: Single or Double without breakfast at 180 RON, Single with breakfast at 200 RON, and Double with breakfast at 220 RON per night. Both sections link to their respective sources and phone confirmation for current prices; the reservations source does not identify a pricing year. Event capacity, history, and unconfirmed operating hours are omitted. The hours section links to a phone call for the current schedule.
- The location map is an original illustration, explicitly labeled as illustrative. The map, address, and directions button all open Google Maps directions.
- All branding uses the supplied white or brown villa artwork, including the navbar, footer, section accents, accommodation callout, and favicon. The illustrated map uses a location pin that floats and pulses on hover or keyboard focus, with reduced-motion support. `scripts/prepare-favicons.mjs` generates PNG, ICO, and Apple touch icons directly from the complete white logo on a forest background during media preparation. No custom SVG logo is used. Manrope and Cormorant Garamond are self-hosted with their OFL licenses in `public/fonts/`.
- No placeholder menu, fake availability, fake confirmation, tracking, or external booking service is included. Reservations prepare a visitor's preferred dates and party size for a direct phone call. This form does not send or store information.

For future updates, useful assets include current opening hours, the current menu with allergen information, and newer room/terrace photographs.

## Images

The Restaurant page includes every distinct photograph from the [original restaurant page](https://www.hotelcastel.ro/vilazavoi/restaurant/): 31 photo entries resolve to 27 unique files, with four exact duplicates consolidated. The photos are arranged into kitchen, bar, and atmosphere sections, with an accessible enlarged viewer, keyboard navigation, and reservation links.

The Accommodation page includes all 18 distinct photographs from the [original accommodation page](https://www.hotelcastel.ro/vilazavoi/cazare/). Two larger opening images introduce a compact grid of rooms, bathrooms, and shared spaces. Every photo opens in a full-image viewer with keyboard navigation and focus restoration. The local WebP assets are in `public/media/accommodation/`, with source URLs and dimensions in `src/accommodation-photos.json`. All 54 responsive files together occupy approximately 2.72 MB; visitors load an appropriate size lazily. Run `npm.cmd run accommodation-media` to regenerate them from the ignored `.reference/accommodation-originals/` archive and source manifest; production builds do not need that archive.

The main Gallery page imports all 136 photographs from the five fragments on the [original gallery page](https://www.hotelcastel.ro/vilazavoi/galerie/): Restaurant (29), Terasă (40), Restaurant Evenimente (6), Cazare (50), and Sala de Conferință (11). It also uses the exact background image behind the original page's gallery title. The five-category submenu sticks beneath the main header, supports category URLs and the original fragment aliases, and filters the photo viewer to the selected album. Photos retain their original aspect ratios; panoramas span the grid. Source mappings are in `src/gallery-media.json`, and new WebP files are in `public/media/gallery/`; matching restaurant/accommodation assets are reused. The new responsive sizes together occupy approximately 21.50 MB, while visitors load the selected album lazily. Run `npm.cmd run gallery-media` to regenerate from the ignored gallery source archive. Production builds do not need the originals.

Responsive WebP copies (480, 960, and 1600 pixels, plus a 1920-pixel restaurant hero) live in `public/media/restaurant/`. The source URLs, captions, and dimensions are recorded in `src/restaurant-photos.json`. All image sizes together occupy approximately 5.59 MB; browsers select an appropriate size, and gallery images load lazily. Original downloads remain under the ignored `.reference/restaurant-originals/` folder. Run `npm.cmd run restaurant-media` to regenerate the optimized copies from that local archive; this import is separate from the production build.

The hero is served as AVIF with WebP fallback and a smaller mobile source. Other images use WebP and below-the-fold images load lazily. To optimize a folder of named JPG/PNG replacements:

```powershell
npm.cmd run images -- ./my-photos ./public/media
```

Use the existing media filenames without the extension. During this session, original downloads and processed JPGs were archived under the ignored `.reference/` directory. They are unnecessary for the app or production build.

## Manual publication later

The site expects to be hosted at a domain root, with directory-index support for its pre-rendered routes. Set your actual HTTPS domain at build time to add absolute Open Graph image URLs, canonical URLs, and a sitemap:

```powershell
$env:SITE_URL = 'https://your-confirmed-domain.ro'
npm.cmd run build
```

Do not use the example domain as a real business address. Upload the contents of `dist/` to your chosen host. For static hosts, serve each route's `index.html` and configure the generated `404.html`. Enable compression and long caching for hashed `/assets/` files; use a shorter cache policy for HTML and named media files.

Before publishing, confirm the factual details and inspect the finished film, sound controls, seamless loop, mobile layout, and performance on real devices.

## Verification in this session

Production build passed. The supplied hero video was checked in Chrome, including autoplay and pause/resume; its generated MP4 has fast-start metadata. The white navbar logo, brown gallery variant, phone layout at 375 x 667, visible phone pause control, and mobile menu were visually inspected. Both logos and the video return HTTP 200 from the running preview. The original silent behavior was later replaced with default-on audio and a navbar sound toggle.

Earlier checks covered desktop page layouts, gallery category filtering, photo enlargement, keyboard navigation, Escape dismissal, and phone/directions links. Full booking date submission and a Lighthouse performance audit remain outside the completed browser checks. No deployment was performed.

Latest media update: the forward/reverse sequence was verified by comparing decoded frames at four mirrored positions, including the turnaround. The generated clip has fast-start metadata; its original audio has now been restored. The production build passed.

Audio update verification: the encoded AAC track was checked for non-silent audio, the production build passed, and Chrome confirmed audible playback. The far-right navbar toggle was tested in both directions; its label and the browser audio indicator changed correctly. Browsers that reject audible autoplay use muted playback until the visitor enables sound.

Compressed media verification: video and audio packet hashes match the owner-supplied compressed file, decoding succeeds, the preview serves the smaller asset, and the production build contains the identical delivered file.

Gallery rebuild verification: all 136 source photos match their original fragment groups, all 404 responsive assets decode and match their production copies, and the pre-rendered page includes the five category controls and original hero background. Lint reports no errors and four existing warnings in other components. The rebuilt gallery has not received a browser interaction check; native computer control remains unused at the owner's request.
