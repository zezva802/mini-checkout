import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';
import { Order } from '../src/orders/order.entity.js';
import { Product } from '../src/products/product.entity.js';

describe('Orders (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let mug: Product;
  let keyboard: Product;

  const customer = { customerName: 'Nino', customerEmail: 'nino@example.com' };
  const postOrder = (body: object) =>
    request(app.getHttpServer()).post('/api/orders').send(body);
  const stockOf = async (product: Product) =>
    (await dataSource.manager.findOneByOrFail(Product, { id: product.id }))
      .stock;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    dataSource = app.get(DataSource);
    await dataSource.runMigrations();
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE products, orders, order_items');
    [mug, keyboard] = await dataSource.manager.save(Product, [
      { sku: 'MUG', name: 'Mug', description: '', priceCents: 1299, stock: 10 },
      {
        sku: 'KEY',
        name: 'Keyboard',
        description: '',
        priceCents: 8900,
        stock: 1,
      },
    ]);
  });

  afterAll(async () => {
    await app?.close();
  });

  it('creates an order with server-side prices and reduces stock', async () => {
    const response = await postOrder({
      ...customer,
      items: [
        { productId: mug.id, quantity: 2 },
        { productId: keyboard.id, quantity: 1 },
      ],
    }).expect(201);

    expect(response.body).toMatchObject({
      status: 'pending',
      totalCents: 11498,
    });
    expect(await stockOf(mug)).toBe(8);
    expect(await stockOf(keyboard)).toBe(0);

    const saved = await request(app.getHttpServer())
      .get(`/api/orders/${response.body.id}`)
      .expect(200);
    expect(saved.body.totalCents).toBe(11498);
    expect(saved.body.items).toHaveLength(2);
  });

  it('rejects a price sent by the client', async () => {
    await postOrder({
      ...customer,
      items: [{ productId: mug.id, quantity: 1, priceCents: 1 }],
    }).expect(400);
  });

  it('saves nothing when one of the items is out of stock', async () => {
    await postOrder({
      ...customer,
      items: [
        { productId: mug.id, quantity: 1 },
        { productId: keyboard.id, quantity: 2 },
      ],
    }).expect(409);

    expect(await stockOf(mug)).toBe(10);
    expect(await dataSource.manager.count(Order)).toBe(0);
  });

  it('sells the last item only once when orders arrive together', async () => {
    const order = {
      ...customer,
      items: [{ productId: keyboard.id, quantity: 1 }],
    };
    const responses = await Promise.all(
      Array.from({ length: 5 }, () => postOrder(order)),
    );

    const statuses = responses.map((r) => r.status).sort((a, b) => a - b);
    expect(statuses).toEqual([201, 409, 409, 409, 409]);
    expect(await stockOf(keyboard)).toBe(0);
    expect(await dataSource.manager.count(Order)).toBe(1);
  });

  it('returns 404 for an unknown product', async () => {
    await postOrder({
      ...customer,
      items: [
        { productId: '00000000-0000-4000-8000-000000000000', quantity: 1 },
      ],
    }).expect(404);
  });

  it.each([
    ['no items', []],
    ['zero quantity', [{ quantity: 0 }]],
    ['fractional quantity', [{ quantity: 1.5 }]],
    ['the same product twice', [{ quantity: 1 }, { quantity: 1 }]],
  ])('rejects %s', async (_name, items) => {
    await postOrder({
      ...customer,
      items: items.map((item) => ({ productId: mug.id, ...item })),
    }).expect(400);
  });

  it('returns the stock only once when an order is cancelled twice', async () => {
    const { body: order } = await postOrder({
      ...customer,
      items: [
        { productId: mug.id, quantity: 3 },
        { productId: keyboard.id, quantity: 1 },
      ],
    }).expect(201);
    const cancel = () =>
      request(app.getHttpServer()).post(`/api/orders/${order.id}/cancel`);

    const responses = await Promise.all([cancel(), cancel()]);

    const statuses = responses.map((r) => r.status).sort((a, b) => a - b);
    expect(statuses).toEqual([200, 409]);
    expect(await stockOf(mug)).toBe(10);
    expect(await stockOf(keyboard)).toBe(1);
  });

  it('confirms a pending order, which can then no longer be cancelled', async () => {
    const { body: order } = await postOrder({
      ...customer,
      items: [{ productId: mug.id, quantity: 1 }],
    }).expect(201);
    const server = app.getHttpServer();

    const confirmed = await request(server)
      .post(`/api/orders/${order.id}/confirm`)
      .expect(200);
    expect(confirmed.body.status).toBe('confirmed');

    await request(server).post(`/api/orders/${order.id}/cancel`).expect(409);
    expect(await stockOf(mug)).toBe(9);
  });
});
