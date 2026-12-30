import { plusDays, validDate, todayInIndia } from './dates.js'

export function expiryFor(date, days) {
  if (!validDate(date) || !Number.isSafeInteger(days) || days < 1) return null
  try {
    return plusDays(date, days)
  } catch {
    return null
  }
}

export function createBatch({ date, days, grams }, today = todayInIndia()) {
  const expiry = expiryFor(date, days)
  if (!expiry || date > today || !Number.isSafeInteger(grams) || grams < 1) {
    throw new RangeError('Enter a valid harvest date, positive stock and shelf life.')
  }
  const suffix = globalThis.crypto?.randomUUID?.() ?? Date.now() + '-' + Math.random().toString(36).slice(2)
  return {
    id: 'KH-' + date.replaceAll('-', '') + '-' + suffix,
    date, days, expiry, grams, initialGrams: grams,
  }
}

// Expiry is exclusive. No stock from this batch can be offered on its expiry date.
export function batchStatus(batch, today) {
  if (today >= batch.expiry || batch.date > today || !validDate(batch.date) ||
      !validDate(batch.expiry) || expiryFor(batch.date, batch.days) !== batch.expiry) return 'Expired'
  if (!Number.isSafeInteger(batch.grams) || batch.grams <= 0) return 'Sold Out'
  if (batch.date === today) return 'Freshly Harvested'
  if (batch.expiry === plusDays(today, 1)) return 'Expiring Soon'
  return 'Available'
}

export function inventory(batches, today = todayInIndia()) {
  // New records are prepended, so same-day harvests keep newest-first ordering.
  const history = batches.map(batch => ({ ...batch, status: batchStatus(batch, today) }))
    .sort((a, b) => b.date.localeCompare(a.date))
  const active = history.filter(batch => !['Expired', 'Sold Out'].includes(batch.status))
  return {
    history, active,
    stock: active.reduce((sum, batch) => sum + batch.grams, 0),
    harvested: history.filter(batch => batch.date === today)
      .reduce((sum, batch) => sum + batch.initialGrams, 0),
    expiring: active.filter(batch => batch.expiry === plusDays(today, 1)).length,
    expired: history.filter(batch => batch.status === 'Expired').length,
  }
}

export function recordHarvest(batches, batch) {
  return [batch, ...batches]
}

export function kg(grams) {
  return (grams / 1000).toLocaleString('en-IN', { maximumFractionDigits: 3 }) + ' kg'
}
