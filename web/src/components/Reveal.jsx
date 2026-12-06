import { useEffect, useRef } from 'react';

/**
 * Fades content up as it scrolls into view. Plain IntersectionObserver rather
 * than an animation library: this runs on budget phones over 4G.
 */
export default function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('in');
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.style.transitionDelay = `${delay}ms`;
      el.classList.add('in');
      io.disconnect();
    }, { rootMargin: '0px 0px -10% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);

  return <Tag ref={ref} data-reveal className={className} {...rest}>{children}</Tag>;
}
