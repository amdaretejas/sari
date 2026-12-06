import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { api } from '../lib/api.js';
import { rupees } from '../lib/money.js';
import { Button, Input, Field, ErrorNote } from './ui.jsx';

/**
 * Everything a buyer needs to pay us by UPI and tell us they have.
 * On a phone the deep link opens their UPI app directly; the QR is for desktop.
 */
export default function PayPanel({ order, upi, onUpdated }) {
  const [utr, setUtr] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const canvas = useRef(null);

  useEffect(() => {
    if (canvas.current && upi?.link) {
      QRCode.toCanvas(canvas.current, upi.link, { width: 220, margin: 1, color: { dark: '#1F1A16', light: '#FFFFFF' } })
        .catch(() => {});
    }
  }, [upi?.link]);

  if (order.payment.status === 'submitted') {
    return (
      <Panel>
        <h2 className="mb-2">We are checking your payment</h2>
        <p className="text-muted">
          Thank you. You sent reference <span className="font-mono">{order.payment.utr}</span>.
          We usually confirm within a few hours and will email you. You do not need to pay again.
        </p>
      </Panel>
    );
  }

  const submit = async e => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { order: updated } = await api(`/api/orders/${order._id}/paid`, { method: 'POST', body: { utr } });
      onUpdated(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(upi.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked: the id is on screen to type */ }
  };

  return (
    <Panel>
      <h2>Pay {rupees(order.totalPaise)}</h2>
      <p className="text-muted mt-1 mb-5">Two steps. Pay first, then type the reference number below.</p>

      <Step n="1" title="Send the money">
        <a href={upi.link}
          className="md:hidden inline-flex items-center justify-center w-full h-[52px] px-7 rounded-[10px]
                     bg-accent text-white font-medium text-[17px] active:scale-[0.98] transition-transform">
          Open my UPI app to pay
        </a>

        <div className="md:hidden flex items-center gap-3 my-4 text-sm text-muted">
          <span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" />
        </div>

        <div className="flex flex-col sm:flex-row gap-5 items-start">
          <div className="bg-white p-3 rounded-[10px] border border-border shrink-0">
            <canvas ref={canvas} aria-label="UPI payment QR code" />
          </div>
          <div className="text-[15px]">
            <p className="text-muted">Scan with Google Pay, PhonePe, Paytm or your bank app.</p>
            <p className="mt-3 text-muted">Or pay this UPI ID:</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="font-mono text-[15px] bg-sunk px-2.5 py-1.5 rounded-[6px] break-all">{upi.upiId}</span>
              <button type="button" onClick={copy}
                className="min-h-11 px-3 text-accent underline underline-offset-4 shrink-0">
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="mt-3 text-muted">Paying to <b className="text-ink">{upi.payeeName}</b></p>
          </div>
        </div>
      </Step>

      <Step n="2" title="Tell us the reference number">
        <p className="text-[15px] text-muted mb-3">
          After paying, your app shows a UPI reference or transaction ID — usually 12 digits.
          Type it here so we can match your payment.
        </p>
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3 sm:items-end">
          <div className="flex-1">
            <Field label="UPI reference number" id="utr">
              <Input
                id="utr" value={utr} onChange={e => setUtr(e.target.value)}
                inputMode="numeric" autoComplete="off" placeholder="e.g. 412345678901"
                className="font-mono" required minLength={8} maxLength={24}
              />
            </Field>
          </div>
          <Button type="submit" size="lg" loading={busy} className="shrink-0">I have paid</Button>
        </form>
        {error && <div className="mt-3"><ErrorNote>{error}</ErrorNote></div>}
      </Step>

      <p className="mt-6 pt-5 border-t border-border text-sm text-muted">
        Your saree is reserved for you. If anything goes wrong with the payment we will
        return your money in full. Call us any time on the number in the footer.
      </p>
    </Panel>
  );
}

const Panel = ({ children }) => (
  <section className="bg-raised rounded-[16px] shadow-[var(--shadow-card)] p-5 sm:p-6">{children}</section>
);

const Step = ({ n, title, children }) => (
  <div className="mb-6 last:mb-0">
    <h3 className="flex items-center gap-2.5 mb-3">
      <span aria-hidden className="w-7 h-7 shrink-0 grid place-items-center rounded-full bg-accent text-white text-sm font-bold">{n}</span>
      {title}
    </h3>
    <div className="sm:pl-[38px]">{children}</div>
  </div>
);
