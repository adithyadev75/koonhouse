import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Info } from 'lucide-react'
import { Brand } from '../components/Brand'
import { useShop } from '../hooks/useShop'
import { formatDate } from '../utils/dates'
import { kg } from '../utils/harvest'
import HarvestManager from '../sections/admin/HarvestManager'
import Catalogue from '../sections/admin/Catalogue'
import Settings from '../sections/admin/Settings'
import '../styles/admin.css'

function Overview() {
  const { harvest, products, today } = useShop()
  const stats = [
    ['Harvested today', kg(harvest.harvested)], ['Available stock', kg(harvest.stock)],
    ['Active batches', harvest.active.length], ['Expiring tomorrow', harvest.expiring],
    ['Expired batches', harvest.expired],
  ]
  return <section className="overview">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <h1>Shop dashboard</h1>
      <p className="text-sm text-muted">{formatDate(today)} · Asia/Kolkata</p>
    </div>
    <div className="local-notice">
      <Info size={20}/>
      <p><strong>Local dashboard.</strong> There is no sign-in. Changes stay in this browser and do not update other devices.</p>
    </div>
    <dl className="stats">
      {stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
    <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-sm">
      {products.slice(1).map(p => <li key={p.id} className={'stock-dot' + (!p.enabled || p.stock === 0 ? ' unavailable' : '')}>
        {p.name} · {!p.enabled ? 'Disabled' : p.stock === null ? 'Available' : p.stock ? p.stock + (p.id === 'tool' ? ' units' : ' packs') : 'Sold Out'}
      </li>)}
    </ul>
  </section>
}

export default function Admin() {
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])
  return <div className="admin">
    <header>
      <div className="wrap flex flex-wrap items-center justify-between gap-4 py-4">
        <Brand href="/"/>
        <Link to="/" className="flex items-center gap-2 text-sm font-semibold text-forest"><ArrowLeft size={17}/>View storefront</Link>
      </div>
    </header>
    <nav className="admin-nav" aria-label="Dashboard">
      <div className="wrap flex flex-wrap gap-x-6">
        <a href="#harvest">Harvests</a><a href="#catalogue">Products</a><a href="#settings">Settings</a>
      </div>
    </nav>
    <main className="wrap pb-16">
      <Overview/>
      <HarvestManager/>
      <Catalogue/>
      <Settings/>
    </main>
  </div>
}
