import { useEffect, useRef, useState } from 'react'
import photographs from './restaurant-photos.json'
import './restaurant.css'

const PHONE = '0744 487 505'
const TEL = 'tel:+40744487505'
const byId = Object.fromEntries(photographs.map(photo => [photo.id, photo]))
const kitchen = ['american-burger', 'grilled-chicken', 'double-burger', 'hot-burger', 'crispy-chicken', 'mici', 'grilled-sausage', 'sausage-plate', 'wings', 'canapes']
const bar = ['cocktails-bar', 'cappuccino', 'cocktails-citrus', 'bottles', 'fresh-orange', 'espresso', 'coffee-table', 'coffee-fire', 'lime', 'ice']
const atmosphere = ['entrance', 'fireplace', 'piano', 'candlelight', 'warm-light', 'amber-reflections', 'flower']
const photoOrder = [...kitchen, ...bar, ...atmosphere]
const restaurantSections = [
  { id: 'bucataria', label: 'Bucătărie' },
  { id: 'barul', label: 'La bar' },
  { id: 'atmosfera', label: 'Atmosferă' },
  { id: 'evenimente', label: 'Evenimente' },
]

function Photo({ id, sizes = '(max-width: 650px) 44vw, (max-width: 1000px) 44vw, 29vw', priority = false, ...props }) {
  const photo = byId[id]
  return <img
    src={photo.variants.find(variant => variant.width === 960).src}
    srcSet={photo.variants.map(variant => `${variant.src} ${variant.width}w`).join(', ')}
    sizes={sizes} width={photo.width} height={photo.height} alt={photo.caption}
    loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined}
    decoding="async" {...props}
  />
}

function ViewerIcon({ name }) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'close' ? <path d="m5 5 14 14m0-14L5 19" /> : name === 'previous' ? <path d="m15 5-7 7 7 7" /> : name === 'next' ? <path d="m9 5 7 7-7 7" /> : <><path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5" /></>}
  </svg>
}

function PhotoCollection({ ids, className = '', onOpen }) {
  const fullOnMobile = ['american-burger', 'cocktails-bar', 'canapes', 'ice', 'entrance', 'fireplace', 'warm-light']
  const wideOnDesktop = ['wings', 'canapes', 'lime', 'ice', 'entrance', 'fireplace', 'amber-reflections', 'flower']
  return <div className={`restaurant-photo-grid ${className}`}>
    {ids.map(id => <button key={id} type="button" className={`restaurant-photo photo-${id}`} onClick={event => onOpen(id, event)} aria-label={`Mărește fotografia: ${byId[id].caption}`}>
      <span className="restaurant-photo-image"><Photo id={id} sizes={`(max-width: 650px) ${fullOnMobile.includes(id) ? 88 : 44}vw, ${['american-burger', 'cocktails-bar'].includes(id) ? 58 : wideOnDesktop.includes(id) ? 44 : 29}vw`}/><span className="restaurant-photo-enlarge"><ViewerIcon name="expand"/></span></span>
      <span className="restaurant-photo-caption">{byId[id].caption}</span>
    </button>)}
  </div>
}

