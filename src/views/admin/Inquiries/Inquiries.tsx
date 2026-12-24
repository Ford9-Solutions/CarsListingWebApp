import { useMemo, useState } from 'react'
import { Eye, Info, Mail, MessageSquareText, Phone, Search, Trash2, X } from 'lucide-react'
import './Inquiries.css'

type InquiryStatus = 'New' | 'In Progress' | 'Responded'
type Inquiry = { id: string; customerName: string; email: string; phone: string; vehicle: string; date: string; status: InquiryStatus; message: string }
const demoInquiries: Inquiry[] = [
  { id: 'demo-inquiry-01', customerName: 'Demo Customer 01', email: 'customer01@example.com', phone: '+00 000 000 0001', vehicle: 'Toyota Land Cruiser Prado', date: '2025-02-18', status: 'New', message: 'This is sample inquiry content for interface demonstration. Please share the available vehicle details and export information.' },
  { id: 'demo-inquiry-02', customerName: 'Demo Customer 02', email: 'customer02@example.com', phone: '+00 000 000 0002', vehicle: 'Toyota Corolla', date: '2025-02-14', status: 'In Progress', message: 'This is a fictional demo message. I would like to know more about the listed vehicle and its specifications.' },
  { id: 'demo-inquiry-03', customerName: 'Demo Customer 03', email: 'customer03@example.com', phone: '+00 000 000 0003', vehicle: 'Honda Vezel', date: '2025-02-10', status: 'Responded', message: 'Sample content only: please provide further information about this vehicle and the next steps.' },
]
const statuses: InquiryStatus[] = ['New', 'In Progress', 'Responded']

export default function Inquiries() {
  const [inquiries, setInquiries] = useState<Inquiry[]>(demoInquiries)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selected, setSelected] = useState<Inquiry | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Inquiry | null>(null)
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return inquiries.filter((inquiry) => (!term || [inquiry.customerName, inquiry.email, inquiry.vehicle].some((value) => value.toLowerCase().includes(term))) && (statusFilter === 'All' || inquiry.status === statusFilter))
  }, [inquiries, query, statusFilter])
  const updateStatus = (id: string, status: InquiryStatus) => setInquiries((current) => current.map((inquiry) => inquiry.id === id ? { ...inquiry, status } : inquiry))
  const deleteInquiry = () => {
    if (!pendingDelete) return
    setInquiries((current) => current.filter((inquiry) => inquiry.id !== pendingDelete.id))
    if (selected?.id === pendingDelete.id) setSelected(null)
    setPendingDelete(null)
  }

  return <section className="wm-inquiries">
    <div className="wm-inquiries-heading"><div><h2>Inquiries</h2><p>Review and organize customer inquiries.</p></div></div>
    <div className="wm-inquiries-demo"><Info size={16}/><span>Demo data only. These sample inquiries are fictional and are not customer records.</span></div>
    <div className="wm-inquiries-tools"><label className="wm-inquiries-search"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search inquiries" placeholder="Search customer, email, or vehicle"/></label><div className="wm-inquiries-filters" role="group" aria-label="Filter inquiry status">{['All', ...statuses].map((status) => <button key={status} className={statusFilter === status ? 'is-active' : ''} onClick={() => setStatusFilter(status)}>{status}</button>)}</div></div>
    {filtered.length ? <div className="wm-inquiries-table-wrap"><table className="wm-inquiries-table"><thead><tr><th>Customer Name</th><th>Email</th><th>Phone</th><th>Vehicle of Interest</th><th>Inquiry Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filtered.map((inquiry) => <tr key={inquiry.id}><td data-label="Customer Name"><strong className="wm-inquiry-customer">{inquiry.customerName}</strong></td><td data-label="Email"><a href={`mailto:${inquiry.email}`}>{inquiry.email}</a></td><td data-label="Phone"><a href={`tel:${inquiry.phone.replaceAll(' ', '')}`}>{inquiry.phone}</a></td><td data-label="Vehicle of Interest">{inquiry.vehicle}</td><td data-label="Inquiry Date">{new Date(`${inquiry.date}T00:00:00`).toLocaleDateString()}</td><td data-label="Status"><select className={`wm-inquiry-status wm-inquiry-status-${inquiry.status.toLowerCase().replace(' ', '-')}`} value={inquiry.status} onChange={(event) => updateStatus(inquiry.id, event.target.value as InquiryStatus)} aria-label={`Status for ${inquiry.customerName}`}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></td><td data-label="Actions"><div className="wm-inquiry-actions"><button className="wm-inquiry-action" title="View details" aria-label={`View details for ${inquiry.customerName}`} onClick={() => setSelected(inquiry)}><Eye size={15}/></button><button className="wm-inquiry-action is-delete" title="Delete inquiry" aria-label={`Delete inquiry from ${inquiry.customerName}`} onClick={() => setPendingDelete(inquiry)}><Trash2 size={14}/></button></div></td></tr>)}</tbody></table></div> : <div className="wm-inquiries-empty"><span><MessageSquareText size={20}/></span><h3>{inquiries.length ? 'No inquiries match' : 'No inquiries to show'}</h3><p>{inquiries.length ? 'Try another search or status filter.' : 'Demo inquiry records have been removed from this session.'}</p></div>}
    {selected && <div className="wm-inquiry-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}><section className="wm-inquiry-modal" role="dialog" aria-modal="true" aria-labelledby="wm-inquiry-modal-title"><header><div><span>DEMO INQUIRY</span><h3 id="wm-inquiry-modal-title">Inquiry details</h3></div><button onClick={() => setSelected(null)} aria-label="Close details"><X size={19}/></button></header><div className="wm-inquiry-detail-customer"><strong>{selected.customerName}</strong><span>Interested in {selected.vehicle}</span></div><dl><div><dt><Mail size={14}/> Email</dt><dd><a href={`mailto:${selected.email}`}>{selected.email}</a></dd></div><div><dt><Phone size={14}/> Phone</dt><dd><a href={`tel:${selected.phone.replaceAll(' ', '')}`}>{selected.phone}</a></dd></div><div><dt>Inquiry date</dt><dd>{new Date(`${selected.date}T00:00:00`).toLocaleDateString()}</dd></div><div><dt>Status</dt><dd>{selected.status}</dd></div></dl><section className="wm-inquiry-message"><h4>Message</h4><p>{selected.message}</p></section><button className="wm-inquiry-modal-close" onClick={() => setSelected(null)}>Close</button></section></div>}
    {pendingDelete && <div className="wm-inquiry-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPendingDelete(null) }}><section className="wm-inquiry-confirm" role="dialog" aria-modal="true" aria-labelledby="wm-inquiry-delete-title"><h3 id="wm-inquiry-delete-title">Delete demo inquiry?</h3><p>Remove the sample inquiry from <strong>{pendingDelete.customerName}</strong> for this session?</p><div><button onClick={() => setPendingDelete(null)}>Cancel</button><button className="wm-inquiry-confirm-delete" onClick={deleteInquiry}>Delete inquiry</button></div></section></div>}
  </section>
}
