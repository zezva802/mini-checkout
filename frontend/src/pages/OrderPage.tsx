import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { getOrder } from '../api';
import { formatMoney } from '../formatMoney';

export function OrderPage() {
  const { id = '' } = useParams();
  const {
    data: order,
    isPending,
    isError,
  } = useQuery({
    queryKey: ['orders', id],
    queryFn: () => getOrder(id),
    retry: false,
  });

  if (isPending) return <p>Loading order…</p>;
  if (isError) {
    return (
      <>
        <h1 className="mb-4 text-2xl font-semibold">
          We couldn't load this order
        </h1>
        <Link to="/" className="underline">
          Back to products
        </Link>
      </>
    );
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold">
        Thank you, {order.customerName}
      </h1>
      <p className="mt-2 text-stone-600">Your order has been placed.</p>
      <dl className="my-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
        <dt className="text-stone-600">Order</dt>
        <dd className="break-all">{order.id}</dd>
        <dt className="text-stone-600">Status</dt>
        <dd className="capitalize">{order.status}</dd>
      </dl>
      <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white px-5">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-4 py-3">
            <span>
              {item.productName} × {item.quantity}
            </span>
            <span className="tabular-nums">
              {formatMoney(item.unitPriceCents * item.quantity)}
            </span>
          </li>
        ))}
        <li className="flex justify-between gap-4 py-3 text-lg font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{formatMoney(order.totalCents)}</span>
        </li>
      </ul>
      <Link to="/" className="mt-6 inline-block underline">
        Continue shopping
      </Link>
    </div>
  );
}
