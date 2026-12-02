import { useEffect, useRef, useState } from 'react'
import heroMedia from './hero-media.json'
import { useHeroVideo } from './useHeroVideo'
import HeroReservationForm from './HeroReservationForm'
import Restaurant from './Restaurant'
import { AccommodationAmenities, AccommodationPricing } from './AccommodationDetails'
import { localDate, nextDate, displayDate } from './booking'
import './App.css'
import './brand.css'
import './hero.css'
import './layout.css'
import './spacing.css'

const PHONE = '0744 487 505'
const TEL = 'tel:+40744487505'
const MAPS = 'https://www.google.com/maps/dir/?api=1&destination=OK+Z%C4%83voi%2C+Strada+%C8%98tirbei+Vod%C4%83+11%2C+R%C3%A2mnicu+V%C3%A2lcea'
const REVIEW_SOURCE = 'https://restaurantguru.com/Taverna-Zavoi-Ramnicu-Valcea'
const FILM = heroMedia.video
const pages = {
  '/': { label: 'Home', title: 'Vila Zăvoi — Un răgaz în inima parcului', description: 'Restaurant, terasă, cazare și evenimente în Parcul Zăvoi din Râmnicu Vâlcea. Descoperă Vila Zăvoi. Informații și rezervări: 0744 487 505.' },
  '/restaurant': { label: 'Restaurant', title: 'Restaurant & terasă | Vila Zăvoi', description: 'O masă în tihnă, în Parcul Zăvoi. Descoperă restaurantul, terasa și spațiile pentru evenimente de la Vila Zăvoi, Râmnicu Vâlcea.' },
  '/cazare': { label: 'Cazare', title: 'Cazare în Parcul Zăvoi | Vila Zăvoi', description: 'Camere în mijlocul parcului, în Râmnicu Vâlcea. Vezi spațiile de cazare Vila Zăvoi și contactează-ne pentru disponibilitate.' },
  '/galerie': { label: 'Galerie', title: 'Galerie foto | Vila Zăvoi', description: 'Vila Zăvoi în imagini: terasa, restaurantul, camerele și spațiile de evenimente din Parcul Zăvoi, Râmnicu Vâlcea.' },
  '/contact': { label: 'Contact', title: 'Contact & indicații de orientare | Vila Zăvoi', description: 'Ne găsești pe Strada Știrbei Vodă 11, Râmnicu Vâlcea, în Parcul Zăvoi. Sună la 0744 487 505 pentru informații și rezervări.' },
  '/rezervari': { label: 'Rezervări', title: 'Rezervări restaurant & cazare | Vila Zăvoi', description: 'Planifică o masă, un sejur sau un eveniment la Vila Zăvoi. Contactează echipa la 0744 487 505 pentru tarife și disponibilitate.' },
}

