import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { loadCart, saveCart, setQuantity } from './cart';
import { CartContext } from './CartContext';

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState(loadCart);

  useEffect(() => saveCart(cart), [cart]);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setCart((current) => setQuantity(current, productId, quantity));
  }, []);
  const clearCart = useCallback(() => setCart({}), []);

  const value = useMemo(
    () => ({ cart, updateQuantity, clearCart }),
    [cart, updateQuantity, clearCart],
  );

  return <CartContext value={value}>{children}</CartContext>;
}
