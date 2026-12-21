const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { supabase } = require('../supabaseClient');
const { v4: uuidv4 } = require('uuid');

function formatSupabaseUser(u) {
  return {
    id: u.id,
    email: u.email,
    full_name: u.full_name,
    role: u.role || 'STUDENT',
    status: u.status || 'active',
    current_streak: u.current_streak || 0,
    longest_streak: u.longest_streak || 0,
    last_active_date: u.last_active_date || null,
    degree: u.degree || '',
    college: u.college || '',
    batch: u.batch || '',
    srn: u.srn || '',
    streak_freezes: u.streak_freezes ?? 1,
    target_companies: u.target_companies
      ? String(u.target_companies).split(',').filter(Boolean)
      : []
  };
}

// SIGNUP: Create new candidate account
router.post('/signup', async (req, res) => {
  const { full_name, email, password } = req.body;

  if (!full_name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }

  const cleanEmail = email.toLowerCase().trim();

  if (supabase) {
    try {
      const { data: existing } = await supabase
        .from('users')
        .select('id')
        .ilike('email', cleanEmail)
        .maybeSingle();

      if (existing) {
        return res.status(400).json({ error: 'An account with this email already exists. Please sign in.' });
      }

      const id = uuidv4();
      const { data: inserted, error } = await supabase
        .from('users')
        .insert({
          id,
          email: cleanEmail,
          full_name: full_name.trim(),
          password: password || '',
          role: 'STUDENT',
          status: 'active',
          current_streak: 0,
          longest_streak: 0,
          degree: '',
          college: '',
          batch: '',
          srn: '',
          target_companies: 'TCS,Infosys,Wipro,Accenture,Amazon',
          streak_freezes: 1
        })
        .select('*')
        .single();

      if (error) throw error;
      return res.status(201).json({
        success: true,
        message: 'Account created successfully!',
        user: formatSupabaseUser(inserted)
      });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to create account: ' + err.message });
    }
  }

  try {
    const existing = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(email);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists. Please sign in.' });
    }

    const id = uuidv4();
    db.prepare(`
      INSERT INTO users (id, email, full_name, password, role, current_streak, longest_streak, last_active_date, degree, college, batch, target_companies, streak_freezes, srn)
      VALUES (?, ?, ?, ?, 'STUDENT', 0, 0, NULL, '', '', '', 'TCS,Infosys,Wipro,Accenture,Amazon', 1, '')
    `).run(id, email.toLowerCase().trim(), full_name.trim(), password || '');

    const user = db.prepare('SELECT id, email, full_name, role, current_streak, longest_streak, degree, college, batch, target_companies, streak_freezes, srn FROM users WHERE id = ?').get(id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      user: {
        ...user,
        target_companies: user.target_companies ? user.target_companies.split(',') : []
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create account: ' + err.message });
  }
});

// LOGIN: Authenticate candidate
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required.' });
  }

  if (supabase) {
    try {
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .ilike('email', email.trim())
        .maybeSingle();

      if (error) throw error;
      if (!user) {
        return res.status(404).json({ error: 'No account found with this email. Please create an account.' });
      }
      if (user.status === 'terminated') {
        return res.status(403).json({ error: 'This account has been terminated by an administrator.' });
      }
      if (user.password && password && user.password !== password) {
        return res.status(401).json({ error: 'Invalid password. Please check your credentials or reset your password.' });
      }

      return res.json({
        success: true,
        message: 'Signed in successfully!',
        user: formatSupabaseUser(user)
      });
    } catch (err) {
      return res.status(500).json({ error: 'Login failed: ' + err.message });
    }
  }

  try {
    let user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim());

    if (!user) {
      return res.status(404).json({ error: 'No account found with this email. Please create an account.' });
    }

    if (user.status === 'terminated') {
      return res.status(403).json({ error: 'This account has been terminated by an administrator.' });
    }

    // If password was set, check it (or allow demo bypass if empty)
    if (user.password && password && user.password !== password) {
      return res.status(401).json({ error: 'Invalid password. Please check your credentials or reset your password.' });
    }

    res.json({
      success: true,
      message: 'Signed in successfully!',
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        current_streak: user.current_streak,
        longest_streak: user.longest_streak,
        last_active_date: user.last_active_date,
        degree: user.degree,
        college: user.college,
        batch: user.batch,
        srn: user.srn || '',
        streak_freezes: user.streak_freezes,
        target_companies: user.target_companies ? user.target_companies.split(',') : []
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed: ' + err.message });
  }
});

