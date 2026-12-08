import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { api, setToken, getToken } from './api.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const CART_KEY = 'saree_cart';
const readCart = () => {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; }
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [config, setConfig] = useState(null);
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState(readCart);
  const [toast, setToast] = useState(null);

  useEffect(() => { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }, [cart]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [cfg, me] = await Promise.all([
        api('/api/config').catch(() => null),
        getToken() ? api('/api/auth/me').catch(() => null) : null,
      ]);
      if (!alive) return;
      setConfig(cfg);
      setUser(me?.user || null);
      setReady(true);
    })();
    return () => { alive = false; };
  }, []);

  /**
   * Admins get a code by email instead of a session, so this returns either
   * { user } or { otpRequired, challenge, sentTo } and the caller decides.
   */
  const signIn = useCallback(async credential => {
    const res = await api('/api/auth/google', { method: 'POST', body: { credential } });
    if (res.otpRequired) return res;
    setToken(res.token);
    setUser(res.user);
    return { user: res.user };
  }, []);

  const submitOtp = useCallback(async (challenge, code) => {
    const { token, user: u } = await api('/api/auth/otp', { method: 'POST', body: { challenge, code } });
    setToken(token);
    setUser(u);
    return u;
  }, []);

  // Local preview only; the API refuses this unless DEV_LOGIN is set on the server.
  const signInDev = useCallback(async (email, role) => {
    const { token, user: u } = await api('/api/auth/dev', { method: 'POST', body: { email, role } });
    setToken(token);
    setUser(u);
    return u;
  }, []);

  const signOut = useCallback(() => { setToken(null); setUser(null); }, []);

  const addToCart = useCallback((product, qty = 1) => {
    setCart(prev => {
      const i = prev.findIndex(l => l.productId === product._id);
      if (i >= 0) {
        const next = [...prev];
        next[i] = { ...next[i], qty: Math.min(10, next[i].qty + qty) };
        return next;
      }
      return [...prev, {
        productId: product._id, qty,
        title: product.title, pricePaise: product.pricePaise,
        image: product.images?.[0]?.url || '', stock: product.stock,
      }];
    });
  }, []);

  const setQty = useCallback((productId, qty) => {
    setCart(prev => qty <= 0
      ? prev.filter(l => l.productId !== productId)
      : prev.map(l => (l.productId === productId ? { ...l, qty: Math.min(10, qty) } : l)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const showToast = useCallback((message, kind = 'info') => {
    setToast({ message, kind, id: Date.now() });
    setTimeout(() => setToast(t => (t && Date.now() - t.id >= 3000 ? null : t)), 3200);
  }, []);

  const subtotalPaise = cart.reduce((s, l) => s + l.pricePaise * l.qty, 0);
  const shippingPaise = config && subtotalPaise > 0 && subtotalPaise < config.freeShippingAbovePaise
    ? config.shippingPaise : 0;

  const value = useMemo(() => ({
    user, setUser, config, ready, signIn, submitOtp, signInDev, signOut,
    cart, addToCart, setQty, clearCart,
    cartCount: cart.reduce((s, l) => s + l.qty, 0),
    subtotalPaise, shippingPaise, totalPaise: subtotalPaise + shippingPaise,
    toast, showToast,
  }), [user, config, ready, cart, subtotalPaise, shippingPaise, toast, signIn, submitOtp, signInDev, signOut, addToCart, setQty, clearCart, showToast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
