import { formatMoney } from '../formatMoney';

// There is no shipping or tax, so the subtotal and the total are the same.
export function OrderTotals({ totalCents }: { totalCents: number }) {
  return (
    <dl className="grid grid-cols-2 gap-y-1">
      <dt className="text-stone-600">Subtotal</dt>
      <dd className="text-right tabular-nums">{formatMoney(totalCents)}</dd>
      <dt className="text-lg font-semibold">Total</dt>
      <dd className="text-right text-lg font-semibold tabular-nums">
        {formatMoney(totalCents)}
      </dd>
    </dl>
  );
}