// GOOGLE AUTH: Sign in or auto-provision with Google
router.post('/google-auth', async (req, res) => {
  const { name, email, googleId } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Google email is required.' });
  }

  if (supabase) {
    try {
      const cleanEmail = email.toLowerCase().trim();
      let { data: user, error } = await supabase
        .from('users')
        .select('*')
        .ilike('email', cleanEmail)
        .maybeSingle();

      if (error) throw error;
      if (!user) {
        const { data: inserted, error: insErr } = await supabase
          .from('users')
          .insert({
            id: uuidv4(),
            email: cleanEmail,
            full_name: (name || 'Campus Student').trim(),
            password: '',
            role: 'STUDENT',
            status: 'active',
            current_streak: 0,
            longest_streak: 0,
            degree: '',
            college: '',
            batch: '',
            srn: '',
            target_companies: 'TCS,Infosys,Wipro,Accenture,Amazon',
            streak_freezes: 1
          })
          .select('*')
          .single();
        if (insErr) throw insErr;
        user = inserted;
      }

      if (user.status === 'terminated') {
        return res.status(403).json({ error: 'This account has been terminated by an administrator.' });
      }

      return res.json({
        success: true,
        message: 'Authenticated with Google successfully!',
        user: formatSupabaseUser(user)
      });
    } catch (err) {
      return res.status(500).json({ error: 'Google authentication error: ' + err.message });
    }
  }

  try {
    let user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim());
    if (!user) {
      const id = uuidv4();
      db.prepare(`
        INSERT INTO users (id, email, full_name, password, role, current_streak, longest_streak, last_active_date, degree, college, batch, target_companies, streak_freezes, srn)
        VALUES (?, ?, ?, 'google_oauth_auth', 'STUDENT', 0, 0, NULL, '', '', '', 'TCS,Infosys,Wipro,Accenture,Amazon', 1, '')
      `).run(id, email.toLowerCase().trim(), (name || 'Campus Student').trim());

      user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    }

    if (user.status === 'terminated') {
      return res.status(403).json({ error: 'This account has been terminated by an administrator.' });
    }

    res.json({
      success: true,
      message: 'Authenticated with Google successfully!',
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        current_streak: user.current_streak,
        longest_streak: user.longest_streak,
        last_active_date: user.last_active_date,
        degree: user.degree,
        college: user.college,
        batch: user.batch,
        srn: user.srn || '',
        streak_freezes: user.streak_freezes,
        target_companies: user.target_companies ? user.target_companies.split(',') : []
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Google authentication error: ' + err.message });
  }
});

// FORGOT PASSWORD
router.post('/forgot-password', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Please provide your registered email.' });
  }

  try {
    const user = db.prepare('SELECT email FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim());
    if (!user) {
      // For security, don't reveal if user does not exist, or confirm demo reset
      return res.json({
        success: true,
        message: `If an account exists for ${email}, a password reset link has been dispatched.`
      });
    }

    res.json({
      success: true,
      message: `Password reset link sent to ${email}! Check your campus inbox.`
    });
  } catch (err) {
    res.status(500).json({ error: 'Password recovery error: ' + err.message });
  }
});

// GET user profile and preparation statistics
router.get('/profile', (req, res) => {
  const userId = req.query.userId || 'demo-student-id';

  let user = db.prepare(`
    SELECT id, email, full_name, role, current_streak, longest_streak, last_active_date,
           degree, college, batch, target_companies, streak_freezes, srn, created_at
    FROM users WHERE id = ?
  `).get(userId);

  if (!user) {
    user = {
      id: userId,
      email: 'student@placementprep.com',
      full_name: 'Alex Sharma',
      role: 'STUDENT',
      current_streak: 5,
      longest_streak: 12,
      last_active_date: new Date().toISOString().split('T')[0],
      degree: 'B.Tech - Computer Science & Engineering',
      college: 'National Institute of Technology',
      batch: '2026',
      srn: '',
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
      total_tests: stats?.total_tests_taken || 0,
      total_questions_solved: questionsCount?.count || 0,
      average_accuracy: parseFloat((stats?.average_accuracy || 0).toFixed(1)),
      average_score: parseFloat((stats?.average_score || 0).toFixed(1)),
      total_time_spent_seconds: stats?.total_time_spent || 0
    }
  });
});

