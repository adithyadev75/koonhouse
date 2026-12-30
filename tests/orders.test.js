import test from 'node:test'
import assert from 'node:assert/strict'
import { products } from '../src/data/products.js'
import { business } from '../src/data/business.js'
import { chatLink, generalMessage, offerFor, productMessage } from '../src/utils/orders.js'

test('requests for unconfirmed stock omit dates and never claim an order', () => {
  for (const product of products) {
    const offer = offerFor(product, [], { quantity: 3 })
    const message = productMessage(product, offer)
    assert.match(message, /Quantity: 3/)
    assert.doesNotMatch(message, /Harvest Date|Expiry Date|would like to order|demo|sample/i)
  }
})

test('unconfigured numbers and invalid numbers select the preview', () => {
  assert.equal(chatLink({ ...business, whatsapp: '' }, generalMessage()), null)
  assert.equal(chatLink({ ...business, whatsapp: '+12 34' }, generalMessage()), null)
  assert.match(generalMessage(true), /bulk order/)
})

test('product phone overrides the default, and all message content survives encoding', () => {
  const primary = '1'.repeat(10)
  const custom = '2'.repeat(10)
  const config = { ...business, whatsapp: primary, productPhones: { bags: custom } }
  const message = 'Packs & tools?\n50% #1 + ₹40, കൂൺ'
  assert.equal(chatLink(config, message, 'bags'), 'https://wa.me/' + custom + '?text=' + encodeURIComponent(message))
  assert.equal(new URL(chatLink(config, message, 'tool')).pathname, '/' + primary)
  assert.equal(new URL(chatLink(config, message)).searchParams.get('text'), message)
})

test('INR price is computed per kg for fresh mushrooms and includes the batch dates', () => {
  const fresh = { ...products[0], price: 300 }
  const batch = { date: '2026-12-31', expiry: '2027-01-02', grams: 1200 }
  const offer = offerFor(fresh, [batch], { weight: 250, quantity: 2 })
  const msg = productMessage(fresh, offer)
  assert.match(msg, /250 g\nQuantity: 2/)
  assert.match(msg, /31 Dec 2026/)
  assert.match(msg, /2 Jan 2027/)
  assert.match(msg, /₹150/)
})

test('only fresh orders include dates, and blank prices are omitted', () => {
  const tool = products[1]
  const toolText = productMessage(tool, offerFor(tool, []))
  assert.doesNotMatch(toolText, /Harvest|Expiry|Total Price/)
  assert.match(toolText, /specifications/)
  const bags = { ...products[2], price: 1.25 }
  const msg = productMessage(bags, offerFor(bags, [], { quantity: 2, pack: 50, size: 'Large' }))
  assert.match(msg, /Bag Size: Large\nPack Quantity: 50 bags\nQuantity: 2/)
  assert.match(msg, /₹125/)
  assert.doesNotMatch(msg, /Harvest|Expiry/)
})
