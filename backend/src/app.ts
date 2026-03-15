import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import authRouter from './modules/auth/auth.routes';
import jobsRouter from './modules/jobs/jobs.routes';
import publicRouter from './public.routes';
import { authMiddleware } from './common/middleware/auth.middleware';
import { errorMiddleware } from './common/middleware/error.middleware';

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// Auth (public)
app.use('/api/auth', authRouter);

// Jobs (requires auth)
app.use('/api/jobs', authMiddleware, jobsRouter);

// Public job view + candidate apply (no auth)
app.use('/api/public', publicRouter);

// Global error handler
app.use(errorMiddleware);

export default app;