// UPDATE user profile
router.put('/profile', (req, res) => {
  const userId = req.body.userId || 'demo-student-id';
  const { full_name, email, degree, college, batch, srn, target_companies } = req.body;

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
          srn = COALESCE(?, srn),
          target_companies = ?
      WHERE id = ?
    `).run(
      full_name || null,
      email || null,
      degree || null,
      college || null,
      batch || null,
      srn !== undefined ? srn : null,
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
      const attempts = db.prepare('SELECT id FROM test_attempts WHERE user_id = ?').all(userId);
      const attemptIds = attempts.map(a => a.id);

      if (attemptIds.length > 0) {
        const placeholders = attemptIds.map(() => '?').join(',');
        db.prepare(`DELETE FROM attempt_responses WHERE attempt_id IN (${placeholders})`).run(...attemptIds);
        db.prepare(`DELETE FROM test_attempts WHERE user_id = ?`).run(userId);
      }

      db.prepare('DELETE FROM daily_user_activity WHERE user_id = ?').run(userId);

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
router.post('/streak/freeze', async (req, res) => {
  const userId = req.body.userId || 'demo-student-id';
  const today = new Date().toISOString().split('T')[0];

  if (supabase) {
    try {
      const { data: user } = await supabase
        .from('users')
        .select('current_streak, streak_freezes')
        .eq('id', userId)
        .maybeSingle();
      if (!user) return res.status(404).json({ error: 'User not found' });
      if ((user.streak_freezes || 0) <= 0) {
        return res.status(400).json({ error: 'No streak protection tokens available' });
      }
      await supabase
        .from('users')
        .update({
          streak_freezes: (user.streak_freezes || 1) - 1,
          last_active_date: today,
        })
        .eq('id', userId);
      return res.json({ success: true, message: 'Streak protection activated successfully for today!' });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to activate streak freeze: ' + err.message });
    }
  }

  const user = db.prepare('SELECT current_streak, streak_freezes FROM users WHERE id = ?').get(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  if ((user.streak_freezes || 0) <= 0) {
    return res.status(400).json({ error: 'No streak protection tokens available' });
  }

  db.prepare(`
    UPDATE users
    SET streak_freezes = streak_freezes - 1,
        last_active_date = ?
    WHERE id = ?
  `).run(today, userId);

  res.json({ success: true, message: 'Streak protection activated successfully for today!' });
});

// ADMIN: List all student users with progress summary
router.get('/admin/list', async (req, res) => {
  if (supabase) {
    try {
      const [{ data: users, error: uErr }, { data: attempts, error: aErr }] = await Promise.all([
        supabase.from('users').select('*').order('full_name', { ascending: true }),
        supabase.from('test_attempts').select('user_id, accuracy_percentage, score, status')
      ]);
      if (uErr) throw uErr;
      if (aErr) throw aErr;

      const byUser = new Map();
      (attempts || []).forEach((a) => {
        if (a.status !== 'SUBMITTED') return;
        const list = byUser.get(a.user_id) || [];
        list.push(a);
        byUser.set(a.user_id, list);
      });

      const enriched = (users || []).map((u) => {
        const list = byUser.get(u.id) || [];
        const total = list.length;
        const avgAcc = total
          ? Number((list.reduce((s, a) => s + Number(a.accuracy_percentage || 0), 0) / total).toFixed(1))
          : 0;
        const avgScore = total
          ? Number((list.reduce((s, a) => s + Number(a.score || 0), 0) / total).toFixed(2))
          : 0;
        return {
          ...formatSupabaseUser(u),
          total_tests: total,
          average_accuracy: avgAcc,
          average_score: avgScore
        };
      });

      return res.json({ users: enriched });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to load users: ' + err.message });
    }
  }
  try {
    const users = db.prepare(`
      SELECT
        u.id,
        u.email,
        u.full_name,
        u.role,
        u.current_streak,
        u.longest_streak,
        u.last_active_date,
        u.degree,
        u.college,
        u.batch,
        u.srn,
        COALESCE(u.status, 'active') AS status,
        COUNT(ta.id) AS total_tests,
        ROUND(COALESCE(AVG(ta.accuracy_percentage), 0), 1) AS average_accuracy,
        ROUND(COALESCE(AVG(ta.score), 0), 2) AS average_score
      FROM users u
      LEFT JOIN test_attempts ta ON ta.user_id = u.id AND ta.status = 'SUBMITTED'
      GROUP BY u.id
      ORDER BY total_tests DESC, u.current_streak DESC, u.full_name ASC
    `).all();

    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load users: ' + err.message });
  }
});

// ADMIN: Terminate or reactivate a user account
router.patch('/admin/:id/terminate', async (req, res) => {
  const { id } = req.params;
  const nextStatus = req.body?.status === 'active' ? 'active' : 'terminated';

  if (supabase) {
    try {
      const { error } = await supabase
        .from('users')
        .update({ status: nextStatus })
        .eq('id', id);
      if (error) throw error;
      return res.json({ success: true, id, status: nextStatus });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to update user status: ' + err.message });
    }
  }

  try {
    const existing = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'User not found' });
    }

    db.prepare('UPDATE users SET status = ? WHERE id = ?').run(nextStatus, id);
    res.json({ success: true, id, status: nextStatus });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user status: ' + err.message });
  }
});

// ADMIN: Permanently delete a user account and their attempts
router.delete('/admin/:id', async (req, res) => {
  const { id } = req.params;

  if (supabase) {
    try {
      const { error } = await supabase.from('users').delete().eq('id', id);
      if (error) throw error;
      return res.json({ success: true, deletedId: id });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to delete user: ' + err.message });
    }
  }

  try {
    const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ success: true, deletedId: id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user: ' + err.message });
  }
});

// GET per-user learning state (lessons, notes, bookmarks, mistakes, study plan, doubts)
router.get('/:id/learning-state', async (req, res) => {
  const { id } = req.params;
  if (!id || id === 'guest') {
    return res.json({ user_id: id || 'guest', state_data: {}, updated_at: null });
  }

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('user_learning_state')
        .select('user_id, state_data, updated_at')
        .eq('user_id', id)
        .maybeSingle();

      if (error) {
        return res.json({ user_id: id, state_data: {}, updated_at: null, notice: error.message });
      }
      return res.json({
        user_id: id,
        state_data: data?.state_data || {},
        updated_at: data?.updated_at || null,
      });
    } catch (err) {
      return res.json({ user_id: id, state_data: {}, updated_at: null, notice: err.message });
    }
  }

  try {
    const row = db
      .prepare('SELECT user_id, state_data, updated_at FROM user_learning_state WHERE user_id = ?')
      .get(id);
    return res.json({
      user_id: id,
      state_data: row?.state_data ? JSON.parse(row.state_data) : {},
      updated_at: row?.updated_at || null,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load learning state: ' + err.message });
  }
});

// PUT per-user learning state (upsert full snapshot keyed by user_id)
router.put('/:id/learning-state', async (req, res) => {
  const { id } = req.params;
  if (!id || id === 'guest') {
    return res.status(400).json({ error: 'Authenticated user id is required.' });
  }

  const stateData = req.body?.state_data && typeof req.body.state_data === 'object'
    ? req.body.state_data
    : {};
  const now = new Date().toISOString();

  if (supabase) {
    try {
      const { error } = await supabase
        .from('user_learning_state')
        .upsert(
          { user_id: id, state_data: stateData, updated_at: now },
          { onConflict: 'user_id' }
        );
      if (error) {
        return res.status(200).json({ success: false, synced: false, notice: error.message });
      }
      return res.json({ success: true, synced: true, user_id: id, updated_at: now });
    } catch (err) {
      return res.status(200).json({ success: false, synced: false, notice: err.message });
    }
  }

  try {
    const existingUser = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    db.prepare(`
      INSERT INTO user_learning_state (user_id, state_data, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET state_data = excluded.state_data, updated_at = excluded.updated_at
    `).run(id, JSON.stringify(stateData), now);

    return res.json({ success: true, synced: true, user_id: id, updated_at: now });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to save learning state: ' + err.message });
  }
});

module.exports = router;
