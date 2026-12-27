import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createOrder } from '../api';
import { getCartLines, getTotalCents } from '../cart/cart';
import { useCart } from '../cart/CartContext';
import { LoadError } from '../components/LoadError';
import { formatMoney } from '../formatMoney';
import { useProducts } from '../useProducts';

const inputClass =
  'mt-1 block w-full rounded-md border border-stone-400 bg-white px-3 py-2';

export function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const { data: products, isPending, isError, refetch } = useProducts();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const order = useMutation({
    mutationFn: createOrder,
    onSuccess: async (created) => {
      await navigate(`/orders/${created.id}`, { replace: true });
      clearCart();
    },
    // Stock changed, or the order failed because it did: reload it either way.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });

  if (isPending) return <p>Loading checkout…</p>;
  if (isError) return <LoadError onRetry={() => void refetch()} />;

  const lines = getCartLines(cart, products);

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    order.mutate({
      customerName: String(form.get('name')),
      customerEmail: String(form.get('email')),
      items: lines.map(({ product, quantity }) => ({
        productId: product.id,
        quantity,
      })),
    });
  }

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Checkout</h1>
      <div className="grid items-start gap-8 md:grid-cols-2">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block font-medium">
            Name
            <input
              className={inputClass}
              name="name"
              autoComplete="name"
              maxLength={100}
              required
            />
          </label>
          <label className="block font-medium">
            Email
            <input
              className={inputClass}
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
            />
          </label>
          {order.isError && (
            <p role="alert" className="text-red-700">
              {order.error.message}.{' '}
              <Link to="/cart" className="underline">
                Review your cart
              </Link>
            </p>
          )}
          <button
            type="submit"
            className="h-11 w-full rounded-md bg-emerald-700 font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
            disabled={order.isPending}
          >
            {order.isPending ? 'Placing order…' : 'Place order'}
          </button>
        </form>
        <section className="rounded-lg border border-stone-200 bg-white p-5">
          <h2 className="mb-3 font-semibold">Order summary</h2>
          <ul className="space-y-2">
            {lines.map(({ product, quantity, subtotalCents }) => (
              <li key={product.id} className="flex justify-between gap-4">
                <span>
                  {product.name} × {quantity}
                </span>
                <span className="tabular-nums">
                  {formatMoney(subtotalCents)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex justify-between border-t border-stone-200 pt-4 text-lg font-semibold">
            <span>Total</span>
            <span className="tabular-nums">
              {formatMoney(getTotalCents(lines))}
            </span>
          </p>
        </section>
      </div>
    </>
  );
}
