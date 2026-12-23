import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from '../views/public/Home/Home'
import Cars from '../views/public/Cars/Cars'
import CarDetails from '../views/public/CarDetails/CarDetails'
import MainLayout from '../components/layout/MainLayout'

export default function Router() {
  return <BrowserRouter><Routes><Route element={<MainLayout />}><Route path="/" element={<Home />} /><Route path="/used-cars" element={<Cars />} /><Route path="/used-cars/:id" element={<CarDetails />} /><Route path="*" element={<Home />} /></Route></Routes></BrowserRouter>
}
