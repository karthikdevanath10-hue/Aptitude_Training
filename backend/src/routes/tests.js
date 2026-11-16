const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { v4: uuidv4 } = require('uuid');

// 1. GET all available tests
router.get('/', (req, res) => {
  const tests = db.prepare(`
    SELECT 
      t.id, t.title, t.description, t.duration_minutes, t.total_marks,
      t.positive_marking, t.negative_marking, t.created_at,
      c.name AS category_name,
      COUNT(tq.question_id) AS total_questions
    FROM tests t
    LEFT JOIN categories c ON t.category_id = c.id
    LEFT JOIN test_questions tq ON t.id = tq.test_id
    WHERE t.is_published = 1
    GROUP BY t.id
    ORDER BY t.created_at DESC
  `).all();

  res.json(tests);
});

// 2. GET single test info (metadata only, no questions)
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const test = db.prepare(`
    SELECT 
      t.*, c.name AS category_name,
      COUNT(tq.question_id) AS total_questions
    FROM tests t
    LEFT JOIN categories c ON t.category_id = c.id
    LEFT JOIN test_questions tq ON t.id = tq.test_id
    WHERE t.id = ?
    GROUP BY t.id
  `).get(id);

  if (!test) {
    return res.status(404).json({ error: 'Test not found' });
  }

  res.json(test);
});

