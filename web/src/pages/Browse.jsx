import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { ProductCardSkeleton } from '../components/Skeleton.jsx';
import { EmptyState, Button, Input, Select } from '../components/ui.jsx';

export default function Browse() {
  const [params, setParams] = useSearchParams();
  const [facets, setFacets] = useState({ fabrics: [], occasions: [], colours: [] });
  const [data, setData] = useState({ loading: true, items: [], total: 0, pages: 1 });
  const [search, setSearch] = useState(params.get('q') || '');

  useEffect(() => { api('/api/facets').then(setFacets).catch(() => {}); }, []);

  useEffect(() => {
    const ac = new AbortController();
    setData(d => ({ ...d, loading: true }));
    api(`/api/products?${params.toString()}`, { signal: ac.signal })
      .then(d => setData({ ...d, loading: false }))
      .catch(e => { if (e.status !== undefined) setData({ loading: false, items: [], total: 0, pages: 1 }); });
    return () => ac.abort();
  }, [params]);

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    next.delete('page');
    setParams(next);
  };

  const activeCount = ['fabric', 'occasion', 'colour', 'maxPrice', 'q'].filter(k => params.get(k)).length;

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8 md:py-12">
      <div className="flex items-end justify-between gap-6 mb-8">
        <div>
          <p className="eyebrow text-muted mb-3">
            {params.get('occasion') || params.get('fabric') || params.get('colour') || 'Everything we have'}
          </p>
          <h1 className="display text-[clamp(2rem,5.5vw,4rem)]">
            {params.get('q') ? <>Results for<br />&ldquo;{params.get('q')}&rdquo;</> : <>Every<br />saree</>}
          </h1>
        </div>
      </div>

      <form className="flex gap-2 mb-5" onSubmit={e => { e.preventDefault(); set('q', search.trim()); }}>
        <Input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search silk, cotton, red..." aria-label="Search sarees" type="search"
        />
        <Button type="submit" className="shrink-0">Search</Button>
      </form>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mb-6 -mx-4 px-4">
        <Chips label="Occasion" value={params.get('occasion')} options={facets.occasions} onPick={v => set('occasion', v)} />
        <Chips label="Fabric" value={params.get('fabric')} options={facets.fabrics} onPick={v => set('fabric', v)} />
        <Chips label="Colour" value={params.get('colour')} options={facets.colours} onPick={v => set('colour', v)} />
        <Select aria-label="Sort by" className="!w-auto !h-10 shrink-0 text-sm"
          value={params.get('sort') || 'new'} onChange={e => set('sort', e.target.value === 'new' ? '' : e.target.value)}>
          <option value="new">Newest first</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </Select>
        {activeCount > 0 && (
          <button onClick={() => setParams(new URLSearchParams())}
            className="shrink-0 h-10 px-4 rounded-full text-sm text-accent underline underline-offset-4">
            Clear all
          </button>
        )}
      </div>

      <div className="rule mb-4" />
      <p className="text-sm text-muted mb-7" aria-live="polite">
        {data.loading ? 'Loading sarees...' : `${data.total} saree${data.total === 1 ? '' : 's'}`}
      </p>

      {data.loading ? (
        <Grid>{Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}</Grid>
      ) : data.items.length ? (
        <>
          <Grid>{data.items.map((p, i) => <ProductCard key={p._id} product={p} priority={i < 4} index={i} />)}</Grid>
          {data.pages > 1 && (
            <div className="flex justify-center gap-3 mt-12">
              <Button variant="secondary" disabled={data.page <= 1}
                onClick={() => set('page', String(data.page - 1))}>Previous</Button>
              <span className="self-center text-sm text-muted tabular-nums">Page {data.page} of {data.pages}</span>
              <Button variant="secondary" disabled={data.page >= data.pages}
                onClick={() => set('page', String(data.page + 1))}>Next</Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState icon="🔍" title="Nothing matched" body="Try removing a filter or searching a different word."
          action={<Button variant="secondary" onClick={() => setParams(new URLSearchParams())}>Show all sarees</Button>} />
      )}
    </div>
  );
}

function Chips({ label, value, options, onPick }) {
  if (!options.length) return null;
  return (
    <select
      aria-label={label}
      value={value || ''}
      onChange={e => onPick(e.target.value)}
      className={`shrink-0 h-10 pl-4 pr-8 rounded-full text-sm border appearance-none
        ${value ? 'bg-ink text-white border-ink' : 'bg-raised border-border text-ink'}`}
    >
      <option value="">{label}</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

const Grid = ({ children }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10">{children}</div>
);
