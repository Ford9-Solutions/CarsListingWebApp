import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'
import './WebsiteLayout.css'

const logo = '/world-motor-logo.png'
const currentYear = new Date().getFullYear()

export default function Footer() {
  return <footer className="wm-footer" id="contact"><div className="wm-container wm-footer-main"><div className="wm-footer-about"><img src={logo} alt="World Motor Company Ltd Japan"/><p>Used car and truck exporter<br/>Connecting Japan with drivers worldwide since 2012.</p></div><div className="wm-footer-col"><h3>Explore</h3><Link to="/used-cars">Used vehicles</Link><a href="/#brands">Vehicle brands</a><Link to="/about-us">About the company</Link></div><div className="wm-footer-col"><h3>Contact</h3><Link to="/contact-us">Contact us</Link><a href="mailto:worldmotorcom@gmail.com"><Mail size={15}/> worldmotorcom@gmail.com</a><a href="tel:+819060166223"><Phone size={15}/> +81 90 6016 6223</a><span><MapPin size={15}/> Saitama, Japan</span><span>Tel/Fax: +81 48 975 4338</span></div><div className="wm-footer-col"><h3>Company details</h3><span>Corporate No. 0300-01-093521</span><span>Account name: World Motor Company Ltd</span><span>Account No. 3394421857</span><Link to="/admin/login">Admin Login</Link></div></div><div className="wm-container wm-footer-bottom"><span>© {currentYear} World Motor Company Ltd Japan</span><span>Head office: Hirakata 1355-9, Koshigaya-shi, Saitama, Japan</span></div></footer>
}
