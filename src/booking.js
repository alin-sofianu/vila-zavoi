export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function nextDate(value) {
  const date = new Date(`${value}T12:00:00`)
  date.setDate(date.getDate() + 1)
  return localDate(date)
}

export function displayDate(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('ro-RO', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
}
