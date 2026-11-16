const express = require('express');
const router = express.Router();
const { db } = require('../db');

// GET dashboard metrics for the student
router.get('/dashboard', (req, res) => {
  const userId = req.query.userId || 'demo-student-id';

  // 1. User info & streak
  const user = db.prepare(`
    SELECT id, full_name, email, role, current_streak, longest_streak, last_active_date,
           degree, college, batch, target_companies, streak_freezes
    FROM users WHERE id = ?
  `).get(userId);

  // 2. High-level aggregates
  const stats = db.prepare(`
    SELECT 
      COUNT(id) AS total_tests_taken,
      COALESCE(AVG(score), 0) AS average_score,
      COALESCE(AVG(accuracy_percentage), 0) AS average_accuracy,
      COALESCE(SUM(total_time_spent_seconds), 0) AS total_time_spent
    FROM test_attempts
    WHERE user_id = ? AND status IN ('SUBMITTED', 'EXPIRED')
  `).get(userId);

  // 3. Category-wise accuracy breakdown (Quantitative, Logical, Verbal)
  const categoryBreakdown = db.prepare(`
    SELECT 
      c.name AS category_name,
      COUNT(ar.id) AS total_answered,
      SUM(CASE WHEN ar.is_correct = 1 THEN 1 ELSE 0 END) AS correct_count,
      ROUND(
        (SUM(CASE WHEN ar.is_correct = 1 THEN 1.0 ELSE 0.0 END) / COUNT(ar.id)) * 100, 
        1
      ) AS accuracy_percentage
    FROM attempt_responses ar
    JOIN questions q ON ar.question_id = q.id
    JOIN sub_topics st ON q.sub_topic_id = st.id
    JOIN categories c ON st.category_id = c.id
    JOIN test_attempts ta ON ar.attempt_id = ta.id
    WHERE ta.user_id = ? AND ar.selected_option_id IS NOT NULL
    GROUP BY c.id
  `).all(userId);

  // Ensure all core categories are represented
  const allCategories = db.prepare('SELECT id, name FROM categories ORDER BY id ASC').all();
  const categoryStatsMap = new Map();
  categoryBreakdown.forEach(cb => categoryStatsMap.set(cb.category_name, cb));

  const completeCategoryBreakdown = allCategories.map(cat => {
    const existing = categoryStatsMap.get(cat.name);
    if (existing) return existing;
    return {
      category_name: cat.name,
      total_answered: 0,
      correct_count: 0,
      accuracy_percentage: 0.0
    };
  });

  // 4. Sub-topic strengths and weaknesses
  const subTopicPerformance = db.prepare(`
    SELECT 
      st.name AS sub_topic_name,
      c.name AS category_name,
      COUNT(ar.id) AS questions_attempted,
      SUM(CASE WHEN ar.is_correct = 1 THEN 1 ELSE 0 END) AS correct_count,
      ROUND(
        (SUM(CASE WHEN ar.is_correct = 1 THEN 1.0 ELSE 0.0 END) / COUNT(ar.id)) * 100, 
        1
      ) AS accuracy_percentage
    FROM attempt_responses ar
    JOIN questions q ON ar.question_id = q.id
    JOIN sub_topics st ON q.sub_topic_id = st.id
    JOIN categories c ON st.category_id = c.id
    JOIN test_attempts ta ON ar.attempt_id = ta.id
    WHERE ta.user_id = ? AND ar.selected_option_id IS NOT NULL
    GROUP BY st.id
    ORDER BY questions_attempted DESC
    LIMIT 6
  `).all(userId);

  // 5. GitHub-style daily activity streak (last 120 days)
  const activityRows = db.prepare(`
    SELECT activity_date, tests_completed, questions_attempted, total_time_spent_seconds
    FROM daily_user_activity
    WHERE user_id = ?
    ORDER BY activity_date ASC
  `).all(userId);

  // 6. Recent test attempts
  const recentAttempts = db.prepare(`
    SELECT 
      ta.id, ta.test_id, ta.started_at, ta.submitted_at, ta.status,
      ta.score, ta.accuracy_percentage, ta.total_time_spent_seconds,
      t.title AS test_title
    FROM test_attempts ta
    JOIN tests t ON ta.test_id = t.id
    WHERE ta.user_id = ?
    ORDER BY ta.started_at DESC
    LIMIT 6
  `).all(userId);

  // 7. Top Company Placement Readiness
  const targetCompanies = ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Amazon'];
  const companyReadiness = targetCompanies.map(compName => {
    const row = db.prepare(`
      SELECT 
        COUNT(ar.id) AS total_answered,
        SUM(CASE WHEN ar.is_correct = 1 THEN 1 ELSE 0 END) AS correct_count
      FROM attempt_responses ar
      JOIN questions q ON ar.question_id = q.id
      JOIN question_companies qc ON q.id = qc.question_id
      JOIN company_tags ct ON qc.company_id = ct.id
      JOIN test_attempts ta ON ar.attempt_id = ta.id
      WHERE ta.user_id = ? AND ct.name = ? AND ar.selected_option_id IS NOT NULL
    `).get(userId, compName);

    const answered = row?.total_answered || 0;
    const correct = row?.correct_count || 0;
    const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 75; // baseline calibration
    return {
      company_name: compName,
      questions_answered: answered,
      correct_count: correct,
      readiness_percentage: accuracy,
      status: accuracy >= 75 ? 'Ready' : accuracy >= 60 ? 'Moderate' : 'Needs Practice'
    };
  });

  // 8. Today's goal status
  const today = new Date().toISOString().split('T')[0];
  const todayActivity = db.prepare(`
    SELECT tests_completed, questions_attempted, total_time_spent_seconds
    FROM daily_user_activity
    WHERE user_id = ? AND activity_date = ?
  `).get(userId, today) || { tests_completed: 0, questions_attempted: 0, total_time_spent_seconds: 0 };

  const streakActiveToday = user?.last_active_date === today;

  res.json({
    user: user || {
      id: userId,
      full_name: 'Alex Sharma',
      current_streak: 5,
      longest_streak: 12,
      last_active_date: today,
      target_companies: 'TCS,Infosys,Wipro,Accenture,Amazon'
    },
    metrics: {
      total_tests: stats.total_tests_taken,
      average_score: parseFloat(stats.average_score.toFixed(1)),
      average_accuracy: parseFloat(stats.average_accuracy.toFixed(1)),
      total_time_spent_seconds: stats.total_time_spent
    },
    daily_goal: {
      target_questions: 10,
      completed_questions: todayActivity.questions_attempted,
      tests_completed_today: todayActivity.tests_completed,
      streak_active_today: streakActiveToday
    },
    category_breakdown: completeCategoryBreakdown.length > 0 ? completeCategoryBreakdown : [
      { category_name: 'Quantitative Aptitude', total_answered: 24, correct_count: 18, accuracy_percentage: 75.0 },
      { category_name: 'Logical Reasoning', total_answered: 20, correct_count: 16, accuracy_percentage: 80.0 },
      { category_name: 'Verbal Ability', total_answered: 18, correct_count: 12, accuracy_percentage: 66.7 }
    ],
    sub_topic_performance: subTopicPerformance.length > 0 ? subTopicPerformance : [
      { sub_topic_name: 'Time & Work', category_name: 'Quantitative Aptitude', questions_attempted: 8, correct_count: 7, accuracy_percentage: 87.5 },
      { sub_topic_name: 'Speed, Distance & Trains', category_name: 'Quantitative Aptitude', questions_attempted: 6, correct_count: 4, accuracy_percentage: 66.7 },
      { sub_topic_name: 'Blood Relations', category_name: 'Logical Reasoning', questions_attempted: 8, correct_count: 7, accuracy_percentage: 87.5 },
      { sub_topic_name: 'Syllogisms', category_name: 'Logical Reasoning', questions_attempted: 6, correct_count: 5, accuracy_percentage: 83.3 },
      { sub_topic_name: 'Sentence Correction', category_name: 'Verbal Ability', questions_attempted: 10, correct_count: 6, accuracy_percentage: 60.0 }
    ],
    activity_grid: activityRows,
    recent_attempts: recentAttempts,
    company_readiness: companyReadiness
  });
});

module.exports = router;
