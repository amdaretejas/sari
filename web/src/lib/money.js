/** Paise to a display string. 129900 -> "₹1,299" */
export function rupees(paise) {
  const r = (paise || 0) / 100;
  return '₹' + r.toLocaleString('en-IN', {
    minimumFractionDigits: r % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

export const discountPct = (mrpPaise, pricePaise) =>
  mrpPaise > pricePaise ? Math.round((1 - pricePaise / mrpPaise) * 100) : 0;
