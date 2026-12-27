import type { Product } from '../api';

// Product id -> quantity. Names and prices are not stored here, they always
// come from the API, so the cart never shows an old price.
export type Cart = Record<string, number>;

export interface CartLine {
  product: Product;
  quantity: number;
  subtotalCents: number;
}

export const MAX_QUANTITY = 99;

export function maxQuantityFor(product: Product): number {
  return Math.min(product.stock, MAX_QUANTITY);
}

export function setQuantity(
  cart: Cart,
  productId: string,
  quantity: number,
): Cart {
  const next = { ...cart };
  if (quantity > 0) {
    next[productId] = quantity;
  } else {
    delete next[productId];
  }
  return next;
}

export function getCartLines(cart: Cart, products: Product[]): CartLine[] {
  return products
    .filter((product) => cart[product.id] > 0)
    .map((product) => ({
      product,
      quantity: cart[product.id],
      subtotalCents: product.priceCents * cart[product.id],
    }));
}

export function getTotalCents(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + line.subtotalCents, 0);
}

const STORAGE_KEY = 'mini-checkout-cart';

export function loadCart(): Cart {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? '{}',
    );
    if (typeof saved !== 'object' || saved === null) return {};
    return Object.fromEntries(
      Object.entries(saved).filter(
        ([, quantity]) => Number.isInteger(quantity) && quantity > 0,
      ),
    );
  } catch {
    return {};
  }
}

export function saveCart(cart: Cart): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // The cart still works for this visit if storage is unavailable.
  }
}
