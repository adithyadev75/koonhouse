import { business } from './business.js'
import { products } from './products.js'

// Start with no harvest claims. Each dated entry must come from the grower.
export function initialData() {
  return { business, products, catalogueVersion: 1, batches: [] }
}
