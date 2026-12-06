import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { rupees } from '../lib/money.js';
import { thumb } from '../lib/cloudinary.js';
import PayPanel from '../components/PayPanel.jsx';
import { Box } from '../components/Skeleton.jsx';
import { Badge, Button, ErrorNote } from '../components/ui.jsx';

const STEPS = [
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'packed', label: 'Packed' },
  { key: 'shipped', label: 'On the way' },
  { key: 'delivered', label: 'Delivered' },
];

export default function OrderDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/api/orders/${id}`).then(setData).catch(e => setError(e.message));
  }, [id]);

  if (error) return <div className="max-w-2xl mx-auto px-5 md:px-8 py-10"><ErrorNote>{error}</ErrorNote></div>;
  if (!data) return <div className="max-w-2xl mx-auto px-5 md:px-8 py-10"><Box className="h-64" /></div>;

  const { order, upi } = data;
  const needsPayment = order.payment.method === 'upi' && ['pending', 'submitted'].includes(order.payment.status);
  const rejected = order.payment.status === 'rejected';
  const stepIndex = STEPS.findIndex(s => s.key === order.status);

  return (
    <div className="max-w-2xl mx-auto px-5 md:px-8 py-6 pb-12">
      <div className="flex items-center justify-between gap-3 mb-1">
        <h1>Order {order.orderNo}</h1>
        {order.status === 'cancelled' && <Badge tone="danger">Cancelled</Badge>}
      </div>
      <p className="text-muted text-sm mb-6">
        Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>

      {order.payment.status === 'pending' && (
        <p className="mb-5 text-[15px] bg-success-soft text-success-ink rounded-[10px] px-4 py-3">
          Your saree is reserved. Complete the payment below to confirm it.
        </p>
      )}

      {needsPayment && (
        <div className="mb-6">
          <PayPanel order={order} upi={upi} onUpdated={o => setData(d => ({ ...d, order: o }))} />
        </div>
      )}

      {rejected && (
        <div className="mb-6">
          <ErrorNote>
            We could not find your payment{order.payment.note ? `: ${order.payment.note}` : ''}.
            If you have already paid, please call us with your reference number.
          </ErrorNote>
        </div>
      )}

      {!needsPayment && !rejected && order.status !== 'cancelled' && (
        <ol className="flex items-center mb-6" aria-label="Delivery progress">
          {STEPS.map((s, i) => (
            <li key={s.key} className="flex-1 flex flex-col items-center relative">
              {i > 0 && <span aria-hidden className={`absolute right-1/2 top-3 w-full h-0.5 ${i <= stepIndex ? 'bg-success' : 'bg-border'}`} />}
              <span aria-hidden className={`relative w-6 h-6 rounded-full grid place-items-center text-xs text-white
                ${i <= stepIndex ? 'bg-success' : 'bg-border'}`}>{i <= stepIndex ? '✓' : ''}</span>
              <span className={`mt-1.5 text-xs text-center ${i <= stepIndex ? 'text-ink' : 'text-muted'}`}>{s.label}</span>
            </li>
          ))}
        </ol>
      )}

      <section className="bg-raised rounded-[16px] border border-border p-5">
        <h2 className="mb-3">Your sarees</h2>
        <ul className="flex flex-col gap-3">
          {order.items.map(i => (
            <li key={i.product} className="flex gap-3">
              <img src={thumb(i.image)} alt="" width="56" height="75"
                className="w-14 h-[75px] object-cover rounded-[6px] bg-sunk photo" />
              <div className="flex-1 min-w-0">
                <Link to={`/saree/${i.product}`} className="text-[15px] line-clamp-2 hover:text-accent">{i.title}</Link>
                <p className="text-sm text-muted">Quantity {i.qty}</p>
              </div>
              <span className="tabular-nums text-[15px]">{rupees(i.pricePaise * i.qty)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 pt-4 border-t border-border text-[15px]">
          <div className="flex justify-between py-0.5"><dt className="text-muted">Sarees</dt><dd className="tabular-nums">{rupees(order.subtotalPaise)}</dd></div>
          <div className="flex justify-between py-0.5"><dt className="text-muted">Delivery</dt><dd className="tabular-nums">{order.shippingPaise ? rupees(order.shippingPaise) : 'Free'}</dd></div>
          <div className="flex justify-between font-bold text-[18px] mt-2"><dt>Total</dt><dd className="tabular-nums">{rupees(order.totalPaise)}</dd></div>
        </dl>
      </section>

      <section className="bg-raised rounded-[16px] border border-border p-5 mt-4">
        <h2 className="mb-2">Delivery address</h2>
        <address className="not-italic text-[15px] leading-relaxed text-muted">
          <span className="text-ink">{order.address.name}</span><br />
          {order.address.line1}{order.address.line2 && <>, {order.address.line2}</>}<br />
          {order.address.city}, {order.address.state} {order.address.pincode}<br />
          {order.address.phone}
        </address>
      </section>

      {['awaiting_payment', 'confirmed'].includes(order.status) && (
        <div className="mt-5 text-center">
          <Button variant="ghost" onClick={async () => {
            if (!confirm('Cancel this order? Your saree will be released for someone else to buy.')) return;
            try {
              const { order: o } = await api(`/api/orders/${order._id}/cancel`, { method: 'POST' });
              setData(d => ({ ...d, order: o }));
            } catch (e) { setError(e.message); }
          }}>Cancel this order</Button>
        </div>
      )}
    </div>
  );
}
