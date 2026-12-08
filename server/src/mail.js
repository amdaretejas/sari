const rupees = p => '₹' + (p / 100).toLocaleString('en-IN');

/**
 * Sends through Brevo and reports whether it worked. Order mail ignores the
 * answer, because email must never fail an order; the admin sign-in code
 * checks it, because a code that was never sent cannot be typed in.
 */
export async function sendMail({ to, subject, html }) {
  const key = process.env.BREVO_API_KEY;
  if (!key) { console.warn('BREVO_API_KEY not set, skipping email to', to); return false; }
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({
        sender: { email: process.env.MAIL_FROM_EMAIL, name: process.env.MAIL_FROM_NAME || 'Saree Store' },
        to: [{ email: to }],
        subject,
        htmlContent: html,
      }),
    });
    if (!res.ok) { console.error('brevo failed', res.status, await res.text()); return false; }
    return true;
  } catch (e) {
    console.error('brevo error', e.message);
    return false;
  }
}

export function orderPlacedEmail(order) {
  const lines = order.items
    .map(i => `<tr><td style="padding:8px 0">${i.title} × ${i.qty}</td><td align="right">${rupees(i.pricePaise * i.qty)}</td></tr>`)
    .join('');
  return {
    subject: `Order ${order.orderNo} received`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;color:#1a1a1a">
        <h2 style="font-weight:600">Thank you, ${order.address.name}</h2>
        <p>We have your order <b>${order.orderNo}</b>. We are checking your payment now and will confirm within a few hours.</p>
        <table width="100%" style="border-collapse:collapse;margin:16px 0">${lines}
          <tr><td style="padding-top:12px;border-top:1px solid #e5e0d8"><b>Total</b></td>
              <td align="right" style="padding-top:12px;border-top:1px solid #e5e0d8"><b>${rupees(order.totalPaise)}</b></td></tr>
        </table>
        <p style="color:#6b6b6b;font-size:14px">Delivering to: ${order.address.line1}, ${order.address.city} ${order.address.pincode}</p>
      </div>`,
  };
}

export function orderConfirmedEmail(order) {
  return {
    subject: `Payment received for ${order.orderNo}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;color:#1a1a1a">
        <h2 style="font-weight:600">Payment confirmed</h2>
        <p>We received ${rupees(order.totalPaise)} for order <b>${order.orderNo}</b>. Your saree is being packed and will be dispatched shortly.</p>
      </div>`,
  };
}

export function paymentRejectedEmail(order) {
  return {
    subject: `We could not find your payment for ${order.orderNo}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;color:#1a1a1a">
        <h2 style="font-weight:600">Payment not found yet</h2>
        <p>We could not match a payment for order <b>${order.orderNo}</b>.${order.payment.note ? ` Note: ${order.payment.note}` : ''}</p>
        <p>If you have already paid, reply to this email with a screenshot and we will sort it out.</p>
      </div>`,
  };
}

export function adminOtpEmail(code) {
  return {
    subject: `${code} is your Kappat admin code`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;color:#1a1a1a">
        <h2 style="font-weight:600">Your admin sign-in code</h2>
        <p style="font-size:34px;letter-spacing:7px;font-weight:700;margin:22px 0">${code}</p>
        <p>Type this on the sign-in screen. It stops working in 10 minutes.</p>
        <p style="color:#6b6b6b;font-size:14px;margin-top:24px">
          If you did not just try to sign in to the Kappat admin panel, somebody else
          has your Google account. Change that password now.
        </p>
      </div>`,
  };
}
