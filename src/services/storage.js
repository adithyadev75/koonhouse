import { initialData } from '../data/store.js'

// A static deployment uses public catalogue data. Local edits stay on the owner's machine.
export const localDashboard = typeof window !== 'undefined' &&
  ['127.0.0.1', 'localhost', '[::1]'].includes(window.location.hostname)

export const storageKey = 'koon-house:store:v2'
const previousKey = 'koon-house:store:v1'
const previousNames = { fresh: 'Fresh Mushrooms', tool: 'Mushroom Packaging Tool' }

export function saveShop(data) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

function validShop(data) {
  return data?.business && Array.isArray(data.batches) &&
    ['fresh', 'tool', 'bags'].every((id, index) => data.products?.[index]?.id === id)
}

export function migrateShop(previous) {
  // Only the original bundled counts are ambiguous. Keep v1 intact for reference.
  const originalCounts = { tool: 8, bags: 30 }
  return {
    ...previous,
    batches: previous.batches.filter(batch => !batch.demo),
    products: previous.products.map(product =>
      product.id in originalCounts && product.stock === originalCounts[product.id]
        ? { ...product, stock: null }
        : product),
  }
}

export function readShop() {
  const defaults = initialData()
  let data = defaults
  if (!localDashboard) return { data, volatile: false }
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey))
    if (validShop(saved)) {
      data = saved
    } else {
      const previous = JSON.parse(window.localStorage.getItem(previousKey))
      if (validShop(previous)) data = migrateShop(previous)
    }
    // Update only previous defaults, preserving owner-entered names and settings.
    let needsSave = data !== saved
    // Upgrade the original pack list once so later dashboard edits still take precedence.
    if (data.catalogueVersion == null) {
      const fresh = data.products[0]
      if (fresh.weights?.join(',') === '200,250,500,1000') {
        fresh.weights = defaults.products[0].weights
      }
      data.catalogueVersion = defaults.catalogueVersion
      needsSave = true
    }
    for (const [index, product] of defaults.products.entries()) {
      const item = data.products[index]
      if (previousNames[product.id] && item.name === previousNames[product.id]) {
        item.name = product.name
        needsSave = true
      }
    }
    if (data.business.tagline === 'Homegrown Premium Mushroom') {
      data.business.tagline = defaults.business.tagline
      needsSave = true
    }
    // Older shops stored an empty string. Clearing the number in Settings now saves null.
    if (data.business.whatsapp === '' && defaults.business.whatsapp) {
      data.business.whatsapp = defaults.business.whatsapp
      needsSave = true
    }
    if (!needsSave) return { data, volatile: false }
  } catch {
    // Some browsers restrict access to storage, even for reads.
  }
  return { data, volatile: !saveShop(data) }
}
