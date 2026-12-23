import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import './WebsiteLayout.css'

export default function MainLayout() {
  return <div className="wm-site"><Navbar/><Outlet/><Footer/></div>
}
