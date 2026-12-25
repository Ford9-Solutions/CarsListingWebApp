import { useEffect, useState } from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom'
import Home from '../views/public/Home/Home'
import About from '../views/public/About/About'
import Contact from '../views/public/Contact/Contact'
import Favorites from '../views/public/Favorites/Favorites'
import Cars from '../views/public/Cars/Cars'
import CarDetails from '../views/public/CarDetails/CarDetails'
import NotFound from '../views/public/NotFound/NotFound'
import MainLayout from '../components/layout/MainLayout'
import AdminLayout from '../components/layout/AdminLayout'
import ManageCars from '../views/admin/ManageCars/ManageCars'
import AddCar from '../views/admin/AddCar/AddCar'
import EditCar from '../views/admin/EditCar/EditCar'
import Dashboard from '../views/admin/Dashboard/Dashboard'
import Inquiries from '../views/admin/Inquiries/Inquiries'
import Settings from '../views/admin/Settings/Settings'
import VehicleDetails from '../views/admin/VehicleDetails/VehicleDetails'
import { VehicleAdminProvider } from '../context/VehicleAdminContext'
import { auth } from '../firebase/config'
import { isAdminUser, isAuthorizedAdminEmail, logout, signInWithGoogle } from '../services/firebaseAuth'

function useFirebaseUser() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => onAuthStateChanged(auth, (nextUser) => {
    setUser(nextUser)
    setAuthLoading(false)
  }), [])

  return { user, authLoading }
}

function AuthLoadingScreen() {
  return <main className="wm-admin-login" role="status" aria-live="polite">Checking sign-in status…</main>
}

function ProtectedAdminRoute() {
  const { user, authLoading } = useFirebaseUser()
  if (authLoading) return <AuthLoadingScreen />
  if (!user) return <Navigate to="/admin/login" replace />
  if (!isAdminUser(user)) return <Navigate to="/admin/login" replace state={{ accessDenied: true }} />
  return <Outlet />
}

function AdminLogin() {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { user, authLoading } = useFirebaseUser()

  useEffect(() => {
    if (!authLoading && user && isAdminUser(user)) navigate('/admin/dashboard', { replace: true })
  }, [authLoading, navigate, user])

  async function handleGoogleSignIn() {
    setLoading(true)
    setError('')
    try {
      const credential = await signInWithGoogle()
      if (isAdminUser(credential.user)) navigate('/admin/dashboard', { replace: true })
      else if (isAuthorizedAdminEmail(credential.user.email) && !credential.user.emailVerified) setError('Email verification is required. Verify this Google account’s email, then sign out and sign in again.')
      else setError('Access denied. This Google account is not authorized to access the admin panel.')
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : 'Google sign-in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) return <AuthLoadingScreen />
  const verificationRequired = Boolean(user && isAuthorizedAdminEmail(user.email) && !user.emailVerified)
  const accessDenied = Boolean(user && !isAdminUser(user) && !verificationRequired)
  const notice = verificationRequired
    ? 'Email verification is required for admin access. Verify this Google account’s email, then sign out and sign in again.'
    : accessDenied
      ? 'Access denied. This Google account is not authorized to access the admin panel.'
      : error
  return <main className="wm-admin-login"><section className="wm-admin-login-card"><div className="wm-admin-login-brand"><img src="/world-motor-logo.png" alt=""/><span><strong>WORLD MOTOR</strong><small>ADMINISTRATION</small></span></div><h1>Admin Portal</h1><p>Sign in to manage your vehicle inventory.</p>{notice && <p className="wm-admin-login-notice" role="alert">{notice}</p>}<button className="wm-admin-google-button" type="button" onClick={handleGoogleSignIn} disabled={loading}><span className="wm-google-g" aria-hidden="true">G</span>{loading ? 'Signing in…' : accessDenied || verificationRequired ? 'Try another Google account' : 'Continue with Google'}</button>{(accessDenied || verificationRequired) && <button className="wm-admin-google-button" type="button" onClick={() => { void logout() }}>Sign out</button>}<small className="wm-admin-authorized">Authorized administrators only.</small></section></main>
}

export default function Router() {
  return <BrowserRouter><Routes><Route element={<MainLayout />}><Route path="/" element={<Home />} /><Route path="/about-us" element={<About />} /><Route path="/contact-us" element={<Contact />} /><Route path="/favorites" element={<Favorites />} /><Route path="/used-cars" element={<Cars />} /><Route path="/used-cars/:id" element={<CarDetails />} /><Route path="*" element={<NotFound />} /></Route><Route path="/admin/login" element={<AdminLogin/>}/><Route element={<ProtectedAdminRoute/>}><Route path="/admin" element={<VehicleAdminProvider><AdminLayout/></VehicleAdminProvider>}><Route index element={<Dashboard/>}/><Route path="dashboard" element={<Dashboard/>}/><Route path="cars" element={<ManageCars/>}/><Route path="cars/add" element={<AddCar/>}/><Route path="cars/edit/:id" element={<EditCar/>}/><Route path="cars/view/:id" element={<VehicleDetails/>}/><Route path="inquiries" element={<Inquiries/>}/><Route path="settings" element={<Settings/>}/></Route></Route></Routes></BrowserRouter>
}
