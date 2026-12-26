# LMS-platform (Edemy)

A full-stack Learning Management System (LMS) platform built with the MERN stack, MongoDB Atlas, Cloudinary media storage, email-format demo login, and a built-in Checkout confirmation flow (with Clerk and Stripe code preserved separately).

## Tech Stack

- **Frontend (`client/`)**: React 18, Vite, Tailwind CSS, React Router, Axios, Quill, React YouTube
- **Backend (`server/`)**: Node.js, Express, MongoDB + Mongoose, Cloudinary, Multer (in-memory upload)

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

## Features & Active Auth / Payment Mode

- **Email-Format Login (`DemoAuthContext`)**: Users sign in with any valid email format (`name@example.com`, no password required) or choose a 1-click **Demo Student** / **Demo Educator** account, stored in MongoDB.
- **Demo Checkout Flow (`/checkout/:purchaseId`)**: Clicking **Enroll Now** creates a `pending` purchase in MongoDB, opens a Checkout order summary page, and completes enrollment when the user clicks **Confirm Payment** (no Stripe charge required).
- **Auto-Seeded Starter Data**: On first request against an empty MongoDB database, `server/configs/seedDb.js` automatically seeds the starter courses, demo users, purchases, and progress from `server/data/demoDatabase.json`.
- **Cloud Media Uploads**: Educator course thumbnails upload directly from memory buffer to Cloudinary (`edemy-courses` folder).

## Prerequisites

- Node.js (v18+ recommended) and npm
- **MongoDB Atlas** cluster (allow `0.0.0.0/0` in Network Access for serverless deployments)
- **Cloudinary** account (Cloud Name, API Key, API Secret)
- *(Clerk and Stripe keys are NOT required unless you re-enable them)*

## Environment Setup

1. **Backend (`server/.env`)**

   ```bash
   cp server/.env.example server/.env
   ```

   Required variables:
   - `CURRENCY` — e.g. `USD`
   - `PORT` — e.g. `5001` (local dev; Vercel sets this automatically)
   - `CORS_ORIGIN` — e.g. `http://localhost:5173` locally, or `https://your-frontend.vercel.app` in production
   - `MONGODB_URI` — MongoDB Atlas connection string (e.g. `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net`)
   - `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_SECRET_KEY`

2. **Frontend (`client/.env`)**

   ```bash
   cp client/.env.example client/.env
   ```

   Required variables:
   - `VITE_BACKEND_URL` — e.g. `http://localhost:5001` locally, or `https://your-backend.vercel.app` in production
   - `VITE_CURRENCY` — e.g. `$`

## Running Locally

1. **Start the backend**

   ```bash
   cd server
   npm install
   npm run server
   ```

2. **Start the frontend**

   ```bash
   cd client
   npm install
   npm run dev
   ```

## Deploying to Vercel

1. **Backend (`server/`)**: Create a Vercel project with Root Directory `server` and add `CURRENCY`, `CORS_ORIGIN`, `MONGODB_URI`, `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_SECRET_KEY` in Environment Variables.
2. **Frontend (`client/`)**: Create a Vercel project with Root Directory `client` (Build: `npm run build`, Output: `dist`) and add `VITE_BACKEND_URL` (your deployed backend URL) and `VITE_CURRENCY`.
3. Update `CORS_ORIGIN` on the backend to your deployed frontend URL and redeploy the backend.

## Scripts

### Client (`client/`)
- `npm run dev` — Start Vite dev server
- `npm run build` — Build for production
- `npm run lint` — Run ESLint
- `npm run preview` — Preview production build

### Server (`server/`)
- `npm run server` — Start backend with nodemon
- `npm start` — Start backend with Node.js