// CREATE a new test (Admin)
router.post('/', (req, res) => {
  const { title, description, category_id, duration_minutes, total_marks, positive_marking, negative_marking, question_ids = [] } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Test title is required' });
  }

  const id = uuidv4();
  const createTx = db.transaction(() => {
    db.prepare(`
      INSERT INTO tests (id, title, description, category_id, duration_minutes, total_marks, positive_marking, negative_marking, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      id,
      title,
      description || '',
      category_id || null,
      parseInt(duration_minutes || 15, 10),
      parseFloat(total_marks || (question_ids.length > 0 ? question_ids.length * (positive_marking || 1.0) : 10.0)),
      parseFloat(positive_marking || 1.0),
      parseFloat(negative_marking || 0.25)
    );

    const insertTQ = db.prepare('INSERT INTO test_questions (test_id, question_id, display_order) VALUES (?, ?, ?)');
    if (Array.isArray(question_ids) && question_ids.length > 0) {
      question_ids.forEach((qId, idx) => {
        insertTQ.run(id, qId, idx + 1);
      });
    } else {
      let availableQ = [];
      if (category_id) {
        availableQ = db.prepare(`
          SELECT q.id FROM questions q
          JOIN sub_topics st ON q.sub_topic_id = st.id
          WHERE st.category_id = ?
          LIMIT 10
        `).all(category_id);
      }
      if (availableQ.length === 0) {
        availableQ = db.prepare('SELECT id FROM questions LIMIT 10').all();
      }
      availableQ.forEach((q, idx) => {
        insertTQ.run(id, q.id, idx + 1);
      });
    }
  });

  try {
    createTx();
    res.status(201).json({ id, message: 'Test created successfully' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to create test: ' + e.message });
  }
});

// UPDATE test details (Admin)
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { title, description, category_id, duration_minutes, total_marks, positive_marking, negative_marking, is_published } = req.body;

  try {
    db.prepare(`
      UPDATE tests
      SET title = COALESCE(?, title),
          description = COALESCE(?, description),
          category_id = COALESCE(?, category_id),
          duration_minutes = COALESCE(?, duration_minutes),
          total_marks = COALESCE(?, total_marks),
          positive_marking = COALESCE(?, positive_marking),
          negative_marking = COALESCE(?, negative_marking),
          is_published = COALESCE(?, is_published)
      WHERE id = ?
    `).run(
      title || null,
      description !== undefined ? description : null,
      category_id !== undefined ? category_id : null,
      duration_minutes ? parseInt(duration_minutes, 10) : null,
      total_marks ? parseFloat(total_marks) : null,
      positive_marking ? parseFloat(positive_marking) : null,
      negative_marking ? parseFloat(negative_marking) : null,
      is_published !== undefined ? is_published : null,
      id
    );

    res.json({ success: true, message: 'Test updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update test: ' + err.message });
  }
});

// DELETE test (Admin)
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  try {
    const deleteTx = db.transaction(() => {
      db.prepare('DELETE FROM test_questions WHERE test_id = ?').run(id);
      db.prepare('DELETE FROM tests WHERE id = ?').run(id);
    });
    deleteTx();
    res.json({ success: true, message: 'Test deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete test: ' + err.message });
  }
});

// 3. START TEST: Creates attempt with server deadline and delivers SANITIZED questions
router.post('/:id/start', (req, res) => {
  const { id } = req.params;
  const userId = req.body.userId || 'demo-student-id';

  const test = db.prepare('SELECT * FROM tests WHERE id = ?').get(id);
  if (!test) {
    return res.status(404).json({ error: 'Test not found' });
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + test.duration_minutes * 60 * 1000);
  const attemptId = uuidv4();

  // Create attempt record
  db.prepare(`
    INSERT INTO test_attempts (id, user_id, test_id, started_at, expires_at, status)
    VALUES (?, ?, ?, ?, ?, 'IN_PROGRESS')
  `).run(attemptId, userId, id, now.toISOString(), expiresAt.toISOString());

  // Fetch test questions
  const questions = db.prepare(`
    SELECT 
      q.id, q.prompt, q.difficulty, q.options,
      st.name AS sub_topic_name,
      c.name AS category_name,
      tq.display_order,
      GROUP_CONCAT(ct.name, ', ') AS companies
    FROM test_questions tq
    JOIN questions q ON tq.question_id = q.id
    JOIN sub_topics st ON q.sub_topic_id = st.id
    JOIN categories c ON st.category_id = c.id
    LEFT JOIN question_companies qc ON q.id = qc.question_id
    LEFT JOIN company_tags ct ON qc.company_id = ct.id
    WHERE tq.test_id = ?
    GROUP BY q.id
    ORDER BY tq.display_order ASC
  `).all(id);

  // SANITIZE: Strictly remove `correct_option_id` and `explanation` from client payload!
  const sanitizedQuestions = questions.map(q => ({
    id: q.id,
    prompt: q.prompt,
    difficulty: q.difficulty,
    sub_topic_name: q.sub_topic_name,
    category_name: q.category_name,
    display_order: q.display_order,
    companies: q.companies ? q.companies.split(', ') : [],
    options: JSON.parse(q.options)
  }));

  res.json({
    attempt_id: attemptId,
    test_id: test.id,
    title: test.title,
    duration_minutes: test.duration_minutes,
    started_at: now.toISOString(),
    expires_at: expiresAt.toISOString(),
    positive_marking: test.positive_marking,
    negative_marking: test.negative_marking,
    questions: sanitizedQuestions
  });
});

// 4. CHECK ATTEMPT STATUS & REMAINING TIME
router.get('/attempt/:attemptId/status', (req, res) => {
  const { attemptId } = req.params;
  const attempt = db.prepare(`
    SELECT 
      ta.*, t.title, t.duration_minutes, t.positive_marking, t.negative_marking
    FROM test_attempts ta
    JOIN tests t ON ta.test_id = t.id
    WHERE ta.id = ?
  `).get(attemptId);

  if (!attempt) {
    return res.status(404).json({ error: 'Attempt not found' });
  }

  const now = new Date();
  const expiresAt = new Date(attempt.expires_at);
  const remainingSeconds = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 1000));

  res.json({
    attempt_id: attempt.id,
    test_id: attempt.test_id,
    title: attempt.title,
    status: attempt.status,
    started_at: attempt.started_at,
    expires_at: attempt.expires_at,
    server_time: now.toISOString(),
    remaining_seconds: remainingSeconds,
    is_expired: remainingSeconds <= 0
  });
});

// 5. EVALUATION LOGIC: Submit responses, grade test, update streak, return full report
router.post('/attempt/:attemptId/submit', (req, res) => {
  const { attemptId } = req.params;
  const { responses = [] } = req.body; // Array of { question_id, selected_option_id, time_spent_seconds }

  const attempt = db.prepare(`
    SELECT ta.*, t.positive_marking, t.negative_marking, t.title
    FROM test_attempts ta
    JOIN tests t ON ta.test_id = t.id
    WHERE ta.id = ?
  `).get(attemptId);

  if (!attempt) {
    return res.status(404).json({ error: 'Attempt not found' });
  }

  if (attempt.status === 'SUBMITTED') {
    return res.status(400).json({ error: 'Attempt has already been evaluated' });
  }

  const now = new Date();
  const expiresAt = new Date(attempt.expires_at);
  // Leeway of 15 seconds to compensate for client-server network transit
  const isGraceExpired = now.getTime() > (expiresAt.getTime() + 15000);

  // Evaluate inside a transactional block
  const evaluateTransaction = db.transaction(() => {
    // Fetch real questions with correct answers and explanations
    const questionIds = responses.map(r => r.question_id);
    let questionsMap = new Map();

    if (questionIds.length > 0) {
      const placeholders = questionIds.map(() => '?').join(',');
      const rows = db.prepare(`
        SELECT q.id, q.prompt, q.options, q.correct_option_id, q.explanation, q.difficulty,
               st.name AS sub_topic_name, c.name AS category_name
        FROM questions q
        JOIN sub_topics st ON q.sub_topic_id = st.id
        JOIN categories c ON st.category_id = c.id
        WHERE q.id IN (${placeholders})
      `).all(...questionIds);

      rows.forEach(q => questionsMap.set(q.id, q));
    }

    let totalScore = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;
    let totalTimeSpent = 0;

    const insertResponse = db.prepare(`
      INSERT OR REPLACE INTO attempt_responses (id, attempt_id, question_id, selected_option_id, is_correct, time_spent_seconds, marks_awarded)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const detailedBreakdown = [];

    for (const item of responses) {
      const q = questionsMap.get(item.question_id);
      if (!q) continue;

      const respId = uuidv4();
      const selected = item.selected_option_id;
      const isAttempted = selected !== null && selected !== undefined && selected !== '';
      const isCorrect = isAttempted && selected === q.correct_option_id;
      const timeSpent = item.time_spent_seconds || 0;
      totalTimeSpent += timeSpent;

      let marks = 0.0;
      if (isAttempted) {
        if (isCorrect) {
          marks = attempt.positive_marking;
          correctCount++;
        } else {
          marks = -attempt.negative_marking;
          incorrectCount++;
        }
      } else {
        unattemptedCount++;
      }

      totalScore += marks;

      insertResponse.run(
        respId,
        attemptId,
        item.question_id,
        selected || null,
        isCorrect ? 1 : 0,
        timeSpent,
        marks
      );

      detailedBreakdown.push({
        question_id: q.id,
        prompt: q.prompt,
        options: JSON.parse(q.options),
        selected_option_id: selected || null,
        correct_option_id: q.correct_option_id,
        is_correct: isCorrect,
        is_attempted: isAttempted,
        marks_awarded: marks,
        time_spent_seconds: timeSpent,
        explanation: q.explanation,
        sub_topic_name: q.sub_topic_name,
        category_name: q.category_name,
        difficulty: q.difficulty
      });
    }

    const totalAttempted = correctCount + incorrectCount;
    const accuracy = totalAttempted > 0 ? ((correctCount / totalAttempted) * 100) : 0.0;
    const finalScore = parseFloat(totalScore.toFixed(2));

    // Update attempt
    db.prepare(`
      UPDATE test_attempts
      SET status = ?, submitted_at = ?, score = ?, accuracy_percentage = ?, total_time_spent_seconds = ?
      WHERE id = ?
    `).run(
      isGraceExpired ? 'EXPIRED' : 'SUBMITTED',
      now.toISOString(),
      finalScore,
      parseFloat(accuracy.toFixed(2)),
      totalTimeSpent,
      attemptId
    );

    // Update Daily Streak & Activity
    updateUserStreakAndActivity(attempt.user_id, totalAttempted, totalTimeSpent);

    return {
      attempt_id: attemptId,
      test_title: attempt.title,
      status: isGraceExpired ? 'EXPIRED' : 'SUBMITTED',
      total_score: finalScore,
      accuracy_percentage: parseFloat(accuracy.toFixed(2)),
      total_time_spent_seconds: totalTimeSpent,
      correct_count: correctCount,
      incorrect_count: incorrectCount,
      unattempted_count: unattemptedCount,
      total_questions: responses.length,
      breakdown: detailedBreakdown
    };
  });

  try {
    const report = evaluateTransaction();
    res.json(report);
  } catch (err) {
    console.error('Evaluation error:', err);
    res.status(500).json({ error: 'Failed to evaluate test: ' + err.message });
  }
});

