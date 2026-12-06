// All amounts are whole paise. Commission is rounded in the platform's favour
// only to the nearest paise, never to the seller's loss beyond 1 paise.

export const rupeesToPaise = r => Math.round(Number(r) * 100);
export const paiseToRupees = p => p / 100;

export function shippingFor(subtotalPaise) {
  const free = rupeesToPaise(process.env.FREE_SHIPPING_ABOVE || 1500);
  const fee = rupeesToPaise(process.env.SHIPPING_FEE || 79);
  return subtotalPaise >= free ? 0 : fee;
}

/**
 * items: [{ shopId, pricePaise, qty }]
 * commissionByShop: { [shopId]: percent }
 */
export function computeTotals(items, commissionByShop) {
  const subtotalPaise = items.reduce((sum, i) => sum + i.pricePaise * i.qty, 0);
  const shippingPaise = shippingFor(subtotalPaise);

  const gross = new Map();
  for (const i of items) {
    const key = String(i.shopId);
    gross.set(key, (gross.get(key) || 0) + i.pricePaise * i.qty);
  }

  const payouts = [...gross].map(([shop, grossPaise]) => {
    const pct = Number(commissionByShop[shop] ?? 10);
    const commissionPaise = Math.round(grossPaise * pct / 100);
    return { shop, grossPaise, commissionPaise, netPaise: grossPaise - commissionPaise, status: 'due' };
  });

  return { subtotalPaise, shippingPaise, totalPaise: subtotalPaise + shippingPaise, payouts };
}

/** UPI deep link / QR payload. amount must be rupees with 2 decimals. */
export function upiLink({ amountPaise, orderNo }) {
  const q = new URLSearchParams({
    pa: process.env.UPI_ID || '',
    pn: process.env.UPI_PAYEE_NAME || 'Saree Store',
    am: (amountPaise / 100).toFixed(2),
    cu: 'INR',
    tn: `Order ${orderNo}`,
  });
  return `upi://pay?${q.toString()}`;
}
