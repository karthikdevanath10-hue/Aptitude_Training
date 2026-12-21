const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { supabase } = require('../supabaseClient');
const { computeNextStreak, getTodayDateStr } = require('../streakUtils');
const { v4: uuidv4 } = require('uuid');

// 1. GET all available tests
router.get('/', async (req, res) => {
  if (supabase) {
    try {
      const [{ data: tests, error: tErr }, { data: cats }, { data: tqRows }] = await Promise.all([
        supabase
          .from('tests')
          .select('id, title, description, category_id, duration_minutes, total_marks, positive_marking, negative_marking, created_at')
          .eq('is_published', true)
          .order('created_at', { ascending: false }),
        supabase.from('categories').select('id, name'),
        supabase.from('test_questions').select('test_id, question_id'),
      ]);
      if (tErr) throw tErr;

      const catMap = new Map((cats || []).map((c) => [c.id, c.name]));
      const countMap = new Map();
      (tqRows || []).forEach((r) => {
        countMap.set(r.test_id, (countMap.get(r.test_id) || 0) + 1);
      });

      const formatted = (tests || []).map((t) => ({
        ...t,
        category_name: t.category_id ? catMap.get(t.category_id) || null : null,
        total_questions: countMap.get(t.id) || 0,
      }));
      return res.json(formatted);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to load tests: ' + err.message });
    }
  }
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
router.post('/', async (req, res) => {
  const { title, description, category_id, duration_minutes, total_marks, positive_marking, negative_marking, question_ids = [] } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Test title is required' });
  }

  const id = uuidv4();

  if (supabase) {
    try {
      const { error: insErr } = await supabase.from('tests').insert({
        id,
        title,
        description: description || '',
        category_id: category_id ? parseInt(category_id, 10) : null,
        duration_minutes: parseInt(duration_minutes || 15, 10),
        total_marks: parseFloat(total_marks || (question_ids.length > 0 ? question_ids.length * (positive_marking || 1.0) : 10.0)),
        positive_marking: parseFloat(positive_marking || 1.0),
        negative_marking: parseFloat(negative_marking || 0.25),
        is_published: true,
      });
      if (insErr) throw insErr;

      let targetQIds = Array.isArray(question_ids) ? question_ids : [];
      if (targetQIds.length === 0) {
        const [{ data: allQs }, { data: allSts }] = await Promise.all([
          supabase.from('questions').select('id, sub_topic_id').eq('is_active', true),
          supabase.from('sub_topics').select('id, category_id'),
        ]);
        const stCatMap = new Map((allSts || []).map((s) => [s.id, s.category_id]));
        const matching = (allQs || []).filter(
          (q) => !category_id || String(stCatMap.get(q.sub_topic_id)) === String(category_id)
        );
        targetQIds = matching.slice(0, 10).map((q) => q.id);
      }

      if (targetQIds.length > 0) {
        const tqRows = targetQIds.map((qId, idx) => ({
          test_id: id,
          question_id: qId,
          display_order: idx + 1,
        }));
        await supabase.from('test_questions').insert(tqRows);
      }

      return res.status(201).json({ id, message: 'Test created successfully' });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to create test: ' + err.message });
    }
  }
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
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (supabase) {
    try {
      await supabase.from('test_questions').delete().eq('test_id', id);
      const { error } = await supabase.from('tests').delete().eq('id', id);
      if (error) throw error;
      return res.json({ success: true, message: 'Test deleted successfully' });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to delete test: ' + err.message });
    }
  }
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
router.post('/:id/start', async (req, res) => {
  const { id } = req.params;
  const userId = req.body.userId || 'demo-student-id';

  if (supabase) {
    try {
      const { data: test, error: tErr } = await supabase
        .from('tests')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (tErr) throw tErr;
      if (!test) return res.status(404).json({ error: 'Test not found' });

      const now = new Date();
      const expiresAt = new Date(now.getTime() + test.duration_minutes * 60 * 1000);
      const attemptId = uuidv4();

      const { data: existingUser } = await supabase.from('users').select('id').eq('id', userId).maybeSingle();
      if (existingUser) {
        await supabase.from('test_attempts').insert({
          id: attemptId,
          user_id: userId,
          test_id: id,
          started_at: now.toISOString(),
          expires_at: expiresAt.toISOString(),
          status: 'IN_PROGRESS',
        });
      }

      const [{ data: tqRows }, { data: qRows }, { data: stRows }, { data: catRows }] = await Promise.all([
        supabase.from('test_questions').select('*').eq('test_id', id).order('display_order', { ascending: true }),
        supabase.from('questions').select('*').eq('is_active', true),
        supabase.from('sub_topics').select('*'),
        supabase.from('categories').select('*'),
      ]);

      const qMap = new Map((qRows || []).map((q) => [q.id, q]));
      const stMap = new Map((stRows || []).map((s) => [s.id, s]));
      const catMap = new Map((catRows || []).map((c) => [c.id, c]));

      let chosen = (tqRows || []).map((r) => qMap.get(r.question_id)).filter(Boolean);
      if (chosen.length === 0) {
        chosen = (qRows || []).slice(0, 10);
      }

      const sanitizedQuestions = chosen.map((q) => {
        const st = stMap.get(q.sub_topic_id) || {};
        const cat = catMap.get(st.category_id) || {};
        return {
          id: q.id,
          prompt: q.prompt,
          difficulty: q.difficulty,
          options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options,
          sub_topic_name: st.name || 'General',
          category_name: cat.name || 'General',
        };
      });

      return res.json({
        attempt_id: attemptId,
        test_id: id,
        title: test.title,
        duration_minutes: test.duration_minutes,
        started_at: now.toISOString(),
        expires_at: expiresAt.toISOString(),
        positive_marking: Number(test.positive_marking),
        negative_marking: Number(test.negative_marking),
        questions: sanitizedQuestions,
      });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to start test: ' + err.message });
    }
  }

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

// 4. CHECK ATTEMPT STATUS, REMAINING TIME & SAVED RESPONSES (Recovery)
router.get('/attempt/:attemptId/status', async (req, res) => {
  const { attemptId } = req.params;
  const now = new Date();

  if (supabase) {
    try {
      const [{ data: attempt, error: aErr }, { data: savedRows }] = await Promise.all([
        supabase
          .from('test_attempts')
          .select('id, user_id, test_id, status, started_at, expires_at, score, accuracy_percentage, total_time_spent_seconds')
          .eq('id', attemptId)
          .maybeSingle(),
        supabase
          .from('attempt_responses')
          .select('question_id, selected_option_id, time_spent_seconds')
          .eq('attempt_id', attemptId),
      ]);
      if (aErr) throw aErr;
      if (!attempt) return res.status(404).json({ error: 'Attempt not found' });

      const expiresAt = new Date(attempt.expires_at);
      const remainingSeconds = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 1000));

      return res.json({
        attempt_id: attempt.id,
        test_id: attempt.test_id,
        status: attempt.status,
        started_at: attempt.started_at,
        expires_at: attempt.expires_at,
        server_time: now.toISOString(),
        remaining_seconds: remainingSeconds,
        is_expired: remainingSeconds <= 0,
        saved_responses: savedRows || [],
      });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to check attempt status: ' + err.message });
    }
  }

  const attempt = db.prepare(`
    SELECT 
      ta.id, ta.test_id, ta.status, ta.started_at, ta.expires_at,
      t.title, t.duration_minutes, t.positive_marking, t.negative_marking
    FROM test_attempts ta
    JOIN tests t ON ta.test_id = t.id
    WHERE ta.id = ?
  `).get(attemptId);

  if (!attempt) {
    return res.status(404).json({ error: 'Attempt not found' });
  }

  const savedRows = db.prepare(`
    SELECT question_id, selected_option_id, time_spent_seconds
    FROM attempt_responses
    WHERE attempt_id = ?
  `).all(attemptId);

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
    is_expired: remainingSeconds <= 0,
    saved_responses: savedRows,
  });
});

// 4B. BATCH AUTOSAVE: Persist pending answers without scoring or finalizing
router.put('/attempt/:attemptId/autosave', async (req, res) => {
  const { attemptId } = req.params;
  const { responses = [], userId } = req.body || {};

  if (!Array.isArray(responses) || responses.length === 0) {
    return res.json({ success: true, saved_count: 0, saved_at: new Date().toISOString() });
  }

  const validItems = responses.filter((r) => r && r.question_id);
  if (validItems.length === 0) {
    return res.json({ success: true, saved_count: 0, saved_at: new Date().toISOString() });
  }

  if (supabase) {
    try {
      const { data: attempt, error: aErr } = await supabase
        .from('test_attempts')
        .select('id, user_id, status')
        .eq('id', attemptId)
        .maybeSingle();
      if (aErr) throw aErr;
      if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
      if (userId && attempt.user_id && attempt.user_id !== userId) {
        return res.status(403).json({ error: 'Not authorized to modify this attempt' });
      }
      if (attempt.status !== 'IN_PROGRESS') {
        return res.json({ success: true, locked: true, saved_count: 0, status: attempt.status });
      }

      const upsertRows = validItems.map((r) => ({
        id: uuidv4(),
        attempt_id: attemptId,
        question_id: r.question_id,
        selected_option_id: r.selected_option_id || null,
        is_correct: false,
        time_spent_seconds: Math.max(0, Math.round(Number(r.time_spent_seconds || 0))),
        marks_awarded: 0,
      }));

      const { error: uErr } = await supabase
        .from('attempt_responses')
        .upsert(upsertRows, { onConflict: 'attempt_id,question_id' });
      if (uErr) throw uErr;

      return res.json({
        success: true,
        saved_count: upsertRows.length,
        saved_at: new Date().toISOString(),
      });
    } catch (err) {
      return res.status(500).json({ error: 'Autosave failed: ' + err.message });
    }
  }

  try {
    const attempt = db
      .prepare('SELECT id, user_id, status FROM test_attempts WHERE id = ?')
      .get(attemptId);
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
    if (userId && attempt.user_id && attempt.user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to modify this attempt' });
    }
    if (attempt.status !== 'IN_PROGRESS') {
      return res.json({ success: true, locked: true, saved_count: 0, status: attempt.status });
    }

    const upsertStmt = db.prepare(`
      INSERT INTO attempt_responses (id, attempt_id, question_id, selected_option_id, is_correct, time_spent_seconds, marks_awarded)
      VALUES (?, ?, ?, ?, 0, ?, 0)
      ON CONFLICT(attempt_id, question_id) DO UPDATE SET
        selected_option_id = excluded.selected_option_id,
        time_spent_seconds = excluded.time_spent_seconds
    `);

    const saveTx = db.transaction(() => {
      for (const r of validItems) {
        upsertStmt.run(
          uuidv4(),
          attemptId,
          r.question_id,
          r.selected_option_id || null,
          Math.max(0, Math.round(Number(r.time_spent_seconds || 0)))
        );
      }
    });
    saveTx();

    return res.json({
      success: true,
      saved_count: validItems.length,
      saved_at: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Autosave failed: ' + err.message });
  }
});

// 5. EVALUATION LOGIC: Submit responses, grade test, update streak, return full report
router.post('/attempt/:attemptId/submit', async (req, res) => {
  const { attemptId } = req.params;
  const { responses = [] } = req.body; // Array of { question_id, selected_option_id, time_spent_seconds }

  if (supabase) {
    try {
      const { data: attempt } = await supabase
        .from('test_attempts')
        .select('id, user_id, test_id, status, score, accuracy_percentage, total_time_spent_seconds')
        .eq('id', attemptId)
        .maybeSingle();

      if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
      if (attempt.status === 'SUBMITTED') {
        return res.json({
          attempt_id: attemptId,
          test_id: attempt.test_id,
          status: 'SUBMITTED',
          already_submitted: true,
          total_score: Number(attempt.score || 0),
          accuracy_percentage: Number(attempt.accuracy_percentage || 0),
          total_time_spent_seconds: Number(attempt.total_time_spent_seconds || 0),
        });
      }

      // Atomic idempotent claim: only ONE concurrent request can transition IN_PROGRESS -> SUBMITTED
      const claimAt = new Date().toISOString();
      const { data: claimed, error: claimErr } = await supabase
        .from('test_attempts')
        .update({ status: 'SUBMITTED', submitted_at: claimAt })
        .eq('id', attemptId)
        .eq('status', 'IN_PROGRESS')
        .select('id')
        .maybeSingle();

      if (claimErr) throw claimErr;
      if (!claimed) {
        return res.json({
          attempt_id: attemptId,
          test_id: attempt.test_id,
          status: 'SUBMITTED',
          already_submitted: true,
        });
      }

      const { data: test } = await supabase
        .from('tests')
        .select('title, positive_marking, negative_marking')
        .eq('id', attempt.test_id)
        .single();

      const posMark = Number(test?.positive_marking ?? 1.0);
      const negMark = Number(test?.negative_marking ?? 0.25);

      const qIds = responses.map((r) => r.question_id);
      const [{ data: qRows }, { data: stRows }, { data: catRows }] = await Promise.all([
        supabase
          .from('questions')
          .select('id, prompt, options, correct_option_id, explanation, difficulty, sub_topic_id')
          .in('id', qIds.length ? qIds : ['none']),
        supabase.from('sub_topics').select('id, name, category_id'),
        supabase.from('categories').select('id, name'),
      ]);
      const qMap = new Map((qRows || []).map((q) => [q.id, q]));
      const stMap = new Map((stRows || []).map((s) => [s.id, s]));
      const catMap = new Map((catRows || []).map((c) => [c.id, c]));

      let totalScore = 0;
      let correctCount = 0;
      let incorrectCount = 0;
      let unattemptedCount = 0;
      let totalTimeSpent = 0;
      const detailedBreakdown = [];
      const respRows = [];

      for (const item of responses) {
        const q = qMap.get(item.question_id);
        if (!q) continue;
        const selected = item.selected_option_id;
        const isAttempted = selected !== null && selected !== undefined && selected !== '';
        const isCorrect = isAttempted && selected === q.correct_option_id;
        const timeSpent = item.time_spent_seconds || 0;
        totalTimeSpent += timeSpent;

        let marks = 0;
        if (!isAttempted) unattemptedCount++;
        else if (isCorrect) {
          marks = posMark;
          correctCount++;
        } else {
          marks = -negMark;
          incorrectCount++;
        }
        totalScore += marks;

        const st = stMap.get(q.sub_topic_id) || {};
        const cat = catMap.get(st.category_id) || {};

        respRows.push({
          id: uuidv4(),
          attempt_id: attemptId,
          question_id: q.id,
          selected_option_id: selected || null,
          is_correct: isCorrect,
          time_spent_seconds: timeSpent,
          marks_awarded: marks,
        });

        detailedBreakdown.push({
          question_id: q.id,
          prompt: q.prompt,
          options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options,
          selected_option_id: selected || null,
          correct_option_id: q.correct_option_id,
          is_correct: isCorrect,
          marks_awarded: marks,
          time_spent_seconds: timeSpent,
          explanation: q.explanation,
          sub_topic_name: st.name || 'General',
          category_name: cat.name || 'General',
          difficulty: q.difficulty,
        });
      }

      if (respRows.length > 0) {
        await supabase.from('attempt_responses').upsert(respRows, { onConflict: 'attempt_id,question_id' });
      }

      const totalAttempted = correctCount + incorrectCount;
      const accuracy = totalAttempted > 0 ? (correctCount / totalAttempted) * 100 : 0;
      const finalScore = parseFloat(totalScore.toFixed(2));
      const finalAccuracy = parseFloat(accuracy.toFixed(2));

      await supabase
        .from('test_attempts')
        .update({
          submitted_at: new Date().toISOString(),
          status: 'SUBMITTED',
          score: finalScore,
          accuracy_percentage: finalAccuracy,
          total_time_spent_seconds: totalTimeSpent,
        })
        .eq('id', attemptId);

      const today = getTodayDateStr();
      const { data: uRow } = await supabase
        .from('users')
        .select('current_streak, longest_streak, last_active_date')
        .eq('id', attempt.user_id)
        .maybeSingle();

      let updatedStreakInfo = null;
      if (uRow) {
        const { nextStreak, nextLongest } = computeNextStreak(
          uRow.current_streak,
          uRow.longest_streak,
          uRow.last_active_date,
          today
        );
        await supabase
          .from('users')
          .update({
            current_streak: nextStreak,
            longest_streak: nextLongest,
            last_active_date: today,
          })
          .eq('id', attempt.user_id);

        updatedStreakInfo = {
          current_streak: nextStreak,
          longest_streak: nextLongest,
          last_active_date: today,
        };
      }

      // Upsert daily_user_activity in Supabase for heatmap & daily goal
      const { data: existingAct } = await supabase
        .from('daily_user_activity')
        .select('*')
        .eq('user_id', attempt.user_id)
        .eq('activity_date', today)
        .maybeSingle();

      if (existingAct) {
        await supabase
          .from('daily_user_activity')
          .update({
            tests_completed: (existingAct.tests_completed || 0) + 1,
            questions_attempted: (existingAct.questions_attempted || 0) + totalAttempted,
            total_time_spent_seconds: (existingAct.total_time_spent_seconds || 0) + totalTimeSpent,
          })
          .eq('id', existingAct.id);
      } else {
        await supabase.from('daily_user_activity').insert({
          user_id: attempt.user_id,
          activity_date: today,
          tests_completed: 1,
          questions_attempted: totalAttempted,
          total_time_spent_seconds: totalTimeSpent,
        });
      }

      return res.json({
        attempt_id: attemptId,
        test_id: attempt.test_id,
        test_title: test?.title || 'Mock Assessment',
        status: 'SUBMITTED',
        total_score: finalScore,
        accuracy_percentage: finalAccuracy,
        total_time_spent_seconds: totalTimeSpent,
        correct_count: correctCount,
        incorrect_count: incorrectCount,
        unattempted_count: unattemptedCount,
        total_questions: responses.length,
        streak: updatedStreakInfo,
        breakdown: detailedBreakdown,
      });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to evaluate test: ' + err.message });
    }
  }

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
    return res.json({
      attempt_id: attemptId,
      test_id: attempt.test_id,
      test_title: attempt.title,
      status: 'SUBMITTED',
      already_submitted: true,
      total_score: Number(attempt.score || 0),
      accuracy_percentage: Number(attempt.accuracy_percentage || 0),
      total_time_spent_seconds: Number(attempt.total_time_spent_seconds || 0),
    });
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
router.get('/attempt/:attemptId/results', async (req, res) => {
  const { attemptId } = req.params;

  if (supabase) {
    try {
      const { data: attempt } = await supabase
        .from('test_attempts')
        .select('*')
        .eq('id', attemptId)
        .maybeSingle();
      if (!attempt) return res.status(404).json({ error: 'Attempt not found' });

      const [{ data: test }, { data: arRows }, { data: qRows }, { data: stRows }, { data: catRows }] =
        await Promise.all([
          supabase.from('tests').select('title, positive_marking, negative_marking').eq('id', attempt.test_id).single(),
          supabase.from('attempt_responses').select('*').eq('attempt_id', attemptId),
          supabase.from('questions').select('*'),
          supabase.from('sub_topics').select('*'),
          supabase.from('categories').select('*'),
        ]);

      const qMap = new Map((qRows || []).map((q) => [q.id, q]));
      const stMap = new Map((stRows || []).map((s) => [s.id, s]));
      const catMap = new Map((catRows || []).map((c) => [c.id, c]));

      let correctCount = 0;
      let incorrectCount = 0;
      let unattemptedCount = 0;

      const breakdown = (arRows || []).map((ar) => {
        const q = qMap.get(ar.question_id) || {};
        const st = stMap.get(q.sub_topic_id) || {};
        const cat = catMap.get(st.category_id) || {};
        if (!ar.selected_option_id) unattemptedCount++;
        else if (ar.is_correct) correctCount++;
        else incorrectCount++;

        return {
          question_id: ar.question_id,
          prompt: q.prompt || '',
          options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options || [],
          selected_option_id: ar.selected_option_id,
          correct_option_id: q.correct_option_id,
          is_correct: ar.is_correct,
          marks_awarded: Number(ar.marks_awarded || 0),
          time_spent_seconds: ar.time_spent_seconds || 0,
          explanation: q.explanation || '',
          sub_topic_name: st.name || 'General',
          category_name: cat.name || 'General',
          difficulty: q.difficulty || 1,
        };
      });

      return res.json({
        attempt_id: attempt.id,
        test_id: attempt.test_id,
        test_title: test?.title || 'Mock Assessment',
        status: attempt.status,
        total_score: Number(attempt.score || 0),
        accuracy_percentage: Number(attempt.accuracy_percentage || 0),
        total_time_spent_seconds: attempt.total_time_spent_seconds || 0,
        correct_count: correctCount,
        incorrect_count: incorrectCount,
        unattempted_count: unattemptedCount,
        total_questions: breakdown.length,
        breakdown,
      });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to load attempt results: ' + err.message });
    }
  }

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
  const today = getTodayDateStr();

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

  const { nextStreak, nextLongest } = computeNextStreak(
    user.current_streak,
    user.longest_streak,
    user.last_active_date,
    today
  );

  db.prepare(`
    UPDATE users 
    SET current_streak = ?, longest_streak = ?, last_active_date = ?
    WHERE id = ?
  `).run(nextStreak, nextLongest, today, userId);
}

module.exports = router;

