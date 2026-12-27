import { calculateTotalCents } from './calculate-total.js';

describe('calculateTotalCents', () => {
  it('returns 0 for no items', () => {
    expect(calculateTotalCents([])).toBe(0);
  });

  it('multiplies price by quantity and adds the lines', () => {
    const items = [
      { unitPriceCents: 1299, quantity: 2 },
      { unitPriceCents: 1450, quantity: 3 },
    ];
    expect(calculateTotalCents(items)).toBe(6948);
  });
});
