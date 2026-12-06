import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { rupees } from '../../lib/money.js';
import { thumb } from '../../lib/cloudinary.js';
import { Button, Badge, EmptyState, ErrorNote } from '../../components/ui.jsx';
import { Box } from '../../components/Skeleton.jsx';

export default function Products() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = () => api('/api/seller/products').then(d => setItems(d.items)).catch(e => { setError(e.message); setItems([]); });
  useEffect(() => { load(); }, []);

  const remove = async id => {
    if (!confirm('Remove this saree from the website?')) return;
    try { await api(`/api/seller/products/${id}`, { method: 'DELETE' }); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-5">
        <h1>My sarees</h1>
        <Link to="/seller/new"><Button>Add a saree</Button></Link>
      </div>

      {error && <div className="mb-4"><ErrorNote>{error}</ErrorNote></div>}

      {!items ? (
        <div className="flex flex-col gap-2">{[0, 1, 2].map(i => <Box key={i} className="h-20" />)}</div>
      ) : !items.length ? (
        <EmptyState icon="🥻" title="No sarees added yet"
          body="Add your first saree with good photos of the pallu, border and fabric. That is what makes buyers press Buy."
          action={<Link to="/seller/new"><Button size="lg">Add my first saree</Button></Link>} />
      ) : (
        <div className="bg-raised rounded-[16px] shadow-[var(--shadow-card)] overflow-hidden">
          <table className="w-full text-[15px]">
            <thead className="bg-sunk text-left text-[13px] text-muted">
              <tr>
                <th className="px-4 py-2 font-medium">Saree</th>
                <th className="px-4 py-2 font-medium">Price</th>
                <th className="px-4 py-2 font-medium">Stock</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {items.map(p => (
                <tr key={p._id} className="border-t border-border">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={thumb(p.images?.[0]?.url)} alt="" className="w-10 h-[53px] object-cover rounded-[4px] bg-sunk" />
                      <Link to={`/seller/product/${p._id}`} className="hover:text-accent line-clamp-2">{p.title}</Link>
                    </div>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{rupees(p.pricePaise)}</td>
                  <td className="px-4 py-3 tabular-nums">{p.stock}</td>
                  <td className="px-4 py-3">
                    <Badge tone={p.status === 'active' ? 'success' : 'neutral'}>
                      {p.status === 'active' ? 'On the website' : 'Draft'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Link to={`/seller/product/${p._id}`} className="text-accent underline underline-offset-4 mr-4">Edit</Link>
                    <button onClick={() => remove(p._id)} className="text-muted hover:text-danger underline underline-offset-4">Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
