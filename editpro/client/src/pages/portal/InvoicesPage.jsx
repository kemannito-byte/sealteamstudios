import { useState, useEffect } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { FileText, DollarSign, Clock, AlertCircle } from 'lucide-react'

export default function InvoicesPage({ admin }) {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [newInv, setNewInv] = useState(null)
  const [form, setForm] = useState({ client: '', description: '', amount: '', dueDate: '', taxRate: 0 })

  const fetch = () => {
    axios.get('/api/invoices').then(r => setInvoices(r.data || [])).catch(console.error).finally(() => setLoading(false))
  }
  useEffect(() => { fetch() }, [])

  const filtered = filter === 'all' ? invoices : invoices.filter(i => i.status === filter)

  const totalUnpaid = invoices.filter(i => ['sent', 'overdue'].includes(i.status)).reduce((s, i) => s + (i.total || 0), 0)
  const totalPaid = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + (i.total || 0), 0)

  const markPaid = async (id) => {
    try {
      await axios.post(`/api/invoices/${id}/pay`)
      toast.success('Marked as paid')
      fetch()
    } catch { toast.error('Failed') }
  }

  return (
    <div style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem' }}>Invoices</h2>
          <p style={{ fontSize: '13px', color: 'var(--mid)', marginTop: 2 }}>{invoices.length} total</p>
        </div>
        {admin && (
          <button onClick={() => setNewInv(true)} className="btn btn-primary">+ New Invoice</button>
        )}
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { icon: DollarSign, label: 'Total Paid', val: `$${totalPaid.toFixed(2)}`, color: 'var(--success)' },
          { icon: Clock, label: 'Outstanding', val: `$${totalUnpaid.toFixed(2)}`, color: totalUnpaid > 0 ? 'var(--warning)' : 'var(--success)' },
          { icon: AlertCircle, label: 'Overdue', val: invoices.filter(i => i.status === 'overdue').length, color: 'var(--danger)' },
          { icon: FileText, label: 'Total Invoices', val: invoices.length, color: 'var(--gold)' },
        ].map(({ icon: Icon, label, val, color }) => (
          <div key={label} className="card" style={{ padding: '1.25rem', display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ width: 38, height: 38, background: `${color}18`, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={18} color={color} />
            </div>
            <div>
              <p style={{ fontSize: '11px', color: 'var(--mid)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: 'var(--ink)', lineHeight: 1 }}>{val}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['all', 'draft', 'sent', 'paid', 'overdue'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`badge ${s !== 'all' ? `badge-${s}` : 'badge-draft'}`}
            style={{ cursor: 'pointer', border: filter === s ? '2px solid currentColor' : '2px solid transparent', padding: '6px 14px', fontSize: '12px', textTransform: 'capitalize' }}>
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div>{[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 52, marginBottom: 6, borderRadius: 8 }} />)}</div>
      ) : (
        <div className="card" style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--cream)' }}>
                {['Invoice', 'Project', ...(admin ? ['Client'] : []), 'Amount', 'Due Date', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--mid)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={9} style={{ padding: '3rem', textAlign: 'center', color: 'var(--mid)' }}>No invoices found</td></tr>
              ) : filtered.map(inv => (
                <tr key={inv._id} style={{ borderBottom: '1px solid var(--cream)', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--paper)'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}>
                  <td style={{ padding: '14px 16px', fontWeight: 500 }}>{inv.invoiceNumber}</td>
                  <td style={{ padding: '14px 16px', color: 'var(--mid)' }}>{inv.project?.title || '—'}</td>
                  {admin && <td style={{ padding: '14px 16px' }}>{inv.client?.name}</td>}
                  <td style={{ padding: '14px 16px', fontWeight: 500 }}>${inv.total?.toFixed(2)}</td>
                  <td style={{ padding: '14px 16px', color: new Date(inv.dueDate) < new Date() && inv.status !== 'paid' ? 'var(--danger)' : 'var(--mid)' }}>
                    {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : '—'}
                  </td>
                  <td style={{ padding: '14px 16px' }}><span className={`badge badge-${inv.status}`}>{inv.status}</span></td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {inv.status !== 'paid' && !admin && (
                        <button onClick={() => markPaid(inv._id)} className="btn btn-sm btn-primary">Pay Now</button>
                      )}
                      {admin && inv.status !== 'paid' && (
                        <button onClick={() => markPaid(inv._id)} className="btn btn-sm btn-secondary">Mark Paid</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
