import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import InquiryForm from '../../../components/forms/InquiryForm'
import './Contact.css'

const companyEmail = 'worldmotorcom@gmail.com'
const whatsappNumber = '819060166223'
const companyAddress = 'Saitama-ken, Koshigaya-shi, Hirakata 1355-9, Japan'
const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(companyAddress)}`

export default function Contact() {
  const whatsappMessage = encodeURIComponent('Hello World Motor Company, I would like to enquire about your vehicles. Could your team please assist me?')

  return <main className="wm-contact-page">
    <section className="wm-contact-hero"><div className="wm-container wm-contact-hero-inner"><span className="wm-contact-kicker">WORLD MOTOR COMPANY LTD · JAPAN</span><h1>Contact World<br/><em>Motor</em></h1><p>Have a question or looking for a vehicle from Japan? Get in touch with our team.</p></div></section>

    <section className="wm-contact-content"><div className="wm-container wm-contact-layout">
      <div className="wm-contact-details"><span className="wm-contact-eyebrow">GET IN TOUCH</span><h2>Contact information</h2><p className="wm-contact-company">World Motor Company Ltd. Japan</p>
        <div className="wm-contact-info-list">
          <a href="tel:+819060166223"><span><Phone size={18}/></span><div><small>Telephone</small><strong>+81 90 6016 6223</strong></div></a>
          <a href="tel:+81489754338"><span><Phone size={18}/></span><div><small>Tel/Fax</small><strong>8148-975-4338</strong></div></a>
          <a href={`mailto:${companyEmail}`}><span><Mail size={18}/></span><div><small>Email</small><strong>{companyEmail}</strong></div></a>
          <a href={mapHref} target="_blank" rel="noreferrer"><span><MapPin size={18}/></span><div><small>Address</small><strong>{companyAddress}</strong></div></a>
        </div>
        <a className="wm-contact-whatsapp" href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`} target="_blank" rel="noreferrer"><MessageCircle size={19}/><span><strong>Chat with us on WhatsApp</strong><small>Open a conversation with World Motor</small></span><ArrowRight size={17}/></a>
      </div>
      <InquiryForm />
    </div></section>

    <section className="wm-contact-location"><div className="wm-container wm-contact-location-inner"><div><span className="wm-contact-eyebrow">FIND US IN JAPAN</span><h2>Our location</h2><p>{companyAddress}</p></div><a className="wm-contact-map-link" href={mapHref} target="_blank" rel="noreferrer"><MapPin size={18}/> Open address in Google Maps <ArrowRight size={16}/></a></div></section>
  </main>
}
