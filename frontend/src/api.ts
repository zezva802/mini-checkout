export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
}

export interface OrderItem {
  id: string;
  productName: string;
  unitPriceCents: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  totalCents: number;
  createdAt: string;
  items: OrderItem[];
}

export interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  items: { productId: string; quantity: number }[];
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, init);
  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }
  return response.json() as Promise<T>;
}

// NestJS sends one message, or a list of messages for validation errors.
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string | string[] };
    if (body.message) return [body.message].flat().join(', ');
  } catch {
    // The response was not JSON.
  }
  return 'Something went wrong, please try again';
}

export function getProducts(): Promise<Product[]> {
  return request('/products');
}

export function getOrder(id: string): Promise<Order> {
  return request(`/orders/${encodeURIComponent(id)}`);
}

export function cancelOrder(id: string): Promise<Order> {
  return request(`/orders/${encodeURIComponent(id)}/cancel`, {
    method: 'POST',
  });
}

export function createOrder(input: CreateOrderInput): Promise<Order> {
  return request('/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}
