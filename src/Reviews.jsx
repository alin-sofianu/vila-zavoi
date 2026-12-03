import { useCallback, useEffect, useRef, useState } from 'react'
import data from './google-reviews.json'
import './reviews.css'

function ReviewStars({ rating }) {
  return <span className="review-score" role="img" aria-label={`${rating} din 5 stele`}>
    <span className="review-score-stars" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => <span key={index} className={index < rating ? 'is-filled' : ''}>★</span>)}</span>
    <strong aria-hidden="true">{rating}/5</strong>
  </span>
}

export default function Reviews() {
  const trackRef = useRef(null)
  const [edges, setEdges] = useState({ atStart: true, atEnd: false })
  const updateEdges = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const atStart = track.scrollLeft <= 2
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2
    setEdges(previous => previous.atStart === atStart && previous.atEnd === atEnd ? previous : { atStart, atEnd })
  }, [])

  useEffect(() => {
    const observer = new ResizeObserver(updateEdges)
    observer.observe(trackRef.current)
    return () => observer.disconnect()
  }, [updateEdges])

  const moveReviews = direction => {
    const track = trackRef.current
    const card = track?.firstElementChild
    if (!card) return
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: reduced ? 'instant' : 'smooth' })
  }

  return <section className="reviews guest-reviews section-shell" aria-labelledby="guest-reviews-title">
    <div className="reviews-heading">
      <div><p className="eyebrow">DIN POVEȘTILE OASPEȚILOR</p><h2 id="guest-reviews-title">Locul se simte.<br/><em>Oamenii îl povestesc.</em></h2></div>
      <div className="reviews-summary">
        <a className="rating" href={data.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label={`Vezi toate recenziile pe Google: ${data.aggregate.rating} din 5, ${data.aggregate.count} recenzii`}>
          <strong>{data.aggregate.rating.toFixed(1)}<span>/ 5</span></strong>
          <span><span className="stars" aria-hidden="true">★★★★<span>★</span></span><small>{data.aggregate.count} recenzii pe Google*</small></span>
        </a>
        <p className="rating-note">*Scorul general al locației pe Google Maps.<br/>Scorul și numărul recenziilor se pot modifica.</p>
      </div>
    </div>
    <div className="review-quotes">
      <div className="review-toolbar">
        <p className="review-selection-label">O selecție de recenzii de 5 stele</p>
        <div className="review-navigation" role="group" aria-label="Navigare recenzii">
          <button type="button" aria-label="Recenzia precedentă" aria-controls="guest-review-track" disabled={edges.atStart} onClick={() => moveReviews(-1)}>Anterior</button>
          <button type="button" aria-label="Recenzia următoare" aria-controls="guest-review-track" disabled={edges.atEnd} onClick={() => moveReviews(1)}>Următor</button>
        </div>
      </div>
      <div id="guest-review-track" ref={trackRef} className="review-track" role="region" aria-label="Recenziile oaspeților" tabIndex="0" onScroll={updateEdges} onKeyDown={event => {
        if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
        event.preventDefault()
        moveReviews(event.key === 'ArrowRight' ? 1 : -1)
      }}>
        {data.reviews.map(review => <figure key={review.id} className="review-card">
          <div className="review-card-top"><ReviewStars rating={review.rating}/><span className="quote-mark" aria-hidden="true">“</span></div>
          <blockquote lang={review.language} cite={review.sourceReviewUrl}>{review.text}</blockquote>
          <figcaption>
            <span className="review-avatar" aria-hidden="true">{review.author[0].toLocaleUpperCase('ro')}</span>
            <span className="review-attribution">
              {review.googleProfileUrl ? <a className="review-author" href={review.googleProfileUrl} target="_blank" rel="noopener noreferrer">{review.author}</a> : <span className="review-author">{review.author}</span>}
              {review.isLocalGuide && <small className="review-local-guide">Local Guide</small>}
            </span>
          </figcaption>
        </figure>)}
      </div>
      <a className="text-link" href={data.mapsUrl} target="_blank" rel="noopener noreferrer">Citește toate recenziile pe Google</a>
    </div>
  </section>
}