function Icon({ name, size = 22 }) {
  const paths = {
    pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    phone: <path d="m7 3 3 5-2.5 2a15 15 0 0 0 6.5 6.5l2-2.5 5 3c-1 6-5 5-8 3A25 25 0 0 1 4 11C2 8 1 4 7 3Z" />,
    bed: <path d="M3 19V5m18 14V9M3 16h18M3 10h18v6M7 10V7h5v3" />,
    dining: <path d="M5 3v6a3 3 0 0 0 6 0V3M8 3v18M20 21V3c-5 2-6 10 0 10" />,
    glass: <path d="M7 3h10v5a5 5 0 0 1-10 0V3Zm5 10v8m-4 0h8M7 7h10" />,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="1" /><path d="M7 3v4m10-4v4M3 11h18m-14 4h3m4 0h3" /></>,
    sound: <><path d="m11 4-6 5H2v6h3l6 5V4Z" /><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /></>,
    mute: <path d="m11 4-6 5H2v6h3l6 5V4Zm5 5 6 6m0-6-6 6" />,
    pause: <path d="M8 4v16M16 4v16" />,
    play: <path d="m8 4 12 8-12 8V4Z" />,
    close: <path d="m5 5 14 14m0-14L5 19" />,
    chevron: <path d="m8 4 8 8-8 8" />,
    wifi: <><path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0" /><circle cx="12" cy="20" r=".5" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" /></>,
    check: <path d="m4 12 5 5L20 6" />,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function LogoArtwork({ color = 'brown', className = '' }) {
  return <img className={className} src={`/brand/logo-${color}.webp`} width="384" height="236" alt="" aria-hidden="true" loading="lazy" />
}

function Brand({ footer = false }) {
  return <a className={`brand ${footer ? 'brand-footer' : ''}`} href="/" data-page aria-label="Vila Zăvoi, acasă"><img className="brand-logo brand-logo-white" src="/brand/logo-white.webp" alt="" width="384" height="236" /><img className="brand-logo brand-logo-brown" src="/brand/logo-brown.webp" alt="" width="384" height="236" /></a>
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}

// Scroll events schedule a frame; transforms ease independently of React renders.
function useParallax(root, disabled, route) {
  useEffect(() => {
    if (disabled || !root.current) return
    const elements = [...root.current.querySelectorAll('[data-depth]')]
    let frame = 0
    let active = true
    const states = elements.map(element => ({ element, current: 0 }))
    const tick = () => {
      frame = 0
      let settling = false
      const mobile = window.innerWidth < 768 ? 0.45 : 1
      for (const state of states) {
        const container = state.element.closest('[data-parallax]')
        if (!container) continue
        const rect = container.getBoundingClientRect()
        if (rect.bottom < -100 || rect.top > window.innerHeight + 100) continue
        const target = Math.max(-180, Math.min(180, -rect.top * Number(state.element.dataset.depth) * mobile))
        state.current += (target - state.current) * 0.09
        if (Math.abs(target - state.current) > 0.1) settling = true
        state.element.style.setProperty('--parallax-y', `${state.current.toFixed(2)}px`)
      }
      if (settling && active) frame = requestAnimationFrame(tick)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(tick) }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      active = false
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      elements.forEach(el => el.style.removeProperty('--parallax-y'))
    }
  }, [root, disabled, route])
}

function Header({ route, menuOpen, setMenuOpen, media }) {
  const [scrolled, setScrolled] = useState(false)
  const menuRef = useRef(null)
  const toggleRef = useRef(null)
  const soundRef = useRef(null)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => {
    if (!menuOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    menuRef.current?.querySelector('a')?.focus()
    const keydown = event => {
      if (event.key === 'Escape') { setMenuOpen(false); toggleRef.current?.focus() }
      if (event.key === 'Tab') {
        const items = [toggleRef.current, soundRef.current, ...menuRef.current.querySelectorAll('a')].filter(Boolean)
        const first = items[0], last = items[items.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', keydown)
    const resize = () => { if (window.innerWidth > 900) setMenuOpen(false) }
    window.addEventListener('resize', resize)
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', keydown); window.removeEventListener('resize', resize) }
  }, [menuOpen, setMenuOpen])
  return <header className={`site-header ${scrolled || menuOpen ? 'is-solid' : ''}`}>
    <nav className="desktop-nav desktop-nav-left" aria-label="Navigație principală, stânga">{['/', '/restaurant', '/cazare'].map(url => <a href={url} data-page key={url} aria-current={route === url ? 'page' : undefined}>{pages[url].label}</a>)}</nav>
    <Brand />
    <nav className="desktop-nav desktop-nav-right" aria-label="Navigație principală, dreapta">{['/galerie', '/contact', '/rezervari'].map(url => <a href={url} data-page key={url} aria-current={route === url ? 'page' : undefined}>{pages[url].label}</a>)}</nav>
    <div className="header-controls"><button ref={toggleRef} className={`menu-toggle ${menuOpen ? 'is-open' : ''}`} aria-label={menuOpen ? 'Închide meniul' : 'Deschide meniul'} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>{media.available && heroMedia.hasAudio && <button ref={soundRef} className="navbar-sound" onClick={media.toggleSound} aria-label={media.muted ? 'Activează sunetul filmului' : 'Oprește sunetul filmului'} title={media.muted ? 'Activează sunetul' : 'Oprește sunetul'} aria-pressed={!media.muted}><Icon name={media.muted ? 'mute' : 'sound'} size={20}/></button>}</div>
    {menuOpen && <nav ref={menuRef} id="mobile-menu" className="mobile-nav" aria-label="Navigație mobilă">{Object.entries(pages).map(([url, page]) => <a href={url} data-page key={url} aria-current={route === url ? 'page' : undefined}>{page.label}</a>)}<a className="mobile-phone" href={TEL}><Icon name="phone" />{PHONE}</a><span>PARCUL ZĂVOI · RÂMNICU VÂLCEA</span></nav>}
  </header>
}

function Hero({ media, onReserve }) {
  const hasVideo = Boolean(FILM) && media.available
  return <section className="home-hero" data-parallax aria-label="Bine ai venit la Vila Zăvoi">
    <div className="hero-media parallax-layer" data-depth="0.24">
      <picture><source media="(max-width: 700px)" type="image/avif" srcSet="/media/hero-poster-mobile.avif" /><source type="image/avif" srcSet="/media/hero-poster.avif" /><source media="(max-width: 700px)" srcSet="/media/hero-poster-mobile.webp" /><img src="/media/hero-poster.webp" alt="Vila Zăvoi și terasa din mijlocul parcului" fetchPriority="high" width="1920" height="1271" /></picture>
      {hasVideo && <video ref={media.videoRef} className="hero-video" src={FILM} autoPlay muted={media.muted} loop playsInline preload="metadata" poster="/media/hero-poster.webp" aria-hidden="true" onPlay={media.onPlay} onPause={media.onPause} onVolumeChange={media.onVolumeChange} onError={media.onError} />}
    </div>
    <div className="hero-shade" />
    <div className="hero-content"><div className="hero-copy parallax-layer" data-depth="0.12"><p className="eyebrow hero-eyebrow"><span /> RESTAURANT · CAZARE · EVENIMENTE <span /></p><h1 tabIndex="-1">În inima parcului.<br />Aproape de <em>tine.</em></h1></div><HeroReservationForm onReserve={onReserve}/></div>
    <div className="hero-bottom parallax-layer" data-depth="0.045"><div className="hero-location"><Icon name="pin" size={19} /><span>PARCUL ZĂVOI<small>Râmnicu Vâlcea, România</small></span></div><div className="hero-media-controls">{hasVideo ? <><button className="pause-button" aria-label={media.playing ? 'Pune filmul pe pauză' : 'Redă filmul'} onClick={media.togglePlayback}><Icon name={media.playing ? 'pause' : 'play'} size={16} /></button></> : <span className="hero-gallery">UN LOC. MULTE POVEȘTI.</span>}</div></div>
  </section>
}

function Intro() {
  return <section className="intro section-shell" id="povestea"><div className="intro-top"><p className="eyebrow">BINE AI VENIT LA ZĂVOI</p><p className="quiet-note">Un loc de întâlnire.<br />Un motiv să încetinești.</p></div><div className="intro-grid"><h2>Puțin mai departe<br />de agitație.<br /><em>Mai aproape de ce contează.</em></h2><div className="intro-text"><p>În mijlocul Parcului Zăvoi, orașul capătă un alt ritm. Aici, o plimbare se poate prelungi cu o masă pe terasă, iar o întâlnire cu cei dragi poate deveni o amintire frumoasă.</p><p>Restaurant, camere și spații pentru evenimente — împreună, într-un colț verde din Râmnicu Vâlcea.</p><a className="text-link" href="/galerie" data-page>Cunoaște locul</a></div></div></section>
}

const experiences = [
  { title: 'Gustul timpului împreună.', label: 'RESTAURANT & TERASĂ', image: 'terrace-detail', alt: 'Mese pregătite pe terasa înconjurată de verdeață', text: 'O masă bună începe cu oamenii potriviți. Și cu un loc în care îți dorești să mai rămâi.', url: '/restaurant', link: 'La masă, la Zăvoi' },
  { title: 'Un răgaz doar al tău.', label: 'CAZARE', image: 'room-deluxe', alt: 'Cameră luminoasă cu pat dublu la Vila Zăvoi', text: 'După o zi în oraș, întoarce-te la liniștea parcului. Descoperă camerele vilei.', url: '/cazare', link: 'Descoperă camerele' },
  { title: 'Pentru momentele mari.', label: 'EVENIMENTE', image: 'restaurant', alt: 'Restaurantul amenajat pentru un eveniment festiv', text: 'Aniversări, întâlniri și sărbători. Un cadru pentru poveștile pe care le scriem împreună.', url: '/restaurant#evenimente', link: 'Să plănuim împreună' },
]

function Experiences() {
  return <section className="experiences section-shell"><div className="section-heading"><div><p className="eyebrow">ÎN FELUL TĂU, ÎN RITMUL TĂU</p><h2>Un loc, <em>mai multe feluri de a fi.</em></h2></div><LogoArtwork className="section-logo" /></div><div className="experience-grid">{experiences.map(item => <article className="experience" key={item.label}><a className="experience-image" href={item.url} data-page><img src={`/media/${item.image}.webp`} width="1280" height="853" alt={item.alt} loading="lazy" /><span>{item.label}</span></a><h3>{item.title}</h3><p>{item.text}</p><a className="text-link" href={item.url} data-page>{item.link}</a></article>)}</div></section>
}

function TerraceBand() {
  return <section className="terrace-band" data-parallax><div className="terrace-band-image parallax-layer" data-depth="0.14"><img src="/media/terrace.webp" alt="Priveliște de pe terasa din Parcul Zăvoi" width="1280" height="638" loading="lazy" /></div><div className="terrace-band-shade"/><div className="terrace-band-copy"><p className="eyebrow">BUCURIA LUCRURILOR SIMPLE</p><h2>O masă. O priveliște.<br /><em>O zi mai frumoasă.</em></h2><a className="button button-outline" href="/rezervari?tip=restaurant" data-page>Ne vedem pe terasă</a></div></section>
}

function Reviews() {
  return <section className="reviews section-shell"><div className="reviews-heading"><p className="eyebrow">DIN POVEȘTILE OASPEȚILOR</p><h2>Locul se simte.<br /><em>Oamenii îl povestesc.</em></h2><a className="rating" href="https://www.google.com/maps/search/?api=1&query=OK+Z%C4%83voi+R%C3%A2mnicu+V%C3%A2lcea" target="_blank" rel="noreferrer"><strong>4.0<span>/ 5</span></strong><span><span className="stars" aria-label="4 din 5 stele">★★★★<span>★</span></span><small>717 recenzii pe Google*</small></span></a><p className="rating-note">*Conform informațiilor Google Maps furnizate.<br />Scorul și numărul recenziilor se pot modifica.</p></div><div className="review-quotes"><figure><span className="quote-mark">“</span><blockquote lang="en">Great food!<br />Amazing view !</blockquote><figcaption><span className="review-avatar">K</span><span>kundzu csm<small>Recenzie Google, publicată pe Restaurant Guru</small></span></figcaption></figure><figure><span className="quote-mark">“</span><blockquote lang="en">Great location for dinner<br />specially in the summer.</blockquote><figcaption><span className="review-avatar">M</span><span>Maria Ologu<small>Fragment dintr-o recenzie Google</small></span></figcaption></figure><a className="text-link" href={REVIEW_SOURCE} target="_blank" rel="noreferrer">Citește recenziile și contextul lor</a></div></section>
}

function Location() {
  return <section className="location section-shell"><div className="location-copy"><p className="eyebrow">ÎN MIJLOCUL VERDELUI. ÎN MIJLOCUL ORAȘULUI.</p><h2>Drumul tău<br /><em>spre Zăvoi.</em></h2><p>Ne găsești în Parcul Zăvoi, în Râmnicu Vâlcea. Vino pentru o plimbare, o masă sau câteva zile în ritmul tău.</p><a className="address-link" href={MAPS} target="_blank" rel="noreferrer"><Icon name="pin" /><span>Strada Știrbei Vodă 11<br />245900, Râmnicu Vâlcea</span></a><a className="button button-forest" href={MAPS} target="_blank" rel="noreferrer">Deschide indicațiile de orientare</a><div className="hours"><Icon name="sun" /><div><h3>Program & vizite</h3><p>Pentru programul actual al restaurantului și terasei, <a href={TEL}>sună-ne înainte de vizită.</a></p></div></div></div><a className="location-map" href={MAPS} target="_blank" rel="noreferrer" aria-label="Deschide traseul spre Vila Zăvoi în Google Maps"><svg className="map-art" viewBox="0 0 650 650" fill="none" aria-hidden="true"><rect width="650" height="650" fill="#e6e9df"/><path d="M-30 68 180 170 280 130 415 245 680 180M-20 440 150 390 260 500 460 430 680 510M85-20 180 170 150 390 70 680M420-20 395 160 415 245 460 430 530 680" stroke="#f8f6f0" strokeWidth="25"/><path d="m-30 68 210 102 100-40 135 115 265-65M-20 440l170-50 110 110 200-70 220 80M85-20l95 190-30 220-80 290M420-20l-25 180 20 85 45 185 70 250" stroke="#d5d9cd" strokeWidth="1"/><path d="M210 190c60-50 176 8 189 80s-28 168-101 168-116-76-112-135 4-86 24-113Z" fill="#bcc9ac"/><path d="M248 260c45-28 109-5 111 42s-50 74-82 51-65-70-29-93Z" fill="#92b9b1"/><path d="m210 190 44 43m-68 70 36-4m76 139 5-52m96-116-30 12" stroke="#f4f2e7" strokeWidth="8"/><path d="M0 595c125-77 175-22 250-72S405 555 650 430" stroke="#a5c4c6" strokeWidth="34"/><path d="M0 595c125-77 175-22 250-72S405 555 650 430" stroke="#c6dbda" strokeWidth="21"/></svg><span className="map-street street-one">STR. ȘTIRBEI VODĂ</span><span className="map-street street-two">RÂMNICU VÂLCEA</span><span className="map-park">PARCUL ZĂVOI</span><span className="map-marker"><LogoArtwork color="white" className="map-logo" /><span>VILA ZĂVOI</span></span><span className="map-label">Hai să ne întâlnim aici.</span><span className="map-caption">Hartă ilustrativă · Vezi traseul exact în Google Maps</span></a></section>
}

function Footer() {
  return <footer className="site-footer"><div className="footer-invitation section-shell"><div><p className="eyebrow">LASĂ-NE SĂ-ȚI PĂSTRĂM UN LOC</p><h2>Ne vedem <em>la Zăvoi.</em></h2></div><a className="footer-phone" href={TEL}>{PHONE}<span>INFORMAȚII & REZERVĂRI</span></a></div><div className="footer-main section-shell"><Brand footer /><div><h3>Descoperă</h3><div className="footer-nav">{Object.entries(pages).filter(([url]) => url !== '/').map(([url, page]) => <a href={url} data-page key={url}>{page.label}</a>)}</div></div><div className="footer-contact"><h3>Vino pe la noi</h3><a href={MAPS} target="_blank" rel="noreferrer">Strada Știrbei Vodă 11<br />245900, Râmnicu Vâlcea, România</a><a href={TEL}>{PHONE}</a></div></div><div className="footer-bottom section-shell"><span>© {new Date().getFullYear()} Vila Zăvoi</span><span>Restaurant · Cazare · Evenimente</span><a href="#top">Înapoi la început</a></div></footer>
}

function PageHero({ eyebrow, title, emphasis, image, alt, children }) {
  return <section className="page-hero" data-parallax><div className="page-hero-image parallax-layer" data-depth="0.2"><img src={`/media/${image}.webp`} width="1280" height="853" alt={alt} fetchPriority="high" /></div><div className="page-hero-shade"/><div className="page-hero-copy parallax-layer" data-depth="0.08"><p className="eyebrow">{eyebrow}</p><h1 tabIndex="-1">{title}<br /><em>{emphasis}</em></h1>{children}</div></section>
}

function Accommodation() {
  return <>
    <PageHero eyebrow="CAZARE ÎN PARCUL ZĂVOI" title="Lasă ziua să treacă." emphasis="Rămâi în tihnă." image="room-deluxe" alt="Cameră la Vila Zăvoi"><p>Un loc al tău, în mijlocul parcului.</p></PageHero>
    <section className="editorial-split section-shell"><div><p className="eyebrow">UN ALT RITM AL DIMINEȚILOR</p><h2>Odihnă în parc.<br /><em>Orașul, aproape.</em></h2><p>Fie că vii să descoperi Râmnicu Vâlcea sau călătorești pentru afaceri, camerele vilei îți oferă un loc de retragere între plimbări și întâlniri.</p><p>Vezi spațiile, apoi sună-ne. Îți spunem ce camere sunt disponibile și găsim împreună varianta potrivită sejurului tău.</p><a className="button button-forest" href="/rezervari?tip=cazare" data-page>Întreabă de disponibilitate</a></div><figure className="editorial-image"><img src="/media/room.webp" alt="Cameră cu pat dublu, mobilier din lemn și birou" width="1280" height="853" loading="lazy"/><figcaption>Un spațiu în care să-ți regăsești ritmul.</figcaption></figure></section>
    <AccommodationAmenities/>
    <AccommodationPricing/>
    <section className="stay-callout section-shell"><LogoArtwork className="stay-logo"/><div><p className="eyebrow">SEJURUL TĂU ÎNCEPE CU O CONVERSAȚIE</p><h2>Ce zile îți <em>păstrăm?</em></h2></div><a className="button button-forest" href={TEL}>Sună la {PHONE}</a></section>
  </>
}

const photos = [
  { src:'hero-poster', category:'Locul', caption:'Vila, lacul și verdele parcului', width:1920,height:1271 },
  { src:'terrace-detail', category:'Restaurant', caption:'Pe terasă, în ritmul tău', width:1280,height:853 },
  { src:'restaurant', category:'Evenimente', caption:'Pregătiri pentru un moment special', width:1280,height:720 },
  { src:'room-deluxe', category:'Camere', caption:'Un răgaz la Vila Zăvoi', width:1280,height:853 },
  { src:'burger', category:'Restaurant', caption:'Din bucătăria restaurantului', width:1280,height:854 },
  { src:'table', category:'Evenimente', caption:'În jurul aceleiași mese', width:1280,height:720 },
  { src:'lakeside', category:'Locul', caption:'O masă lângă lac', width:1280,height:853 },
  { src:'room', category:'Camere', caption:'Timp pentru odihnă', width:1280,height:853 },
  { src:'drinks', category:'Restaurant', caption:'Culori și răcoare la bar', width:1280,height:854 },
  { src:'celebration', category:'Evenimente', caption:'Detalii de sărbătoare', width:1280,height:720 },
  { src:'villa', category:'Locul', caption:'La plimbare, pe lângă vilă', width:1280,height:853 },
  { src:'fireplace', category:'Restaurant', caption:'În jurul focului', width:1280,height:853 },
]

function Gallery() {
  const [filter, setFilter] = useState('Toate')
  const [selected, setSelected] = useState(null)
  const dialogRef = useRef(null)
  const openerRef = useRef(null)
  const filtered = photos.filter(photo => filter === 'Toate' || photo.category === filter)
  const openPhoto = (index, event) => { openerRef.current = event.currentTarget; setSelected(index) }
  const closePhoto = () => { dialogRef.current?.close(); setSelected(null); openerRef.current?.focus() }
  useEffect(() => {
    if (selected === null) return
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [selected])
  return <><section className="gallery-heading section-shell"><p className="eyebrow">VILA ZĂVOI ÎN IMAGINI</p><h1 tabIndex="-1">Un loc de văzut.<br /><em>Și de simțit.</em></h1><p>O plimbare prin spațiile și momentele noastre.</p><div className="gallery-filters" role="group" aria-label="Filtrează fotografiile">{['Toate','Locul','Restaurant','Camere','Evenimente'].map(category=><button key={category} aria-pressed={filter===category} onClick={()=>setFilter(category)}>{category}</button>)}</div></section><section className="gallery-grid section-shell" aria-label="Fotografii Vila Zăvoi">{filtered.map((photo,index)=><button key={photo.src} className="gallery-photo" onClick={event=>openPhoto(index,event)} aria-label={`Mărește fotografia: ${photo.caption}`}><img src={`/media/${photo.src}.webp`} alt={photo.caption} width={photo.width} height={photo.height} loading={index<2?'eager':'lazy'}/><span>{photo.caption}<span>＋</span></span></button>)}</section><p className="gallery-footnote section-shell" role="status">{filtered.length} fotografii · Imagini din arhiva Vila Zăvoi</p><dialog ref={dialogRef} className="lightbox" aria-label="Fotografie mărită" onCancel={event=>{event.preventDefault();closePhoto()}} onClick={event=>{if(event.target===event.currentTarget)closePhoto()}} onKeyDown={event=>{if(event.key==='ArrowRight')setSelected((selected+1)%filtered.length);if(event.key==='ArrowLeft')setSelected((selected-1+filtered.length)%filtered.length)}}>{selected!==null&&<><button className="lightbox-close" onClick={closePhoto} aria-label="Închide fotografia"><Icon name="close" size={28}/></button><button className="lightbox-prev" onClick={()=>setSelected((selected-1+filtered.length)%filtered.length)} aria-label="Fotografia precedentă"><Icon name="chevron" size={28}/></button><figure><img src={`/media/${filtered[selected].src}.webp`} alt={filtered[selected].caption}/><figcaption>{filtered[selected].caption}<span>{selected+1} / {filtered.length}</span></figcaption></figure><button className="lightbox-next" onClick={()=>setSelected((selected+1)%filtered.length)} aria-label="Fotografia următoare"><Icon name="chevron" size={28}/></button></>}</dialog></>
}

function Contact() {
  return <><PageHero eyebrow="CONTACT" title="O întrebare, o idee," emphasis="o invitație la Zăvoi." image="terrace" alt="Terasa din Parcul Zăvoi"/><section className="contact-details section-shell"><div><p className="eyebrow">VORBIM CU DRAG</p><h2>Totul începe cu<br /><em>un simplu salut.</em></h2></div><div className="contact-box"><Icon name="phone" size={30}/><h3>Informații & rezervări</h3><a href={TEL}>{PHONE}</a><p>Pentru restaurant, cazare și evenimente.</p></div><div className="contact-box"><Icon name="pin" size={30}/><h3>Ne găsești în parc</h3><a className="contact-address" href={MAPS} target="_blank" rel="noreferrer">Strada Știrbei Vodă 11<br/>Râmnicu Vâlcea, 245900</a><p>România</p></div></section><Location/></>
}

function ReservationContact({ request }) {
  return <section className="reservation-contact-summary" aria-label="Datele tale pentru rezervare">
    <p className="eyebrow">DATELE TALE PENTRU SEJUR</p>
    <h3>{request.fullName}</h3>
    <dl><div><dt>Email</dt><dd>{request.email}</dd></div><div><dt>Telefon</dt><dd>{request.phone}</dd></div><div><dt>Oaspeți</dt><dd>{request.adults} {request.adults === 1 ? 'adult' : 'adulți'} · {request.children} {request.children === 1 ? 'copil' : 'copii'}</dd></div></dl>
    <a className="text-link" href={TEL}>Confirmă telefonic: {PHONE}</a>
  </section>
}

function Reservations({ request }) {
  const requestedGuests = request ? String(request.adults + request.children) : '2'
  const [type, setType] = useState(request ? 'cazare' : 'restaurant')
  const [date, setDate] = useState(request?.checkIn || '')
  const [checkout, setCheckout] = useState(request?.checkOut || '')
  const [time, setTime] = useState('18:00')
  const [guests, setGuests] = useState(requestedGuests)
  const [submitted, setSubmitted] = useState(false)
  const resultRef = useRef(null)
  useEffect(()=>{
    const queryType = new URLSearchParams(window.location.search).get('tip')
    if (['restaurant','cazare','eveniment'].includes(queryType)) {setType(queryType);setGuests(queryType==='eveniment'?'10–20':requestedGuests)}
  },[requestedGuests])
  useEffect(()=>{ if(submitted) resultRef.current?.focus() },[submitted])
  const changeType = value => { setType(value);setGuests(value==='eveniment'?'10–20':'2');setSubmitted(false) }
  const minCheckout = nextDate(date || localDate())
  const guestOptions = type === 'eveniment' ? ['10–20','20–50','50–100','Peste 100'] : [...new Set(['1','2','3','4','5','6','7','8','9','10+',requestedGuests])]
  return <section className="reservations-page"><div className="reservation-story"><img src="/media/terrace-detail.webp" width="1280" height="853" alt="O masă care te așteaptă pe terasa Vila Zăvoi"/><div className="reservation-shade"/><div><p className="eyebrow">REZERVĂRI</p><h1 tabIndex="-1">Un loc pentru<br /><em>planurile tale.</em></h1><p>O masă în doi, câteva zile de liniște<br/>sau o sărbătoare cu toți cei dragi.</p><span className="reservation-phone"><Icon name="phone"/>{PHONE}</span></div></div><div className="reservation-form-wrap"><p className="eyebrow">HAI SĂ PLANIFICĂM ÎMPREUNĂ</p><h2>Ce te aduce <em>la Zăvoi?</em></h2><p>Alege detaliile vizitei, apoi sună-ne pentru disponibilitate și confirmare.</p>{request && <ReservationContact request={request}/>}<div className="reservation-tabs" role="group" aria-label="Tipul rezervării">{[['restaurant','O masă','dining'],['cazare','Un sejur','bed'],['eveniment','Un eveniment','glass']].map(([value,label,icon])=><button key={value} aria-pressed={type===value} onClick={()=>changeType(value)}><Icon name={icon}/>{label}</button>)}</div><form onSubmit={event=>{event.preventDefault();setSubmitted(true)}} onChange={()=>setSubmitted(false)}><div className="form-grid"><label>{type==='cazare'?'Data sosirii':'Data vizitei'}<input type="date" required value={date} min={localDate()} onChange={event=>{setDate(event.target.value);if(checkout<=event.target.value)setCheckout('')}}/></label>{type==='cazare'?<label>Data plecării<input type="date" required min={minCheckout} value={checkout} onChange={event=>setCheckout(event.target.value)}/></label>:<label>Ora preferată<input type="time" required value={time} onChange={event=>setTime(event.target.value)}/></label>}<label className="form-full">Număr de persoane<div className="select-wrap"><select value={guests} onChange={event=>setGuests(event.target.value)}>{guestOptions.map(n=><option key={n}>{n}</option>)}</select><span>⌄</span></div></label></div><button className="button button-forest form-submit" type="submit">Pregătește detaliile vizitei</button><p className="form-note">Acest formular te ajută să pregătești apelul. Rezervarea se confirmă direct cu echipa noastră.</p></form>{submitted&&<div ref={resultRef} tabIndex="-1" className="reservation-result" role="status"><Icon name="check"/><div><h3>Planurile tale sunt pregătite.</h3><p>{type==='cazare'?'Sejur':type==='eveniment'?'Eveniment':'Masă la restaurant'} · {displayDate(date)}{type==='cazare'?` – ${displayDate(checkout)}`:` · ${time}`} · {guests} {guests==='1'?'persoană':'persoane'}</p><p>Sună-ne cu aceste detalii. Îți confirmăm disponibilitatea și tarifele.</p><a href={TEL}>Sună la {PHONE}</a></div></div>}</div></section>
}

export default function App({ initialRoute }) {
  const [route, setRoute] = useState(initialRoute || (typeof window !== 'undefined' ? window.location.pathname.replace(/\/$/,'') || '/' : '/'))
  const [menuOpen, setMenuOpen] = useState(false)
  const [reservationRequest, setReservationRequest] = useState(null)
  const mainRef = useRef(null)
  const reduced = useReducedMotion()
  const heroVideo = useHeroVideo(route === '/' && Boolean(FILM) && !reduced)
  useParallax(mainRef, reduced, route)
  useEffect(() => {
    const pop = () => { setRoute(window.location.pathname.replace(/\/$/,'') || '/'); setMenuOpen(false) }
    window.addEventListener('popstate',pop)
    return () => window.removeEventListener('popstate',pop)
  },[])
  useEffect(() => {
    const page = pages[route]
    document.title = page?.title || 'Pagină negăsită | Vila Zăvoi'
    document.querySelector('meta[name="description"]')?.setAttribute('content',page?.description || 'Descoperă Vila Zăvoi în Râmnicu Vâlcea.')
    document.querySelector('meta[property="og:title"]')?.setAttribute('content',page?.title || 'Vila Zăvoi')
    document.querySelector('meta[property="og:description"]')?.setAttribute('content',page?.description || '')
    const canonical = document.querySelector('link[rel="canonical"]')
    if(canonical) {
      canonical.href = new URL(route,canonical.href).href
      document.querySelector('meta[property="og:url"]')?.setAttribute('content',canonical.href)
    }
  },[route])
  const handleNavigation = event => {
    if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return
    const anchor = event.target.closest('a[data-page]')
    if(!anchor)return
    const url = new URL(anchor.href)
    if(url.origin!==window.location.origin)return
    event.preventDefault()
    const nextRoute = url.pathname.replace(/\/$/,'') || '/'
    window.history.pushState({},'',url.pathname+url.search+url.hash)
    setRoute(nextRoute)
    setMenuOpen(false)
    if(url.hash){setTimeout(()=>document.getElementById(url.hash.slice(1))?.scrollIntoView({behavior:reduced?'instant':'smooth'}),60)}
    else {window.scrollTo({top:0,behavior:'instant'});setTimeout(()=>mainRef.current?.querySelector('h1')?.focus({preventScroll:true}),30)}
  }
  const startStayReservation = request => {
    setReservationRequest(request)
    window.history.pushState({}, '', '/rezervari?tip=cazare')
    setRoute('/rezervari')
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
    setTimeout(() => mainRef.current?.querySelector('h1')?.focus({ preventScroll: true }), 30)
  }
  return <div id="top" className={`site ${route==='/galerie'?'light-header-page':''}`} onClick={handleNavigation}><a className="skip-link" href="#main">Sari la conținut</a><Header route={route} menuOpen={menuOpen} setMenuOpen={setMenuOpen} media={heroVideo}/><main ref={mainRef} id="main">{route==='/'?<><Hero media={heroVideo} onReserve={startStayReservation}/><Intro/><Experiences/><TerraceBand/><Reviews/><Location/></>:route==='/restaurant'?<Restaurant/>:route==='/cazare'?<Accommodation/>:route==='/galerie'?<Gallery/>:route==='/contact'?<Contact/>:route==='/rezervari'?<Reservations request={reservationRequest}/>:<section className="not-found section-shell"><p className="eyebrow">PAGINĂ NEGĂSITĂ</p><h1 tabIndex="-1">Ne întoarcem <em>în parc?</em></h1><a className="button button-forest" href="/" data-page>Înapoi acasă</a></section>}</main><Footer/></div>
}

export { pages }
