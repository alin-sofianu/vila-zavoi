import { useEffect, useState } from 'react'
import './mobile-booking.css'

export default function MobileBookingBar({ mainRef, route, menuOpen, phone, phoneHref }) {
  const [pastHero, setPastHero] = useState(false)

  useEffect(() => {
    const hero = mainRef.current?.querySelector('.home-hero, .page-hero, .restaurant-hero, .reservation-story')
    if (!hero) return
    const observer = new IntersectionObserver(([entry]) => {
      setPastHero(entry.boundingClientRect.bottom <= 0)
    }, { threshold: 0 })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [mainRef])

  const type = route === '/cazare' ? '?tip=cazare' : route === '/restaurant' ? '?tip=restaurant' : ''
  const bookingHref = `/rezervari${type}`

  return <nav className="mobile-booking-bar" aria-label="Rezervări rapide" hidden={!pastHero || menuOpen}>
    <a className="mobile-booking-action mobile-booking-call" href={phoneHref} aria-label={`Sună la Vila Zăvoi: ${phone}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m7 3 3 5-2.5 2a15 15 0 0 0 6.5 6.5l2-2.5 5 3c-1 6-5 5-8 3A25 25 0 0 1 4 11C2 8 1 4 7 3Z"/></svg>
      <span>Sună</span>
    </a>
    <a className="mobile-booking-action mobile-booking-reserve" href={bookingHref} data-page>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M7 3v4m10-4v4M3 11h18m-14 4h3m4 0h3"/></svg>
      <span>Rezervă</span>
    </a>
  </nav>
}
