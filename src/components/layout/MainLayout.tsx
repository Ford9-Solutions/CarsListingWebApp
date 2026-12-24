import { useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import { FavoritesProvider } from '../../context/FavoritesContext'
import FavoritesToast from '../common/FavoritesToast'
import './WebsiteLayout.css'

export default function MainLayout() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])
  return <FavoritesProvider><div className="wm-site"><Navbar/><Outlet/><Footer/></div><FavoritesToast/></FavoritesProvider>
}
