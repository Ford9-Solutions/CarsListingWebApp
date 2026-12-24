import { useEffect, useRef, useState, type ReactNode } from 'react'
import { vehicles } from '../data/vehicles'
import { FavoritesContext } from './favoritesStore'

const FAVORITES_KEY = 'wm-favorite-vehicles'
const knownVehicleIds = new Set(vehicles.map((vehicle) => vehicle.id))

function parseFavoriteIds(value: string | null): string[] {
  if (!value) return []
  try {
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed)
      ? [...new Set(parsed.filter((id): id is string => typeof id === 'string' && knownVehicleIds.has(id)))]
      : []
  } catch {
    return []
  }
}

function readFavoriteIds(): string[] {
  try {
    return typeof window === 'undefined' ? [] : parseFavoriteIds(window.localStorage.getItem(FAVORITES_KEY))
  } catch {
    return []
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(readFavoriteIds)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)

  useEffect(() => () => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current)
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds))
    } catch {
      // Favorites remain available in memory when browser storage is blocked.
    }
  }, [favoriteIds])

  useEffect(() => {
    const syncFromStorage = (event: StorageEvent) => {
      if (event.key !== FAVORITES_KEY && event.key !== null) return
      const nextIds = event.key === null ? [] : parseFavoriteIds(event.newValue)
      setFavoriteIds((current) => current.length === nextIds.length && current.every((id, index) => id === nextIds[index]) ? current : nextIds)
    }

    window.addEventListener('storage', syncFromStorage)
    return () => window.removeEventListener('storage', syncFromStorage)
  }, [])

  const toggleFavorite = (id: string) => {
    const isSaved = favoriteIds.includes(id)
    setFavoriteIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
    setToastMessage(isSaved ? 'Removed from favorites' : 'Added to favorites')
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToastMessage(null), 2200)
  }

  const removeFavorite = (id: string) => {
    if (!favoriteIds.includes(id)) return
    setFavoriteIds((current) => current.filter((item) => item !== id))
    setToastMessage('Removed from favorites')
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToastMessage(null), 2200)
  }

  return <FavoritesContext.Provider value={{ favoriteIds, toastMessage, toggleFavorite, removeFavorite }}>{children}</FavoritesContext.Provider>
}
