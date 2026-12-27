import type { Product } from '../api';
import { getCartLines, getTotalCents, loadCart, setQuantity } from './cart';

const mug: Product = {
  id: 'mug',
  sku: 'MUG',
  name: 'Mug',
  description: '',
  priceCents: 1299,
  stock: 10,
};
const pen: Product = { ...mug, id: 'pen', name: 'Pen', priceCents: 2750 };

describe('cart', () => {
  beforeEach(() => localStorage.clear());

  it('adds, updates and removes items', () => {
    const added = setQuantity({}, 'mug', 1);
    expect(added).toEqual({ mug: 1 });
    expect(setQuantity(added, 'mug', 3)).toEqual({ mug: 3 });
    expect(setQuantity(added, 'mug', 0)).toEqual({});
  });

  it('calculates subtotals and the total', () => {
    const lines = getCartLines({ mug: 2, pen: 1 }, [mug, pen]);
    expect(lines.map((line) => line.subtotalCents)).toEqual([2598, 2750]);
    expect(getTotalCents(lines)).toBe(5348);
  });

  it('ignores products that no longer exist', () => {
    expect(getCartLines({ deleted: 1 }, [mug])).toEqual([]);
  });

  it.each(['not json', 'null', '{"mug":-1}', '{"mug":"2"}'])(
    'ignores broken saved data: %s',
    (saved) => {
      localStorage.setItem('mini-checkout-cart', saved);
      expect(loadCart()).toEqual({});
    },
  );
});
