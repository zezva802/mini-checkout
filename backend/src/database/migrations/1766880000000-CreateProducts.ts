import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProducts1766880000000 implements MigrationInterface {
  name = 'CreateProducts1766880000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "products" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "sku" varchar(50) NOT NULL,
        "name" varchar(200) NOT NULL,
        "description" text NOT NULL,
        "price_cents" integer NOT NULL,
        "stock" integer NOT NULL,
        CONSTRAINT "PK_products" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_products_sku" UNIQUE ("sku"),
        CONSTRAINT "CHK_products_price" CHECK ("price_cents" > 0),
        CONSTRAINT "CHK_products_stock" CHECK ("stock" >= 0)
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "products"`);
  }
}
