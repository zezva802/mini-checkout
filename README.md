# Mini Checkout

A small full-stack shop: browse products, manage a cart and place orders.

**Stack:** NestJS, TypeORM and PostgreSQL on the backend. React, Vite, TanStack Query and Tailwind CSS on the frontend. TypeScript everywhere.

## Run it locally

You need Node.js 24 LTS (24.15 or newer) or 22 (22.22.2 or newer), and Docker with Docker Compose.

**1. Database and API**

```bash
docker compose up -d --wait
cd backend
cp .env.example .env
npm ci
npm run migration:run
npm run seed
npm run start:dev
```

The API runs on http://localhost:3000/api.

**2. Frontend, in a second terminal**

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173.

The database uses port 5433, so it does not clash with a local PostgreSQL. To reset the products and their stock, run `npm run seed` again.

## Tests

```bash
cd backend
npm test            # unit tests
npm run test:e2e    # API tests, the database must be running

cd ../frontend
npm test
```

The API tests use a separate `checkout_test` database, which is created automatically.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/products` | List products |
| POST | `/api/orders` | Create an order |
| GET | `/api/orders/:id` | Get an order with its items |
| POST | `/api/orders/:id/confirm` | Confirm a pending order |
| POST | `/api/orders/:id/cancel` | Cancel a pending order and return its stock |

Example body for creating an order:

```json
{
  "customerName": "Nino",
  "customerEmail": "nino@example.com",
  "items": [{ "productId": "<product id>", "quantity": 2 }]
}
```

## Structure

```mermaid
flowchart LR
    subgraph Browser["Browser (React)"]
        Pages["Catalog, cart, checkout, order pages"]
        Cart["Cart in localStorage"]
        Pages <--> Cart
    end
    subgraph API["API (NestJS)"]
        Products["Products module"]
        Orders["Orders module"]
    end
    subgraph DB["PostgreSQL"]
        ProductsTable[("products")]
        OrdersTable[("orders, order_items")]
    end
    Pages -->|list products| Products
    Pages -->|create, view, cancel order| Orders
    Products --> ProductsTable
    Orders -->|lock and update stock| ProductsTable
    Orders --> OrdersTable
```

## How an order is placed

```mermaid
sequenceDiagram
    participant B as Browser (React)
    participant A as API (NestJS)
    participant D as PostgreSQL
    B->>A: POST /api/orders (product IDs and quantities)
    A->>D: Begin transaction and lock the products
    D-->>A: Current prices and stock
    alt Enough stock
        A->>D: Reduce stock, save order and items, commit
        A-->>B: 201 Created, show confirmation
    else Not enough stock
        A->>D: Roll back, nothing is saved
        A-->>B: 409 Conflict, keep the cart
    end
```

## Decisions

- **Prices come from the server.** The client sends only product IDs and quantities. A request that contains a price is rejected.
- **Money is stored as whole cents**, which avoids decimal rounding errors.
- **Orders are created in one transaction.** The product rows are locked, then stock is checked and reduced and the order is saved. If anything fails, nothing is saved.
- **Concurrent purchases are safe.** A second buyer waits for the lock and then sees the updated stock. A test sends five orders for the last item and checks that only one succeeds. Rows are always locked in the same order to avoid deadlocks.
- **Order items keep a copy of the product name and price**, so old orders stay correct when a product changes.
- **The cart lives in the browser.** There are no user accounts, and only orders need to be saved. It stores IDs and quantities, so prices are always current.
- **Order statuses:** an order starts as `pending` and can become `confirmed` or `cancelled`. Confirming is available only in the API, where a payment provider would call it.

## Limitations and next steps

- There is no login, so anyone who has an order's ID can view, confirm or cancel it. A real shop needs authentication.
- There is no payment, shipping or tax, so the subtotal equals the total.
- If the connection drops after an order is saved, sending it again creates a second order. An idempotency key would prevent this.
- Unpaid pending orders keep their stock reserved. A scheduled job could expire them.
- The product list has no pagination.

## Use of AI

I used Claude to plan the project and to write and review much of the code.
