import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { rupees } from '../lib/money.js';
import { thumb } from '../lib/cloudinary.js';
import { Box } from '../components/Skeleton.jsx';
import { Badge, Button, EmptyState } from '../components/ui.jsx';

const LABEL = {
  awaiting_payment: ['Payment needed', 'warn'],
  confirmed: ['Confirmed', 'success'],
  packed: ['Packed', 'success'],
  shipped: ['On the way', 'success'],
  delivered: ['Delivered', 'success'],
  cancelled: ['Cancelled', 'danger'],
};

export default function Orders() {
  const [items, setItems] = useState(null);
  const nav = useNavigate();

  useEffect(() => { api('/api/orders').then(d => setItems(d.items)).catch(() => setItems([])); }, []);

  if (!items) return <div className="max-w-2xl mx-auto px-5 md:px-8 py-10 flex flex-col gap-3">{[0, 1, 2].map(i => <Box key={i} className="h-24" />)}</div>;

  if (!items.length) {
    return <EmptyState icon="📦" title="No orders yet"
      body="When you buy a saree it will show up here so you can follow it."
      action={<Button size="lg" onClick={() => nav('/sarees')}>Look at sarees</Button>} />;
  }

  return (
    <div className="max-w-2xl mx-auto px-5 md:px-8 py-6">
      <h1 className="mb-5">My orders</h1>
      <ul className="flex flex-col gap-3">
        {items.map(o => {
          const [label, tone] = LABEL[o.status] || ['', 'neutral'];
          return (
            <li key={o._id}>
              <Link to={`/orders/${o._id}`}
                className="flex gap-3 p-3 bg-raised rounded-[16px] border border-border hover:shadow-[var(--shadow-raise)] transition-shadow">
                <div className="flex -space-x-3 shrink-0">
                  {o.items.slice(0, 2).map(i => (
                    <img key={i.product} src={thumb(i.image)} alt="" width="56" height="75"
                      className="w-14 h-[75px] object-cover rounded-[6px] bg-sunk border-2 border-raised photo" />
                  ))}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm">{o.orderNo}</span>
                    <Badge tone={tone}>{label}</Badge>
                  </div>
                  <p className="text-[15px] line-clamp-1 mt-0.5">{o.items.map(i => i.title).join(', ')}</p>
                  <p className="text-sm text-muted mt-0.5 tabular-nums">
                    {rupees(o.totalPaise)} · {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
