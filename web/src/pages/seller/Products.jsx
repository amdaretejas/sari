import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { rupees } from '../../lib/money.js';
import { thumb } from '../../lib/cloudinary.js';
import { Button, Badge, EmptyState, ErrorNote } from '../../components/ui.jsx';
import PanelPage from '../../components/PanelPage.jsx';
import { Box } from '../../components/Skeleton.jsx';

export default function Products() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = () => api('/api/seller/products')
    .then(d => setItems(d.items))
    .catch(e => { setError(e.message); setItems([]); });
  useEffect(() => { load(); }, []);

  const remove = async id => {
    if (!confirm('Remove this saree from the website?')) return;
    try { await api(`/api/seller/products/${id}`, { method: 'DELETE' }); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <PanelPage
      title="My sarees"
      action={<Link to="/seller/new"><Button>Add a saree</Button></Link>}
    >
      {error && <div className="mb-4"><ErrorNote>{error}</ErrorNote></div>}

      {!items ? (
        <div className="flex flex-col gap-2">{[0, 1, 2].map(i => <Box key={i} className="h-20" />)}</div>
      ) : !items.length ? (
        <div className="bg-raised rounded-[16px] border border-border">
          <EmptyState icon="🥻" title="No sarees added yet"
            body="Add your first saree with clear photos of the pallu, border and fabric. That is what makes a buyer press Buy."
            action={<Link to="/seller/new"><Button size="lg">Add my first saree</Button></Link>} />
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {items.map(p => (
            <li key={p._id}
              className="bg-raised rounded-[14px] border border-border p-3 flex gap-3 items-start sm:items-center">
              <img src={thumb(p.images?.[0]?.url)} alt=""
                className="w-14 h-[70px] sm:w-12 sm:h-[60px] object-cover rounded-[8px] bg-sunk shrink-0" />

              <div className="min-w-0 flex-1">
                <Link to={`/seller/product/${p._id}`}
                  className="block text-[15px] leading-snug line-clamp-2 hover:text-accent">
                  {p.title}
                </Link>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[14px] text-muted">
                  <span className="font-semibold text-ink tabular-nums">{rupees(p.pricePaise)}</span>
                  <span className="tabular-nums">{p.stock} in stock</span>
                  <Badge tone={p.status === 'active' ? 'success' : 'neutral'}>
                    {p.status === 'active' ? 'On the website' : 'Draft'}
                  </Badge>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1 sm:gap-2 shrink-0">
                <Link to={`/seller/product/${p._id}`}
                  className="h-10 px-3 inline-flex items-center rounded-full text-[14px] text-accent hover:bg-accent-soft">
                  Edit
                </Link>
                <button onClick={() => remove(p._id)}
                  className="h-10 px-3 inline-flex items-center rounded-full text-[14px] text-muted hover:text-danger hover:bg-danger-soft">
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PanelPage>
  );
}
