import { useState, type FormEvent } from 'react'
import type { Vehicle } from '../../types/vehicle'
import { submitInquiry } from '../../services/inquiryService.ts'
import './InquiryForm.css'

export default function InquiryForm({ vehicle, initialMessage = '' }: { vehicle?: Vehicle; initialMessage?: string }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState(initialMessage)
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      setFeedback({ kind: 'error', text: 'Please complete all required fields.' })
      return
    }
    setLoading(true)
    setFeedback(null)
    try {
      await submitInquiry({
        customerName: name,
        email,
        phone,
        message,
        ...(vehicle ? {
          vehicleId: vehicle.id,
          vehicleName: vehicle.name,
          vehicleInfo: { make: vehicle.make, model: vehicle.model, year: vehicle.year, stockId: vehicle.stockId },
        } : {}),
      })
      setFeedback({ kind: 'success', text: 'Thank you. Your inquiry was sent to World Motor Company.' })
      setName('')
      setEmail('')
      setPhone('')
      setMessage('')
    } catch (error) {
      setFeedback({ kind: 'error', text: error instanceof Error ? error.message : 'Unable to send your inquiry. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  return <form className="wm-inquiry-form" onSubmit={handleSubmit}>
    <h3>{vehicle ? 'Send a vehicle inquiry' : 'Send us an inquiry'}</h3>
    {vehicle && <p className="wm-inquiry-form-vehicle">About: {vehicle.name}{vehicle.stockId ? ` · Stock ${vehicle.stockId}` : ''}</p>}
    <label>Your name<input autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} maxLength={120}/></label>
    <label>Email<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254}/></label>
    <label>Phone<input type="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={40}/></label>
    <label>Message<textarea required rows={4} value={message} onChange={(event) => setMessage(event.target.value)} maxLength={5000}/></label>
    {feedback && <p className={`wm-inquiry-form-feedback is-${feedback.kind}`} role={feedback.kind === 'error' ? 'alert' : 'status'}>{feedback.text}</p>}
    <button type="submit" disabled={loading}>{loading ? 'Sending…' : 'Send inquiry'}</button>
  </form>
}
