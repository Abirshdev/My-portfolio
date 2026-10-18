import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

import projectsRouter from './routes/projects.js';
import messagesRouter from './routes/messages.js';
import analyticsRouter from './routes/analytics.js';
import testimonialsRouter from './routes/testimonials.js';
import blogRouter from './routes/blog.js';
import settingsRouter from './routes/settings.js';
import authRouter from './routes/auth.js';
import experienceRouter from './routes/experience.js';
import navigationRouter from './routes/navigation.js';
import systemRouter from './routes/system.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & utility middleware
app.use(helmet({
  crossOriginResourcePolicy: false,
}));
app.use(cors({
  origin: '*', // Allows Vite dev server & production client
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'portfolio-backend', timestamp: new Date().toISOString() });
});

// Mount API routes
app.use('/api/projects', projectsRouter);
app.use('/api/messages', messagesRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/testimonials', testimonialsRouter);
app.use('/api/blog', blogRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/auth', authRouter);
app.use('/api/experience', experienceRouter);
app.use('/api/navigation', navigationRouter);
app.use('/api/system', systemRouter);

// 404 handler for undefined API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 Portfolio API server listening on http://localhost:${PORT}`);
  console.log(`=======================================================`);
});