// 6. GET RESULTS REPORT FOR A PREVIOUS ATTEMPT
router.get('/attempt/:attemptId/results', (req, res) => {
  const { attemptId } = req.params;

  const attempt = db.prepare(`
    SELECT ta.*, t.title AS test_title, t.positive_marking, t.negative_marking
    FROM test_attempts ta
    JOIN tests t ON ta.test_id = t.id
    WHERE ta.id = ?
  `).get(attemptId);

  if (!attempt) {
    return res.status(404).json({ error: 'Attempt not found' });
  }

  const responses = db.prepare(`
    SELECT 
      ar.question_id, ar.selected_option_id, ar.is_correct, ar.time_spent_seconds, ar.marks_awarded,
      q.prompt, q.options, q.correct_option_id, q.explanation, q.difficulty,
      st.name AS sub_topic_name, c.name AS category_name
    FROM attempt_responses ar
    JOIN questions q ON ar.question_id = q.id
    JOIN sub_topics st ON q.sub_topic_id = st.id
    JOIN categories c ON st.category_id = c.id
    WHERE ar.attempt_id = ?
  `).all(attemptId);

  const formattedResponses = responses.map(r => ({
    ...r,
    options: JSON.parse(r.options),
    is_correct: Boolean(r.is_correct),
    is_attempted: r.selected_option_id !== null
  }));

  const correctCount = formattedResponses.filter(r => r.is_correct).length;
  const attemptedCount = formattedResponses.filter(r => r.is_attempted).length;
  const incorrectCount = attemptedCount - correctCount;
  const unattemptedCount = formattedResponses.length - attemptedCount;

  res.json({
    attempt_id: attempt.id,
    test_title: attempt.test_title,
    status: attempt.status,
    started_at: attempt.started_at,
    submitted_at: attempt.submitted_at,
    total_score: attempt.score,
    accuracy_percentage: attempt.accuracy_percentage,
    total_time_spent_seconds: attempt.total_time_spent_seconds,
    correct_count: correctCount,
    incorrect_count: incorrectCount,
    unattempted_count: unattemptedCount,
    total_questions: formattedResponses.length,
    breakdown: formattedResponses
  });
});

