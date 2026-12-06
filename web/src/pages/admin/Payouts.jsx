import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { rupees } from '../../lib/money.js';
import { Button, ErrorNote, EmptyState } from '../../components/ui.jsx';
import { Box } from '../../components/Skeleton.jsx';

export default function Payouts() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = () => api('/api/admin/payouts').then(d => setItems(d.items)).catch(e => { setError(e.message); setItems([]); });
  useEffect(() => { load(); }, []);

  const settle = async row => {
    const reference = prompt(
      `Mark ${rupees(row.netPaise)} as paid to ${row.shop.name}?\n\nPay them first, then type the UPI reference here.`,
    );
    if (reference === null) return;
    try { await api(`/api/admin/payouts/${row.shop._id}/settle`, { method: 'POST', body: { reference } }); load(); }
    catch (e) { setError(e.message); }
  };

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!items) return <div className="flex flex-col gap-2">{[0, 1].map(i => <Box key={i} className="h-24" />)}</div>;
  if (!items.length) return <EmptyState icon="💸" title="Nothing to pay out" body="Shops are paid up to date." />;

  const total = items.reduce((s, r) => s + r.netPaise, 0);

  return (
    <div>
      <h1 className="mb-1">Payouts</h1>
      <p className="text-muted mb-5">
        You owe <b className="text-ink tabular-nums">{rupees(total)}</b> across {items.length} shop{items.length === 1 ? '' : 's'}.
        Pay them by UPI, then mark it here.
      </p>

      <ul className="flex flex-col gap-3">
        {items.map(row => (
          <li key={row.shop._id} className="bg-raised rounded-[16px] shadow-[var(--shadow-card)] p-4">
            <div className="flex items-start gap-4 flex-wrap">
              <div className="min-w-0 flex-1">
                <h2 className="text-[18px]">{row.shop.name}</h2>
                <p className="text-sm text-muted font-mono mt-0.5">
                  {row.shop.payout?.upiId || 'No UPI ID on file'}
                  {row.shop.payout?.accountNumber && ` · ${row.shop.payout.accountNumber} / ${row.shop.payout.ifsc}`}
                </p>
                <p className="text-sm text-muted mt-1">
                  {row.orders.length} order{row.orders.length === 1 ? '' : 's'}: {row.orders.map(o => o.orderNo).join(', ')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[24px] font-bold tabular-nums">{rupees(row.netPaise)}</p>
                <p className="text-sm text-muted tabular-nums">our commission {rupees(row.commissionPaise)}</p>
                <Button size="sm" className="mt-2" onClick={() => settle(row)}>Mark as paid</Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
