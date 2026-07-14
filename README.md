# E-Commerce Cart Backend Assignment

## Project Overview

This project implements the backend of an e-commerce cart system using **Node.js**, **Express.js**, **MongoDB**, and **Mongoose**.

The objective was not only to build working APIs but also to design the cart and checkout flow according to real-world e-commerce business rules.

The implementation focuses on:

* User authentication
* Product management
* Cart management
* Checkout flow
* Inventory validation
* Transaction handling
* Proper error handling and validation

---

# Tech Stack

* Node.js
* Express.js
* MongoDB Atlas
* Mongoose
* JWT Authentication
* bcrypt
* express-validator

---

# Project Structure

```
server.js

src
│
├── config
├── controllers
├── middleware
├── models
├── routes
├── services
├── validators
├── utils
└── seed
```

---

# Installation

Clone the repository

```bash
git clone <repository-url>
```

Install dependencies

```bash
npm install
```

Create a `.env` file

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key

JWT_EXPIRES_IN=7d
```

Seed sample products

```bash
npm run seed
```

Start the server

```bash
npm run dev
```

---

# API Endpoints

## Authentication

### Register

```
POST /api/auth/register
```

### Login

```
POST /api/auth/login
```

---

## Products

### Create Product

```
POST /api/products
```

### Get All Products

```
GET /api/products
```

### Get Product By Id

```
GET /api/products/:id
```

---

## Cart

### Add Product

```
POST /api/cart
```

### Get Cart

```
GET /api/cart
```

### Update Quantity

```
PUT /api/cart/:productId
```

### Remove Item

```
DELETE /api/cart/:productId
```

### Clear Cart

```
DELETE /api/cart
```

---

## Checkout

### Place Order

```
POST /api/checkout
```

---

## Orders

### Get My Orders

```
GET /api/orders
```

---

# Approach Followed

The project follows a layered architecture.

```
Routes

↓

Validation

↓

Controller

↓

Service

↓

Database
```

### Responsibilities

**Routes**

* Define API endpoints.

**Validation**

* Validate request data before reaching business logic.

**Controllers**

* Receive request.
* Call service layer.
* Return API response.

**Services**

* Contain all business logic.
* Handle cart operations.
* Handle checkout logic.
* Perform inventory validation.

**Models**

* Store database schema.

This separation keeps the code clean, reusable, and easier to maintain.

---

# Business Logic Implemented

## 1. Product Validation

Before adding a product to the cart, the backend validates:

* Product exists
* Product is active
* Product is in stock
* Quantity is greater than zero
* Quantity does not exceed available stock

If any validation fails, the request is rejected with an appropriate error.

---

## 2. Duplicate Product Handling

The same product is never stored twice in the cart.

Example

Current cart

```
Mouse × 3
```

User adds

```
Mouse × 2
```

Result

```
Mouse × 5
```

If the final quantity exceeds stock, the request is rejected.

---

## 3. Cart Does Not Reserve Inventory

Adding a product to the cart only validates availability.

It **does not reduce inventory**.

This allows multiple users to keep the same product in their carts simultaneously.

---

## 4. Quantity Update

The Update Quantity API replaces the existing quantity with the requested quantity.

Rules:

* Quantity must be greater than zero.
* Quantity cannot exceed current stock.

I chose to reject a quantity of **0** instead of treating it as deletion because updating and deleting represent two different user actions.

Removing an item is handled by a dedicated **Remove Item API**, making the API behavior clearer and more RESTful.

---

## 5. Cart Calculation

Each cart response contains:

* Product details
* Quantity
* Current price
* Subtotal
* Total quantity
* Total amount

Subtotal

```
price × quantity
```

Total amount

```
sum of all subtotals
```

---

# Product Price Decision

I chose to use the **current product price during checkout**.

When the order is created, the current price is copied into the order.

This ensures:

* Future product price changes do not affect previous orders.
* Order history always shows the purchase price.

---

# Inventory Handling

## When should inventory be reduced?

**Chosen Option: B — When the order is placed.**

### Reason

The shopping cart only represents the customer's purchase intention.

It should not reserve inventory because:

* Multiple users may add the same product to their carts.
* Reserving inventory at the cart stage could block stock that is never purchased.
* Stock should only be deducted after successful checkout.

During checkout:

1. The latest product information is fetched.
2. Product availability is validated again.
3. Stock is verified.
4. Stock is reduced inside a MongoDB transaction.
5. Order is created.
6. Cart is cleared.

This ensures inventory remains accurate and prevents overselling.

---

# Checkout Flow

```
User

↓

Cart

↓

Validate Products

↓

Validate Stock

↓

Start MongoDB Transaction

↓

Reduce Inventory

↓

Create Order

↓

Clear Cart

↓

Commit Transaction
```

---

# Concurrency Handling

The checkout process uses:

* MongoDB transactions
* Atomic stock update using `$inc`

This prevents inventory inconsistencies when multiple users attempt to purchase the same product at the same time.

If another user purchases the remaining stock first, the current checkout is rejected with an appropriate message.

---

# Edge Cases Handled

* Product not found
* Product inactive
* Product out of stock
* Invalid quantity
* Quantity exceeds stock
* Duplicate cart items
* Cart not found
* Empty cart
* Unauthorized user
* Product stock changed after adding to cart
* Product price changes before checkout
* Checkout with unavailable products
* Concurrent checkout requests

---

# Assumptions

* One cart per user.
* Authentication is required for cart and checkout APIs.
* Products are managed by an administrator.
* Product stock cannot be negative.
* Coupons and discounts are not implemented.
* Guest users are not supported.
* Payment gateway integration is outside the scope of this assignment.

---

# Bonus Features Implemented

### Checkout Validation

The checkout process revalidates every product before creating an order.


### Transaction Handling

MongoDB transactions ensure that:

* Inventory update
* Order creation
* Cart clearing

either all succeed or all roll back together.


### Concurrency Handling

Atomic stock updates prevent overselling when multiple users checkout simultaneously.


### Order History

Implemented:

GET /api/orders-

Users can view all previously placed orders.

# Why These Design Decisions?

* Business logic is kept inside the Service layer to keep controllers lightweight.
* Inventory is reduced only during checkout to follow real-world e-commerce behavior.
* Duplicate cart items are merged instead of creating multiple rows.
* Quantity updates and item removal are handled by separate APIs for clearer REST design.
* Transactions ensure data consistency when creating orders.


# Future Improvements

* Payment gateway integration (Razorpay/Stripe)
* Order cancellation with stock restoration
* Coupon and discount support
* Guest cart functionality
* Cart expiry
* Unit and integration tests
* Product search and filtering
* Pagination
* Admin dashboard
* Order status tracking


# Conclusion

This project focuses on building a realistic and maintainable e-commerce cart backend. The implementation follows clean architecture principles, validates business rules at every stage, handles important edge cases, and maintains inventory consistency through transactions and stock revalidation during checkout.
