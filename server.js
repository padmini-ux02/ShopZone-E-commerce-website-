require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./src/routes/authRoutes');

const app = express();

// ── Middleware ──────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger
app.use((req, _res, next) => {
  console.log(`[AUTH] ${req.method} ${req.url}`);
  next();
});

// ── Routes ─────────────────────────────────────────────────
app.use('/', authRoutes);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'Auth Service OK' }));

// 404 handler
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[AUTH ERROR]', err.message);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });
});

// ── Database & Server ───────────────────────────────────────
const PORT = process.env.AUTH_PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce_auth';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ Auth Service — MongoDB connected');
    app.listen(PORT, () => console.log(`🚀 Auth Service running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('❌ Auth Service — MongoDB connection failed:', err.message);
    process.exit(1);
  });
