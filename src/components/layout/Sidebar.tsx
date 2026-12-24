import { useEffect } from 'react'
import { CarFront, ExternalLink, LayoutDashboard, LogOut, Settings, X, MessageSquareText, Plus } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import './AdminLayout.css'

type SidebarProps = { open: boolean; onClose: () => void; onLogout: () => void }

const navItems = [
  { label: 'Dashboard', to: '/admin/dashboard', Icon: LayoutDashboard, end: true },
  { label: 'Manage Cars', to: '/admin/cars', Icon: CarFront, end: true },
  { label: 'Add New Car', to: '/admin/cars/add', Icon: Plus, end: true },
  { label: 'Inquiries', to: '/admin/inquiries', Icon: MessageSquareText, end: true },
  { label: 'Settings', to: '/admin/settings', Icon: Settings, end: true },
]

export default function Sidebar({ open, onClose, onLogout }: SidebarProps) {
  const { pathname } = useLocation()
  useEffect(() => { onClose() }, [pathname, onClose])

  return <>
    <button className={`wm-admin-scrim ${open ? 'is-visible' : ''}`} aria-label="Close navigation" onClick={onClose} tabIndex={open ? 0 : -1}/>
    <aside className={`wm-admin-sidebar ${open ? 'is-open' : ''}`} aria-label="Admin navigation">
      <div className="wm-admin-brand"><Link to="/admin/dashboard" aria-label="World Motor admin dashboard"><img src="/world-motor-logo.png" alt=""/></Link><Link to="/admin/dashboard"><span><strong>WORLD MOTOR</strong><small>ADMINISTRATION</small></span></Link><button className="wm-admin-sidebar-close" onClick={onClose} aria-label="Close navigation"><X size={20}/></button></div>
      <div className="wm-admin-nav-label">WORKSPACE</div>
      <nav className="wm-admin-nav">{navItems.map(({ label, to, Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => {
        const selected = label === 'Dashboard' ? isActive || pathname === '/admin' : label === 'Manage Cars' ? isActive || pathname.startsWith('/admin/cars/edit/') || pathname.startsWith('/admin/cars/view/') : isActive
        return `wm-admin-nav-link${selected ? ' is-active' : ''}`
      }}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
      <div className="wm-admin-sidebar-bottom"><Link className="wm-admin-nav-link" to="/"><ExternalLink size={18}/><span>View Website</span></Link><button className="wm-admin-nav-link wm-admin-logout" onClick={onLogout}><LogOut size={18}/><span>Log out</span></button></div>
    </aside>
  </>
}