// Helper function to update user streak & daily heatmap
function updateUserStreakAndActivity(userId, questionsSolved, timeSpent) {
  const today = new Date().toISOString().split('T')[0];

  // 1. Daily activity table upsert
  db.prepare(`
    INSERT INTO daily_user_activity (user_id, activity_date, tests_completed, questions_attempted, total_time_spent_seconds)
    VALUES (?, ?, 1, ?, ?)
    ON CONFLICT (user_id, activity_date)
    DO UPDATE SET
      tests_completed = daily_user_activity.tests_completed + 1,
      questions_attempted = daily_user_activity.questions_attempted + excluded.questions_attempted,
      total_time_spent_seconds = daily_user_activity.total_time_spent_seconds + excluded.total_time_spent_seconds
  `).run(userId, today, questionsSolved, timeSpent);

  // 2. User streak calculation
  const user = db.prepare('SELECT current_streak, longest_streak, last_active_date FROM users WHERE id = ?').get(userId);
  if (!user) return;

  let newStreak = user.current_streak;
  const lastActive = user.last_active_date;

  if (lastActive === today) {
    if (!newStreak || newStreak <= 0) newStreak = 1;
  } else if (lastActive) {
    const lastDate = new Date(lastActive);
    const currDate = new Date(today);
    const diffDays = Math.floor((currDate.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));

    if (diffDays === 1) {
      newStreak += 1;
    } else {
      newStreak = 1;
    }
  } else {
    newStreak = 1;
  }

  const longestStreak = Math.max(newStreak, user.longest_streak || 0);

  db.prepare(`
    UPDATE users 
    SET current_streak = ?, longest_streak = ?, last_active_date = ?
    WHERE id = ?
  `).run(newStreak, longestStreak, today, userId);
}

module.exports = router;

