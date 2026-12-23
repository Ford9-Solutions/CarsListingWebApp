import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from '../views/public/Home/Home'
import About from '../views/public/About/About'
import Contact from '../views/public/Contact/Contact'
import Cars from '../views/public/Cars/Cars'
import CarDetails from '../views/public/CarDetails/CarDetails'
import NotFound from '../views/public/NotFound/NotFound'
import MainLayout from '../components/layout/MainLayout'

export default function Router() {
  return <BrowserRouter><Routes><Route element={<MainLayout />}><Route path="/" element={<Home />} /><Route path="/about-us" element={<About />} /><Route path="/contact-us" element={<Contact />} /><Route path="/used-cars" element={<Cars />} /><Route path="/used-cars/:id" element={<CarDetails />} /><Route path="*" element={<NotFound />} /></Route></Routes></BrowserRouter>
}
