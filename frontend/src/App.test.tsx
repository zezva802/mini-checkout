import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import type { Product } from './api';
import { App } from './App';
import { CartProvider } from './cart/CartProvider';

const products: Product[] = [
  {
    id: 'mug',
    sku: 'MUG',
    name: 'Mug',
    description: 'A mug',
    priceCents: 1299,
    stock: 2,
  },
  {
    id: 'pen',
    sku: 'PEN',
    name: 'Pen',
    description: 'A pen',
    priceCents: 2750,
    stock: 0,
  },
];

function renderApp() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CartProvider>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </CartProvider>
    </QueryClientProvider>,
  );
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json(products)),
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it('adds a product, updates its quantity and removes it', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(
      await screen.findByRole('button', { name: 'Add Mug to cart' }),
    );
    await user.click(screen.getByRole('link', { name: 'Cart (1)' }));
    await user.click(
      screen.getByRole('button', { name: 'Increase Mug quantity' }),
    );

    expect(screen.getAllByText('$25.98')).toHaveLength(2);
    expect(
      screen.getByRole('button', { name: 'Increase Mug quantity' }),
    ).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Remove Mug' }));
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });

  it('does not allow adding a sold-out product', async () => {
    renderApp();
    expect(
      await screen.findByRole('button', { name: 'Add Pen to cart' }),
    ).toBeDisabled();
  });
});
