const express = require('express');
const router = express.Router();
const { db } = require('../db');

// GET user profile and preparation statistics
router.get('/profile', (req, res) => {
  const userId = req.query.userId || 'demo-student-id';

  let user = db.prepare(`
    SELECT id, email, full_name, role, current_streak, longest_streak, last_active_date,
           degree, college, batch, target_companies, streak_freezes, created_at
    FROM users WHERE id = ?
  `).get(userId);

  if (!user) {
    user = {
      id: userId,
      email: 'student@aptitudetraining.com',
      full_name: 'Alex Sharma',
      role: 'STUDENT',
      current_streak: 5,
      longest_streak: 12,
      last_active_date: new Date().toISOString().split('T')[0],
      degree: 'B.Tech - Computer Science & Engineering',
      college: 'National Institute of Technology',
      batch: '2026',
      target_companies: 'TCS,Infosys,Wipro,Accenture,Amazon',
      streak_freezes: 1
    };
  }

  // Calculate user lifetime stats
  const stats = db.prepare(`
    SELECT 
      COUNT(id) AS total_tests_taken,
      COALESCE(AVG(score), 0) AS average_score,
      COALESCE(AVG(accuracy_percentage), 0) AS average_accuracy,
      COALESCE(SUM(total_time_spent_seconds), 0) AS total_time_spent
    FROM test_attempts
    WHERE user_id = ? AND status IN ('SUBMITTED', 'EXPIRED')
  `).get(userId);

  const questionsCount = db.prepare(`
    SELECT COUNT(ar.id) as count
    FROM attempt_responses ar
    JOIN test_attempts ta ON ar.attempt_id = ta.id
    WHERE ta.user_id = ? AND ar.selected_option_id IS NOT NULL
  `).get(userId);

  // Return formatted target companies as array
  const targetCompanies = user.target_companies
    ? (typeof user.target_companies === 'string' ? user.target_companies.split(',').map(s => s.trim()) : user.target_companies)
    : ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Amazon'];

  res.json({
    ...user,
    target_companies: targetCompanies,
    stats: {
      total_tests: stats.total_tests_taken || 0,
      total_questions_solved: questionsCount?.count || 0,
      average_accuracy: parseFloat((stats.average_accuracy || 0).toFixed(1)),
      average_score: parseFloat((stats.average_score || 0).toFixed(1)),
      total_time_spent_seconds: stats.total_time_spent || 0
    }
  });
});

// UPDATE user profile
router.put('/profile', (req, res) => {
  const userId = req.body.userId || 'demo-student-id';
  const { full_name, email, degree, college, batch, target_companies } = req.body;

  const targetCompaniesStr = Array.isArray(target_companies)
    ? target_companies.join(',')
    : (target_companies || 'TCS,Infosys,Wipro,Accenture,Amazon');

  try {
    db.prepare(`
      UPDATE users
      SET full_name = COALESCE(?, full_name),
          email = COALESCE(?, email),
          degree = COALESCE(?, degree),
          college = COALESCE(?, college),
          batch = COALESCE(?, batch),
          target_companies = ?
      WHERE id = ?
    `).run(
      full_name || null,
      email || null,
      degree || null,
      college || null,
      batch || null,
      targetCompaniesStr,
      userId
    );

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        ...updated,
        target_companies: updated.target_companies ? updated.target_companies.split(',') : []
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile: ' + err.message });
  }
});

// RESET progress & streak
router.post('/reset', (req, res) => {
  const userId = req.body.userId || 'demo-student-id';

  try {
    const resetTx = db.transaction(() => {
      // 1. Delete user attempts and attempt responses
      const attempts = db.prepare('SELECT id FROM test_attempts WHERE user_id = ?').all(userId);
      const attemptIds = attempts.map(a => a.id);

      if (attemptIds.length > 0) {
        const placeholders = attemptIds.map(() => '?').join(',');
        db.prepare(`DELETE FROM attempt_responses WHERE attempt_id IN (${placeholders})`).run(...attemptIds);
        db.prepare(`DELETE FROM test_attempts WHERE user_id = ?`).run(userId);
      }

      // 2. Clear daily user activity
      db.prepare('DELETE FROM daily_user_activity WHERE user_id = ?').run(userId);

      // 3. Reset streak in users table
      db.prepare(`
        UPDATE users
        SET current_streak = 0, longest_streak = 0, last_active_date = NULL
        WHERE id = ?
      `).run(userId);
    });

    resetTx();
    res.json({ success: true, message: 'All practice history, attempts, and streaks have been reset.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset account: ' + err.message });
  }
});

// USE STREAK FREEZE / REPAIR
router.post('/streak/freeze', (req, res) => {
  const userId = req.body.userId || 'demo-student-id';

  const user = db.prepare('SELECT current_streak, streak_freezes FROM users WHERE id = ?').get(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  if ((user.streak_freezes || 0) <= 0) {
    return res.status(400).json({ error: 'No streak protection tokens available' });
  }

  const today = new Date().toISOString().split('T')[0];
  db.prepare(`
    UPDATE users
    SET streak_freezes = streak_freezes - 1,
        last_active_date = ?
    WHERE id = ?
  `).run(today, userId);

  res.json({ success: true, message: 'Streak protection activated successfully for today!' });
});

module.exports = router;
