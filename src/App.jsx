import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Routes, Route, useLocation } from 'react-router-dom'
import Storefront from './pages/Storefront'
import { useShop } from './hooks/useShop'
import { localDashboard } from './services/storage'

const Admin = localDashboard ? lazy(() => import('./pages/Admin')) : null

export default function App() {
  const { pathname } = useLocation()
  const { volatile, business } = useShop()
  useEffect(() => {
    document.title = Admin && pathname.startsWith('/admin')
      ? 'Local dashboard | The Koon House'
      : `${business.name} | ${business.tagline}`
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, business.name, business.tagline])

  return <>
    {volatile && pathname === '/admin' && <p className="bg-amber-100 p-3 text-center text-sm" role="alert">
      Browser storage is unavailable. Changes will be lost on reload.
    </p>}
    <Suspense fallback={<p className="p-10" role="status">Loading dashboard…</p>}>
      <Routes>
        <Route path="/" element={<Storefront />} />
        {Admin && <Route path="/admin" element={<Admin />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  </>
}
