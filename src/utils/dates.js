// Calendar days are stored as ISO dates, independent of the viewer's timezone.
export const ZONE = 'Asia/Kolkata'
const india = new Intl.DateTimeFormat('sv-SE', {
  timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
})
const displayed = new Intl.DateTimeFormat('en-GB', {
  timeZone: ZONE, day: 'numeric', month: 'short', year: 'numeric',
})

export const todayInIndia = (now = new Date()) => india.format(now)

export function validDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const time = Date.parse(date + 'T00:00:00Z')
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === date
}

export function plusDays(date, days) {
  if (!validDate(date) || !Number.isSafeInteger(days)) throw new RangeError('Invalid calendar date or offset')
  const time = Date.parse(date + 'T00:00:00Z') + days * 86400000
  const result = new Date(time).toISOString().slice(0, 10)
  if (!validDate(result)) throw new RangeError('Date out of range')
  return result
}

export function formatDate(date) {
  return validDate(date) ? displayed.format(new Date(date + 'T00:00:00Z')) : '—'
}

export function untilMidnight(now = new Date()) {
  // Indian Standard Time observes a fixed UTC+05:30 offset.
  const next = plusDays(todayInIndia(now), 1)
  return Date.parse(next + 'T00:00:00+05:30') - now.getTime()
}
