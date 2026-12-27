import 'dotenv/config';
import { DataSource, type DataSourceOptions } from 'typeorm';
import { Product } from '../products/product.entity.js';
import { CreateProducts1766880000000 } from './migrations/1766880000000-CreateProducts.js';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set. Copy .env.example to .env.');
}

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [Product],
  migrations: [CreateProducts1766880000000],
  synchronize: false,
};

export default new DataSource(dataSourceOptions);