export default function Restaurant() {
  const [selected, setSelected] = useState(null)
  const [activeSection, setActiveSection] = useState('bucataria')
  const [navStuck, setNavStuck] = useState(false)
  const sectionNavRef = useRef(null)
  const dialogRef = useRef(null)
  const openerRef = useRef(null)
  const isOpen = selected !== null
  const selectedPhoto = isOpen ? byId[photoOrder[selected]] : null

  useEffect(() => {
    const nav = sectionNavRef.current
    const page = nav.parentElement
    const sections = restaurantSections.map(section => document.getElementById(section.id)).filter(Boolean)
    let frame = 0
    let stickyTop = 0
    let navHeight = 0

    const update = () => {
      frame = 0
      setNavStuck(nav.getBoundingClientRect().top <= stickyTop + 1)
      const readingLine = stickyTop + navHeight + 24
      let current = restaurantSections[0].id
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= readingLine) current = section.id
      }
      setActiveSection(current)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const measure = () => {
      stickyTop = Number.parseFloat(getComputedStyle(nav).top) || 0
      navHeight = nav.getBoundingClientRect().height
      page.style.setProperty('--restaurant-subnav-height', `${navHeight}px`)
      schedule()
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(nav)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    const hashSection = sections.find(section => `#${section.id}` === window.location.hash)
    if (hashSection) hashSection.scrollIntoView({ behavior: 'instant' })

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      page.style.removeProperty('--restaurant-subnav-height')
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [isOpen])

  const openPhoto = (id, event) => {
    openerRef.current = event.currentTarget
    setSelected(photoOrder.indexOf(id))
  }
  const closePhoto = () => {
    dialogRef.current?.close()
    setSelected(null)
    openerRef.current?.focus({ preventScroll: true })
  }
  const changePhoto = step => setSelected(index => (index + step + photoOrder.length) % photoOrder.length)

  return <div className="restaurant-page">
    <section className="restaurant-hero" data-parallax aria-label="Restaurantul Vila Zăvoi">
      <div className="restaurant-hero-image parallax-layer" data-depth="0.16"><Photo id="american-burger" priority sizes="(max-width: 650px) 100vw, 72vw"/></div>
      <div className="restaurant-hero-shade"/>
      <div className="restaurant-hero-content section-shell">
        <div className="restaurant-hero-copy parallax-layer" data-depth="0.06">
          <p className="eyebrow">VILA ZĂVOI · RESTAURANT & BAR</p>
          <h1 tabIndex="-1">Loc la masă.<br/><em>Timp pentru voi.</em></h1>
          <p>O plimbare prin parc. O masă împreună.<br/>Și toate motivele să mai rămâi.</p>
          <a className="button button-copper" href="/rezervari?tip=restaurant" data-page>Rezervă o masă</a>
        </div>
      </div>
    </section>

    <nav ref={sectionNavRef} className={`restaurant-sections${navStuck ? ' is-stuck' : ''}`} aria-label="Descoperă restaurantul">
      <div className="restaurant-sections-inner section-shell">
        <div className="restaurant-section-links">{restaurantSections.map(section => <a key={section.id} href={`#${section.id}`} aria-current={activeSection === section.id ? 'location' : undefined}>{section.label}</a>)}</div>
        <a className="restaurant-nav-phone" href={TEL}><span>Rezervări</span><strong>{PHONE}</strong></a>
      </div>
    </nav>

    <section id="bucataria" className="restaurant-kitchen restaurant-section section-shell">
      <div className="restaurant-section-heading">
        <div><p className="eyebrow">O INVITAȚIE LA MASĂ</p><h2>Pofta aduce oamenii<br/><em>la aceeași masă.</em></h2></div>
        <div className="restaurant-section-intro"><p>Bucătărie românească și internațională, într-un colț verde din Râmnicu Vâlcea. De la o masă în doi la întâlniri cu toți cei dragi, găsește-ți un loc la Zăvoi.</p><a className="text-link" href={TEL}>Întreabă-ne despre meniul actual</a></div>
      </div>
      <PhotoCollection ids={kitchen} className="restaurant-kitchen-grid" onOpen={openPhoto}/>
      <p className="restaurant-archive-note">Fotografii din arhiva restaurantului. Pentru preparatele disponibile, prețuri și alergeni, te rugăm să ne contactezi.</p>
    </section>

    <section id="barul" className="restaurant-bar">
      <div className="restaurant-section section-shell">
        <div className="restaurant-section-heading">
          <div><p className="eyebrow">DE LA PRIMUL SALUT, LA ULTIMUL PAHAR</p><h2>O cafea. Un pahar.<br/><em>Încă o poveste.</em></h2></div>
          <p className="restaurant-section-intro">Culori în pahar, conversații la masă și o pauză de cafea care se poate prelungi. Descoperă barul în imagini.</p>
        </div>
        <PhotoCollection ids={bar} className="restaurant-bar-grid" onOpen={openPhoto}/>
      </div>
    </section>

    <section id="atmosfera" className="restaurant-atmosphere restaurant-section section-shell">
      <div className="restaurant-section-heading">
        <div><p className="eyebrow">LOCUL DIN JURUL MESEI</p><h2>Detaliile fac<br/><em>întâlnirea.</em></h2></div>
        <p className="restaurant-section-intro">Lumina de la intrare, pianul, șemineul. O privire prin spațiile și detaliile din arhiva Vila Zăvoi.</p>
      </div>
      <PhotoCollection ids={atmosphere} className="restaurant-atmosphere-grid" onOpen={openPhoto}/>
    </section>

    <section id="evenimente" className="restaurant-events" data-parallax>
      <div className="restaurant-events-image parallax-layer" data-depth="0.12"><img src="/media/restaurant.webp" alt="Sala Vila Zăvoi amenajată pentru un eveniment" width="1280" height="720" loading="lazy" decoding="async"/></div>
      <div className="restaurant-events-copy"><p className="eyebrow">EVENIMENTE LA ZĂVOI</p><h2>Oamenii tăi.<br/><em>Momentul vostru.</em></h2><p>O aniversare, o sărbătoare în familie sau o întâlnire cu echipa. Hai să vorbim despre cum îți imaginezi evenimentul.</p><a className="button button-copper" href="/rezervari?tip=eveniment" data-page>Povestește-ne ce plănuiești</a><a className="restaurant-events-phone" href={TEL}>Informații și rezervări · {PHONE}</a></div>
    </section>

    <dialog ref={dialogRef} className="restaurant-viewer" aria-label="Fotografii din restaurantul Vila Zăvoi" onCancel={event => { event.preventDefault(); closePhoto() }} onClick={event => { if (event.target === event.currentTarget) closePhoto() }} onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); changePhoto(event.key === 'ArrowRight' ? 1 : -1) } }}>
      {selectedPhoto && <>
        <button className="restaurant-viewer-close" onClick={closePhoto} aria-label="Închide fotografia" autoFocus><ViewerIcon name="close"/></button>
        <button className="restaurant-viewer-prev" onClick={() => changePhoto(-1)} aria-label="Fotografia precedentă"><ViewerIcon name="previous"/></button>
        <figure><Photo id={selectedPhoto.id} priority sizes="(max-width: 650px) 94vw, 85vw"/><figcaption><span><small>{selectedPhoto.category}</small>{selectedPhoto.caption}</span><span className="restaurant-viewer-count" role="status" aria-live="polite">{selected + 1} / {photoOrder.length}</span></figcaption></figure>
        <button className="restaurant-viewer-next" onClick={() => changePhoto(1)} aria-label="Fotografia următoare"><ViewerIcon name="next"/></button>
      </>}
    </dialog>
  </div>
}
