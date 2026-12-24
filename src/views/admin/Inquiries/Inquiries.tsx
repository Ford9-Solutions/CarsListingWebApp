import { useEffect, useMemo, useState } from 'react'
import { Check, Eye, Info, Mail, MessageSquareText, Phone, Search, Trash2, X } from 'lucide-react'
import { deleteInquiry, getInquiries, updateInquiryStatus, type Inquiry, type InquiryStatus } from '../../../services/inquiryService.ts'
import './Inquiries.css'

const statuses: InquiryStatus[] = ['New', 'Contacted', 'In Progress', 'Completed']
const normalizeStatus = (status: string): InquiryStatus => status === 'Responded' ? 'Completed' : statuses.includes(status as InquiryStatus) ? status as InquiryStatus : 'New'
const whatsappNumber = (phone: string) => phone.replace(/\D/g, '')

function formatInquiryDate(inquiry: Inquiry): string {
  const date = inquiry.createdAt?.toDate()
  return date ? date.toLocaleDateString() : 'Pending timestamp'
}

function vehicleLabel(inquiry: Inquiry): string {
  if (inquiry.vehicleName) return inquiry.vehicleName
  if (inquiry.vehicleInfo) return `${inquiry.vehicleInfo.year} ${inquiry.vehicleInfo.make} ${inquiry.vehicleInfo.model}`
  return inquiry.vehicleId ? `Vehicle reference: ${inquiry.vehicleId}` : 'General inquiry'
}

