import { Clock, Instagram, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useShop } from '../hooks/useShop'
import { ChatButton, ContactIcon, useEnquiry } from '../components/Enquiry'
import { Brand } from '../components/Brand'
import { contactNumber, generalMessage, instagramProfile } from '../utils/orders'
import { navigation } from './Header'

function FloatingContact() {
  const open = useEnquiry()
  const { business } = useShop()
  const [hidden, setHidden] = useState(false)
  const reduce = useReducedMotion()
  useEffect(() => {
    // Keep the shortcut clear of controls and stock details on compact screens.
    const targets = 'main button, main a, main select, .harvest-note, .product-body > div, ' +
      '.product h3, .product-desc, .contact a, .contact button, footer a, footer button'
    function check() {
      const x = window.innerWidth - 92
      const y = window.innerHeight - 92
      const elements = document.querySelectorAll(targets)
      setHidden(Array.from(elements).some(el => {
        const rect = el.getBoundingClientRect()
        return rect.right > x && rect.bottom > y && rect.top < window.innerHeight
      }))
    }
    check()
    const observer = new ResizeObserver(check)
    observer.observe(document.body)
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [])
  return <motion.button aria-label={contactNumber(business) ? 'Chat on WhatsApp' : 'Contact The Koon House'} className="floating-contact" hidden={hidden}
    initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
    transition={{ delay: 0.35, duration: 0.3 }} onClick={() => open(generalMessage())}>
    <ContactIcon size={30}/>
  </motion.button>
}

export default function Footer() {
  const { business, products, today } = useShop()
  const open = useEnquiry()
  const instagram = instagramProfile(business)
  return <>
    <section id="contact" aria-label="Contact us" className="contact">
      <div className="wrap flex flex-wrap items-center justify-between gap-6">
        <div>
          <p className="eyebrow">Contact us</p>
          <h2>Get in touch with {business.name}</h2>
          {business.location && <p className="flex items-center gap-2"><MapPin size={18}/>{business.location}</p>}
          {business.hours && <p className="flex items-center gap-2"><Clock size={18}/>{business.hours}</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          <ChatButton>Chat on WhatsApp</ChatButton>
          {instagram && <a className="button outline-button" href={instagram} target="_blank" rel="noreferrer"><Instagram size={19}/>Instagram</a>}
        </div>
      </div>
    </section>
    <footer>
      <div className="wrap">
        <div className="footer-inner">
          <div><Brand/><p>{business.tagline}</p></div>
          <nav aria-label="Quick links">
            <h3>Quick links</h3>
            {navigation.map(([id, label]) => <a key={id} href={'#' + id}>{label}</a>)}
            <a href="#faq">FAQs</a>
          </nav>
          <nav aria-label="Products">
            <h3>Products</h3>
            {products.map(({ id, name }) => <a key={id} href={'#' + id}>{name}</a>)}
          </nav>
          <div className="flex gap-2">
            {instagram && <a aria-label="Visit our Instagram" className="icon-button" href={instagram} target="_blank" rel="noreferrer"><Instagram size={21}/></a>}
            <button className="icon-button" aria-label={contactNumber(business) ? 'WhatsApp enquiry' : 'Product enquiry'} onClick={() => open(generalMessage())}><ContactIcon size={23}/></button>
          </div>
        </div>
        <p className="copyright">© {today.slice(0, 4)} {business.name}. All rights reserved.</p>
      </div>
    </footer>
    <FloatingContact/>
  </>
}
