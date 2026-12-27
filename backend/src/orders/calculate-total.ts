interface PricedItem {
  unitPriceCents: number;
  quantity: number;
}

export function calculateTotalCents(items: PricedItem[]): number {
  return items.reduce(
    (total, item) => total + item.unitPriceCents * item.quantity,
    0,
  );
}
