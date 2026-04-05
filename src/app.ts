import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { authRouter } from './modules/auth/auth.route';
import { userRouter } from './modules/user/user.route';
import { financeRouter } from './modules/finance/finance.route';
import { dashboardRouter } from './modules/dashboard/dashboard.route';
import { errorMiddleware } from './middleware/error.middleware';

dotenv.config();

const app = express();

// Global middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/records', financeRouter);
app.use('/api/dashboard', dashboardRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Global error handler (must be last)
app.use(errorMiddleware);

export default app;
