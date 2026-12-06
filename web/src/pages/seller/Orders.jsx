import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { rupees } from '../../lib/money.js';
import { thumb } from '../../lib/cloudinary.js';
import { Badge, EmptyState, ErrorNote } from '../../components/ui.jsx';
import { Box } from '../../components/Skeleton.jsx';

const PAY = { pending: ['Not paid yet', 'neutral'], submitted: ['Payment being checked', 'warn'], verified: ['Paid', 'success'] };
const SHIP = { awaiting_payment: 'Waiting for payment', confirmed: 'Ready to pack', packed: 'Packed', shipped: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled' };

export default function Orders() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/seller/orders').then(d => setItems(d.items)).catch(e => { setError(e.message); setItems([]); });
  }, []);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!items) return <div className="flex flex-col gap-2">{[0, 1, 2].map(i => <Box key={i} className="h-24" />)}</div>;
  if (!items.length) return <EmptyState icon="📦" title="No orders yet" body="When a buyer orders one of your sarees it will appear here with their delivery details." />;

  return (
    <div>
      <h1 className="mb-5">Orders</h1>
      <p className="text-[15px] text-muted mb-4">
        Pack and hand over an order once it says <b>Paid</b>. Your money for it is shown as "You get".
      </p>
      <ul className="flex flex-col gap-3">
        {items.map(o => {
          const [payLabel, payTone] = PAY[o.paymentStatus] || ['', 'neutral'];
          return (
            <li key={o._id} className="bg-raised rounded-[16px] shadow-[var(--shadow-card)] p-4">
              <div className="flex items-center gap-3 flex-wrap mb-3">
                <span className="font-mono text-sm">{o.orderNo}</span>
                <Badge tone={payTone}>{payLabel}</Badge>
                <Badge>{SHIP[o.status]}</Badge>
                <span className="text-sm text-muted ml-auto">
                  {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>

              <ul className="flex flex-col gap-2">
                {o.items.map(i => (
                  <li key={i.product} className="flex items-center gap-3 text-[15px]">
                    <img src={thumb(i.image)} alt="" className="w-10 h-[53px] object-cover rounded-[4px] bg-sunk" />
                    <span className="flex-1 line-clamp-1">{i.title} {i.qty > 1 && `× ${i.qty}`}</span>
                    <span className="tabular-nums">{rupees(i.pricePaise * i.qty)}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-x-6 gap-y-1 mt-3 pt-3 border-t border-border text-[15px]">
                <span className="text-muted">Deliver to <b className="text-ink">{o.address.name}</b>, {o.address.city}, {o.address.state} {o.address.pincode}</span>
                {o.payout && (
                  <span className="ml-auto tabular-nums">
                    You get <b>{rupees(o.payout.netPaise)}</b>
                    <span className="text-muted"> (after {rupees(o.payout.commissionPaise)} commission)</span>
                    {o.payout.status === 'paid' && <Badge tone="success">Paid to you</Badge>}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
