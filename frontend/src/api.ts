export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(`${API_URL}/products`);
  if (!response.ok) {
    throw new Error('Could not load products');
  }
  return response.json() as Promise<Product[]>;
}
