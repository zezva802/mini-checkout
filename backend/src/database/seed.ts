import { Product } from '../products/product.entity.js';
import dataSource from './data-source.js';

const products = [
  {
    sku: 'MUG-01',
    name: 'Ceramic Mug',
    description: 'A 350 ml mug for coffee or tea.',
    priceCents: 1299,
    stock: 25,
  },
  {
    sku: 'BOOK-01',
    name: 'Dotted Notebook',
    description: 'A5 notebook with 160 dotted pages.',
    priceCents: 1450,
    stock: 40,
  },
  {
    sku: 'BAG-01',
    name: 'Canvas Tote Bag',
    description: 'Strong cotton bag with long handles.',
    priceCents: 1999,
    stock: 15,
  },
  {
    sku: 'LAMP-01',
    name: 'Desk Lamp',
    description: 'LED lamp with three brightness levels.',
    priceCents: 4590,
    stock: 8,
  },
  {
    sku: 'KEYS-01',
    name: 'Mechanical Keyboard',
    description: 'Compact keyboard with quiet switches.',
    priceCents: 8900,
    stock: 3,
  },
  {
    sku: 'PEN-01',
    name: 'Fountain Pen',
    description: 'Refillable pen with a fine steel nib.',
    priceCents: 2750,
    stock: 0,
  },
];

await dataSource.initialize();
try {
  await dataSource.getRepository(Product).upsert(products, ['sku']);
  console.log(`Seeded ${products.length} products`);
} finally {
  await dataSource.destroy();
}
