import { useEffect, useRef, useState } from 'react'
import photographs from './accommodation-photos.json'
import './accommodation-gallery.css'

function GalleryIcon({ name }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'close' ? <path d="m5 5 14 14m0-14L5 19"/> : name === 'next' ? <path d="m8 4 8 8-8 8"/> : <path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>}
  </svg>
}

function StayPhoto({ photo, sizes, eager = false }) {
  return <img src={photo.variants[1].src}
    srcSet={photo.variants.map(variant => `${variant.src} ${variant.width}w`).join(', ')}
    sizes={sizes} width={photo.width} height={photo.height} alt={photo.caption}
    loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async"/>
}

function PhotoCard({ photo, index, featured = false, onOpen }) {
  return <button type="button" className={`stay-photo-card${featured ? ' is-featured' : ''}`} onClick={event => onOpen(index, event)} aria-label={`Mărește fotografia: ${photo.caption}`}>
    <span className="stay-photo-frame"><StayPhoto photo={photo} sizes={featured ? '(max-width: 650px) 90vw, 50vw' : '(max-width: 650px) 45vw, (max-width: 1000px) 30vw, 23vw'}/><span className="stay-photo-zoom"><GalleryIcon name="expand"/></span></span>
    <span className="stay-photo-caption"><span className="stay-photo-category">{photo.category}</span><span>{photo.caption}</span></span>
  </button>
}

export default function AccommodationGallery() {
  const [selected, setSelected] = useState(null)
  const dialogRef = useRef(null)
  const openerRef = useRef(null)
  const isOpen = selected !== null
  const selectedPhoto = isOpen ? photographs[selected] : null

  useEffect(() => {
    if (!isOpen) return
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [isOpen])

  const openPhoto = (index, event) => {
    openerRef.current = event.currentTarget
    setSelected(index)
  }
  const closePhoto = () => {
    dialogRef.current?.close()
    setSelected(null)
    openerRef.current?.focus({ preventScroll: true })
  }
  const changePhoto = step => setSelected(index => (index + step + photographs.length) % photographs.length)

  return <>
    <section className="stay-photo-section" aria-labelledby="stay-photo-title">
      <div className="section-shell">
        <div className="stay-photo-heading"><div><p className="eyebrow">O PRIVIRE PRIN VILĂ</p><h2 id="stay-photo-title">Camerele și<br/><em>spațiile vilei.</em></h2></div><div className="stay-photo-intro"><p>Descoperă camerele, băile și spațiile comune, în fotografii din arhiva vilei.</p><span>{photographs.length} fotografii · Apasă pentru a mări</span></div></div>
        <div className="stay-photo-featured-grid">{photographs.slice(0, 2).map((photo, index) => <PhotoCard key={photo.id} photo={photo} index={index} featured onOpen={openPhoto}/>)}</div>
        <div className="stay-photo-grid">{photographs.slice(2).map((photo, index) => <PhotoCard key={photo.id} photo={photo} index={index + 2} onOpen={openPhoto}/>)}</div>
        <p className="stay-photo-note">Pentru disponibilitate și detaliile unei anumite camere, <a href="tel:+40744487505">vorbește cu echipa noastră</a>.</p>
      </div>
    </section>
    <dialog ref={dialogRef} className="lightbox stay-photo-lightbox" aria-label="Fotografii din camerele și spațiile Vila Zăvoi" onCancel={event => { event.preventDefault(); closePhoto() }} onClick={event => { if (event.target === event.currentTarget) closePhoto() }} onKeyDown={event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); changePhoto(event.key === 'ArrowRight' ? 1 : -1) } }}>
      {selectedPhoto && <>
        <button type="button" className="lightbox-close" onClick={closePhoto} aria-label="Închide fotografia" autoFocus><GalleryIcon name="close"/></button>
        <button type="button" className="lightbox-prev" onClick={() => changePhoto(-1)} aria-label="Fotografia precedentă"><GalleryIcon name="next"/></button>
        <figure><StayPhoto photo={selectedPhoto} eager sizes="(max-width: 650px) 94vw, 85vw"/><figcaption><span><span className="stay-photo-viewer-category">{selectedPhoto.category}</span>{selectedPhoto.caption}</span><span className="stay-photo-viewer-count" role="status" aria-live="polite">{selected + 1} / {photographs.length}</span></figcaption></figure>
        <button type="button" className="lightbox-next" onClick={() => changePhoto(1)} aria-label="Fotografia următoare"><GalleryIcon name="next"/></button>
      </>}
    </dialog>
  </>
}
