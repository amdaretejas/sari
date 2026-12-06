import { useState } from 'react';
import { Link } from 'react-router-dom';
import { card, tiny } from '../lib/cloudinary.js';
import { rupees, discountPct } from '../lib/money.js';

/** Photograph, name, price. The second photograph appears on hover, and never
 *  hides anything a touch user needs. */
export default function ProductCard({ product: p, priority }) {
  const [hover, setHover] = useState(false);
  const off = discountPct(p.mrpPaise, p.pricePaise);
  const first = p.images?.[0]?.url;
  const second = p.images?.[1]?.url;

  return (
    <Link
      to={`/saree/${p._id}`}
      className="group block"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-sunk">
        {first && (
          <img
            src={card(hover && second ? second : first)}
            alt={p.title}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            width="600" height="750"
            style={{ backgroundImage: `url(${tiny(first)})`, backgroundSize: 'cover' }}
            className="w-full h-full object-cover photo transition-transform duration-[600ms] ease-[var(--ease-out)] group-hover:scale-[1.04]"
          />
        )}
        {p.stock <= 2 && p.stock > 0 && (
          <span className="absolute bottom-2 left-2 px-2.5 py-1 rounded-full bg-surface/95 text-[13px] font-medium">
            Only {p.stock} left
          </span>
        )}
      </div>

      <h3 className="mt-3 text-[15px] font-normal leading-snug line-clamp-2 group-hover:text-accent transition-colors">
        {p.title}
      </h3>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="font-semibold tabular-nums">{rupees(p.pricePaise)}</span>
        {off > 0 && <span className="text-[14px] text-muted line-through tabular-nums">{rupees(p.mrpPaise)}</span>}
      </div>
      {p.fabric && <p className="text-[14px] text-muted">{p.fabric}</p>}
    </Link>
  );
}
