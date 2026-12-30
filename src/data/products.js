// Pack options are customer preferences until the grower confirms availability.
export const products = [
  {
    id: 'fresh',
    name: 'Oyster Mushroom',
    description: 'Homegrown mushrooms from our latest available harvest, packed for your kitchen.',
    image: '/images/fresh.webp',
    weights: [50, 100, 200, 250, 500, 1000],
    price: '', enabled: true,
  },
  {
    id: 'tool',
    name: 'Wrapping Machine',
    description: 'For growers preparing their mushroom harvest for sale or collection.',
    image: '/images/tool.webp',
    specs: '', stock: null,
    price: '', enabled: true,
  },
  {
    id: 'bags',
    name: 'Mushroom Packing Bags',
    description: 'Packing bags for growers and retailers. Choose a size and the number of bags per pack.',
    image: '/images/bags.webp',
    sizes: ['Small', 'Medium', 'Large'], packs: [25, 50, 100],
    material: '', specs: '', stock: null,
    price: '', enabled: true,
  },
]

export const units = { fresh: 'kg', tool: 'machine', bags: 'bag' }
export const weightLabel = grams => grams >= 1000 ? grams / 1000 + ' kg' : grams + ' g'
export const rupees = amount => amount.toLocaleString('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
})
