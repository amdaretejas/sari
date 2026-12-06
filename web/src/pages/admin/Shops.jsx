import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { Badge, Button, ErrorNote, Input, EmptyState } from '../../components/ui.jsx';
import PanelPage from '../../components/PanelPage.jsx';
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
    <PanelPage title="Shops">
      <div className="flex gap-2 mb-5 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
        {['', 'pending', 'approved', 'suspended'].map(s => (
          <button key={s} onClick={() => setParams(s ? { status: s } : {})}
            className={`h-10 px-4 rounded-full text-[14px] whitespace-nowrap shrink-0 transition-colors
              ${status === s ? 'bg-ink text-white' : 'bg-raised border border-border hover:border-border-strong/50'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {error && <div className="mb-4"><ErrorNote>{error}</ErrorNote></div>}
      {!items ? <div className="flex flex-col gap-2">{[0, 1].map(i => <Box key={i} className="h-28" />)}</div>
        : !items.length ? <div className="bg-raised rounded-[16px] border border-border"><EmptyState icon="🏪" title="No shops here" /></div>
        : (
          <ul className="flex flex-col gap-3">
            {items.map(s => <ShopRow key={s._id} shop={s} act={act} />)}
          </ul>
        )}
    </PanelPage>
  );
}

function ShopRow({ shop: s, act }) {
  const [pct, setPct] = useState(s.commissionPct);
  const tone = { approved: 'success', pending: 'warn', suspended: 'danger' }[s.status];

  return (
    <li className="bg-raised rounded-[16px] border border-border p-4">
      <div className="flex flex-col lg:flex-row lg:items-start gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-[17px]">{s.name}</h2>
            <Badge tone={tone}>{s.status}</Badge>
          </div>
          <p className="text-[14px] text-muted mt-1 break-words">
            {[s.city, s.state].filter(Boolean).join(', ')} · <a href={`tel:${s.phone}`} className="text-accent">{s.phone}</a> · {s.owner?.email}
          </p>
          {s.about && <p className="text-[15px] mt-2 max-w-[60ch] leading-relaxed">{s.about}</p>}
          <p className="text-[13px] text-muted mt-2 font-mono break-all">
            Pay to: {s.payout?.upiId || '—'}
            {s.payout?.accountNumber && ` · ${s.payout.accountNumber} / ${s.payout.ifsc}`}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 lg:items-end border-t lg:border-0 border-border pt-3 lg:pt-0">
          <label className="flex items-center gap-2 text-[14px]">
            Commission
            <Input value={pct} onChange={e => setPct(e.target.value)} type="number" min="0" max="50"
              className="!w-20 !h-10 text-center tabular-nums" />%
          </label>
          <div className="flex flex-wrap gap-2">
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
