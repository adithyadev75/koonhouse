import { useState } from 'react'
import { Minus, Plus, ChevronDown, ImageOff } from 'lucide-react'
import { useShop } from '../hooks/useShop'
import { ContactIcon, useEnquiry } from '../components/Enquiry'
import { SectionHeading } from '../components/Brand'
import { formatDate } from '../utils/dates'
import { rupees, weightLabel } from '../data/products'
import { offerFor, checkedMessage, contactNumber, productMessage } from '../utils/orders'
import Reveal from '../components/Reveal'

function Option({ label, value, options, onChange, disabled, display = String, unavailable }) {
  return <label className="option flex-1">
    {label}
    <span className="relative mt-2 block">
      <select disabled={disabled} value={value} onChange={event => onChange(event.target.value)}>
        {options.map(item => <option key={item} disabled={unavailable?.(item)} value={item}>{display(item)}</option>)}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" size={16}/>
    </span>
  </label>
}

function ProductPhoto({ product }) {
  const [failed, setFailed] = useState(false)
  const alt = product.image === '/images/tool.webp' ? 'Closed kraft box with a mushroom design' : product.name
  return <div className="product-photo">
    {failed || !product.image
      ? <span className="flex items-center gap-2 text-sm"><ImageOff size={20}/>Photo unavailable</span>
      : <img src={product.image} alt={alt} loading="lazy" width="840" height="560" onError={() => setFailed(true)}/>}
  </div>
}

function ProductCard({ product }) {
  const { batches, harvest, refresh, business } = useShop()
  const open = useEnquiry()
  const [choices, setChoices] = useState({})
  const [notice, setNotice] = useState('')
  const fresh = product.id === 'fresh'
  const bags = product.id === 'bags'
  const offer = offerFor(product, harvest.active, choices)
  const { maximum, quantity, batch, total } = offer
  const enquiryOnly = product.enabled && (fresh ? batches.length === 0 : product.stock === null)
  const available = maximum > 0
  const selectable = available || enquiryOnly
  const status = !product.enabled ? 'Unavailable' : enquiryOnly ? 'By enquiry'
    : !available ? 'Sold Out' : batch?.status ?? 'In stock'
  const action = enquiryOnly ? (fresh ? 'Ask about the harvest' : 'Check availability')
    : !available ? 'Currently unavailable'
    : contactNumber(business, product.id) ? 'Buy on WhatsApp' : 'Enquire about this product'

  function choose(options) {
    setChoices({ ...choices, quantity: 1, ...options })
    setNotice('')
  }
  function buy() {
    const today = refresh()
    const message = enquiryOnly ? productMessage(product, offer) : checkedMessage(product, offer, batches, today)
    if (!message) {
      choose({})
      setNotice('Stock has changed. Please check your selection again.')
      return
    }
    open(message, product.id)
  }

  return <article className="product" id={product.id} aria-label={product.name}>
    <ProductPhoto key={product.image} product={product}/>
    <div className="product-body">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className={'stock-dot' + (available ? '' : ' unavailable')}>{status}</span>
        <span className="font-semibold">{total === null ? 'Price on request' : rupees(total) + ' total'}</span>
      </div>
      <h3>{product.name}</h3>
      <p className="product-desc">{product.description}</p>
      <div className="details">
        {fresh && (batch ? <dl className="dates">
          <div><dt>Harvest date</dt><dd>{formatDate(batch.date)}</dd></div>
          <div><dt>Expiry date</dt><dd>{formatDate(batch.expiry)}</dd></div>
        </dl> : <p>{enquiryOnly ? 'Ask us for the next harvest date and available pack sizes.' : 'No fresh stock is available for this pack.'}</p>)}
        {fresh && business.storage && <p>{business.storage}</p>}
        {product.material && <p><b>Material</b> · {product.material}</p>}
        {product.specs && <p>{product.specs}</p>}
        {!fresh && !product.specs && <p>{bags ? 'Ask us about bag specifications.' : 'Model and specifications on request.'}</p>}
      </div>
      <div className="product-options">
        {fresh && <Option label={enquiryOnly ? 'Preferred pack weight' : 'Pack weight'} value={offer.weight} options={product.weights}
          display={weightLabel} onChange={weight => choose({ weight: Number(weight) })}
          disabled={!selectable}
          unavailable={weight => !enquiryOnly && !harvest.active.some(item => item.grams >= weight)}/>}
        {bags && <>
          <Option label={enquiryOnly ? 'Preferred size' : 'Bag size'} disabled={!selectable} value={offer.size} options={product.sizes}
            onChange={size => choose({ size })}/>
          <Option label="Bags per pack" disabled={!selectable} value={offer.pack} options={product.packs}
            onChange={pack => choose({ pack: Number(pack) })}/>
        </>}
        {!fresh && !bags && <p className="text-sm">{enquiryOnly ? 'Ask us about current stock.' : available ? product.stock + (product.stock === 1 ? ' tool' : ' tools') + ' in stock' : 'Currently unavailable'}</p>}
      </div>
      <div className="quantity-row">
        <span>Quantity{bags ? ' (packs)' : ''}</span>
        <div className="stepper">
          <button aria-label={'Decrease quantity of ' + product.name} disabled={quantity <= 1 || !selectable}
            onClick={() => choose({ quantity: quantity - 1 })}><Minus size={16}/></button>
          <output aria-label={'Quantity of ' + product.name}>{selectable ? quantity : 0}</output>
          <button aria-label={'Increase quantity of ' + product.name} disabled={!enquiryOnly && quantity >= maximum}
            onClick={() => choose({ quantity: quantity + 1 })}><Plus size={16}/></button>
        </div>
      </div>
      {notice && <p className="mb-3 text-sm" role="alert">{notice}</p>}
      <button className="button w-full" disabled={!selectable} onClick={buy}>
        <ContactIcon productId={product.id}/>{action}
      </button>
    </div>
  </article>
}

export default function Products() {
  const { products, harvest } = useShop()
  return <section className="wrap products" id="products" aria-label="Our products">
    <SectionHeading>Our Products</SectionHeading>
    <div className="product-grid">
      {products.map((product, index) =>
        <Reveal key={product.id} delay={index * 0.07}>
          <ProductCard product={product} key={index === 0
            ? JSON.stringify([product.weights, harvest.active.map(batch => [batch.id, batch.grams])])
            : JSON.stringify([product.sizes, product.packs, product.stock])} />
        </Reveal>)}
    </div>
  </section>
}
