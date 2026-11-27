# SalonBook - Backend REST API

SalonBook is a modern, role-based salon appointment booking platform backend engineered with Node.js, Express.js, MongoDB, JWT authentication, and Stripe payments.

## Important Features

- **JWT Authentication & Authorization**: Secure signup, login, and server-side role verification for `customer` and `admin` roles.
- **Role-Based Access Control**: Strict middleware guards (`requireAdmin`, `requireCustomer`) ensuring endpoint-level security.
- **Salon Services Management**: Full CRUD operations for salon services, category-based filtering, text search, price sorting, and active status toggling.
- **Appointment Booking Engine**: Slot reservation system preventing duplicate active appointments for the same date and time slot.
- **Appointment Lifecycle**: Customer booking -> Admin review & confirmation -> Customer Stripe payment -> Auto-status update.
- **Stripe Checkout & Webhooks**: Real-time payment verification and transaction persistence via verified Stripe webhook signatures.
- **Customer Account Controls**: Admin customer oversight with instant block/unblock capabilities.
- **Dashboard Analytics**: Real-time statistics aggregation for customer and admin dashboards.
- **ImgBB Image Upload**: Image upload integration for salon services and user profiles.

## Technology Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (jsonwebtoken) & bcryptjs
- **Payment Processing**: Stripe API & Webhook SDK
- **File Uploads**: Multer
- **HTTP & Utilities**: Cors, Morgan, Dotenv

## Installation Instructions

1. Clone the repository:
   ```bash
   git clone <SERVER_REPOSITORY_URL>
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Copy `.env.example` to `.env` and fill in the values:
   ```bash
   cp .env.example .env
   ```

## Required Environment Variables

The following environment variable names are required in `.env`:

```env
PORT
NODE_ENV
MONGODB_URI
JWT_SECRET
JWT_EXPIRES_IN
CLIENT_URL
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
IMGBB_API_KEY
ADMIN_NAME
ADMIN_EMAIL
ADMIN_PASSWORD
```

> **Security Note**: Never commit actual secret keys or your `.env` file to version control.

## How to Run the Project Locally

- **Development mode (with auto-restart)**:
  ```bash
  npm run dev
  ```

- **Production mode**:
  ```bash
  npm start
  ```

- **Database Seeding**:
  ```bash
  npm run seed
  ```

The server will start listening at `http://localhost:5000` with the health check available at `http://localhost:5000/api/health`.

## Repository Links & Live Deployment

- **Client Repository**: [SalonBook Client Repository](https://github.com/fahadhosen19/SalonBook-client)
- **Server Repository**: [SalonBook Server Repository](https://github.com/fahadhosen19/SalonBook-server)
- **Live Application**: [SalonBook Live](https://salonbook-app.vercel.app)
