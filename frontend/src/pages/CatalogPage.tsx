import type { Product } from '../api';
import { useCart } from '../cart/CartContext';
import { LoadError } from '../components/LoadError';
import { QuantityPicker } from '../components/QuantityPicker';
import { formatMoney } from '../formatMoney';
import { useProducts } from '../useProducts';

export function CatalogPage() {
  const { data: products, isPending, isError, refetch } = useProducts();

  if (isPending) return <p>Loading products…</p>;
  if (isError) return <LoadError onRetry={() => void refetch()} />;

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Products</h1>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
    </>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { cart, updateQuantity } = useCart();
  const quantity = cart[product.id] ?? 0;
  const soldOut = product.stock === 0;

  return (
    <li className="flex flex-col rounded-lg border border-stone-200 bg-white p-5">
      <h2 className="font-semibold">{product.name}</h2>
      <p className="mt-1 text-stone-600">{product.description}</p>
      <p className="mt-4 text-lg font-semibold">
        {formatMoney(product.priceCents)}
      </p>
      <p className="mb-4 text-sm text-stone-600">
        {soldOut ? 'Out of stock' : `${product.stock} in stock`}
      </p>
      <div className="mt-auto">
        {quantity > 0 ? (
          <QuantityPicker
            product={product}
            quantity={quantity}
            onChange={(next) => updateQuantity(product.id, next)}
          />
        ) : (
          <button
            type="button"
            className="h-9 rounded-md bg-emerald-700 px-4 font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
            aria-label={`Add ${product.name} to cart`}
            disabled={soldOut}
            onClick={() => updateQuantity(product.id, 1)}
          >
            Add to cart
          </button>
        )}
      </div>
    </li>
  );
}
