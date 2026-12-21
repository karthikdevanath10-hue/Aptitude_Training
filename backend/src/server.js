const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const express = require('express');
const cors = require('cors');
const { initDatabase } = require('./db');
const { supabase } = require('./supabaseClient');

const questionsRouter = require('./routes/questions');
const testsRouter = require('./routes/tests');
const analyticsRouter = require('./routes/analytics');
const userRouter = require('./routes/user');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize SQLite database & tables if available locally
try {
  initDatabase();
} catch (e) {
  console.warn('Init notice:', e.message);
}

// Security headers middleware (lightweight helmet-style defaults)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.removeHeader('X-Powered-By');
  next();
});

// Lightweight in-memory rate limiter (skipped in test environment)
// Supports custom keyFn so campus NAT Wi-Fi labs sharing one IP don't lock out unrelated students.
const rateLimitBuckets = new Map();
function createRateLimiter({ windowMs, max, keyFn }) {
  return (req, res, next) => {
    if (process.env.NODE_ENV === 'test') return next();
    const key = keyFn
      ? keyFn(req)
      : `${req.ip || 'unknown'}:${req.baseUrl || req.path.split('/').slice(0, 3).join('/')}`;
    const now = Date.now();
    const bucket = rateLimitBuckets.get(key);
    if (!bucket || now - bucket.start > windowMs) {
      rateLimitBuckets.set(key, { start: now, count: 1 });
      return next();
    }
    bucket.count += 1;
    if (bucket.count > max) {
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment and try again.',
      });
    }
    return next();
  };
}

// Structured slow-request logger (never logs passwords, tokens, or answers)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    if (ms > 1000 && process.env.NODE_ENV !== 'test') {
      console.warn(`[SlowAPI] ${req.method} ${req.path} -> ${res.statusCode} (${ms}ms)`);
    }
  });
  next();
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(
  '/api/user/login',
  createRateLimiter({
    windowMs: 60 * 1000,
    max: 30,
    keyFn: (req) =>
      `login:${req.ip || 'unknown'}:${String(req.body?.email || '').toLowerCase().trim()}`,
  })
);
app.use(
  '/api/user/signup',
  createRateLimiter({
    windowMs: 60 * 1000,
    max: 25,
    keyFn: (req) =>
      `signup:${req.ip || 'unknown'}:${String(req.body?.email || '').toLowerCase().trim()}`,
  })
);
app.use('/api/', createRateLimiter({ windowMs: 60 * 1000, max: 600 }));

// CSV Template download route for bulk question uploads
app.get('/api/questions/template/csv', (req, res) => {
  const csvHeader = 'prompt,subTopic,difficulty,optionA,optionB,optionC,optionD,correctOption,explanation,companyTags\n';
  const csvSample = '"A can do a work in 15 days and B in 20 days. If they work together for 4 days, what fraction of work is left?","Time & Work",2,"7/15","8/15","11/15","1/3","B","Total work rate is 1/15 + 1/20 = 7/60. In 4 days: 4*(7/60)=7/15. Left=1-7/15=8/15.","TCS;Wipro"\n';
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="aptitude_questions_template.csv"');
  res.send(csvHeader + csvSample);
});

// Health check with lightweight database reachability check
app.get('/api/health', async (req, res) => {
  const { db } = require('./db');
  let dbHealthy = true;
  if (supabase) {
    try {
      const { error } = await supabase.from('categories').select('id').limit(1);
      if (error) dbHealthy = false;
    } catch {
      dbHealthy = false;
    }
  } else if (!db) {
    dbHealthy = false;
  }

  const status = dbHealthy ? 'UP' : 'DEGRADED';
  res.status(dbHealthy ? 200 : 503).json({
    status,
    database: supabase
      ? dbHealthy
        ? 'Supabase (Active)'
        : 'Supabase (Degraded)'
      : db
      ? 'SQLite (Active)'
      : 'Client Fallback / Serverless Mode',
    message: dbHealthy
      ? 'AptitudeX Backend API is running'
      : 'Database temporarily unavailable; frontend shell remains online',
    security: {
      headers: true,
      rateLimiting: process.env.NODE_ENV !== 'test',
    },
    timestamp: new Date().toISOString()
  });
});

// Guard middleware for serverless environment where neither SQLite nor Supabase is configured
app.use((req, res, next) => {
  const { db } = require('./db');
  if (!db && !supabase && req.path.startsWith('/api/')) {
    return res.status(503).json({
      error: 'No backend database is mounted in this environment.',
      mode: 'CLIENT_STORAGE_FALLBACK'
    });
  }
  next();
});

// API Routes
app.use('/api/questions', questionsRouter);
app.use('/api/tests', testsRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/user', userRouter);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`🚀 AptitudeX Backend running on http://localhost:${PORT}`);
    console.log(`📁 Local Database: C:\\Aptitude\\backend\\data.db`);
    console.log(`===============================================`);
  });
}

module.exports = app;


