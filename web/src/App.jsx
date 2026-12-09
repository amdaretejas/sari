import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { useApp } from './lib/store.jsx';
import StoreLayout from './components/StoreLayout.jsx';
import PanelLayout from './components/PanelLayout.jsx';
import Toast from './components/Toast.jsx';
import { PageSkeleton } from './components/Skeleton.jsx';
import { EmptyState, Button } from './components/ui.jsx';

import Home from './pages/Home.jsx';
import Browse from './pages/Browse.jsx';
import Product from './pages/Product.jsx';
import Cart from './pages/Cart.jsx';

const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const OrderDetail = lazy(() => import('./pages/OrderDetail.jsx'));
const Orders = lazy(() => import('./pages/Orders.jsx'));
const Account = lazy(() => import('./pages/Account.jsx'));
const SellerApply = lazy(() => import('./pages/seller/Apply.jsx'));
const SellerProducts = lazy(() => import('./pages/seller/Products.jsx'));
const SellerProductForm = lazy(() => import('./pages/seller/ProductForm.jsx'));
const SellerOrders = lazy(() => import('./pages/seller/Orders.jsx'));
const SellerShop = lazy(() => import('./pages/seller/Shop.jsx'));
const AdminHome = lazy(() => import('./pages/admin/Home.jsx'));
const AdminShops = lazy(() => import('./pages/admin/Shops.jsx'));
const AdminOrders = lazy(() => import('./pages/admin/Orders.jsx'));
const AdminPayouts = lazy(() => import('./pages/admin/Payouts.jsx'));

function Guard({ roles, children }) {
  const { user, ready } = useApp();
  const loc = useLocation();
  if (!ready) return <PageSkeleton />;
  if (!user) return <Navigate to={`/sign-in?next=${encodeURIComponent(loc.pathname)}`} replace />;
  // Dumping them on the homepage with no word looks like the link is broken.
  // The usual cause is a session older than the role: role is read from
  // ADMIN_EMAILS at sign-in, so a session from before it was set is still a
  // customer. Say so, because signing in again is the fix.
  if (roles && !roles.includes(user.role)) {
    return (
      <EmptyState
        icon="🔒"
        title="This panel is not open to your account"
        body={`You are signed in as ${user.email}. If this should be yours, sign out and sign in again — what you can open is decided when you sign in, so a session from before the change still has the old access.`}
        action={<Link to="/account"><Button size="lg">Go to my account</Button></Link>}
      />
    );
  }
  return children;
}

export default function App() {
  return (
    <>
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          <Route element={<StoreLayout />}>
            <Route index element={<Home />} />
            <Route path="sarees" element={<Browse />} />
            <Route path="saree/:id" element={<Product />} />
            <Route path="bag" element={<Cart />} />
            <Route path="sign-in" element={<Account signInOnly />} />
            <Route path="checkout" element={<Guard><Checkout /></Guard>} />
            <Route path="orders" element={<Guard><Orders /></Guard>} />
            <Route path="orders/:id" element={<Guard><OrderDetail /></Guard>} />
            <Route path="account" element={<Guard><Account /></Guard>} />
            <Route path="sell" element={<Guard><SellerApply /></Guard>} />
          </Route>

          <Route path="seller" element={<Guard roles={['seller', 'admin']}><PanelLayout kind="seller" /></Guard>}>
            <Route index element={<SellerProducts />} />
            <Route path="new" element={<SellerProductForm />} />
            <Route path="product/:id" element={<SellerProductForm />} />
            <Route path="orders" element={<SellerOrders />} />
            <Route path="shop" element={<SellerShop />} />
          </Route>

          <Route path="admin" element={<Guard roles={['admin']}><PanelLayout kind="admin" /></Guard>}>
            <Route index element={<AdminHome />} />
            <Route path="shops" element={<AdminShops />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="payouts" element={<AdminPayouts />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <Toast />
    </>
  );
}
