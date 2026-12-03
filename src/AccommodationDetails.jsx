import './accommodation.css'

const roomAmenities = [
  ['wifi', 'Internet de mare viteză (gratuit)'],
  ['tv', 'Cablu TV'],
  ['phone', 'Telefon cu acces direct internațional'],
  ['desk', 'Birou'],
  ['air', 'Aer condiționat'],
  ['minibar', 'Minibar'],
]
const bathroomAmenities = [
  ['shower', 'Cabină de duș'],
  ['hairdryer', 'Uscător de păr'],
  ['outlet', 'Priză cu voltaj dual'],
]

function AmenityIcon({ name }) {
  const paths = {
    wifi: <><path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0"/><circle cx="12" cy="20" r=".6"/></>,
    tv: <><rect x="2" y="4" width="20" height="14" rx="1.5"/><path d="M8 22h8m-4-4v4M5 7h14"/></>,
    phone: <path d="m7 3 3 5-2.5 2a15 15 0 0 0 6.5 6.5l2-2.5 5 3c-1 6-5 5-8 3A25 25 0 0 1 4 11C2 8 1 4 7 3Z"/>,
    desk: <><path d="M2 8h20M4 8v13m16-13v13M3 4h18v4H3V4Zm11 4v8h6m-6-4h6"/><path d="M16 10h2m-2 4h2"/></>,
    air: <><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M3.5 10l4-1-1-4m11 14-1-4 4-1M3.5 14l4 1-1 4m11-14-1 4 4 1"/></>,
    minibar: <><rect x="5" y="2" width="14" height="19" rx="1.5"/><path d="M5 9h14M8 5v2m0 5v4M8 21v1m8-1v1"/></>,
    shower: <><path d="M5 22V6a4 4 0 0 1 8 0v1m-4 4a4 4 0 0 1 8 0H9Zm0 4v1m4-1v2m4-2v1M9 20v1m4 0v1m4-2v1"/></>,
    hairdryer: <><path d="M14 4h5v9h-5a5 5 0 0 1 0-10m-3 10 1 7h4l-2-7m5-7h3m-3 4h3M14 20v1a2 2 0 0 1-4 0v-1a2 2 0 0 0-4 0v2"/><circle cx="13" cy="8" r="2"/></>,
    outlet: <><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="12" r="6"/><path d="M9 10v3m6-3v3m-4 3h2"/></>,
  }
  return <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export function AccommodationAmenities() {
  return <section className="stay-amenities section-shell" aria-labelledby="stay-amenities-title">
    <div className="stay-amenities-heading"><p className="eyebrow">CONFORTUL SEJURULUI TĂU</p><h2 id="stay-amenities-title">Lucrurile care fac<br/><em>un sejur mai simplu.</em></h2></div>
    <div className="stay-amenity-groups">
      <div className="stay-amenity-group"><h3>ÎN CAMERELE VILEI</h3><ul className="stay-room-amenities">{roomAmenities.map(([icon, label]) => <li key={icon}><AmenityIcon name={icon}/><span>{label}</span></li>)}</ul></div>
      <div className="stay-amenity-group stay-bathroom-group"><h3>ÎN BĂI</h3><ul>{bathroomAmenities.map(([icon, label]) => <li key={icon}><AmenityIcon name={icon}/><span>{label}</span></li>)}</ul></div>
    </div>
  </section>
}

const roomRates = [
  { room: 'Single sau Double', breakfast: 'Fără mic dejun' },
  { room: 'Single', breakfast: 'Cu mic dejun' },
  { room: 'Double', breakfast: 'Cu mic dejun' },
]
const rateSheets = {
  accommodation: { prices: [160, 180, 200], year: 2020, source: 'https://www.hotelcastel.ro/vilazavoi/cazare/', sourceLabel: 'pagina originală de cazare' },
  reservations: { prices: [180, 200, 220], source: 'https://www.hotelcastel.ro/vilazavoi/rezervari/', sourceLabel: 'pagina originală de rezervări' },
}

export function AccommodationPricing({ variant = 'accommodation' }) {
  const sheet = rateSheets[variant] || rateSheets.accommodation
  const onReservations = variant === 'reservations'
  const titleId = onReservations ? 'reservation-pricing-title' : 'stay-pricing-title'
  return <section className="stay-pricing" aria-labelledby={titleId}>
    <div className="section-shell">
      <div className="stay-pricing-heading"><div><p className="eyebrow">PLANIFICĂ-ȚI SEJURUL</p><h2 id={titleId}>Tarife de <em>cazare.</em></h2></div><div className="stay-pricing-source"><p>{sheet.year ? <>Tarife publicate pentru <strong>{sheet.year}</strong>.</> : 'Tarife afișate pe pagina originală de rezervări.'}</p><p>Pentru tariful actual și disponibilitate, <a href="tel:+40744487505">sună-ne la 0744 487 505</a>.</p></div></div>
      <div className="stay-pricing-grid">{roomRates.map((rate, index) => <article className="stay-rate" key={rate.room}>
        <h3>{rate.room}</h3>
        <p className="stay-rate-price"><strong>{sheet.prices[index]}</strong><span>RON<small>/ noapte</small></span></p>
        <p className="stay-rate-breakfast">{rate.breakfast}</p>
      </article>)}</div>
      <div className="stay-pricing-bottom"><p>Tarifele de mai sus provin din <a href={sheet.source} target="_blank" rel="noopener noreferrer">{sheet.sourceLabel}</a>{sheet.year ? ` și se referă la anul ${sheet.year}.` : '.'} Confirmă prețul pentru datele dorite înainte de rezervare.</p>{onReservations ? <a className="button button-copper" href="tel:+40744487505">Confirmă tariful și disponibilitatea</a> : <a className="button button-copper" href="/rezervari?tip=cazare" data-page>Planifică un sejur</a>}</div>
    </div>
  </section>
}
