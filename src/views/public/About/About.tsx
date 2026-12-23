import { ArrowRight, Ship, Truck, CarFront } from 'lucide-react'
import { Link } from 'react-router-dom'
import './About.css'

export default function About() {
  return <main className="wm-about">
    <section className="wm-about-hero">
      <div className="wm-container wm-about-hero-inner">
        <span className="wm-about-kicker">WORLD MOTOR COMPANY LTD · JAPAN</span>
        <h1>About World<br/><em>Motor Company</em></h1>
        <p>Connecting international customers with cars and trucks from Japan since 2012.</p>
      </div>
    </section>

    <section className="wm-about-intro">
      <div className="wm-container wm-about-intro-grid">
        <div><span className="wm-about-eyebrow">WHO WE ARE</span><h2>A Japan based vehicle export company</h2></div>
        <div className="wm-about-copy"><p>World Motor Company Ltd. is a used car and truck exporter based in Saitama, Japan. Established in 2012, we work with international customers looking for vehicles sourced from Japan.</p><p>We make it easier to explore available vehicles and get in touch with our team about your requirements.</p></div>
      </div>
    </section>

    <section className="wm-about-services">
      <div className="wm-container">
        <div className="wm-about-section-heading"><span className="wm-about-eyebrow">WHAT WE DO</span><h2>Vehicles from Japan, for customers worldwide</h2></div>
        <div className="wm-about-service-grid">
          <article><span className="wm-about-icon"><CarFront size={23}/></span><h3>Used car exports</h3><p>We export used cars from Japan for international customers.</p></article>
          <article><span className="wm-about-icon"><Truck size={23}/></span><h3>Used truck exports</h3><p>We help customers explore used trucks available from Japan.</p></article>
          <article><span className="wm-about-icon"><Ship size={23}/></span><h3>Finding vehicles</h3><p>Our team can help international buyers find vehicles that match their enquiry.</p></article>
        </div>
      </div>
    </section>

    <section className="wm-about-approach">
      <div className="wm-container wm-about-approach-inner"><div><span className="wm-about-eyebrow">WHY WORLD MOTOR</span><h2>A clear place to start your search</h2></div><p>We are based in Japan and focused on exporting used cars and trucks. Browse the available vehicles, then contact our team to discuss a vehicle or share what you are looking for.</p></div>
    </section>

    <section className="wm-about-cta"><div className="wm-container wm-about-cta-inner"><div><span className="wm-about-eyebrow">YOUR NEXT STEP</span><h2>Looking for a vehicle from Japan?</h2><p>Explore our listings or get in touch with our team.</p></div><div className="wm-about-actions"><Link className="wm-button" to="/used-cars">Browse available cars <ArrowRight size={17}/></Link><a className="wm-button wm-about-button-light" href="mailto:worldmotorcom@gmail.com">Contact our team <ArrowRight size={17}/></a></div></div></section>
  </main>
}
