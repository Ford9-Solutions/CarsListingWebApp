import { useFavorites } from '../../hooks/useFavorites'
import './FavoritesToast.css'

export default function FavoritesToast() {
  const { toastMessage } = useFavorites()
  if (!toastMessage) return null

  return <div className="wm-favorites-toast" role="status" aria-live="polite">{toastMessage}</div>
}
