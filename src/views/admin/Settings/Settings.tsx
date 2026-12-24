import { LogOut, ShieldCheck, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../../../firebase/config'
import { logout } from '../../../services/firebaseAuth'
import './Settings.css'

export default function Settings() {
  const navigate = useNavigate()
  const user = auth.currentUser
  async function handleLogout() { await logout(); navigate('/admin/login', { replace: true }) }
  return <section className="wm-settings"><header><h2>Account and session</h2><p>Review the signed-in administrator account and end this session.</p></header><article className="wm-settings-card"><span className="wm-settings-icon"><UserRound size={20}/></span><div><small>Signed in account</small><strong>{user?.displayName || 'Administrator'}</strong><span>{user?.email || 'Email unavailable'}</span></div></article><article className="wm-settings-card"><span className="wm-settings-icon"><ShieldCheck size={20}/></span><div><small>Access</small><strong>Administrator session</strong><span>Signed in with Google</span></div></article><button className="wm-settings-logout" onClick={() => void handleLogout()}><LogOut size={16}/> Sign out</button></section>
}
