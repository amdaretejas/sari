import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { rupees } from '../../lib/money.js';
import { Badge, Button, ErrorNote, EmptyState, Select } from '../../components/ui.jsx';
import { Box } from '../../components/Skeleton.jsx';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'payment=submitted', label: 'Payment to check' },
  { key: 'payment=pending', label: 'Not paid' },
  { key: 'status=confirmed', label: 'Ready to pack' },
  { key: 'status=shipped', label: 'On the way' },
];

const NEXT_STATUS = ['confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = () => api(`/api/admin/orders${query ? `?${query}` : ''}`)
    .then(d => setItems(d.items)).catch(e => { setError(e.message); setItems([]); });
  useEffect(() => { setItems(null); load(); }, [query]);

  const call = async (path, body) => {
    try { await api(path, { method: 'POST', body }); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <div>
      <h1 className="mb-4">Orders and payments</h1>
      <div className="flex gap-2 mb-5 overflow-x-auto no-scrollbar">
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setParams(new URLSearchParams(f.key))}
            className={`h-9 px-4 rounded-full text-sm whitespace-nowrap
              ${query === f.key ? 'bg-ink text-white' : 'bg-raised border border-border'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {error && <div className="mb-4"><ErrorNote>{error}</ErrorNote></div>}
      {!items ? <div className="flex flex-col gap-2">{[0, 1].map(i => <Box key={i} className="h-32" />)}</div>
        : !items.length ? <EmptyState icon="📭" title="Nothing here" />
        : (
          <ul className="flex flex-col gap-3">
            {items.map(o => (
              <li key={o._id} className="bg-raised rounded-[16px] shadow-[var(--shadow-card)] p-4">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className="font-mono text-sm">{o.orderNo}</span>
                  <Badge tone={{ verified: 'success', submitted: 'warn', rejected: 'danger', pending: 'neutral' }[o.payment.status]}>
                    {{ verified: 'Paid', submitted: 'Check payment', rejected: 'Payment rejected', pending: 'Not paid' }[o.payment.status]}
                  </Badge>
                  <span className="font-bold tabular-nums ml-auto">{rupees(o.totalPaise)}</span>
                </div>

                <p className="text-[15px]">
                  {o.address.name} · {o.address.phone} · {o.address.city}, {o.address.state} {o.address.pincode}
                </p>
                <p className="text-sm text-muted">{o.user?.email}</p>
                <p className="text-[15px] mt-1 text-muted">{o.items.map(i => `${i.title} × ${i.qty}`).join(' · ')}</p>

                {o.payment.status === 'submitted' && (
                  <div className="mt-3 p-3 bg-sunk rounded-[10px] flex items-center gap-3 flex-wrap">
                    <span className="text-[15px]">
                      Buyer says they paid. Reference: <b className="font-mono">{o.payment.utr}</b>
                    </span>
                    <span className="flex gap-2 ml-auto">
                      <Button size="sm" onClick={() => call(`/api/admin/orders/${o._id}/verify`, { approve: true })}>
                        I found this payment
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => {
                        const note = prompt('What should we tell the buyer?', 'We could not find this payment in our account.');
                        if (note !== null) call(`/api/admin/orders/${o._id}/verify`, { approve: false, note });
                      }}>Not found</Button>
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border flex-wrap">
                  {o.payouts?.length > 0 && (
                    <span className="text-sm text-muted">
                      Shops: {o.payouts.map(p => `${p.shop?.name || 'Shop'} ${rupees(p.netPaise)}`).join(' · ')}
                      {' '}· our cut {rupees(o.payouts.reduce((s, p) => s + p.commissionPaise, 0))}
                    </span>
                  )}
                  <label className="ml-auto flex items-center gap-2 text-sm">
                    Status
                    <Select value={o.status} className="!w-auto !h-9 text-sm"
                      onChange={e => call(`/api/admin/orders/${o._id}/status`, { status: e.target.value })}>
                      <option value="awaiting_payment" disabled>awaiting payment</option>
                      {NEXT_STATUS.map(s => <option key={s} value={s}>{s}</option>)}
                    </Select>
                  </label>
                </div>
              </li>
            ))}
          </ul>
        )}
    </div>
  );
}
