# SalonBook - Client Web Application

SalonBook is a luxury salon appointment booking frontend built with Next.js (App Router), TypeScript, Tailwind CSS, and Stripe Checkout. It provides customers and salon administrators with an intuitive, role-based platform to schedule appointments, manage salon services, and handle secure online transactions.

## Important Features

- **Public Services Catalog**: Responsive service discovery with real-time text search, category-based filtering, and price sorting.
- **Service Details & Slot Reservation**: Interactive booking modal with predefined time slot selectors and duplicate active booking conflict prevention.
- **Role-Based Authentication**: Seamless credential login, registration with password strength policies (minimum 6 characters, uppercase, lowercase), Google authentication UI, and instant navbar state synchronization.
- **Customer Dashboard**: Overview KPI statistics, appointments management, instant cancellation of pending appointments, and direct Stripe Checkout redirect for confirmed appointments.
- **Admin Dashboard**: Full CRUD management of salon services, active/inactive catalog toggling, appointment confirmation and cancellation, customer management with block/unblock controls, and Stripe payment transactions ledger.
- **Stripe Checkout & Webhook Integration**: Full test-mode checkout flow with verified payment confirmations and receipts.
- **Responsive & Elegant Design**: Custom luxury salon aesthetic, smooth animations, toast notifications (Sonner), and zero browser `alert()` usage.

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, PostCSS, Autoprefixer
- **Icons**: Lucide React
- **Notifications**: Sonner Toast Notifications
- **HTTP Client**: Axios
- **Payments**: Stripe Checkout SDK

## Installation Instructions

1. Clone the repository:
   ```bash
   git clone <CLIENT_REPOSITORY_URL>
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

## Required Environment Variables

The following environment variable names are required in `.env.local`:

```env
NEXT_PUBLIC_API_URL
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
NEXT_PUBLIC_IMGBB_API_KEY
```

> **Security Note**: Never commit actual secret keys or `.env.local` files to version control.

## How to Run the Project Locally

- **Development server**:
  ```bash
  npm run dev
  ```
  Open [http://localhost:3000](http://localhost:3000) in your browser.

- **Production build**:
  ```bash
  npm run build
  npm start
  ```

## Evaluation Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@salonbook.com` | `Admin@123` |
| **Customer** | `customer@salonbook.com` | `Customer@123` |

## Repository Links & Live Deployment

- **Client Repository**: [SalonBook Client Repository](https://github.com/fahadhosen19/SalonBook-client)
- **Server Repository**: [SalonBook Server Repository](https://github.com/fahadhosen19/SalonBook-server)
- **Live Application**: [SalonBook Live](https://salonbook-app.vercel.app)
