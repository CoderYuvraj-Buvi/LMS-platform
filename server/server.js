import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './configs/mongodb.js'
import connectCloudinary from './configs/cloudinary.js'
import { seedDatabaseIfEmpty } from './configs/seedDb.js'
// Disconnected Clerk and Stripe for simplified email-login & demo-checkout flow (preserved):
// import { clerkMiddleware } from '@clerk/express'
// import { clerkWebhooks, stripeWebhooks } from './controllers/webhooks.js'
import userRouter from './routes/userRoutes.js'
import educatorRouter from './routes/educatorRoutes.js'
import courseRouter from './routes/courseRoute.js'

// Initialize Express
const app = express()

// Middlewares
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : null;

app.use(cors(allowedOrigins ? { origin: allowedOrigins } : undefined))

// Ensure MongoDB (and initial seed) + Cloudinary are ready for every API request (serverless-safe)
const ensureServices = async (_req, res, next) => {
  try {
    await connectDB()
    await connectCloudinary()
    await seedDatabaseIfEmpty()
    next()
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Basic demo auth middleware (replaces Clerk middleware without authentication)
// app.use(clerkMiddleware())
app.use((req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  const bearerId = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const demoUserId = req.headers['x-demo-user-id'] || bearerId || '';
  req.auth = { userId: demoUserId || null };
  next();
})

// Routes
app.get('/', (_req, res) => res.send("API Working"))
// Disconnected Clerk & Stripe webhooks (preserved):
// app.post('/clerk', express.json(), clerkWebhooks)
// app.post('/stripe', express.raw({ type: 'application/json' }), stripeWebhooks)
app.use('/api/educator', ensureServices, express.json(), educatorRouter)
app.use('/api/course', ensureServices, express.json(), courseRouter)
app.use('/api/user', ensureServices, express.json(), userRouter)

// Port
const PORT = process.env.PORT || 5001

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  })
}

export default app
