import { useState } from 'react';
import { Link, useNavigate, useSearchParams, Navigate } from 'react-router-dom';
import { useApp } from '../lib/store.jsx';
import { useGoogleButton } from '../lib/useGoogle.js';
import { api } from '../lib/api.js';
import { safeNext } from '../lib/safeNext.js';
import { Button, Input, Field, ErrorNote } from '../components/ui.jsx';
import { PageSkeleton } from '../components/Skeleton.jsx';

export default function Account({ signInOnly }) {
  const { user, config, ready, signIn, submitOtp, signOut, setUser } = useApp();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [error, setError] = useState('');
  const [codeStep, setCodeStep] = useState(null);   // { challenge, sentTo } for an admin
  const next = safeNext(params.get('next'));

  const onCredential = async credential => {
    setError('');
    try {
      const res = await signIn(credential);
      if (res.otpRequired) return setCodeStep({ challenge: res.challenge, sentTo: res.sentTo, emailFailed: res.emailFailed });
      nav(next, { replace: true });
    } catch (e) {
      setError(e.message);
    }
  };

  const btnRef = useGoogleButton(config?.googleClientId, onCredential);

  // Until /api/auth/me answers we do not know if they are signed in. Showing the
  // sign-in form here would be a lie, and config (the Google client id) is not in yet.
  if (!ready) return <PageSkeleton />;
  if (signInOnly && user) return <Navigate to={next} replace />;

  if (codeStep) {
    return <CodeStep {...codeStep} error={error} setError={setError}
      submitOtp={submitOtp} onDone={() => nav(next, { replace: true })}
      onBack={() => { setCodeStep(null); setError(''); }} />;
  }

  if (!user) {
    return (
      <div className="max-w-sm mx-auto px-5 md:px-8 py-14 text-center">
        <h1 className="mb-2">Sign in</h1>
        <p className="text-muted mb-7">
          Use your Google account. No password to remember, and we never see it.
        </p>
        {error && <div className="mb-4 text-left"><ErrorNote>{error}</ErrorNote></div>}
        <div ref={btnRef} className="flex justify-center min-h-[44px]" />
        {!config?.googleClientId && !config?.devLogin && (
          <p className="text-sm text-muted mt-4">Sign-in is being set up. Please try again shortly.</p>
        )}
        {config?.devLogin && <DevSignIn next={next} setError={setError} />}
      </div>
    );
  }

  return <Profile user={user} setUser={setUser} signOut={signOut} nav={nav} />;
}

/** Step two for an admin: the six digits we just emailed. */
function CodeStep({ challenge, sentTo, emailFailed, error, setError, submitOtp, onDone, onBack }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await submitOtp(challenge, code);
      onDone();
    } catch (err) {
      setError(err.message);
      setCode('');
    } finally { setBusy(false); }
  };

  return (
    <div className="max-w-sm mx-auto px-5 md:px-8 py-14 text-center">
      <h1 className="mb-2">{emailFailed ? 'Check the server log' : 'Check your email'}</h1>
      <p className="text-muted mb-7">
        {emailFailed
          ? <>We could not send the email, so your code is in the server log instead —
              Render dashboard, Logs tab, look for <b>ADMIN SIGN-IN CODE</b>. It stops
              working in 10 minutes.</>
          : <>We sent a six digit code to <b>{sentTo}</b>. It stops working in 10 minutes.</>}
      </p>
      {error && <div className="mb-4 text-left"><ErrorNote>{error}</ErrorNote></div>}
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Input id="code" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          inputMode="numeric" autoComplete="one-time-code" autoFocus required
          placeholder="000000" aria-label="Six digit code"
          className="text-center text-[28px] tracking-[0.4em] font-semibold" />
        <Button type="submit" size="lg" loading={busy} disabled={code.length !== 6}>Sign in</Button>
      </form>
      <button onClick={onBack} className="quiet-link mt-6 text-[15px]">Start again</button>
    </div>
  );
}

function Profile({ user, setUser, signOut, nav }) {
  const [form, setForm] = useState({ name: user.name || '', phone: user.phone || '' });
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async e => {
    e.preventDefault();
    setBusy(true); setError(''); setSaved(false);
    try {
      const { user: u } = await api('/api/auth/me', { method: 'PUT', body: form });
      setUser(u);
      setSaved(true);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="max-w-md mx-auto px-5 md:px-8 py-6">
      <h1 className="mb-5">My account</h1>

      <form onSubmit={save} className="bg-raised rounded-[16px] border border-border p-5 flex flex-col gap-4">
        <Field label="Email" id="email" hint="This cannot be changed">
          <Input id="email" value={user.email} readOnly className="bg-sunk" />
        </Field>
        <Field label="Your name" id="acc-name">
          <Input id="acc-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} autoComplete="name" />
        </Field>
        <Field label="Mobile number" id="acc-phone">
          <Input id="acc-phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
            type="tel" inputMode="numeric" autoComplete="tel" />
        </Field>
        {error && <ErrorNote>{error}</ErrorNote>}
        <Button type="submit" loading={busy}>{saved ? 'Saved' : 'Save'}</Button>
      </form>

      <nav className="mt-5 flex flex-col bg-raised rounded-[16px] border border-border overflow-hidden">
        <Row to="/orders">My orders</Row>
        {(user.role === 'seller' || user.role === 'admin') && <Row to="/seller">Seller panel</Row>}
        {user.role === 'admin' && <Row to="/admin">Admin panel</Row>}
      </nav>

      <div className="mt-5 text-center">
        <Button variant="ghost" onClick={() => { signOut(); nav('/'); }}>Sign out</Button>
      </div>
    </div>
  );
}

/** Local preview only. The server refuses this route unless DEV_LOGIN is set. */
function DevSignIn({ next, setError }) {
  const { signInDev } = useApp();
  const nav = useNavigate();
  const go = async role => {
    setError('');
    try {
      await signInDev(`${role}@kappat.in`, role);
      nav(role === 'admin' ? '/admin' : role === 'seller' ? '/seller' : next, { replace: true });
    } catch (e) { setError(e.message); }
  };
  return (
    <div className="mt-8 pt-6 border-t border-border text-left">
      <p className="text-sm text-muted mb-3 text-center">
        Local preview — Google sign-in is not set up, so pick a role to look around.
      </p>
      <div className="flex flex-col gap-2">
        <Button variant="secondary" onClick={() => go('customer')}>Look around as a customer</Button>
        <Button variant="secondary" onClick={() => go('seller')}>Open the shop owner panel</Button>
        <Button variant="secondary" onClick={() => go('admin')}>Open the admin panel</Button>
      </div>
    </div>
  );
}

const Row = ({ to, children }) => (
  <Link to={to} className="flex items-center justify-between px-5 min-h-[56px] border-b border-border last:border-0 hover:bg-sunk">
    <span>{children}</span>
    <span aria-hidden className="text-muted">›</span>
  </Link>
);
