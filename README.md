# LMS-platform (Edemy)

A full-stack Learning Management System (LMS) platform built with the MERN stack, Clerk authentication, Stripe payments, and Cloudinary media storage.

## Tech Stack

- **Frontend (`client/`)**: React 18, Vite, Tailwind CSS, React Router, Clerk (`@clerk/clerk-react`), Axios, Quill, React YouTube
- **Backend (`server/`)**: Node.js, Express, MongoDB + Mongoose, Clerk (`@clerk/express`), Svix (Clerk webhooks), Stripe, Cloudinary, Multer

## Project Structure

```text
lms-full-stack/
├── client/          # React + Vite frontend
│   ├── .env.example
│   └── vercel.json
└── server/          # Express + MongoDB backend
    ├── .env.example
    └── vercel.json
```

## Local Demo Mode (No External API Keys Required)

For quick local previewing without MongoDB, Clerk, Stripe, or Cloudinary credentials, the project is configured to run in **Demo Mode**:

- **Demo Database**: `server/data/demoDatabase.json` (accessed via `server/configs/demoDb.js`) provides pre-populated courses, demo users (`Demo Student` and `GreatStack Educator`), enrollments, purchases, and lecture progress.
- **Passwordless Demo Auth**: `client/src/context/DemoAuthContext.jsx` provides a quick sign-in modal supporting 1-click demo accounts or custom name/email sign-in without passwords.
- **Direct Demo Enrollment**: Enrolling in a course records the purchase directly in `demoDatabase.json` without redirecting to Stripe.
- **Default Ports**: Backend runs on `http://localhost:5001` (to avoid macOS AirPlay Receiver on port `5000`) and frontend runs on `http://localhost:5173`.

## Prerequisites

- Node.js (v18+ recommended) and npm
- MongoDB database (Atlas or local)
- Accounts & API keys for:
  - [Clerk](https://clerk.com/) (Auth + Webhook)
  - [Stripe](https://stripe.com/) (Checkout + Webhook)
  - [Cloudinary](https://cloudinary.com/) (Course thumbnail uploads)

## Environment Setup

1. **Backend (`server/.env`)**

   ```bash
   cp server/.env.example server/.env
   ```

   Fill in all variables in `server/.env`:
   - `CURRENCY` — e.g. `USD`
   - `CORS_ORIGIN` — e.g. `http://localhost:5173` (comma-separated for multiple origins)
   - `MONGODB_URI` — MongoDB connection string (without trailing `/lms`)
   - `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_SECRET_KEY`
   - `CLERK_WEBHOOK_SECRET`, `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`

2. **Frontend (`client/.env`)**

   ```bash
   cp client/.env.example client/.env
   ```

   Fill in all variables in `client/.env`:
   - `VITE_CLERK_PUBLISHABLE_KEY`
   - `VITE_BACKEND_URL` — e.g. `http://localhost:5000`
   - `VITE_CURRENCY` — e.g. `$`

## Running Locally

1. **Install dependencies and start the backend**

   ```bash
   cd server
   npm install
   npm run server
   ```

2. **Install dependencies and start the frontend**

   ```bash
   cd client
   npm install
   npm run dev
   ```

3. **Webhooks (Local Testing)**

   - **Clerk Webhook**: Forward Clerk user events (`user.created`, `user.updated`, `user.deleted`) to `POST /clerk` (using ngrok or similar tunnel) and set `CLERK_WEBHOOK_SECRET`.
   - **Stripe Webhook**: Forward `payment_intent.succeeded` and `payment_intent.payment_failed` to `POST /stripe` using the Stripe CLI:
     ```bash
     stripe listen --forward-to localhost:5000/stripe
     ```

## Scripts

### Client (`client/`)
- `npm run dev` — Start Vite dev server
- `npm run build` — Build for production
- `npm run lint` — Run ESLint
- `npm run preview` — Preview production build

### Server (`server/`)
- `npm run server` — Start backend with nodemon
- `npm start` — Start backend with Node.js
