# SalonBook

SalonBook is a salon appointment booking app with a Next.js client and an Express API. Customers can browse services, request appointments, and manage bookings; administrators can manage services, appointments, and customer access.

## Project layout

| Path | Purpose |
| --- | --- |
| `client/` | Next.js 14, React, TypeScript, and Tailwind CSS frontend |
| `server/` | Express API, MongoDB models, authentication, and Stripe integration |

The client and server each keep their own package files and setup instructions in their folder.

## Local development

Use Node.js 18.17 or newer and a MongoDB database. Start the API and frontend in separate terminals.

### Server

```powershell
cd server
npm install
Copy-Item .env.example .env
npm run dev
```

Set the server variables listed below in `server/.env` before using database, image upload, or payment features.

### Client

```powershell
cd client
npm install
Copy-Item .env.example .env.local
npm run dev
```

The frontend runs at `http://localhost:3000`; the API listens on port `5000` by default.

## Environment variables

Add real values to local environment files or your deployment provider. Keep `.env`, `.env.local`, and credentials out of Git.

Client variables:

```text
NEXT_PUBLIC_API_URL
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
NEXT_PUBLIC_IMGBB_API_KEY
```

Server variables:

```text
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

## Demo data

Run `npm run seed` from `server/` to add the demo administrator, customer, and sample services. The script uses `MONGODB_URI` from `server/.env`; it creates missing users and adds sample services only when the services collection is empty. It does not remove existing records. Check the target database before running it.

## Current status

The client production build succeeds with `cd client; npm run build`. The server does not have an automated test script yet.

The sign-in and sign-up Google buttons currently use demo identities; Google OAuth and Better Auth are not configured. No live SalonBook URL has been verified. The URL in the client and server READMEs currently opens a different application.
