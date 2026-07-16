/**
 * CASH REFUND — Backend Entry Point
 * ----------------------------------------------------------------------
 * npm install express pg dotenv helmet cookie-parser express-rate-limit
 *               argon2 otplib multer cors
 *
 * Run: node server/index.js
 *
 * This is a STARTING SKELETON — review every TODO before deploying.
 */

require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const { Pool } = require('pg');

const { attachUser } = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const claimsRoutes = require('./routes/claims');

// ── Database connection ──────────────────────────────────────────────────
const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : false,
});

// ── Object storage adapter ──────────────────────────────────────────────
// Swap this for Supabase Storage / S3 / R2. Interface used by claims.js:
//   uploadPrivate({ bucket, path, buffer, contentType }) -> storagePath
//   getSignedUrl({ bucket, path, expiresIn })            -> temporary URL
const storage = require('./lib/storage'); // implement per your provider

const app = express();

// ── Security middleware ─────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
    },
  },
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
}));

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN, // exact origin, e.g. https://cashrefund.com
  credentials: true,                    // required for cookies
}));

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(attachUser(db));

// ── Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes(db));
app.use('/api/claims', claimsRoutes(db, storage));

// Health check (for load balancer / uptime monitoring)
app.get('/api/health', (req, res) => res.json({ ok: true }));

// ── Centralized error handler ───────────────────────────────────────────
// Never leak stack traces or internal errors to clients.
app.use((err, req, res, next) => {
  console.error(err); // send to a real logging/monitoring service in production
  if (err.message?.includes('Unsupported file type')) {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: 'An unexpected error occurred.' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`CASH REFUND API listening on port ${PORT}`));
