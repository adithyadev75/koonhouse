import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { inventory } from '../utils/harvest.js'
import { todayInIndia, untilMidnight } from '../utils/dates.js'
import { localDashboard, readShop, saveShop, storageKey } from '../services/storage.js'

const Shop = createContext(null)
export const useShop = () => useContext(Shop)

export function ShopProvider({ children }) {
  const [today, setToday] = useState(todayInIndia)
  const [snapshot, setSnapshot] = useState(readShop)
  const current = useRef(snapshot)
  const refresh = useCallback(() => {
    const date = todayInIndia()
    setToday(date)
    return date
  }, [])

  useEffect(() => {
    let timer
    function schedule() {
      clearTimeout(timer)
      refresh()
      timer = setTimeout(schedule, untilMidnight() + 30)
    }
    function sync(event) {
      if (event.key === storageKey || event.key === null) {
        refresh()
        current.current = readShop()
        setSnapshot(current.current)
      }
    }
    schedule()
    if (localDashboard) window.addEventListener('storage', sync)
    window.addEventListener('focus', schedule)
    window.addEventListener('pageshow', schedule)
    document.addEventListener('visibilitychange', schedule)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('storage', sync)
      window.removeEventListener('focus', schedule)
      window.removeEventListener('pageshow', schedule)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [refresh])

  const update = useCallback(change => {
    const data = change(current.current.data)
    current.current = { data, volatile: !saveShop(data) }
    setSnapshot(current.current)
    refresh()
  }, [refresh])

  const harvest = useMemo(() => inventory(snapshot.data.batches, today), [snapshot.data.batches, today])
  return <Shop.Provider value={{ ...snapshot.data, volatile: snapshot.volatile, today, harvest, refresh, update }}>
    {children}
  </Shop.Provider>
}
