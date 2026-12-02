import { useState } from 'react'
import { localDate, nextDate } from './booking'

export default function HeroReservationForm({ onReserve }) {
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')

  const submit = event => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    onReserve({
      fullName: data.get('fullName').trim(),
      email: data.get('email').trim(),
      phone: data.get('phone').trim(),
      checkIn,
      checkOut,
      adults: Number(data.get('adults')),
      children: Number(data.get('children')),
    })
  }

  return <form className="hero-reservation" aria-label="Rezervare cazare" onSubmit={submit}>
    <div className="hero-reservation-fields">
      <label className="hero-contact-field">Nume și prenume
        <input name="fullName" type="text" autoComplete="name" minLength={2} maxLength={100} required />
      </label>
      <label className="hero-contact-field">Email
        <input name="email" type="email" autoComplete="email" maxLength={254} required />
      </label>
      <label className="hero-contact-field">Număr de telefon
        <input name="phone" type="tel" autoComplete="tel" minLength={6} maxLength={25} required />
      </label>
      <label className="hero-date-field">Check-in
        <input name="checkIn" type="date" min={localDate()} value={checkIn} required onChange={event => {
          setCheckIn(event.target.value)
          if (checkOut <= event.target.value) setCheckOut('')
        }} />
      </label>
      <label className="hero-date-field">Check-out
        <input name="checkOut" type="date" min={nextDate(checkIn || localDate())} value={checkOut} required onChange={event => setCheckOut(event.target.value)} />
      </label>
      <label className="hero-guest-field">Număr adulți
        <input name="adults" type="number" inputMode="numeric" min={1} step={1} defaultValue={2} required />
      </label>
      <label className="hero-guest-field">Număr copii
        <input name="children" type="number" inputMode="numeric" min={0} step={1} defaultValue={0} required />
      </label>
      <button className="button button-copper hero-reservation-submit" type="submit" aria-label="Continuă rezervarea">Continuă</button>
    </div>
    <p className="hero-reservation-note">Disponibilitatea și rezervarea se confirmă telefonic.</p>
  </form>
}
