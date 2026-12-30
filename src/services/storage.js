import { initialData } from '../data/store.js'

// A static deployment uses public catalogue data. Local edits stay on the owner's machine.
export const localDashboard = typeof window !== 'undefined' &&
  ['127.0.0.1', 'localhost', '[::1]'].includes(window.location.hostname)

export const storageKey = 'koon-house:store:v2'
const previousKey = 'koon-house:store:v1'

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
  let data = initialData()
  if (!localDashboard) return { data, volatile: false }
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey))
    if (validShop(saved)) return { data: saved, volatile: false }
    const previous = JSON.parse(window.localStorage.getItem(previousKey))
    if (validShop(previous)) data = migrateShop(previous)
  } catch {
    // Some browsers restrict access to storage, even for reads.
  }
  return { data, volatile: !saveShop(data) }
}
