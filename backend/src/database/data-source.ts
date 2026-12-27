import 'dotenv/config';
import { DataSource, type DataSourceOptions } from 'typeorm';
import { OrderItem } from '../orders/order-item.entity.js';
import { Order } from '../orders/order.entity.js';
import { Product } from '../products/product.entity.js';
import { CreateProducts1766880000000 } from './migrations/1766880000000-CreateProducts.js';
import { CreateOrders1766966400000 } from './migrations/1766966400000-CreateOrders.js';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set. Copy .env.example to .env.');
}

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [Product, Order, OrderItem],
  migrations: [CreateProducts1766880000000, CreateOrders1766966400000],
  synchronize: false,
};

export default new DataSource(dataSourceOptions);
