import { useState } from 'react'
import { ArrowRight, Heart, Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useFavorites } from '../../hooks/useFavorites'
import './WebsiteLayout.css'

const logo = '/world-motor-logo.png'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { favoriteIds } = useFavorites()
  const close = () => setOpen(false)
  return <>
    <div className="wm-top"><div className="wm-container"><span>WORLD MOTOR COMPANY LTD · JAPAN</span><div><a href="mailto:worldmotorcom@gmail.com">worldmotorcom@gmail.com</a><a href="tel:+819060166223">+81 90 6016 6223</a></div></div></div>
    <header className="wm-header"><div className="wm-container wm-header-inner"><Link to="/" className="wm-logo" onClick={close}><img src={logo} alt="World Motor Company Ltd Japan"/></Link><button className="wm-menu-button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button><nav className={open ? 'wm-nav open' : 'wm-nav'}><Link to="/" onClick={close}>Home</Link><Link to="/used-cars" onClick={close}>Used vehicles</Link><a href="/#brands" onClick={close}>Brands</a><Link to="/about-us" onClick={close}>About us</Link><Link to="/contact-us" onClick={close}>Contact</Link><Link className="wm-nav-favorites" to="/favorites" onClick={close} aria-label={`Favorites${favoriteIds.length ? `, ${favoriteIds.length} saved` : ''}`}><Heart size={16} fill={favoriteIds.length ? 'currentColor' : 'none'}/><span>Favorites</span>{favoriteIds.length > 0 && <b>{favoriteIds.length}</b>}</Link><Link className="wm-nav-cta" to="/used-cars" onClick={close}>Browse inventory <ArrowRight size={16}/></Link></nav></div></header>
  </>
}
