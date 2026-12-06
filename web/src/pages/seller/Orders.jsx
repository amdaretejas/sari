import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { rupees } from '../../lib/money.js';
import { thumb } from '../../lib/cloudinary.js';
import { Badge, EmptyState, ErrorNote } from '../../components/ui.jsx';
import PanelPage from '../../components/PanelPage.jsx';
import { Box } from '../../components/Skeleton.jsx';

const PAY = {
  pending: ['Not paid yet', 'neutral'],
  submitted: ['Payment being checked', 'warn'],
  verified: ['Paid', 'success'],
};
const SHIP = {
  awaiting_payment: 'Waiting for payment', confirmed: 'Ready to pack', packed: 'Packed',
  shipped: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled',
};

export default function Orders() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/seller/orders').then(d => setItems(d.items)).catch(e => { setError(e.message); setItems([]); });
  }, []);

  if (error) return <ErrorNote>{error}</ErrorNote>;

  return (
    <PanelPage title="Orders" hint="Pack and hand over an order once it says Paid. Your share is shown as “You get”.">
      {!items ? (
        <div className="flex flex-col gap-2">{[0, 1, 2].map(i => <Box key={i} className="h-28" />)}</div>
      ) : !items.length ? (
        <div className="bg-raised rounded-[16px] border border-border">
          <EmptyState icon="📦" title="No orders yet"
            body="When a buyer orders one of your sarees it appears here with their delivery details." />
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map(o => {
            const [payLabel, payTone] = PAY[o.paymentStatus] || ['', 'neutral'];
            return (
              <li key={o._id} className="bg-raised rounded-[16px] border border-border overflow-hidden">
                <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-b border-border">
                  <span className="font-mono text-[14px]">{o.orderNo}</span>
                  <Badge tone={payTone}>{payLabel}</Badge>
                  <Badge>{SHIP[o.status]}</Badge>
                  <span className="text-[13px] text-muted w-full sm:w-auto sm:ml-auto">
                    {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>

                <ul className="px-4 py-3 flex flex-col gap-2.5">
                  {o.items.map(i => (
                    <li key={i.product} className="flex items-center gap-3 text-[15px]">
                      <img src={thumb(i.image)} alt="" className="w-10 h-[50px] object-cover rounded-[6px] bg-sunk shrink-0" />
                      <span className="flex-1 line-clamp-2">{i.title}{i.qty > 1 && ` × ${i.qty}`}</span>
                      <span className="tabular-nums shrink-0">{rupees(i.pricePaise * i.qty)}</span>
                    </li>
                  ))}
                </ul>

                <div className="px-4 py-3 bg-sunk flex flex-col sm:flex-row sm:items-center gap-x-6 gap-y-2 text-[14px]">
                  <span className="text-muted">
                    Deliver to <b className="text-ink font-medium">{o.address.name}</b>, {o.address.city},{' '}
                    {o.address.state} {o.address.pincode}
                  </span>
                  {o.payout && (
                    <span className="sm:ml-auto tabular-nums whitespace-nowrap">
                      You get <b className="text-[16px]">{rupees(o.payout.netPaise)}</b>
                      <span className="text-muted"> · commission {rupees(o.payout.commissionPaise)}</span>
                      {o.payout.status === 'paid' && <span className="ml-2"><Badge tone="success">Paid to you</Badge></span>}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </PanelPage>
  );
}
