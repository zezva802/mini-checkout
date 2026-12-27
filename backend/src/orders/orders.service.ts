import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { Product } from '../products/product.entity.js';
import { calculateTotalCents } from './calculate-total.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { OrderItem } from './order-item.entity.js';
import { OrderStatus } from './order-status.js';
import { Order } from './order.entity.js';

@Injectable()
export class OrdersService {
  constructor(private readonly dataSource: DataSource) {}

  async findOne(id: string): Promise<Order> {
    const order = await this.dataSource.manager.findOne(Order, {
      where: { id },
      relations: { items: true },
    });
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

    async create(dto: CreateOrderDto): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      const products = await manager.find(Product, {
        where: { id: In(dto.items.map((item) => item.productId)) },
        order: { id: 'ASC' },
        lock: { mode: 'pessimistic_write' },
      });
      const productsById = new Map(products.map((p) => [p.id, p]));

      const items = dto.items.map(({ productId, quantity }) => {
        const product = productsById.get(productId);
        if (!product) {
          throw new NotFoundException(`Product ${productId} not found`);
        }
        if (product.stock < quantity) {
          throw new ConflictException(
            `Only ${product.stock} of "${product.name}" left in stock`,
          );
        }
        product.stock -= quantity;
        return manager.create(OrderItem, {
          productId,
          productName: product.name,
          unitPriceCents: product.priceCents,
          quantity,
        });
      });

      await manager.save(products);
      return manager.save(
        manager.create(Order, {
          customerName: dto.customerName,
          customerEmail: dto.customerEmail,
          status: OrderStatus.Pending,
          totalCents: calculateTotalCents(items),
          items,
        }),
      );
    });
  }
}
