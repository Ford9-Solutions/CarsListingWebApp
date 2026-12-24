import { useEffect, useRef, useState } from 'react'
import { Bell, Menu, UserRound } from 'lucide-react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import Sidebar from './Sidebar'
import './AdminLayout.css'
import { logout } from '../../services/firebaseAuth'
import { subscribeToNewInquiryCount } from '../../services/inquiryService.ts'

const pageTitles: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/dashboard': 'Dashboard',
  '/admin/cars': 'Manage Cars',
  '/admin/cars/add': 'Add New Car',
  '/admin/inquiries': 'Inquiries',
  '/admin/settings': 'Settings',
}

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [newInquiryCount, setNewInquiryCount] = useState(0)
  const [noticeViewed, setNoticeViewed] = useState(false)
  const previousInquiryCount = useRef(0)
  const location = useLocation()
  const navigate = useNavigate()
  const title = location.pathname.startsWith('/admin/cars/edit/') ? 'Edit Car' : location.pathname.startsWith('/admin/cars/view/') ? 'Vehicle Details' : pageTitles[location.pathname] || 'Administration'

  useEffect(() => subscribeToNewInquiryCount((count) => {
    if (count > previousInquiryCount.current) setNoticeViewed(false)
    previousInquiryCount.current = count
    setNewInquiryCount(count)
  }), [])

  async function handleLogout() {
    await logout()
    navigate('/admin/login')
  }

  return <div className="wm-admin-shell">
    <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} onLogout={handleLogout}/>
    <div className="wm-admin-main">
      <header className="wm-admin-header"><button className="wm-admin-menu-button" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={21}/></button><div className="wm-admin-header-title"><span>WORLD MOTOR COMPANY LTD.</span><h1>{title}</h1></div><div className="wm-admin-profile"><button className="wm-admin-notifications" onClick={() => { setNoticeViewed(true); navigate('/admin/inquiries') }} aria-label={newInquiryCount && !noticeViewed ? `${newInquiryCount} new inquiries. Open inquiries` : 'Open inquiries'} title="Open inquiries"><Bell size={18}/>{newInquiryCount > 0 && !noticeViewed && <span className="wm-admin-notification-count">{newInquiryCount > 99 ? '99+' : newInquiryCount}</span>}</button><span className="wm-admin-avatar"><UserRound size={19}/></span><span className="wm-admin-profile-copy"><strong>Administrator</strong><small>Admin</small></span></div></header>
      <main className="wm-admin-content"><Outlet/></main>
    </div>
  </div>
}
