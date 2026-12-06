import { forwardRef } from 'react';

const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-full whitespace-nowrap ' +
  'transition-[background-color,color,transform] duration-150 active:scale-[0.98] ' +
  'disabled:opacity-40 disabled:pointer-events-none select-none';

const variants = {
  // 52px tall: comfortable for a thumb, and for anyone with less steady hands
  primary: 'bg-accent text-white hover:bg-accent-hover',
  secondary: 'bg-sunk text-ink hover:bg-border/60',
  ghost: 'text-ink hover:bg-sunk',
  danger: 'bg-danger text-white hover:brightness-90',
};

const sizes = {
  lg: 'h-[52px] px-7 text-[17px]',
  md: 'h-11 px-5 text-[16px]',
  // sm is still 36px tall, so it only belongs in the seller and admin tools
  // where a mouse is in use. Never on the storefront.
  sm: 'h-9 px-4 text-[14px]',
};

export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', loading, className = '', children, ...rest }, ref,
) {
  return (
    <button ref={ref} disabled={loading || rest.disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      {loading && <Spinner />}
      {children}
    </button>
  );
});

export const Spinner = ({ className = '' }) => (
  <span aria-hidden className={`inline-block w-4 h-4 rounded-full border-2 border-current border-r-transparent animate-spin ${className}`} />
);

export function Field({ label, hint, error, required, children, id }) {
  return (
    <label className="block" htmlFor={id}>
      <span className="block text-[15px] font-medium mb-1.5 text-ink">
        {label}{required && <span className="text-danger ml-0.5" aria-hidden>*</span>}
      </span>
      {children}
      {error
        ? <span role="alert" className="block text-sm text-danger mt-1.5">{error}</span>
        : hint && <span className="block text-sm text-muted mt-1.5">{hint}</span>}
    </label>
  );
}

const inputCls = 'w-full h-12 px-3.5 rounded-[12px] bg-raised border border-border-strong/60 ' +
  'placeholder:text-muted/80 focus:border-accent focus:outline-none ' +
  'focus:ring-[3px] focus:ring-accent/15 transition-[border-color,box-shadow]';

export const Input = forwardRef(function Input({ className = '', ...p }, ref) {
  return <input ref={ref} className={`${inputCls} ${className}`} {...p} />;
});

export const Textarea = forwardRef(function Textarea({ className = '', rows = 4, ...p }, ref) {
  return <textarea ref={ref} rows={rows} className={`${inputCls} h-auto py-3 leading-relaxed ${className}`} {...p} />;
});

export const Select = forwardRef(function Select({ className = '', children, ...p }, ref) {
  return (
    <select ref={ref} className={`${inputCls} appearance-none bg-[length:12px] bg-no-repeat bg-[right_1rem_center] pr-10 ${className}`}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236B6459' stroke-width='1.6' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")" }}
      {...p}>{children}</select>
  );
});

export function Checkbox({ label, ...p }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer py-1">
      <input type="checkbox" className="w-5 h-5 accent-[var(--color-accent)]" {...p} />
      <span className="text-[15px]">{label}</span>
    </label>
  );
}

export function Badge({ tone = 'neutral', children }) {
  const tones = {
    neutral: 'bg-sunk text-muted',
    ink: 'bg-ink text-white',
    success: 'bg-success-soft text-success',
    warn: 'bg-gold-soft text-gold-ink',
    danger: 'bg-danger-soft text-danger',
    accent: 'bg-accent-soft text-accent',
  };
  return <span className={`inline-flex items-center h-[26px] px-2.5 rounded-full text-[13px] font-medium ${tones[tone]}`}>{children}</span>;
}

export function QuantityStepper({ value, min = 1, max = 10, onChange, label = 'Quantity' }) {
  const btn = 'w-11 h-11 grid place-items-center text-xl text-ink disabled:opacity-30';
  return (
    <div className="inline-flex items-center rounded-full bg-sunk" role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Reduce quantity">−</button>
      <span className="w-8 text-center tabular-nums font-medium" aria-live="polite">{value}</span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">+</button>
    </div>
  );
}

export function EmptyState({ icon = '🧺', title, body, action }) {
  return (
    <div className="text-center py-16 px-6">
      <div className="text-[44px] mb-3" aria-hidden>{icon}</div>
      <h2 className="headline text-[22px] mb-2">{title}</h2>
      {body && <p className="text-muted max-w-sm mx-auto mb-6 leading-relaxed">{body}</p>}
      {action}
    </div>
  );
}

export function ErrorNote({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="flex items-start gap-2 text-[15px] text-danger-ink bg-danger-soft rounded-[12px] px-4 py-3">
      <span aria-hidden>⚠</span><span>{children}</span>
    </p>
  );
}

/** A page section inside the seller or admin tools. */
export function Panel({ title, hint, action, children, className = '' }) {
  return (
    <section className={`bg-raised rounded-[16px] border border-border ${className}`}>
      {(title || action) && (
        <header className="flex items-start gap-3 px-4 sm:px-5 py-4 border-b border-border">
          <div className="min-w-0 flex-1">
            {title && <h2 className="text-[17px]">{title}</h2>}
            {hint && <p className="text-[14px] text-muted mt-0.5">{hint}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

/** Label and value, stacked on a phone and side by side on a laptop. */
export function Row({ label, children, mono }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-4 py-2">
      <dt className="w-full sm:w-40 shrink-0 text-[14px] text-muted">{label}</dt>
      <dd className={`text-[15px] ${mono ? 'font-mono' : ''}`}>{children}</dd>
    </div>
  );
}
