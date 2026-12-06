import { useState } from 'react';
import { Link } from 'react-router-dom';
import { card, tiny } from '../lib/cloudinary.js';
import { rupees, discountPct } from '../lib/money.js';

/**
 * Deliberately bare: photograph, name, price. The second photo appears on hover
 * on a mouse, and never hides anything a touch user needs.
 */
export default function ProductCard({ product: p, priority, index }) {
  const [hover, setHover] = useState(false);
  const off = discountPct(p.mrpPaise, p.pricePaise);
  const first = p.images?.[0]?.url;
  const second = p.images?.[1]?.url;
  const shown = hover && second ? second : first;

  return (
    <Link
      to={`/saree/${p._id}`}
      className="group block"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-sunk">
        {first && (
          <img
            src={card(shown)}
            alt={p.title}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            width="600" height="750"
            style={{ backgroundImage: `url(${tiny(first)})`, backgroundSize: 'cover' }}
            className="w-full h-full object-cover photo transition-transform duration-[700ms] ease-[var(--ease-out)] group-hover:scale-[1.03]"
          />
        )}
        {second && <link rel="prefetch" href={card(second)} />}

        {typeof index === 'number' && (
          <span aria-hidden className="absolute top-3 left-3 eyebrow text-white mix-blend-difference">
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
        {p.stock <= 2 && p.stock > 0 && (
          <span className="absolute bottom-0 inset-x-0 bg-surface/95 text-center py-1.5 text-[13px]">
            Only {p.stock} left
          </span>
        )}
      </div>

      <div className="pt-3.5 flex items-start gap-3">
        <h3 className="flex-1 text-[15px] leading-snug line-clamp-2">{p.title}</h3>
        <div className="text-right shrink-0">
          <span className="block font-semibold tabular-nums">{rupees(p.pricePaise)}</span>
          {off > 0 && (
            <span className="block text-[13px] text-muted line-through tabular-nums">{rupees(p.mrpPaise)}</span>
          )}
        </div>
      </div>
      {p.fabric && <p className="text-[13px] text-muted mt-0.5">{p.fabric}</p>}
    </Link>
  );
}
