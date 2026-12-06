import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { Badge, Button, ErrorNote, Input, EmptyState } from '../../components/ui.jsx';
import { Box } from '../../components/Skeleton.jsx';

export default function Shops() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = () => api(`/api/admin/shops${status ? `?status=${status}` : ''}`)
    .then(d => setItems(d.items)).catch(e => { setError(e.message); setItems([]); });
  useEffect(() => { setItems(null); load(); }, [status]);

  const act = async (id, next, extra = {}) => {
    try { await api(`/api/admin/shops/${id}/status`, { method: 'POST', body: { status: next, ...extra } }); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <div>
      <h1 className="mb-4">Shops</h1>
      <div className="flex gap-2 mb-5">
        {['', 'pending', 'approved', 'suspended'].map(s => (
          <button key={s} onClick={() => setParams(s ? { status: s } : {})}
            className={`h-9 px-4 rounded-full text-sm ${status === s ? 'bg-ink text-white' : 'bg-raised border border-border'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {error && <div className="mb-4"><ErrorNote>{error}</ErrorNote></div>}
      {!items ? <div className="flex flex-col gap-2">{[0, 1].map(i => <Box key={i} className="h-28" />)}</div>
        : !items.length ? <EmptyState icon="🏪" title="No shops here" />
        : (
          <ul className="flex flex-col gap-3">
            {items.map(s => <ShopRow key={s._id} shop={s} act={act} />)}
          </ul>
        )}
    </div>
  );
}

function ShopRow({ shop: s, act }) {
  const [pct, setPct] = useState(s.commissionPct);
  const tone = { approved: 'success', pending: 'warn', suspended: 'danger' }[s.status];

  return (
    <li className="bg-raised rounded-[16px] shadow-[var(--shadow-card)] p-4">
      <div className="flex items-start gap-3 flex-wrap">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-[18px]">{s.name}</h2>
            <Badge tone={tone}>{s.status}</Badge>
          </div>
          <p className="text-[15px] text-muted mt-0.5">
            {[s.city, s.state].filter(Boolean).join(', ')} · {s.phone} · {s.owner?.email}
          </p>
          {s.about && <p className="text-[15px] mt-2 max-w-[60ch]">{s.about}</p>}
          <p className="text-sm text-muted mt-2 font-mono">
            Pay to: {s.payout?.upiId || '—'}
            {s.payout?.accountNumber && ` · ${s.payout.accountNumber} / ${s.payout.ifsc}`}
          </p>
        </div>

        <div className="flex flex-col gap-2 items-end">
          <label className="flex items-center gap-2 text-sm">
            Commission
            <Input value={pct} onChange={e => setPct(e.target.value)} type="number" min="0" max="50"
              className="!w-20 !h-9 text-center tabular-nums" />%
          </label>
          <div className="flex gap-2">
            {s.status !== 'approved' && <Button size="sm" onClick={() => act(s._id, 'approved', { commissionPct: Number(pct) })}>Approve</Button>}
            {s.status === 'approved' && (
              <>
                <Button size="sm" variant="secondary" onClick={() => act(s._id, 'approved', { commissionPct: Number(pct) })}>Save commission</Button>
                <Button size="sm" variant="danger" onClick={() => {
                  const note = prompt('Why are you suspending this shop? The owner will see this.');
                  if (note !== null) act(s._id, 'suspended', { note });
                }}>Suspend</Button>
              </>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
