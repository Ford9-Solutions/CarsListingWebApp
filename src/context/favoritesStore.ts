import { createContext } from 'react'

export type FavoritesContextValue = {
  favoriteIds: string[]
  toastMessage: string | null
  toggleFavorite: (id: string) => void
  removeFavorite: (id: string) => void
}

export const FavoritesContext = createContext<FavoritesContextValue | null>(null)
