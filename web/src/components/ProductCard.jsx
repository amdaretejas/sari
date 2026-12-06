import { Link } from 'react-router-dom';
import { card, tiny } from '../lib/cloudinary.js';
import { rupees, discountPct } from '../lib/money.js';

export default function ProductCard({ product: p, priority }) {
  const off = discountPct(p.mrpPaise, p.pricePaise);
  const img = p.images?.[0]?.url;

  return (
    <Link to={`/saree/${p._id}`} className="group block">
      <div className="relative aspect-[3/4] rounded-[18px] overflow-hidden bg-sunk">
        {img && (
          <img
            src={card(img)}
            alt={p.title}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            width="600" height="800"
            style={{ backgroundImage: `url(${tiny(img)})`, backgroundSize: 'cover' }}
            className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.04]"
          />
        )}
        {off >= 5 && (
          <span className="absolute top-2.5 left-2.5 px-2 py-1 rounded-full bg-raised/95 text-accent text-xs font-semibold">
            {off}% off
          </span>
        )}
        {p.stock <= 2 && p.stock > 0 && (
          <span className="absolute bottom-2.5 left-2.5 px-2 py-1 rounded-full bg-ink/80 text-white text-xs">
            Only {p.stock} left
          </span>
        )}
      </div>

      <h3 className="mt-3 text-[15px] leading-snug line-clamp-2 group-hover:text-accent transition-colors">
        {p.title}
      </h3>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="font-semibold tabular-nums">{rupees(p.pricePaise)}</span>
        {off > 0 && <span className="text-sm text-muted line-through tabular-nums">{rupees(p.mrpPaise)}</span>}
      </div>
      {p.fabric && <p className="text-sm text-muted mt-0.5">{p.fabric}</p>}
    </Link>
  );
}
