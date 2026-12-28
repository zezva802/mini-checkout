import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import type { Order, Product } from './api';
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

const order: Order = {
  id: 'order-1',
  customerName: 'Nino',
  customerEmail: 'nino@example.com',
  status: 'pending',
  totalCents: 1299,
  createdAt: '2026-01-01T00:00:00.000Z',
  items: [
    { id: 'item-1', productName: 'Mug', unitPriceCents: 1299, quantity: 1 },
  ],
};

async function placeOrder() {
  const user = userEvent.setup();
  renderApp();
  await user.click(
    await screen.findByRole('button', { name: 'Add Mug to cart' }),
  );
  await user.click(screen.getByRole('link', { name: 'Cart (1)' }));
  await user.click(screen.getByRole('link', { name: 'Go to checkout' }));
  await user.type(screen.getByLabelText('Name'), 'Nino');
  await user.type(screen.getByLabelText('Email'), 'nino@example.com');
  await user.click(screen.getByRole('button', { name: 'Place order' }));
}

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

    expect(screen.getAllByText('$25.98')).toHaveLength(3);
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

  it('places an order, shows the confirmation and empties the cart', async () => {
    const fetchMock = vi.fn(async (url: string, _init?: RequestInit) =>
      Response.json(url.includes('/orders') ? order : products),
    );
    vi.stubGlobal('fetch', fetchMock);

    await placeOrder();

    expect(await screen.findByText('Thank you, Nino')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Cart (0)' })).toBeInTheDocument();
    const post = fetchMock.mock.calls.find(([, init]) => init?.method);
    expect(JSON.parse(String(post?.[1]?.body))).toEqual({
      customerName: 'Nino',
      customerEmail: 'nino@example.com',
      items: [{ productId: 'mug', quantity: 1 }],
    });
  });

  it('shows the server error and keeps the cart when an order fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init?: RequestInit) =>
        init?.method === 'POST'
          ? Response.json({ message: 'Only 0 left in stock' }, { status: 409 })
          : Response.json(products),
      ),
    );

    await placeOrder();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Only 0 left in stock',
    );
    expect(screen.getByRole('link', { name: 'Cart (1)' })).toBeInTheDocument();
  });

  it('cancels an order from the confirmation page', async () => {
    let status: Order['status'] = 'pending';
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url.endsWith('/cancel')) status = 'cancelled';
        return Response.json(
          url.includes('/orders') ? { ...order, status } : products,
        );
      }),
    );

    await placeOrder();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Cancel order' }),
    );

    expect(await screen.findByText('Order cancelled')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Cancel order' }),
    ).not.toBeInTheDocument();
  });
});
