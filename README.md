# Zomato Microservices Backend

A simple Zomato-style food ordering backend built using Node.js microservices.

## Services

- API Gateway: port 4000
- User Order Service: port 5001, PostgreSQL, JWT, RabbitMQ publisher
- Restaurant Service: port 5002, MongoDB, RabbitMQ consumer
- Rider Service: port 5003, MongoDB, RabbitMQ consumer

## Prerequisites

- Node.js
- PostgreSQL
- MongoDB
- RabbitMQ

Create the PostgreSQL database:

```sql
CREATE DATABASE zomato_users;
```

Update `POSTGRES_URL` and `JWT_SECRET` in `services/user-order-service/.env`.

## Install

```bash
cd api-gateway
npm install

cd ../services/user-order-service
npm install

cd ../restaurant-service
npm install

cd ../rider-service
npm install
```

## Run

Start PostgreSQL, MongoDB, and RabbitMQ, then run these in separate terminals:

```bash
cd services/user-order-service
npm run dev
```

```bash
cd services/restaurant-service
npm run dev
```

```bash
cd services/rider-service
npm run dev
```

```bash
cd api-gateway
npm run dev
```

## API Base URL

```text
http://localhost:4000
```

## Main Endpoints

### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`

### Restaurants

- `POST /api/restaurants`
- `GET /api/restaurants`
- `GET /api/restaurants/:id`
- `POST /api/restaurants/:restaurantId/foods`
- `GET /api/restaurants/:restaurantId/foods`

### Orders

- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/:id`
- `PATCH /api/orders/:id/cancel`

### Riders

Use the same JWT from the user/login API:

- `POST /api/riders/register`
- `GET /api/riders/me`
- `PATCH /api/riders/status` with body `{ "status": "ONLINE" }`
- `PATCH /api/riders/status` with body `{ "status": "OFFLINE" }`
- `GET /api/riders/orders/available`
- `POST /api/riders/orders/:orderId/accept`
- `PATCH /api/riders/orders/:orderId/complete`

A rider can only accept orders while `ONLINE`. Accepting changes status to `OCCUPIED`; completing delivery changes it back to `ONLINE`. An `OCCUPIED` rider cannot go offline or accept another order.

Protected rider endpoints require:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Health Checks

- `GET http://localhost:4000/health`
- `GET http://localhost:5001/health`
- `GET http://localhost:5002/health`
- `GET http://localhost:5003/health`
