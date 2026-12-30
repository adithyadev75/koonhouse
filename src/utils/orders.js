import { weightLabel, rupees } from '../data/products.js'
import { formatDate } from './dates.js'
import { inventory } from './harvest.js'

export const validPhone = phone => /^[1-9]\d{6,14}$/.test(phone)

export function contactNumber(business, id) {
  const phone = business.productPhones[id] || business.whatsapp
  return validPhone(phone) ? phone : null
}

export function instagramProfile(business) {
  return /^https:\/\/(www\.)?instagram\.com\/[a-z0-9._]+\/?$/i.test(business.instagram) ? business.instagram : null
}

export function chatLink(business, message, id) {
  const phone = contactNumber(business, id)
  return phone ? 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message) : null
}

export function generalMessage(bulk = false) {
  return 'Hello The Koon House!\n\n' + (bulk
    ? 'I would like to place a bulk order. Could you share the available products, quantities, bulk pricing and delivery or collection options?'
    : 'I would like to enquire about your products. Could you share current availability, prices and delivery or collection options?') + '\n\nThank you!'
}

export function offerFor(product, active, options = {}) {
  const fresh = product.id === 'fresh'
  const batch = fresh && product.enabled
    ? active.find(item => item.grams >= (options.weight || Math.min(...product.weights)))
    : null
  const weight = options.weight || product.weights?.find(w => w <= batch?.grams) || product.weights?.[0]
  const capacity = fresh ? Math.floor((batch?.grams || 0) / weight) : product.stock
  const maximum = product.enabled ? capacity ?? 0 : 0
  const size = options.size || product.sizes?.[0]
  const pack = options.pack || product.packs?.[0]
  const quantity = Math.max(1, Math.min(options.quantity || 1, maximum || Number.MAX_SAFE_INTEGER))
  const multiplier = fresh ? weight / 1000 : pack || 1
  const total = product.price === '' ? null : Math.round(product.price * multiplier * quantity * 100) / 100
  return { batch, weight, size, pack, quantity, maximum, total }
}

export function productMessage(product, offer) {
  const { weight, size, pack, quantity, batch, total, maximum } = offer
  const intro = maximum ? 'I would like to order the following.' : product.id === 'fresh'
    ? 'Could you let me know when your next harvest is available?'
    : 'Could you check availability for the following?'
  const lines = ['Hello The Koon House!', '', intro, '', 'Product: ' + product.name]
  if (weight) lines.push('Pack Size: ' + weightLabel(weight))
  if (size) lines.push('Bag Size: ' + size, 'Pack Quantity: ' + pack + ' bags')
  lines.push('Quantity: ' + quantity)
  if (batch) {
    lines.push('Harvest Date: ' + formatDate(batch.date), 'Expiry Date: ' + formatDate(batch.expiry))
  }
  if (total !== null) lines.push('Total Price: ' + rupees(total))
  const details = maximum ? ['availability'] : []
  if (product.id === 'tool') details.push('specifications')
  if (total === null) details.push('pricing')
  const request = details.length ? details.join(', ') + ' and delivery details' : 'delivery details'
  lines.push('', 'Please confirm ' + request + '.', '', 'Thank you!')
  return lines.join('\n')
}

export function checkedMessage(product, offer, batches, today) {
  const latest = offerFor(product, inventory(batches, today).active, offer)
  if (!latest.maximum || latest.batch?.id !== offer.batch?.id || latest.quantity !== offer.quantity) return null
  return productMessage(product, latest)
}
