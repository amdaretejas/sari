import { useEffect, useRef } from 'react';

/**
 * Renders Google's own sign-in button. We use Google's button rather than a
 * custom one because shoppers recognise it and it needs no extra permission screen.
 */
export function useGoogleButton(clientId, onCredential, { width = 280 } = {}) {
  const ref = useRef(null);
  const cb = useRef(onCredential);
  cb.current = onCredential;

  useEffect(() => {
    if (!clientId || !ref.current) return;
    let cancelled = false;

    const render = () => {
      if (cancelled || !window.google?.accounts?.id || !ref.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: r => cb.current(r.credential),
      });
      ref.current.innerHTML = '';
      window.google.accounts.id.renderButton(ref.current, {
        theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', width,
      });
    };

    if (window.google?.accounts?.id) render();
    else {
      const t = setInterval(() => { if (window.google?.accounts?.id) { clearInterval(t); render(); } }, 200);
      setTimeout(() => clearInterval(t), 10000);
      return () => { cancelled = true; clearInterval(t); };
    }
    return () => { cancelled = true; };
  }, [clientId, width]);

  return ref;
}
