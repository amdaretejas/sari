import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { rupees } from '../../lib/money.js';
import { Button, ErrorNote, EmptyState } from '../../components/ui.jsx';
import PanelPage from '../../components/PanelPage.jsx';
import { Box } from '../../components/Skeleton.jsx';

export default function Payouts() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = () => api('/api/admin/payouts')
    .then(d => setItems(d.items)).catch(e => { setError(e.message); setItems([]); });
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
  if (!items) return <div className="flex flex-col gap-2">{[0, 1].map(i => <Box key={i} className="h-28" />)}</div>;

  if (!items.length) {
    return (
      <PanelPage title="Payouts">
        <div className="bg-raised rounded-[16px] border border-border">
          <EmptyState icon="💸" title="Nothing to pay out" body="Every shop is paid up to date." />
        </div>
      </PanelPage>
    );
  }

  const total = items.reduce((s, r) => s + r.netPaise, 0);

  return (
    <PanelPage
      title="Payouts"
      hint={`You owe ${rupees(total)} across ${items.length} shop${items.length === 1 ? '' : 's'}. Pay by UPI, then mark it here.`}
    >
      <ul className="flex flex-col gap-3">
        {items.map(row => (
          <li key={row.shop._id} className="bg-raised rounded-[16px] border border-border p-4">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <div className="min-w-0 flex-1">
                <h2 className="text-[17px]">{row.shop.name}</h2>
                <p className="text-[14px] text-muted font-mono mt-1 break-all">
                  {row.shop.payout?.upiId || 'No UPI id on file'}
                  {row.shop.payout?.accountNumber && ` · ${row.shop.payout.accountNumber} / ${row.shop.payout.ifsc}`}
                </p>
                <p className="text-[14px] text-muted mt-1.5">
                  {row.orders.length} order{row.orders.length === 1 ? '' : 's'}: {row.orders.map(o => o.orderNo).join(', ')}
                </p>
              </div>

              <div className="flex items-end justify-between sm:block sm:text-right gap-4 shrink-0
                              border-t sm:border-0 border-border pt-3 sm:pt-0">
                <div>
                  <p className="text-[26px] font-semibold tracking-[-0.02em] tabular-nums">{rupees(row.netPaise)}</p>
                  <p className="text-[13px] text-muted tabular-nums">our commission {rupees(row.commissionPaise)}</p>
                </div>
                <Button size="sm" className="sm:mt-3" onClick={() => settle(row)}>Mark as paid</Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </PanelPage>
  );
}
