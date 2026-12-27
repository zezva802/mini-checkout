import { Link, Outlet } from 'react-router-dom';
import { useCart } from '../cart/CartContext';

export function Layout() {
  const { cart } = useCart();
  const itemCount = Object.values(cart).reduce((sum, n) => sum + n, 0);

  return (
    <>
      <header className="border-b border-stone-200 bg-white">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-lg font-semibold">
            Mini Checkout
          </Link>
          <Link to="/cart" className="font-medium hover:underline">
            Cart ({itemCount})
          </Link>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </>
  );
}
