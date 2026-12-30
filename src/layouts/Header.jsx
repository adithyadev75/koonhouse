import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { Brand } from '../components/Brand'
import { ChatButton } from '../components/Enquiry'

export const navigation = [
  ['home', 'Home'], ['products', 'Products'], ['about', 'About Us'], ['contact', 'Contact'],
]

export default function Header() {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('home')
  const header = useRef(null)
  const toggle = useRef(null)

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 16)
      const section = navigation.findLast(([id]) => document.getElementById(id).getBoundingClientRect().top < 145)
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
      setActive(atBottom ? 'contact' : section?.[0] ?? 'home')
    }
    function onOutside(event) {
      if (!header.current?.contains(event.target)) setOpen(false)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('pointerdown', onOutside)
    document.addEventListener('focusin', onOutside)
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointerdown', onOutside)
      document.removeEventListener('focusin', onOutside)
    }
  }, [])

  const links = navigation.map(([id, label]) => <a key={id} href={'#' + id}
    aria-current={active === id ? 'location' : undefined}>{label}</a>)
  return <header ref={header} className={'site-header' + (scrolled ? ' scrolled' : '')}
    onClick={event => { if (event.target.closest('a')) setOpen(false) }}
    onKeyDown={event => {
      if (event.key === 'Escape' && open) { setOpen(false); toggle.current.focus() }
    }}>
    <div className="wrap header-inner">
      <Brand />
      <nav className="desktop-nav" aria-label="Main">{links}</nav>
      <ChatButton className="header-cta" onClick={() => setOpen(false)}/>
      <button className="icon-button menu-toggle" ref={toggle} onClick={() => setOpen(!open)}
        aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-nav">
        {open ? <X/> : <Menu/>}
      </button>
    </div>
    <AnimatePresence>
      {open && <motion.nav id="mobile-nav" aria-label="Mobile" className="mobile-nav"
        initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
        exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }}>
        <div className="wrap">
          {links}
          <ChatButton onClick={() => setOpen(false)} />
        </div>
      </motion.nav>}
    </AnimatePresence>
  </header>
}
