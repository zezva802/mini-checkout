import { Link } from 'react-router-dom';
import { getCartLines, getTotalCents, maxQuantityFor } from '../cart/cart';
import { useCart } from '../cart/CartContext';
import { LoadError } from '../components/LoadError';
import { QuantityPicker } from '../components/QuantityPicker';
import { formatMoney } from '../formatMoney';
import { useProducts } from '../useProducts';

export function CartPage() {
  const { cart, updateQuantity } = useCart();
  const { data: products, isPending, isError, refetch } = useProducts();

  if (isPending) return <p>Loading cart…</p>;
  if (isError) return <LoadError onRetry={() => void refetch()} />;

  const lines = getCartLines(cart, products);
  const canCheckout = lines.every(
    ({ product, quantity }) => quantity <= maxQuantityFor(product),
  );

  if (lines.length === 0) {
    return (
      <>
        <h1 className="mb-4 text-2xl font-semibold">Your cart is empty</h1>
        <Link to="/" className="underline">
          Browse products
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Cart</h1>
      <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
        {lines.map(({ product, quantity, subtotalCents }) => (
          <li
            key={product.id}
            className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4"
          >
            <div className="min-w-40 flex-1">
              <h2 className="font-semibold">{product.name}</h2>
              <p className="text-sm text-stone-600">
                {formatMoney(product.priceCents)} each
              </p>
              {quantity > maxQuantityFor(product) && (
                <p role="alert" className="text-sm text-red-700">
                  Only {maxQuantityFor(product)} available
                </p>
              )}
            </div>
            <QuantityPicker
              product={product}
              quantity={quantity}
              onChange={(next) => updateQuantity(product.id, next)}
            />
            <p className="w-24 text-right font-medium tabular-nums">
              {formatMoney(subtotalCents)}
            </p>
            <button
              type="button"
              className="text-sm text-stone-600 underline hover:text-stone-900"
              aria-label={`Remove ${product.name}`}
              onClick={() => updateQuantity(product.id, 0)}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex justify-end gap-6 text-lg font-semibold">
        <span>Total</span>
        <span className="tabular-nums">
          {formatMoney(getTotalCents(lines))}
        </span>
      </p>
      <div className="mt-4 flex justify-end">
        {canCheckout ? (
          <Link
            to="/checkout"
            className="rounded-md bg-emerald-700 px-5 py-2.5 font-medium text-white hover:bg-emerald-800"
          >
            Go to checkout
          </Link>
        ) : (
          <p className="text-red-700">
            Reduce the marked quantities to continue.
          </p>
        )}
      </div>
    </>
  );
}
