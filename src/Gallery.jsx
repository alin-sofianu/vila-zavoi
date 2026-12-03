import { useCallback, useEffect, useRef, useState } from 'react'
import media from './gallery-media.json'
import './gallery.css'

const categories = media.categories
function categoryFromHash(hash) {
  let value
  try { value = decodeURIComponent(hash.replace(/^#/, '')).toLowerCase() } catch { return null }
  return categories.find(category => category.id === value || category.fragment.toLowerCase() === value)
}
function GalleryIcon({ name }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{name === 'close' ? <path d="m5 5 14 14m0-14L5 19"/> : name === 'next' ? <path d="m8 4 8 8-8 8"/> : <path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>}</svg>
}
function GalleryImage({ photo, sizes, eager = false, decorative = false }) {
  return <img src={(photo.variants.find(variant => variant.width === 960) || photo.variants[0]).src}
    srcSet={photo.variants.map(variant => `${variant.src} ${variant.width}w`).join(', ')} sizes={sizes}
    width={photo.width} height={photo.height} alt={decorative ? '' : photo.caption}
    loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async"/>
}

export default function Gallery() {
  const [activeId, setActiveId] = useState(categories[0].id)
  const [selected, setSelected] = useState(null)
  const [stuck, setStuck] = useState(false)
  const navRef = useRef(null)
  const albumRef = useRef(null)
  const dialogRef = useRef(null)
  const openerRef = useRef(null)
  const scrollFrame = useRef(0)
  const active = categories.find(category => category.id === activeId) || categories[0]
  const isOpen = selected !== null
  const selectedPhoto = isOpen ? active.photos[selected] : null

  const scrollToAlbum = useCallback(behavior => {
    cancelAnimationFrame(scrollFrame.current)
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = 0
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      albumRef.current?.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : behavior })
    })
  }, [])

  useEffect(() => {
    const nav = navRef.current
    const page = nav.parentElement
    let frame = 0
    let top = 0
    const update = () => { frame = 0; setStuck(nav.getBoundingClientRect().top <= top + 1) }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const measure = () => {
      top = Number.parseFloat(getComputedStyle(nav).top) || 0
      page.style.setProperty('--gallery-nav-height', `${nav.getBoundingClientRect().height}px`)
      schedule()
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(nav)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      page.style.removeProperty('--gallery-nav-height')
    }
  }, [])

  useEffect(() => {
    const readLocation = () => {
      const category = categoryFromHash(window.location.hash)
      if (!category && window.location.hash) return
      dialogRef.current?.close()
      setSelected(null)
      setActiveId((category || categories[0]).id)
      if (category) scrollToAlbum('instant')
    }
    readLocation()
    window.addEventListener('hashchange', readLocation)
    window.addEventListener('popstate', readLocation)
    return () => {
      window.removeEventListener('hashchange', readLocation)
      window.removeEventListener('popstate', readLocation)
      cancelAnimationFrame(scrollFrame.current)
    }
  }, [scrollToAlbum])

  useEffect(() => {
    if (!isOpen) return
    if (!dialogRef.current.open) dialogRef.current.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [isOpen])

  const selectCategory = id => {
    if (id !== activeId) {
      setSelected(null)
      setActiveId(id)
    }
    if (window.location.hash !== `#${id}`) window.history.pushState({}, '', `#${id}`)
    scrollToAlbum('smooth')
  }
  const openPhoto = (index, event) => { openerRef.current = event.currentTarget; setSelected(index) }
  const closePhoto = () => {
    dialogRef.current?.close()
    setSelected(null)
    if (openerRef.current?.isConnected) openerRef.current.focus({ preventScroll: true })
  }
  const changePhoto = step => setSelected(index => (index + step + active.photos.length) % active.photos.length)

  return <div className="gallery-page">
    <section className="page-hero gallery-page-hero" data-parallax aria-label="Galerie foto Vila Zăvoi">
      <div className="page-hero-image parallax-layer" data-depth="0.16"><GalleryImage photo={media.hero} sizes="100vw" eager decorative/></div>
      <div className="page-hero-shade gallery-hero-shade"/>
      <div className="page-hero-copy parallax-layer" data-depth="0.06"><p className="eyebrow">VILA ZĂVOI ÎN IMAGINI</p><h1 tabIndex="-1">Un loc de văzut.<br/><em>Și de simțit.</em></h1><p>Restaurant, terasă, camere și spațiile pentru întâlniri.</p></div>
    </section>

    <nav ref={navRef} className={`gallery-category-nav${stuck ? ' is-stuck' : ''}`} aria-label="Categorii galerie foto">
      <div className="section-shell"><div className="gallery-category-list" role="group" aria-label="Alege categoria">{categories.map(category => <button key={category.id} type="button" className="gallery-category-button" aria-pressed={activeId === category.id} aria-controls="gallery-album" aria-label={`${category.label}, ${category.photos.length} fotografii`} onClick={() => selectCategory(category.id)}>{category.label}<span className="gallery-category-count" aria-hidden="true">{category.photos.length}</span></button>)}</div></div>
    </nav>

    <section ref={albumRef} id="gallery-album" className="gallery-album section-shell" aria-labelledby="gallery-album-title">
      <div className="gallery-album-heading"><div><p className="eyebrow">DESCOPERĂ LOCUL, ÎN RITMUL TĂU</p><h2 id="gallery-album-title">{active.label}</h2></div><div><p>{active.description}</p><p className="gallery-album-count" role="status" aria-live="polite">{active.photos.length} fotografii · Apasă pentru a mări</p></div></div>
      <div className="gallery-album-grid">{active.photos.map((photo, index) => <button key={photo.id} type="button" className={`gallery-album-photo${photo.width / photo.height > 2.3 ? ' is-panorama' : ''}`} onClick={event => openPhoto(index, event)} aria-label={`Mărește fotografia: ${photo.caption}`}><span className="gallery-album-image"><GalleryImage photo={photo} sizes={photo.width / photo.height > 2.3 ? '90vw' : '(max-width: 650px) 45vw, (max-width: 1000px) 30vw, 23vw'}/><span className="gallery-album-enlarge"><GalleryIcon name="expand"/></span></span><span className="gallery-album-caption">{photo.caption}</span></button>)}</div>
      <p className="gallery-album-note">Fotografii din arhiva Vila Zăvoi.</p>
    </section>

    <dialog ref={dialogRef} className="lightbox gallery-photo-viewer" aria-label="Fotografie mărită din galeria Vila Zăvoi" onCancel={event => { event.preventDefault(); closePhoto() }} onClick={event => { if (event.target === event.currentTarget) closePhoto() }} onKeyDown={event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); changePhoto(event.key === 'ArrowRight' ? 1 : -1) } }}>
      {selectedPhoto && <><button type="button" className="lightbox-close" onClick={closePhoto} aria-label="Închide fotografia" autoFocus><GalleryIcon name="close"/></button><button type="button" className="lightbox-prev" onClick={() => changePhoto(-1)} aria-label="Fotografia precedentă"><GalleryIcon name="next"/></button><figure><GalleryImage photo={selectedPhoto} eager sizes="(max-width: 650px) 94vw, 85vw"/><figcaption><span><span className="gallery-viewer-category">{active.label}</span>{selectedPhoto.caption}</span><span className="gallery-viewer-count" role="status" aria-live="polite">{selected + 1} / {active.photos.length}</span></figcaption></figure><button type="button" className="lightbox-next" onClick={() => changePhoto(1)} aria-label="Fotografia următoare"><GalleryIcon name="next"/></button></>}
    </dialog>
  </div>
}
