import test from 'node:test'
import assert from 'node:assert/strict'
import { initialData } from '../src/data/store.js'
import { migrateShop } from '../src/services/storage.js'
import { products } from '../src/data/products.js'
import { plusDays, todayInIndia, untilMidnight } from '../src/utils/dates.js'
import { batchStatus, createBatch, inventory, recordHarvest } from '../src/utils/harvest.js'
import { checkedMessage, offerFor } from '../src/utils/orders.js'

const date = '2028-02-28'
const batch = createBatch({ date, days: 3, grams: 750 }, date)
const [fresh] = products

test('India day rolls over at 18:30 UTC, including across years', () => {
  const before = new Date('2026-12-31T18:29:59.999Z')
  assert.equal(todayInIndia(before), '2026-12-31')
  assert.equal(untilMidnight(before), 1)
  assert.equal(todayInIndia(new Date(before.getTime() + 1)), '2027-01-01')
  assert.equal(plusDays('2028-02-28', 1), '2028-02-29')
})

test('harvest, availability and expiry use the original calendar date', () => {
  assert.equal(batch.expiry, '2028-03-02')
  assert.equal(batchStatus(batch, date), 'Freshly Harvested')
  assert.equal(batchStatus(batch, '2028-02-29'), 'Available')
  assert.equal(batchStatus(batch, '2028-03-01'), 'Expiring Soon')
  assert.equal(batchStatus(batch, '2028-03-02'), 'Expired')
  assert.equal(batchStatus({ ...batch, grams: 0 }, '2028-02-29'), 'Sold Out')
  assert.equal(batch.expiry, '2028-03-02')
})

test('invalid shelf life, calendar date and future harvest are rejected', () => {
  for (const changes of [{ date: '2028-02-30' }, { date: '2028-02-29' }, { grams: 0 }, { days: 0 }, { days: 1.3 }, { days: null }]) {
    assert.throws(() => createBatch({ ...batch, ...changes }, date), RangeError)
  }
})

test('a new shop starts without estimated shelf life, dates or inventory', () => {
  const shop = initialData()
  assert.equal(shop.business.shelfLife, '')
  assert.deepEqual(shop.batches, [])
  assert.deepEqual(shop.products.slice(1).map(item => item.stock), [null, null])
  assert.equal(offerFor(fresh, inventory(shop.batches, date).active).maximum, 0)
})

test('upgrading preserves saved edits and real batches while retiring seeded stock', () => {
  const previous = {
    business: { ...initialData().business, hours: 'Saved hours' },
    products: [fresh, { ...products[1], stock: 8, price: 123 }, { ...products[2], stock: 49 }],
    batches: [batch, { ...batch, demo: true }],
  }
  const shop = migrateShop(previous)
  assert.equal(shop.business.hours, 'Saved hours')
  assert.equal(shop.products[1].price, 123)
  assert.equal(shop.products[1].stock, null)
  assert.equal(shop.products[2].stock, 49)
  assert.deepEqual(shop.batches, [batch])
  assert.equal(previous.products[1].stock, 8)
  assert.equal(previous.batches.length, 2)
})

test('later harvests preserve older dates and count same-day stock', () => {
  const list = recordHarvest(initialData().batches, batch)
  assert.deepEqual(list, [batch])
  const second = createBatch({ date, days: 1, grams: 100 }, date)
  assert.notEqual(second.id, batch.id)
  const result = inventory(recordHarvest(list, second), date)
  assert.equal(result.harvested, 850)
  assert.equal(result.stock, 850)
  assert.equal(result.active[0].id, second.id)
  assert.equal(result.expiring, 1)
  assert.equal(result.active[1].expiry, batch.expiry)
  const smallest = offerFor(fresh, result.active)
  assert.equal(smallest.weight, 50)
  assert.equal(smallest.batch.id, second.id)
  assert.equal(smallest.maximum, 2)
  const hundred = offerFor(fresh, result.active, { weight: 100 })
  assert.equal(hundred.batch.id, second.id)
  assert.equal(hundred.maximum, 1)
  assert.equal(offerFor(fresh, result.active, { weight: 200 }).batch.id, batch.id)
})

test('fallback is the latest eligible batch, with enough weight for one selected pack', () => {
  const next = plusDays(date, 1)
  const newer = createBatch({ date: next, days: 1, grams: 200 }, next)
  const list = [newer, batch]
  assert.equal(offerFor(fresh, inventory(list, next).active).batch.id, newer.id)
  assert.equal(offerFor(fresh, inventory(list, next).active, { weight: 500 }).batch.id, batch.id)
  assert.equal(offerFor(fresh, inventory(list, '2028-03-01').active).batch.id, batch.id)
  assert.equal(inventory(list, '2028-03-01').expired, 1)
  assert.equal(inventory(list, '2028-03-02').stock, 0)
})

test('recheck stops a stale enquiry on expiry, stock reduction, disabled or sold-out products', () => {
  const offer = offerFor(fresh, [batch], { quantity: 2, weight: 250 })
  assert.ok(checkedMessage(fresh, offer, [batch], date))
  assert.equal(checkedMessage(fresh, offer, [batch], batch.expiry), null)
  assert.equal(checkedMessage(fresh, offer, [{ ...batch, grams: 400 }], date), null)
  assert.equal(checkedMessage(fresh, offer, [{ ...batch, grams: 0 }], date), null)
  assert.equal(checkedMessage({ ...fresh, enabled: false }, offer, [batch], date), null)
  for (const product of products.slice(1)) {
    assert.equal(checkedMessage({ ...product, stock: 0 }, offerFor(product, []), [], date), null)
  }
})
