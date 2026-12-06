import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { rupees } from '../../lib/money.js';
import { Box } from '../../components/Skeleton.jsx';
import { ErrorNote } from '../../components/ui.jsx';
import PanelPage from '../../components/PanelPage.jsx';

export default function Home() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api('/api/admin/summary').then(setS).catch(e => setError(e.message)); }, []);

  if (error) return <ErrorNote>{error}</ErrorNote>;

  return (
    <PanelPage title="Overview" hint="Anything outlined in red needs you today.">
      {!s ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map(i => <Box key={i} className="h-28" />)}
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
            <Tile to="/admin/orders?payment=submitted" label="Payments to check"
              value={s.awaitingPayment} urgent={s.awaitingPayment > 0} />
            <Tile to="/admin/shops?status=pending" label="Shops waiting for approval"
              value={s.shopsPending} urgent={s.shopsPending > 0} />
            <Tile to="/admin/orders" label="Orders today" value={s.ordersToday} />
            <Tile to="/admin/payouts" label="Owed to shops" value={rupees(s.payoutDuePaise)} />
          </div>

          <p className="mt-5 text-[15px] text-muted">
            Commission earned on orders not yet settled:{' '}
            <b className="text-ink tabular-nums">{rupees(s.commissionEarnedPaise)}</b>
          </p>
        </>
      )}
    </PanelPage>
  );
}

const Tile = ({ to, label, value, urgent }) => (
  <Link to={to}
    className={`block bg-raised rounded-[16px] p-5 transition-colors
      ${urgent ? 'border-2 border-accent' : 'border border-border hover:border-border-strong/50'}`}>
    <p className="text-[14px] text-muted leading-snug">{label}</p>
    <p className="text-[30px] font-semibold tracking-[-0.02em] tabular-nums mt-2">{value}</p>
  </Link>
);
