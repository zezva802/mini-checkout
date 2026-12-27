import { maxQuantityFor } from '../cart/cart';
import type { Product } from '../api';

interface Props {
  product: Product;
  quantity: number;
  onChange: (quantity: number) => void;
}

const buttonClass =
  'size-9 rounded-md border border-stone-300 bg-white text-lg hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40';

export function QuantityPicker({ product, quantity, onChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={buttonClass}
        aria-label={`Decrease ${product.name} quantity`}
        onClick={() => onChange(quantity - 1)}
      >
        −
      </button>
      <span
        className="w-8 text-center tabular-nums"
        aria-label={`${product.name} quantity`}
      >
        {quantity}
      </span>
      <button
        type="button"
        className={buttonClass}
        aria-label={`Increase ${product.name} quantity`}
        disabled={quantity >= maxQuantityFor(product)}
        onClick={() => onChange(quantity + 1)}
      >
        +
      </button>
    </div>
  );
}
