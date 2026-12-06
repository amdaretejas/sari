import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { rupees } from '../../lib/money.js';
import { Box } from '../../components/Skeleton.jsx';
import { ErrorNote } from '../../components/ui.jsx';

export default function Home() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api('/api/admin/summary').then(setS).catch(e => setError(e.message)); }, []);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!s) return <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{[0, 1, 2, 3].map(i => <Box key={i} className="h-28" />)}</div>;

  return (
    <div>
      <h1 className="mb-5">Overview</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Tile to="/admin/orders?payment=submitted" label="Payments to check" value={s.awaitingPayment} urgent={s.awaitingPayment > 0} />
        <Tile to="/admin/shops?status=pending" label="Shops waiting for approval" value={s.shopsPending} urgent={s.shopsPending > 0} />
        <Tile to="/admin/orders" label="Orders today" value={s.ordersToday} />
        <Tile to="/admin/payouts" label="Owed to shops" value={rupees(s.payoutDuePaise)} />
      </div>
      <p className="mt-5 text-[15px] text-muted">
        Commission earned on unsettled orders: <b className="text-ink tabular-nums">{rupees(s.commissionEarnedPaise)}</b>
      </p>
    </div>
  );
}

const Tile = ({ to, label, value, urgent }) => (
  <Link to={to} className={`block bg-raised rounded-[16px] shadow-[var(--shadow-card)] p-5 hover:shadow-[var(--shadow-raise)] transition-shadow
                            ${urgent ? 'ring-2 ring-accent' : ''}`}>
    <p className="text-[15px] text-muted">{label}</p>
    <p className="text-[28px] font-bold tabular-nums mt-1">{value}</p>
  </Link>
);
