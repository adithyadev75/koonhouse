import { useState } from 'react'
import { Field, Save, stockField, shelfField } from '../../components/Fields'
import { useShop } from '../../hooks/useShop'
import { formatDate } from '../../utils/dates'
import { createBatch, expiryFor, kg, recordHarvest } from '../../utils/harvest'

function HarvestForm() {
  const { today, business, update, refresh } = useShop()
  const [date, setDate] = useState(today)
  const [days, setDays] = useState(business.shelfLife)
  const [stock, setStock] = useState('')
  const [notice, setNotice] = useState('')
  const expiry = expiryFor(date, Number(days))

  function submit(event) {
    event.preventDefault()
    try {
      const batch = createBatch({ date, days: Number(days), grams: Math.round(Number(stock) * 1000) }, refresh())
      update(data => ({ ...data, batches: recordHarvest(data.batches, batch) }))
      setStock('')
      setNotice('Recorded ' + kg(batch.grams) + ' for ' + formatDate(date) + '.')
    } catch (error) {
      setNotice(error.message)
    }
  }
  return <form className="panel" onSubmit={submit} onChange={() => setNotice('')}>
    <h3>Record a harvest</h3>
    <p>Use the validated shelf life for this batch. New settings won’t change earlier expiry dates.</p>
    <div className="admin-fields">
      <Field label="Harvest date" type="date" max={today} required value={date} onChange={event => setDate(event.target.value)}/>
      <Field label="Harvest weight (kg)" {...stockField} min={0.001} value={stock} onChange={event => setStock(event.target.value)} />
      <Field label="Shelf life (days)" {...shelfField} value={days} onChange={event => setDays(event.target.value)} />
      <div className="field">
        <span>Calculated expiry</span>
        <output className="expiry-preview">{formatDate(expiry)}</output>
        {expiry && expiry <= today && <small>This batch has already expired.</small>}
      </div>
    </div>
    <Save notice={notice}>Record harvest</Save>
  </form>
}

function BatchRow({ batch }) {
  const { update } = useShop()
  const [stock, setStock] = useState(String(batch.grams / 1000))
  const [notice, setNotice] = useState('')
  const expired = batch.status === 'Expired'

  function save(grams) {
    update(data => ({
      ...data,
      batches: data.batches.map(b => b.id === batch.id ? { ...b, grams } : b),
    }))
    setStock(String(grams / 1000))
    setNotice(grams ? 'Updated' : 'Sold out')
  }
  return <form className="batch-row" onSubmit={event => {
    event.preventDefault()
    save(Math.round(Number(stock) * 1000))
  }}>
    <div>
      <h4>{formatDate(batch.date)}</h4>
      <span className="batch-id">{batch.id}</span>
    </div>
    <div>
      <strong className={expired || !batch.grams ? 'text-bark' : 'text-forest'}>{batch.status}</strong>
      <p>Expires {formatDate(batch.expiry)} · {batch.days} {batch.days === 1 ? 'day' : 'days'}</p>
      <p>Harvested {kg(batch.initialGrams)}</p>
    </div>
    <Field label="Remaining (kg)" {...stockField} disabled={expired} value={stock}
      onChange={event => { setStock(event.target.value); setNotice('') }}/>
    <div>
      <div className="flex flex-wrap gap-2">
        <button className="button outline-button" disabled={expired}>Update</button>
        <button className="button outline-button" type="button" onClick={() => save(0)}
          disabled={!batch.grams || expired}>Mark sold out</button>
      </div>
      <span role="status" className="text-forest">{notice}</span>
    </div>
  </form>
}

export default function HarvestManager() {
  const { harvest, business } = useShop()
  return <section id="harvest">
    <h2>Harvest management</h2>
    <HarvestForm key={business.shelfLife}/>
    <div className="panel">
      <h3>Harvest batches</h3>
      <p>Remaining weight is managed manually. Enquiries don’t reserve stock.</p>
      {harvest.history.map(batch => <BatchRow key={batch.id} batch={batch}/>)}
      {!harvest.history.length && <p>No harvests recorded.</p>}
    </div>
  </section>
}
