import { ArrowRight } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useShop } from '../hooks/useShop'
import { offerFor } from '../utils/orders'
import { formatDate } from '../utils/dates'
import { ChatButton, useEnquiry } from '../components/Enquiry'
import { Sprig } from '../components/Brand'

function HarvestNote() {
  const { harvest, products } = useShop()
  const open = useEnquiry()
  const fresh = products[0]
  const { batch } = offerFor(fresh, harvest.active)
  return <aside className="harvest-note" aria-label="Latest harvest" aria-live="polite">
    <img className="mascot" width="80" height="82" src="/mascot.svg" alt="" />
    <div>
      <h2>{batch ? 'Latest Harvest' : 'Daily harvest'}</h2>
      {batch ? <>
        <p className="harvest-date">{formatDate(batch.date)}</p>
        <div className="harvest-detail">
          <span className="stock-dot">In stock</span>
          <span>Expires {formatDate(batch.expiry)}</span>
        </div>
      </> : <>
        <p className="harvest-date">{fresh.name}</p>
        {fresh.enabled ? <button className="harvest-link" onClick={() => open(
          `Hello The Koon House! When will your next harvest be available?\n\nProduct: ${fresh.name}`, fresh.id
        )}>Ask about the next harvest <ArrowRight size={15}/></button>
          : <p className="harvest-detail">Currently unavailable</p>}
      </>}
    </div>
  </aside>
}

export default function Hero() {
  const { business } = useShop()
  const reduce = useReducedMotion()
  return <section className="hero" id="home" aria-labelledby="hero-heading">
    <motion.picture className="hero-image" initial={reduce ? false : { opacity: 0.4 }}
      animate={{ opacity: 1 }} transition={{ duration: 0.65 }}>
      <source media="(max-width: 800px)" srcSet="/images/hero-small.webp" />
      <img width="1536" height="1024" fetchPriority="high" alt="Oyster mushrooms in a wooden bowl with thyme" src="/images/hero.webp" />
    </motion.picture>
    <div className="wrap hero-inner">
      <motion.div className="hero-copy" initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.48 }}>
        <p className="eyebrow"><Sprig/>{business.tagline}</p>
        <h1 id="hero-heading">Fresh from<br/>Our House to<br/>
          <em>Your Kitchen.<svg viewBox="0 0 243 14" preserveAspectRatio="none" aria-hidden="true">
            <path d="M2 12Q82 -5 205 3Q282 12 199 8Q114 3 9 14Z" fill="currentColor"/>
          </svg></em>
        </h1>
        <p className="hero-description">We grow and harvest oyster mushrooms daily, with packing essentials for fellow growers.</p>
        <div className="hero-actions">
          <a href="#products" className="button">Explore Products <ArrowRight size={19}/></a>
          <ChatButton className="outline-button"/>
        </div>
      </motion.div>
      <HarvestNote />
    </div>
    <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1440 30" className="hero-edge">
      <path fill="currentColor" d="M0 13Q250 36 560 15T1100 12T1440 6V30H0Z"/>
    </svg>
  </section>
}
