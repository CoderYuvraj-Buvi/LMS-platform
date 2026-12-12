import express from 'express'
import cors from 'cors'
import 'dotenv/config'
// Disconnected MongoDB, Cloudinary, Clerk, and Stripe for local demo mode (preserved below):
// import connectDB from './configs/mongodb.js'
// import connectCloudinary from './configs/cloudinary.js'
// import { clerkMiddleware } from '@clerk/express'
// import { clerkWebhooks, stripeWebhooks } from './controllers/webhooks.js'
import userRouter from './routes/userRoutes.js'
import educatorRouter from './routes/educatorRoutes.js'
import courseRouter from './routes/courseRoute.js'

// Initialize Express
const app = express()

// Disconnected external database & media connections for demo mode:
// await connectDB()
// await connectCloudinary()

// Middlewares
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : null;

app.use(cors(allowedOrigins ? { origin: allowedOrigins } : undefined))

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
app.get('/', (req, res) => res.send("API Working (Demo Mode)"))
// Disconnected Clerk & Stripe webhooks for demo mode:
// app.post('/clerk', express.json(), clerkWebhooks)
// app.post('/stripe', express.raw({ type: 'application/json' }), stripeWebhooks)
app.use('/api/educator', express.json(), educatorRouter)
app.use('/api/course', express.json(), courseRouter)
app.use('/api/user', express.json(), userRouter)

// Port
const PORT = process.env.PORT || 5000

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT} (Demo Mode - File DB)`);
  })
}

export default app
