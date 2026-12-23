import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import './NotFound.css'

export default function NotFound() {
  return <main className="wm-not-found">
    <div className="wm-container wm-not-found-inner">
      <span className="wm-not-found-code">404</span>
      <span className="wm-not-found-kicker">PAGE NOT FOUND</span>
      <h1>Page Not Found</h1>
      <p>The page you're looking for doesn't exist or may have been moved.</p>
      <Link className="wm-button" to="/"><ArrowLeft size={17}/> Back to Home</Link>
    </div>
  </main>
}