export default function Inquiries() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selected, setSelected] = useState<Inquiry | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Inquiry | null>(null)

  useEffect(() => {
    let active = true
    getInquiries()
      .then((records) => { if (active) setInquiries(records) })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load inquiries from Firestore.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return inquiries.filter((inquiry) => (!term || [inquiry.customerName, inquiry.email, inquiry.phone, inquiry.message, vehicleLabel(inquiry)].some((value) => value.toLowerCase().includes(term))) && (statusFilter === 'All' || normalizeStatus(inquiry.status) === statusFilter))
  }, [inquiries, query, statusFilter])

  async function handleStatusChange(inquiry: Inquiry, status: InquiryStatus) {
    setError('')
    try {
      await updateInquiryStatus(inquiry.id, status)
      setInquiries((current) => current.map((item) => item.id === inquiry.id ? { ...item, status } : item))
      setSelected((current) => current?.id === inquiry.id ? { ...current, status } : current)
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update inquiry status.')
    }
  }

  async function handleDelete() {
    if (!pendingDelete) return
    setError('')
    try {
      await deleteInquiry(pendingDelete.id)
      setInquiries((current) => current.filter((item) => item.id !== pendingDelete.id))
      if (selected?.id === pendingDelete.id) setSelected(null)
      setPendingDelete(null)
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete inquiry.')
    }
  }

  return <section className="wm-inquiries">
    <div className="wm-inquiries-heading"><div><p>Review and organize customer inquiries.</p></div></div>
    {error && <div className="wm-inquiries-demo" role="alert"><Info size={16}/><span>{error}</span></div>}
    <div className="wm-inquiries-tools"><label className="wm-inquiries-search"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search inquiries" placeholder="Search customer, email, phone, vehicle, or message"/></label><div className="wm-inquiries-filters" role="group" aria-label="Filter inquiry status">{['All', ...statuses].map((status) => <button key={status} className={statusFilter === status ? 'is-active' : ''} onClick={() => setStatusFilter(status)}>{status}</button>)}</div></div>
    {loading ? <div className="wm-inquiries-empty" role="status"><span><MessageSquareText size={20}/></span><h3>Loading inquiries</h3><p>Reading customer inquiries from Firestore…</p></div> : filtered.length ? <div className="wm-inquiries-table-wrap"><table className="wm-inquiries-table"><thead><tr><th>Customer</th><th>Contact</th><th>Vehicle</th><th>Message</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filtered.map((inquiry) => <tr key={inquiry.id} className={normalizeStatus(inquiry.status) === 'New' ? 'is-new' : ''}><td data-label="Customer"><button className="wm-inquiry-customer-link" onClick={() => setSelected(inquiry)}>{inquiry.customerName}</button></td><td data-label="Contact"><a href={`mailto:${inquiry.email}`}>{inquiry.email}</a><br/><a href={`tel:${inquiry.phone.replace(/[^+\d]/g, '')}`}>{inquiry.phone}</a></td><td data-label="Vehicle">{vehicleLabel(inquiry)}</td><td data-label="Message"><button className="wm-inquiry-message-preview" onClick={() => setSelected(inquiry)}>{inquiry.message}</button></td><td data-label="Date">{formatInquiryDate(inquiry)}</td><td data-label="Status"><select className={`wm-inquiry-status wm-inquiry-status-${normalizeStatus(inquiry.status).toLowerCase().replace(' ', '-')}`} value={normalizeStatus(inquiry.status)} onChange={(event) => void handleStatusChange(inquiry, event.target.value as InquiryStatus)} aria-label={`Status for ${inquiry.customerName}`}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></td><td data-label="Actions"><div className="wm-inquiry-actions"><button className="wm-inquiry-action" title="View details" aria-label={`View details for ${inquiry.customerName}`} onClick={() => setSelected(inquiry)}><Eye size={15}/></button><button className="wm-inquiry-action is-delete" title="Delete inquiry" aria-label={`Delete inquiry from ${inquiry.customerName}`} onClick={() => setPendingDelete(inquiry)}><Trash2 size={14}/></button></div></td></tr>)}</tbody></table></div> : <div className="wm-inquiries-empty"><span><MessageSquareText size={20}/></span><h3>{inquiries.length ? 'No inquiries match' : 'No inquiries to show'}</h3><p>{inquiries.length ? 'Try another search or status filter.' : 'New customer inquiries will appear here.'}</p></div>}
    {selected && <div className="wm-inquiry-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}><section className="wm-inquiry-modal" role="dialog" aria-modal="true" aria-labelledby="wm-inquiry-modal-title"><header><div><span>CUSTOMER INQUIRY</span><h3 id="wm-inquiry-modal-title">Inquiry details</h3></div><button onClick={() => setSelected(null)} aria-label="Close details"><X size={19}/></button></header><div className="wm-inquiry-detail-customer"><strong>{selected.customerName}</strong><span>Interested in {vehicleLabel(selected)}</span></div><dl><div><dt><Mail size={14}/> Email</dt><dd><a href={`mailto:${selected.email}`}>{selected.email}</a></dd></div><div><dt><Phone size={14}/> Phone</dt><dd><a href={`tel:${selected.phone.replace(/[^+\d]/g, '')}`}>{selected.phone}</a></dd></div><div><dt>Inquiry date</dt><dd>{formatInquiryDate(selected)}</dd></div><div><dt>Status</dt><dd><select value={normalizeStatus(selected.status)} onChange={(event) => void handleStatusChange(selected, event.target.value as InquiryStatus)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></dd></div>{selected.vehicleInfo && <div><dt>Vehicle details</dt><dd>{selected.vehicleInfo.year} {selected.vehicleInfo.make} {selected.vehicleInfo.model}{selected.vehicleInfo.stockId ? ` · Stock ${selected.vehicleInfo.stockId}` : ''}</dd></div>}</dl><section className="wm-inquiry-message"><h4>Message</h4><p>{selected.message}</p></section><div className="wm-inquiry-detail-actions"><a href={`tel:${selected.phone.replace(/[^+\d]/g, '')}`}><Phone size={15}/> Call</a><a href={`mailto:${selected.email}`}><Mail size={15}/> Email</a>{whatsappNumber(selected.phone) && <a href={`https://wa.me/${whatsappNumber(selected.phone)}`} target="_blank" rel="noreferrer">WhatsApp</a>}<button onClick={() => void handleStatusChange(selected, 'Contacted')}><Check size={15}/> Mark contacted</button></div><button className="wm-inquiry-modal-close" onClick={() => setSelected(null)}>Close</button></section></div>}
    {pendingDelete && <div className="wm-inquiry-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPendingDelete(null) }}><section className="wm-inquiry-confirm" role="dialog" aria-modal="true" aria-labelledby="wm-inquiry-delete-title"><h3 id="wm-inquiry-delete-title">Delete inquiry?</h3><p>Remove the inquiry from <strong>{pendingDelete.customerName}</strong>?</p><div><button onClick={() => setPendingDelete(null)}>Cancel</button><button className="wm-inquiry-confirm-delete" onClick={() => void handleDelete()}>Delete inquiry</button></div></section></div>}
  </section>
}
