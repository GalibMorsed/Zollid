// Express application entry point.
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import authRoutes from './routes/auth.js';
import employeeRoutes from './routes/employee.js';
import managerRoutes from './routes/manager.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5050;

const allowedOrigins = [
  'http://localhost:5173',
  'https://zollid.vercel.app',
  ...(process.env.CLIENT_URL || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
];

// Allow the Vite frontend to call the API from local and deployed origins.
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked origin: ${origin}`));
  }
}));
app.use(express.json());

// Friendly root response for deployed backend URLs.
app.get('/', (_req, res) => {
  res.json({
    ok: true,
    name: 'Zollid API',
    health: '/api/health'
  });
});

// Lightweight endpoint for checking that the backend process is alive.
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/manager', managerRoutes);

// Central error handler for upload limits and unexpected route errors.
app.use((err, _req, res, _next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'File must be 5MB or smaller' });
  }

  return res.status(500).json({ message: 'Unexpected server error' });
});

// Vercel imports the Express app as a serverless handler; local Node starts it.
if (process.env.VERCEL !== '1') {
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

export default app;
