import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { rupees } from '../../lib/money.js';
import { Badge, Button, ErrorNote, EmptyState, Select } from '../../components/ui.jsx';
import PanelPage from '../../components/PanelPage.jsx';
import { Box } from '../../components/Skeleton.jsx';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'payment=submitted', label: 'Payment to check' },
  { key: 'payment=pending', label: 'Not paid' },
  { key: 'status=confirmed', label: 'Ready to pack' },
  { key: 'status=shipped', label: 'On the way' },
];
const NEXT_STATUS = ['confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
const PAY_TONE = { verified: 'success', submitted: 'warn', rejected: 'danger', pending: 'neutral' };
const PAY_LABEL = { verified: 'Paid', submitted: 'Check payment', rejected: 'Payment rejected', pending: 'Not paid' };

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
    <PanelPage title="Orders and payments">
      <div className="flex gap-2 mb-5 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setParams(new URLSearchParams(f.key))}
            className={`h-10 px-4 rounded-full text-[14px] whitespace-nowrap shrink-0 transition-colors
              ${query === f.key ? 'bg-ink text-white' : 'bg-raised border border-border hover:border-border-strong/50'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {error && <div className="mb-4"><ErrorNote>{error}</ErrorNote></div>}

      {!items ? (
        <div className="flex flex-col gap-2">{[0, 1].map(i => <Box key={i} className="h-36" />)}</div>
      ) : !items.length ? (
        <div className="bg-raised rounded-[16px] border border-border">
          <EmptyState icon="📭" title="Nothing here" />
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map(o => (
            <li key={o._id} className="bg-raised rounded-[16px] border border-border overflow-hidden">
              <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-b border-border">
                <span className="font-mono text-[14px]">{o.orderNo}</span>
                <Badge tone={PAY_TONE[o.payment.status]}>{PAY_LABEL[o.payment.status]}</Badge>
                <span className="font-semibold tabular-nums ml-auto text-[17px]">{rupees(o.totalPaise)}</span>
              </div>

              <div className="px-4 py-3 text-[15px]">
                <p>{o.address.name} · <a href={`tel:${o.address.phone}`} className="text-accent">{o.address.phone}</a></p>
                <p className="text-muted text-[14px] mt-0.5">
                  {o.address.line1}, {o.address.city}, {o.address.state} {o.address.pincode}
                </p>
                <p className="text-muted text-[14px] mt-0.5 break-all">{o.user?.email}</p>
                <p className="text-[14px] mt-2">{o.items.map(i => `${i.title} × ${i.qty}`).join(' · ')}</p>
              </div>

              {o.payment.status === 'submitted' && (
                <div className="mx-4 mb-3 p-3 bg-gold-soft rounded-[12px]">
                  <p className="text-[15px] text-gold-ink">
                    Buyer says they paid. Reference <b className="font-mono">{o.payment.utr}</b>.
                    Check your bank before approving.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Button size="sm" onClick={() => call(`/api/admin/orders/${o._id}/verify`, { approve: true })}>
                      I found this payment
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => {
                      const note = prompt('What should we tell the buyer?', 'We could not find this payment in our account.');
                      if (note !== null) call(`/api/admin/orders/${o._id}/verify`, { approve: false, note });
                    }}>Not found</Button>
                  </div>
                </div>
              )}

              <div className="px-4 py-3 bg-sunk flex flex-col sm:flex-row sm:items-center gap-3">
                {o.payouts?.length > 0 && (
                  <p className="text-[13px] text-muted">
                    {o.payouts.map(p => `${p.shop?.name || 'Shop'} ${rupees(p.netPaise)}`).join(' · ')}
                    {' · our cut '}{rupees(o.payouts.reduce((s, p) => s + p.commissionPaise, 0))}
                  </p>
                )}
                <label className="sm:ml-auto flex items-center gap-2 text-[14px] text-muted shrink-0">
                  Status
                  <Select value={o.status} className="!w-auto !h-10 text-[14px]"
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
    </PanelPage>
  );
}
