# 🥬 GreenBasket — Server Side

### Fresh Groceries. Smart Shopping. Better Living.

**GreenBasket** is a full-stack, AI-powered grocery marketplace that connects customers with grocery store managers through an online shopping platform. The server-side application provides RESTful APIs for managing stores, grocery products, shopping carts, customer orders, payments, user accounts, and administrative activities.

Built with **Node.js, Express.js, TypeScript, MongoDB, Better Auth, JWT verification, Stripe, and Google Gemini AI**, the backend connects the GreenBasket client application with its database, authentication system, payment infrastructure, and intelligent shopping assistant.

---

## 🚀 Live Application

🔗 **Client-side Website:** [Visit GreenBasket](https://greenbasket-client-mu.vercel.app/)

🔗 **Server-side API:** [GreenBasket API](https://greenbasket-server-eight.vercel.app/)

## 📂 GitHub Repositories

- **Client-side:** [GreenBasket Client Repository](https://github.com/bhola16/greenbasket-client)
- **Server-side:** [GreenBasket Server Repository](https://github.com/bhola16/GreenBasket-Server)

---

## ✨ Features

### 1. 🚀 Express.js REST API

The backend is built with Express.js 5 and TypeScript, providing modular RESTful APIs for the GreenBasket marketplace.

- Handle HTTP requests and responses.
- Process JSON request bodies.
- Manage grocery products and stores.
- Handle customer shopping carts and orders.
- Process Stripe payments.
- Integrate Google Gemini AI.
- Manage user accounts and authorization.
- Provide administrative and manager dashboards.
- Handle API errors with appropriate HTTP status codes.

### 2. 🗄️ MongoDB Database Integration

GreenBasket uses MongoDB as its primary database.

**Database name:**

`green-Basket`

The application uses the following main collections:

| Collection | Purpose |
|---|---|
| `user` | Stores user accounts, roles, and account status |
| `stores` | Stores grocery store information and approval status |
| `products` | Stores grocery products and inventory information |
| `carts` | Stores customer shopping cart information |
| `orders` | Stores customer orders and product delivery status |
| `transactions` | Stores payment transaction records |

MongoDB is connected using the official MongoDB Node.js driver.

### 3. 🔐 Authentication and Role-Based Authorization

GreenBasket uses Better Auth and JWT verification to protect its backend APIs.

The authentication system supports:

- Email and password authentication through Better Auth.
- JWT token generation through the client authentication system.
- JWT verification using the `jose` package.
- Remote JWKS-based token verification.
- Role-based authorization.
- Customer, manager, and administrator access control.
- Active and inactive account status verification.
- Protected API endpoints.

The backend uses separate middleware for:

- `verifyJWT` — verifies JWT authentication.
- `verifyCustomer` — checks customer authorization.
- `verifyManager` — checks manager authorization.
- `verifyAdmin` — checks administrator authorization.
- `verifyProductAccess` — controls access to individual products.

Protected endpoints require the following authorization header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### 4. 🏪 Store Management

GreenBasket allows store managers to submit and manage grocery store applications.

**Manager Store Management:**

- Submit a new store application.
- Retrieve the manager's store information.
- View store approval status.
- Resubmit rejected store applications.

**Administrator Store Management:**

- Retrieve all store applications.
- Review submitted store information.
- Approve or reject store applications.

Store application statuses include:

| Status | Description |
|---|---|
| Pending | Awaiting administrator review |
| Approved | Store application has been approved |
| Rejected | Store application has been rejected |

Managers must have an approved store before managing grocery products.

### 5. 🥦 Grocery Product Management

GreenBasket provides grocery product management functionality for store managers and customers.

**Public Product Features:**

- Retrieve available grocery products.
- Retrieve product categories.
- Retrieve products by store.
- Browse grocery product information.

**Manager Product Management:**

- Add new grocery products.
- Update existing products.
- Delete products.
- Manage product prices and discounts.
- Manage product stock quantities.
- Retrieve individual product information.
- Manage product availability.

**Product Information:**

- Product name.
- Product image.
- Product category.
- Product price.
- Product discount.
- Product unit.
- Stock quantity.
- Store information.
- Manager information.
- Product availability status.

Product availability is determined by the available stock quantity.

### 6. 🛒 Shopping Cart Management

Authenticated customers can manage their grocery shopping carts.

**Features:**

- Add products to the shopping cart.
- Retrieve the current shopping cart.
- Update product quantities.
- Remove individual products.
- Clear the shopping cart.
- Prevent duplicate product entries.
- Validate available product stock.
- Calculate discounted product prices.
- Calculate item subtotals.

Cart operations are protected by JWT authentication and customer authorization.

### 7. 📦 Customer Order Management

Authenticated customers can place and manage grocery orders.

**Features:**

- Retrieve customer-specific orders.
- Retrieve customer dashboard statistics.
- Cancel eligible orders.
- Track order status.
- Track individual product status.
- View payment status.
- Support shopping cart and Buy Now checkout.

**Order Statuses:**

| Status | Description |
|---|---|
| PENDING | Order has been created |
| CONFIRMED | Order has been confirmed by the manager |
| PROCESSING | Order is being prepared |
| READY_FOR_DELIVERY | Order is ready for delivery |
| OUT_FOR_DELIVERY | Order is on its way |
| CANCELLED | Order has been cancelled |

Order cancellation is restricted according to the current order and payment status.

### 8. 📋 Manager Order Management

Store managers can manage incoming orders associated with their stores.

**Features:**

- Retrieve store-specific customer orders.
- View ordered products.
- Update individual product order status.
- Confirm incoming orders.
- Process grocery orders.
- Mark products as ready for delivery.
- Update delivery status.
- Automatically calculate overall order status.
- Reduce product stock upon order confirmation.

Stock updates are handled using MongoDB transactions to maintain inventory consistency.

### 9. 📊 Customer Dashboard

GreenBasket provides protected APIs for customer dashboard information.

**Endpoint:**

`GET /api/orders/overview`

The customer dashboard provides customer-specific information, including:

- Total orders.
- Order status statistics.
- Payment information.
- Customer order history.

### 10. 📈 Manager Dashboard

Store managers can access their dashboard through a protected API.

**Endpoint:**

`GET /api/manager/overview`

The manager dashboard provides store-related statistics, including:

- Total products.
- Available products.
- Unavailable products.
- Total orders.
- Pending orders.
- Completed orders.
- Sales information.

Only authenticated and active managers can access the manager dashboard.

### 11. 👨‍💼 Administrator Management

GreenBasket includes administrative functionality for managing platform users, stores, and activities.

**User Management:**

- Retrieve all customers.
- Retrieve all store managers.
- Retrieve all administrators.
- Activate user accounts.
- Deactivate user accounts.
- Review manager activation requests.
- Approve or reject activation requests.

**Store Management:**

- Retrieve store applications.
- Review store applications.
- Approve or reject stores.

**Platform Monitoring:**

- Retrieve platform statistics.
- Monitor products and stores.
- Retrieve payment transactions.
- Monitor customer orders.

All administrative endpoints require JWT authentication and administrator authorization.

### 12. 📊 Admin Dashboard Analytics

**Endpoint:**

`GET /api/admin/overview`

The administrator dashboard retrieves platform statistics using MongoDB aggregation pipelines.

The dashboard provides:

- Total customers.
- Total store managers.
- Total stores.
- Total products.
- Total orders.
- Pending orders.
- Out-for-delivery orders.
- Total revenue.

MongoDB aggregation pipelines are used to calculate order and revenue analytics efficiently.

### 13. 💳 Stripe Payment Integration

GreenBasket integrates Stripe Checkout to process customer grocery payments.

**Currency:**

`BDT (Bangladeshi Taka)`

**Features:**

- Create Stripe Checkout sessions.
- Support shopping cart checkout.
- Support Buy Now checkout.
- Redirect customers to Stripe Checkout.
- Verify payment sessions.
- Process payment webhook events.
- Store payment transaction information.
- Synchronize payment and order status.
- Handle successful and cancelled payments.

**Payment Endpoints:**

- `POST /api/payment/checkout`
- `GET /api/payment/verify/:sessionId`
- `POST /api/payment/webhook`

### 14. 🔄 Stripe Webhook Integration

The backend processes Stripe webhook events to synchronize payment and order information.

**Endpoint:**

`POST /api/payment/webhook`

Webhook signature verification is performed using the Stripe webhook signing secret.

The webhook endpoint uses Express raw-body middleware and is registered before `express.json()` to support Stripe signature verification.

**Webhook Responsibilities:**

- Verify Stripe webhook signatures.
- Process successful payment events.
- Update payment status.
- Synchronize customer order information.
- Handle failed or expired checkout sessions.
- Maintain payment transaction records.

### 15. 🤖 Google Gemini AI Shopping Assistant

GreenBasket includes an intelligent grocery shopping assistant powered by Google Gemini AI.

**Endpoint:**

`POST /api/ai/chat`

**Features:**

- Provide intelligent grocery recommendations.
- Answer customer shopping-related questions.
- Recommend available grocery products.
- Provide product information.
- Suggest products based on customer requirements.
- Consider product prices and discounts.
- Provide shopping cart information.
- Answer customer order-related questions.
- Provide order and payment status information.
- Maintain conversational context.

The AI assistant uses actual product information from MongoDB to generate relevant responses.

The assistant is available exclusively to authenticated customers.

**Default AI Model:**

`gemini-3.5-flash-lite`

### 16. 👤 Manager Account Activation

GreenBasket supports manager account activation requests.

**Features:**

- Allow inactive managers to request account activation.
- Allow administrators to review activation requests.
- Approve or reject activation requests.
- Manage manager account status.

**Endpoint:**

`POST /api/manager/request-activation`

Manager activation requests require JWT authentication.

### 17. 💰 Transaction Management

Administrators can retrieve payment transaction records through a protected API.

**Endpoint:**

`GET /api/transactions/admin`

The transaction management system supports:

- Retrieve payment transactions.
- Monitor customer payments.
- Review payment status.
- Track transaction information.

### 18. 🌐 CORS and Middleware Configuration

The backend uses Express middleware to support secure communication between the client and server.

- `cors()` enables cross-origin requests from the configured frontend.
- `express.json()` parses incoming JSON request bodies.
- `express.urlencoded()` handles URL-encoded request bodies.
- `express.raw()` handles Stripe webhook payloads.
- `dotenv/config` loads environment variables.
- JWT middleware protects private API endpoints.
- Role-based middleware controls user permissions.

### 19. ☁️ Deployment Configuration

The backend is structured for deployment using Node.js-compatible hosting platforms.

The application supports:

- Environment-based port configuration.
- MongoDB Atlas connectivity.
- Client-server communication.
- Stripe payment integration.
- Google Gemini AI integration.
- TypeScript compilation.
- Production environment variables.
- Vercel deployment.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Node.js 24 | JavaScript runtime |
| Express.js 5 | Backend web framework |
| TypeScript | Type-safe backend development |
| MongoDB | NoSQL database |
| MongoDB Node.js Driver | Database operations |
| Better Auth | Authentication system |
| jose | JWT verification |
| Stripe | Payment processing |
| Google Gemini AI | Intelligent shopping assistant |
| Google GenAI SDK | AI model integration |
| Cloudinary | Image storage integration |
| Multer | File upload middleware dependency |
| CORS | Cross-origin resource sharing |
| dotenv | Environment variable management |
| tsx | TypeScript development runtime |
| Vercel | Application deployment |

---

## 🔗 API Endpoints

**Base URL:**

```text
http://localhost:5000/api
```

**Production Base URL:**

```text
https://greenbasket-server-eight.vercel.app/api
```

### 🥦 Product APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/products` | Public | Retrieve products |
| GET | `/products/categories` | Public | Retrieve product categories |
| GET | `/products/store/:storeId` | Public | Retrieve store products |
| GET | `/products/:productId` | Protected | Retrieve individual product |
| POST | `/products` | Manager | Add a product |
| PATCH | `/products/:productId` | Manager | Update a product |
| DELETE | `/products/:productId` | Manager | Delete a product |

### 🏪 Store APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/stores/apply` | Manager | Submit store application |
| GET | `/stores/my` | Manager | Retrieve own store |
| PATCH | `/stores/my/resubmit` | Manager | Resubmit store application |
| GET | `/stores/applications` | Admin | Retrieve store applications |
| PATCH | `/stores/:storeId/status` | Admin | Update store approval status |

### 🛒 Cart APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/cart` | Customer | Retrieve shopping cart |
| POST | `/cart` | Customer | Add product to cart |
| PATCH | `/cart/:productId` | Customer | Update product quantity |
| DELETE | `/cart/:productId` | Customer | Remove product from cart |
| DELETE | `/cart` | Customer | Clear shopping cart |

### 📦 Order APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/orders` | Customer | Retrieve customer orders |
| GET | `/orders/overview` | Customer | Retrieve customer statistics |
| PATCH | `/orders/:orderId/cancel` | Customer | Cancel an eligible order |
| GET | `/orders/manager` | Manager | Retrieve manager orders |
| PATCH | `/orders/manager/:orderId/status` | Manager | Update product order status |

### 📈 Manager APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/manager/overview` | Manager | Retrieve manager dashboard |
| POST | `/manager/request-activation` | Manager | Request account activation |

### 👨‍💼 Admin APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/admin/overview` | Admin | Retrieve dashboard analytics |
| GET | `/admin/managers` | Admin | Retrieve managers |
| PATCH | `/admin/managers/:id/status` | Admin | Update manager status |
| PATCH | `/admin/managers/:id/activation-request` | Admin | Review activation request |
| GET | `/admin/customers` | Admin | Retrieve customers |
| PATCH | `/admin/customers/:id/status` | Admin | Update customer status |
| GET | `/admin/admins` | Admin | Retrieve administrators |
| PATCH | `/admin/admins/:id/status` | Admin | Update administrator status |

### 💳 Payment APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/payment/checkout` | Customer | Create Stripe Checkout session |
| GET | `/payment/verify/:sessionId` | Customer | Verify payment session |
| POST | `/payment/webhook` | Stripe signature | Process Stripe webhook events |

### 💰 Transaction APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/transactions/admin` | Admin | Retrieve payment transactions |

### 🤖 AI Assistant APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/ai/chat` | Customer | Chat with Gemini AI assistant |

**Authentication:** Protected endpoints require a valid Bearer JWT token and the appropriate user role. The Stripe webhook endpoint uses Stripe signature verification instead of user JWT authentication.

---

## 📂 Project Structure

The server-side project follows a modular architecture.

```text
greenbasket-server/
│
├── src/
│   ├── app.ts
│   ├── index.ts
│   │
│   ├── config/
│   │   ├── db.ts
│   │   └── stripe.ts
│   │
│   ├── middleware/
│   │   ├── verifyAdmin.ts
│   │   ├── verifyCustomer.ts
│   │   ├── verifyManager.ts
│   │   ├── verifyProductAccess.ts
│   │   └── verifyToken.ts
│   │
│   ├── modules/
│   │   │
│   │   ├── admin/
│   │   │   ├── admin.controller.ts
│   │   │   ├── admin.routes.ts
│   │   │   └── admin.service.ts
│   │   │
│   │   ├── ai/
│   │   │   ├── ai.controller.ts
│   │   │   ├── ai.routes.ts
│   │   │   └── ai.service.ts
│   │   │
│   │   ├── cart/
│   │   │   ├── cart.controller.ts
│   │   │   ├── cart.model.ts
│   │   │   ├── cart.routes.ts
│   │   │   └── cart.service.ts
│   │   │
│   │   ├── manager/
│   │   │   ├── manager.controller.ts
│   │   │   ├── manager.routes.ts
│   │   │   └── manager.service.ts
│   │   │
│   │   ├── order/
│   │   │   ├── managerOrder.controller.ts
│   │   │   ├── order.controller.ts
│   │   │   ├── order.model.ts
│   │   │   ├── order.routes.ts
│   │   │   └── order.service.ts
│   │   │
│   │   ├── payment/
│   │   │   ├── payment.controller.ts
│   │   │   ├── payment.routes.ts
│   │   │   └── payment.service.ts
│   │   │
│   │   ├── product/
│   │   │   ├── product.controller.ts
│   │   │   ├── product.model.ts
│   │   │   ├── product.routes.ts
│   │   │   └── product.service.ts
│   │   │
│   │   ├── store/
│   │   │   ├── store.controller.ts
│   │   │   ├── store.model.ts
│   │   │   ├── store.routes.ts
│   │   │   └── store.service.ts
│   │   │
│   │   └── transaction/
│   │       ├── transaction.controller.ts
│   │       ├── transaction.route.ts
│   │       └── transaction.service.ts
│   │
│   └── routes/
│       └── index.ts
│
├── dist/
├── package.json
├── package-lock.json
├── tsconfig.json
├── .gitignore
└── README.md
```

### Important Files

**`src/app.ts`**

The main Express application file. It contains:

- Express application configuration.
- CORS configuration.
- Stripe webhook configuration.
- JSON body parsing.
- API route registration.
- Server status endpoint.

**`src/index.ts`**

The application entry point. It initializes the MongoDB connection and starts the Express server.

**`src/config/db.ts`**

Handles MongoDB client initialization, database selection, and database connection management.

**`src/config/stripe.ts`**

Initializes the Stripe SDK using the configured secret API key.

**`src/middleware/`**

Contains authentication and authorization middleware for customers, managers, and administrators.

**`src/modules/`**

Contains modular business logic for:

- Administration.
- AI shopping assistant.
- Shopping cart.
- Store managers.
- Customer orders.
- Stripe payments.
- Grocery products.
- Store applications.
- Payment transactions.

**`src/routes/index.ts`**

Combines all module routes and registers them under the `/api` prefix.

**`dist/`**

Contains the compiled JavaScript output generated by TypeScript.

---

## ⚙️ Installation and Setup

Follow these steps to run the GreenBasket backend locally.

### Prerequisites

Make sure you have installed:

- [Node.js 24](https://nodejs.org/)
- npm
- Git
- A MongoDB database or MongoDB Atlas account.
- A Stripe account for payment integration.
- A Google Gemini API key.
- A configured GreenBasket client application.

### 1. Clone the Server Repository

Open your terminal and run:

```bash
git clone https://github.com/bhola16/GreenBasket-Server.git
```

### 2. Navigate to the Project Directory

```bash
cd GreenBasket-Server
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

Configure the following environment variables:

```env
# Server Configuration
PORT=5000

# MongoDB Configuration
MONGODB_URI=your_mongodb_connection_string

# Frontend Configuration
FRONTEND_URL=http://localhost:3000

# Stripe Configuration
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# Google Gemini AI Configuration
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Replace all placeholder values with your actual configuration.

**Important:**

- `MONGODB_URI` must contain a valid MongoDB connection string.
- `FRONTEND_URL` must point to the GreenBasket client application.
- `STRIPE_SECRET_KEY` must contain your Stripe secret API key.
- `STRIPE_WEBHOOK_SECRET` must contain your Stripe webhook signing secret.
- `GEMINI_API_KEY` must contain a valid Google Gemini API key.
- `GEMINI_MODEL` specifies the Gemini model used by the AI assistant.
- Never commit your `.env` file or secret credentials to GitHub.

### 5. Configure Stripe Webhooks

Configure your Stripe webhook endpoint:

```text
http://localhost:5000/api/payment/webhook
```

For local development, use the Stripe CLI to forward webhook events:

```bash
stripe listen --forward-to localhost:5000/api/payment/webhook
```

Copy the generated webhook signing secret into your `.env` file.

```env
STRIPE_WEBHOOK_SECRET=your_webhook_signing_secret
```

### 6. Start the Backend Server

For development:

```bash
npm run dev
```

For production:

```bash
npm run build
npm start
```

The server will start on port:

```text
5000
```

The application also supports a custom port through the `PORT` environment variable.

### 7. Verify the Server

Open your browser or API testing tool and visit:

[http://localhost:5000/](http://localhost:5000/)

Expected response:

```json
{
  "success": true,
  "message": "GreenBasket API is running"
}
```

The backend is now ready to receive API requests.

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with TypeScript watch mode |
| `npm run build` | Compile TypeScript into JavaScript |
| `npm start` | Start the compiled production server |

---

## 🗄️ Database Configuration

GreenBasket uses MongoDB as its primary database.

**Database:**

`green-Basket`

### Main Collections

**1. user**

Stores user account information, including:

- Name.
- Email address.
- Profile image.
- User role.
- Account status.
- Manager activation request status.
- Account creation timestamp.

**2. stores**

Stores grocery store information, including:

- Store name.
- Store address.
- Contact information.
- Manager information.
- Store application status.
- Creation and update timestamps.

**3. products**

Stores grocery product information, including:

- Product name.
- Product image URL.
- Product category.
- Product price.
- Product discount.
- Product unit.
- Stock quantity.
- Product availability.
- Store ID.
- Store name.
- Manager email.

**4. carts**

Stores customer shopping cart information, including:

- Customer ID.
- Customer name.
- Cart items.
- Product quantities.
- Product prices.
- Item subtotals.
- Store information.
- Creation and update timestamps.

**5. orders**

Stores customer order information, including:

- Customer information.
- Ordered products.
- Delivery address.
- Order status.
- Individual product status.
- Payment status.
- Stripe Checkout session ID.
- Order creation timestamp.

**6. transactions**

Stores payment transaction information.

Better Auth also uses MongoDB for its authentication-related data through its MongoDB adapter.

---

## 🔐 Authentication and Authorization Flow

GreenBasket uses Better Auth and JWT verification to secure protected API endpoints.

### Authentication Process

```text
User signs in through the client
           |
           v
Better Auth handles authentication
           |
           v
Client obtains a JWT
           |
           v
Client sends JWT with API request
           |
           v
Express verifyJWT middleware
           |
           v
Server retrieves the client's JWKS
           |
           v
JWT signature is verified using jose
           |
           v
Verified payload is attached to req.user
           |
           v
Role-based authorization middleware
           |
           v
Protected API endpoint processes request
```

### Role-Based Access Control

GreenBasket supports three primary user roles:

| Role | Access |
|---|---|
| Customer | Shopping, cart, checkout, orders, AI assistant |
| Manager | Store management, products, orders, dashboard |
| Admin | User management, store approval, analytics, transactions |

### Account Status

| Status | Description |
|---|---|
| Active | User can access authorized features |
| Inactive | User access is restricted |

If the authentication token is missing, invalid, or expired, the server returns an unauthorized response.

If the user does not have the required role or account status, access is denied.

---

## 🏪 Store Approval Flow

```text
Manager registers
       |
       v
Manager submits store application
       |
       v
Store application is pending
       |
       v
Administrator reviews application
       |
       v
Application approved or rejected
       |
       v
Approved manager can manage products
```

Rejected applications can be updated and resubmitted for review.

---

## 💳 Stripe Payment Flow

GreenBasket uses Stripe Checkout to process customer grocery payments.

### Checkout Process

```text
Customer logs in
       |
       v
Customer selects grocery products
       |
       v
Customer adds products to cart
       |
       v
Customer provides delivery information
       |
       v
Client requests Stripe Checkout session
       |
       v
Backend verifies customer authorization
       |
       v
Backend validates products and stock
       |
       v
Order and Stripe Checkout session are created
       |
       v
Customer completes payment
       |
       v
Stripe sends webhook event
       |
       v
Backend verifies webhook signature
       |
       v
Payment and order information are updated
       |
       v
Transaction information is stored
       |
       v
Customer can track the order
```

### Payment Configuration

| Configuration | Value |
|---|---|
| Payment Gateway | Stripe |
| Currency | BDT |
| Checkout Method | Stripe Checkout |
| Payment Verification | Stripe API and Webhooks |

---

## 📦 Order Processing Flow

```text
PENDING
   |
   v
CONFIRMED
   |
   v
PROCESSING
   |
   v
READY_FOR_DELIVERY
   |
   v
OUT_FOR_DELIVERY
```

Managers can update individual product statuses according to the permitted status transitions.

Product stock is reduced when the manager confirms the product order.

Eligible pending and unpaid orders can be cancelled by customers.

---

## 🤖 AI Assistant Flow

```text
Customer sends a message
          |
          v
Backend verifies JWT and customer role
          |
          v
Backend retrieves relevant marketplace data
          |
          v
Product, cart, and order context is prepared
          |
          v
Request is sent to Google Gemini AI
          |
          v
Gemini generates a contextual response
          |
          v
Backend returns the response to the client
          |
          v
Customer receives shopping assistance
```

The AI assistant is designed to recommend actual marketplace products rather than inventing products or product links.

---

## 🌐 Client-Server Communication

The GreenBasket client communicates with the backend through HTTP requests.

**Local development:**

```text
Client: http://localhost:3000
Server: http://localhost:5000
```

**Production:**

```text
Client: https://greenbasket-client-mu.vercel.app
Server: https://greenbasket-server-eight.vercel.app
```

The backend uses:

```env
FRONTEND_URL=http://localhost:3000
```

For production:

```env
FRONTEND_URL=https://greenbasket-client-mu.vercel.app
```

The client communicates with the backend through its configured API proxy.

Authenticated requests include the JWT token in the authorization header.

---

## ☁️ Deployment

The backend can be deployed using a Node.js-compatible hosting platform.

### Deployment Steps

1. Push the server-side project to GitHub.
2. Import the repository into your hosting platform.
3. Configure the required environment variables.
4. Set `MONGODB_URI` to your production MongoDB connection string.
5. Set `FRONTEND_URL` to your deployed client application URL.
6. Configure Stripe production API credentials.
7. Configure Google Gemini API credentials.
8. Register the production Stripe webhook endpoint.
9. Configure the Stripe webhook signing secret.
10. Build and deploy the backend.
11. Verify the server status endpoint.
12. Test the API endpoints and frontend integration.

**Production Stripe Webhook:**

```text
https://greenbasket-server-eight.vercel.app/api/payment/webhook
```

**Important:** Ensure that the production Stripe webhook signing secret is configured correctly and that the backend is accessible through the registered webhook URL.

---

## 🧪 API Testing

You can test the backend APIs using tools such as:

- [Postman](https://www.postman.com/)
- [Thunder Client](https://www.thunderclient.com/)
- Browser developer tools.
- `curl` commands.

### Example: Check Server Status

```bash
curl http://localhost:5000/
```

### Example: Retrieve Products

```bash
curl http://localhost:5000/api/products
```

### Example: Retrieve Product Categories

```bash
curl http://localhost:5000/api/products/categories
```

### Example: Retrieve Products by Store

```bash
curl http://localhost:5000/api/products/store/STORE_ID
```

### Example: Retrieve Customer Cart

```bash
curl http://localhost:5000/api/cart \
-H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Example: Retrieve Customer Orders

```bash
curl http://localhost:5000/api/orders \
-H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Example: Retrieve Admin Dashboard

```bash
curl http://localhost:5000/api/admin/overview \
-H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Example: Chat with AI Assistant

```bash
curl -X POST http://localhost:5000/api/ai/chat \
-H "Content-Type: application/json" \
-H "Authorization: Bearer YOUR_JWT_TOKEN" \
-d '{
  "message": "Suggest some healthy breakfast groceries."
}'
```

Replace `YOUR_JWT_TOKEN` with a valid authentication token and `STORE_ID` with an existing store ID.

---

## 🐛 Troubleshooting

### 1. MongoDB Connection Errors

- Verify the `MONGODB_URI` value.
- Check your MongoDB credentials.
- Confirm that the database is accessible.
- Check MongoDB Atlas network access settings.

### 2. JWT Verification Errors

- Verify that `FRONTEND_URL` is correct.
- Confirm that the client JWKS endpoint is accessible.
- Check whether the token is valid and not expired.
- Ensure that the JWT issuer and audience match the frontend URL.
- Verify the Better Auth configuration.

### 3. CORS Errors

- Verify the frontend and backend URLs.
- Check browser network requests.
- Ensure that the server's CORS configuration allows the client application.

### 4. Stripe Payment Errors

- Verify the `STRIPE_SECRET_KEY`.
- Check the Stripe API configuration.
- Confirm that the webhook endpoint is accessible.
- Verify the `STRIPE_WEBHOOK_SECRET`.
- Check Stripe webhook event delivery logs.

### 5. Google Gemini AI Errors

- Verify the `GEMINI_API_KEY`.
- Check the configured `GEMINI_MODEL`.
- Confirm that the API key has access to the selected model.
- Check API usage limits and server logs.

### 6. Unauthorized API Requests

- Check whether the endpoint requires authentication.
- Confirm that the request contains a Bearer token.
- Verify the JWT using the configured JWKS endpoint.
- Ensure that the authenticated user has the required role.
- Check the user's account status.

### 7. Product Management Errors

- Ensure that the manager has an approved store.
- Verify that the manager account is active.
- Check product ownership.
- Verify product stock and pricing information.

### 8. Port Already in Use

The server uses port `5000` by default.

If another application is already using that port, stop the conflicting process or configure another port using the `PORT` environment variable.

### 9. TypeScript Compilation Errors

- Ensure that all dependencies are installed.
- Verify the Node.js version.
- Check the `tsconfig.json` configuration.
- Run the build command to identify compilation errors.

```bash
npm run build
```

---

## 🤝 Contributing

Suggestions and improvements are welcome.

If you want to contribute:

1. Fork the repository.
2. Create a new branch for your changes.
3. Make your changes.
4. Test the API endpoints.
5. Submit a pull request.

---

## 👨‍💻 Author

**Bholanath Bala**

- **GitHub:** [@bhola16](https://github.com/bhola16)
- **LinkedIn:** [Bholanath Bala](https://www.linkedin.com/in/bholanath-bala16/)
- **Portfolio:** [bholanath.vercel.app](https://bholanath.vercel.app/)
- **Client Repository:** [GreenBasket Client](https://github.com/bhola16/greenbasket-client)
- **Server Repository:** [GreenBasket Server](https://github.com/bhola16/GreenBasket-Server)
- **Live Website:** [GreenBasket](https://greenbasket-client-mu.vercel.app/)

Full-Stack Developer | AI Engineer | Machine Learning Researcher

Khulna University, Bangladesh

---

## 📄 License

This project was developed for educational, portfolio, and practical software development purposes.

---

<p align="center">
  Made with ❤️ for smarter grocery shopping.
  <br />
  <strong>GreenBasket — Fresh Groceries. Smart Shopping. Better Living.</strong>
</p>