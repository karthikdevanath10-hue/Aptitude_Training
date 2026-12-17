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

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CSV Template download route for bulk question uploads
app.get('/api/questions/template/csv', (req, res) => {
  const csvHeader = 'prompt,subTopic,difficulty,optionA,optionB,optionC,optionD,correctOption,explanation,companyTags\n';
  const csvSample = '"A can do a work in 15 days and B in 20 days. If they work together for 4 days, what fraction of work is left?","Time & Work",2,"7/15","8/15","11/15","1/3","B","Total work rate is 1/15 + 1/20 = 7/60. In 4 days: 4*(7/60)=7/15. Left=1-7/15=8/15.","TCS;Wipro"\n';
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="aptitude_questions_template.csv"');
  res.send(csvHeader + csvSample);
});

// Health check
app.get('/api/health', (req, res) => {
  const { db } = require('./db');
  res.json({
    status: 'UP',
    database: supabase ? 'Supabase (Active)' : db ? 'SQLite (Active)' : 'Client Fallback / Serverless Mode',
    message: 'Aptitude Training Backend API is running',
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

if (process.env.NODE_ENV !== 'production' || require.main === module) {
  app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`🚀 Aptitude Training Backend running on http://localhost:${PORT}`);
    console.log(`📁 Local Database: C:\\Aptitude\\backend\\data.db`);
    console.log(`===============================================`);
  });
}

module.exports = app;


