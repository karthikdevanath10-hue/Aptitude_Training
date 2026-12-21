const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { supabase } = require('../supabaseClient');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');
const fs = require('fs');
const os = require('os');
const path = require('path');
const csv = require('csv-parser');

const upload = multer({
  dest: os.tmpdir(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ext === '.csv' || ext === '.json') return cb(null, true);
    return cb(new Error('Only .csv and .json files are allowed.'));
  },
});

// Lightweight 30s in-memory cache for read-heavy question bank & taxonomy
let metaCache = { data: null, ts: 0 };
let questionsCache = { data: null, ts: 0 };
const READ_CACHE_TTL_MS = 30 * 1000;

function invalidateQuestionCaches() {
  metaCache = { data: null, ts: 0 };
  questionsCache = { data: null, ts: 0 };
}

// GET all categories & subtopics
router.get('/meta/categories', async (req, res) => {
  if (metaCache.data && Date.now() - metaCache.ts < READ_CACHE_TTL_MS) {
    return res.json(metaCache.data);
  }
  if (supabase) {
    try {
      const [{ data: categories, error: cErr }, { data: subTopics, error: sErr }, { data: companies, error: coErr }] =
        await Promise.all([
          supabase.from('categories').select('id, name, slug').order('name', { ascending: true }),
          supabase.from('sub_topics').select('id, category_id, name, slug').order('name', { ascending: true }),
          supabase.from('company_tags').select('id, name, slug').order('name', { ascending: true }),
        ]);
      if (cErr) throw cErr;
      if (sErr) throw sErr;
      if (coErr) throw coErr;

      const formatted = (categories || []).map((cat) => ({
        ...cat,
        subTopics: (subTopics || []).filter((st) => st.category_id === cat.id),
      }));
      const payload = { categories: formatted, companies: companies || [] };
      metaCache = { data: payload, ts: Date.now() };
      return res.json(payload);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to load categories: ' + err.message });
    }
  }
  const categories = db.prepare('SELECT * FROM categories ORDER BY name ASC').all();
  const subTopics = db.prepare('SELECT * FROM sub_topics ORDER BY name ASC').all();
  const companies = db.prepare('SELECT * FROM company_tags ORDER BY name ASC').all();

  const formatted = categories.map(cat => ({
    ...cat,
    subTopics: subTopics.filter(st => st.category_id === cat.id)
  }));

  res.json({ categories: formatted, companies });
});

// GET questions with filters (category, subtopic, difficulty, company, search, optional limit/offset)
router.get('/', async (req, res) => {
  const { categoryId, subTopicId, difficulty, companyId, search, limit, offset } = req.query;

  if (supabase) {
    try {
      let baseList = questionsCache.data;
      if (!baseList || Date.now() - questionsCache.ts >= READ_CACHE_TTL_MS) {
        const [{ data: qRows, error: qErr }, { data: stRows }, { data: catRows }, { data: qcRows }, { data: coRows }] =
          await Promise.all([
            supabase
              .from('questions')
              .select('id, sub_topic_id, prompt, difficulty, options, correct_option_id, explanation, is_active, created_at')
              .order('created_at', { ascending: false }),
            supabase.from('sub_topics').select('id, name, category_id'),
            supabase.from('categories').select('id, name'),
            supabase.from('question_companies').select('question_id, company_id'),
            supabase.from('company_tags').select('id, name'),
          ]);
        if (qErr) throw qErr;

        const stMap = new Map((stRows || []).map((s) => [s.id, s]));
        const catMap = new Map((catRows || []).map((c) => [c.id, c]));
        const coMap = new Map((coRows || []).map((c) => [c.id, c]));
        // O(Q + QC) indexed Map instead of O(Q * QC) nested filter
        const qcMap = new Map();
        (qcRows || []).forEach((l) => {
          if (!qcMap.has(l.question_id)) qcMap.set(l.question_id, []);
          qcMap.get(l.question_id).push(l.company_id);
        });

        baseList = (qRows || []).map((q) => {
          const st = stMap.get(q.sub_topic_id) || {};
          const cat = catMap.get(st.category_id) || {};
          const company_ids = qcMap.get(q.id) || [];
          const companies = company_ids.map((cid) => coMap.get(cid)?.name).filter(Boolean);
          return {
            ...q,
            options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options,
            sub_topic_name: st.name || 'General',
            category_name: cat.name || 'General',
            category_id: cat.id || null,
            company_ids,
            companies,
          };
        });
        questionsCache = { data: baseList, ts: Date.now() };
      }

      let formatted = baseList;
      if (categoryId) formatted = formatted.filter((q) => String(q.category_id) === String(categoryId));
      if (subTopicId) formatted = formatted.filter((q) => String(q.sub_topic_id) === String(subTopicId));
      if (difficulty) formatted = formatted.filter((q) => String(q.difficulty) === String(difficulty));
      if (companyId) formatted = formatted.filter((q) => q.company_ids.includes(Number(companyId)));
      if (search) {
        const s = search.toLowerCase();
        formatted = formatted.filter((q) => (q.prompt || '').toLowerCase().includes(s));
      }

      if (limit !== undefined) {
        const start = Math.max(0, parseInt(offset || '0', 10) || 0);
        const take = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
        formatted = formatted.slice(start, start + take);
      }

      return res.json(formatted);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to load questions: ' + err.message });
    }
  }

  let query = `
    SELECT 
      q.id, q.sub_topic_id, q.prompt, q.difficulty, q.options, 
      q.correct_option_id, q.explanation, q.is_active, q.created_at,
      st.name AS sub_topic_name,
      c.name AS category_name, c.id AS category_id,
      GROUP_CONCAT(ct.name, ', ') AS companies,
      GROUP_CONCAT(ct.id, ',') AS company_ids
    FROM questions q
    JOIN sub_topics st ON q.sub_topic_id = st.id
    JOIN categories c ON st.category_id = c.id
    LEFT JOIN question_companies qc ON q.id = qc.question_id
    LEFT JOIN company_tags ct ON qc.company_id = ct.id
    WHERE 1=1
  `;
  const params = [];

  if (categoryId) {
    query += ' AND c.id = ?';
    params.push(categoryId);
  }
  if (subTopicId) {
    query += ' AND q.sub_topic_id = ?';
    params.push(subTopicId);
  }
  if (difficulty) {
    query += ' AND q.difficulty = ?';
    params.push(difficulty);
  }
  if (companyId) {
    query += ' AND ct.id = ?';
    params.push(companyId);
  }
  if (search) {
    query += ' AND q.prompt LIKE ?';
    params.push(`%${search}%`);
  }

  query += ' GROUP BY q.id ORDER BY q.created_at DESC';

  const rows = db.prepare(query).all(...params);
  const formatted = rows.map(r => ({
    ...r,
    options: JSON.parse(r.options),
    company_ids: r.company_ids ? r.company_ids.split(',').map(Number) : [],
    companies: r.companies ? r.companies.split(', ') : []
  }));

  res.json(formatted);
});

// GET single question
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const q = db.prepare(`
    SELECT 
      q.id, q.sub_topic_id, q.prompt, q.difficulty, q.options, 
      q.correct_option_id, q.explanation, q.is_active, q.created_at,
      st.name AS sub_topic_name,
      c.name AS category_name, c.id AS category_id,
      GROUP_CONCAT(ct.name, ', ') AS companies,
      GROUP_CONCAT(ct.id, ',') AS company_ids
    FROM questions q
    JOIN sub_topics st ON q.sub_topic_id = st.id
    JOIN categories c ON st.category_id = c.id
    LEFT JOIN question_companies qc ON q.id = qc.question_id
    LEFT JOIN company_tags ct ON qc.company_id = ct.id
    WHERE q.id = ?
    GROUP BY q.id
  `).get(id);

  if (!q) return res.status(404).json({ error: 'Question not found' });

  res.json({
    ...q,
    options: JSON.parse(q.options),
    company_ids: q.company_ids ? q.company_ids.split(',').map(Number) : [],
    companies: q.companies ? q.companies.split(', ') : []
  });
});

// CREATE question (Admin)
router.post('/', async (req, res) => {
  const { sub_topic_id, prompt, difficulty, options, correct_option_id, explanation, company_ids } = req.body;

  if (!sub_topic_id || !prompt || !options || !correct_option_id || !explanation) {
    return res.status(400).json({ error: 'Missing required question fields' });
  }

  const id = uuidv4();

  if (supabase) {
    try {
      const parsedOptions = typeof options === 'string' ? JSON.parse(options) : options;
      const { error } = await supabase.from('questions').insert({
        id,
        sub_topic_id: parseInt(sub_topic_id, 10),
        prompt,
        difficulty: parseInt(difficulty || 1, 10),
        options: parsedOptions,
        correct_option_id,
        explanation,
        is_active: true,
      });
      if (error) throw error;

      if (Array.isArray(company_ids) && company_ids.length > 0) {
        const rows = company_ids.map((compId) => ({
          question_id: id,
          company_id: parseInt(compId, 10),
        }));
        await supabase.from('question_companies').insert(rows);
      }

      return res.status(201).json({ id, message: 'Question created successfully' });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to create question: ' + err.message });
    }
  }
  const insertQ = db.prepare(`
    INSERT INTO questions (id, sub_topic_id, prompt, difficulty, options, correct_option_id, explanation)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertQ.run(
    id,
    sub_topic_id,
    prompt,
    difficulty || 1,
    typeof options === 'string' ? options : JSON.stringify(options),
    correct_option_id,
    explanation
  );

  if (Array.isArray(company_ids) && company_ids.length > 0) {
    const insertQC = db.prepare('INSERT INTO question_companies (question_id, company_id) VALUES (?, ?)');
    for (const compId of company_ids) {
      insertQC.run(id, compId);
    }
  }

  res.status(201).json({ id, message: 'Question created successfully' });
});

// UPDATE question (Admin)
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { sub_topic_id, prompt, difficulty, options, correct_option_id, explanation, company_ids } = req.body;

  if (supabase) {
    try {
      const parsedOptions = typeof options === 'string' ? JSON.parse(options) : options;
      const { error } = await supabase
        .from('questions')
        .update({
          sub_topic_id: parseInt(sub_topic_id, 10),
          prompt,
          difficulty: parseInt(difficulty || 1, 10),
          options: parsedOptions,
          correct_option_id,
          explanation,
        })
        .eq('id', id);
      if (error) throw error;

      if (Array.isArray(company_ids)) {
        await supabase.from('question_companies').delete().eq('question_id', id);
        if (company_ids.length > 0) {
          await supabase.from('question_companies').insert(
            company_ids.map((compId) => ({ question_id: id, company_id: parseInt(compId, 10) }))
          );
        }
      }

      return res.json({ message: 'Question updated successfully' });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to update question: ' + err.message });
    }
  }

  const updateQ = db.prepare(`
    UPDATE questions 
    SET sub_topic_id = ?, prompt = ?, difficulty = ?, options = ?, correct_option_id = ?, explanation = ?
    WHERE id = ?
  `);

  updateQ.run(
    sub_topic_id,
    prompt,
    difficulty,
    typeof options === 'string' ? options : JSON.stringify(options),
    correct_option_id,
    explanation,
    id
  );

  if (Array.isArray(company_ids)) {
    db.prepare('DELETE FROM question_companies WHERE question_id = ?').run(id);
    const insertQC = db.prepare('INSERT INTO question_companies (question_id, company_id) VALUES (?, ?)');
    for (const compId of company_ids) {
      insertQC.run(id, compId);
    }
  }

  res.json({ message: 'Question updated successfully' });
});

// DELETE question (Admin)
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (supabase) {
    try {
      const { error } = await supabase.from('questions').delete().eq('id', id);
      if (error) throw error;
      return res.json({ message: 'Question deleted successfully' });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to delete question: ' + err.message });
    }
  }
  db.prepare('DELETE FROM questions WHERE id = ?').run(id);
  res.json({ message: 'Question deleted successfully' });
});

// BULK UPLOAD (CSV or JSON)
router.post('/bulk-upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const filePath = req.file.path;
  const isJson = req.file.originalname.endsWith('.json') || req.file.mimetype === 'application/json';

  try {
    let questionsToAdd = [];

    if (isJson) {
      const fileData = fs.readFileSync(filePath, 'utf-8');
      questionsToAdd = JSON.parse(fileData);
    } else {
      // Parse CSV
      await new Promise((resolve, reject) => {
        fs.createReadStream(filePath)
          .pipe(csv())
          .on('data', (row) => {
            // Expected headers: prompt, subTopic, difficulty, optionA, optionB, optionC, optionD, correctOption, explanation, companyTags
            const options = [
              { id: 'A', text: row.optionA || row.option_a || '' },
              { id: 'B', text: row.optionB || row.option_b || '' },
              { id: 'C', text: row.optionC || row.option_c || '' },
              { id: 'D', text: row.optionD || row.option_d || '' }
            ];
            if (row.optionE || row.option_e) {
              options.push({ id: 'E', text: row.optionE || row.option_e });
            }

            questionsToAdd.push({
              prompt: row.prompt,
              subTopic: row.subTopic || row.sub_topic,
              difficulty: parseInt(row.difficulty || '1', 10),
              options,
              correct_option_id: (row.correctOption || row.correct_option || 'A').toUpperCase().trim(),
              explanation: row.explanation || '',
              companies: row.companyTags ? row.companyTags.split(';').map(c => c.trim()) : []
            });
          })
          .on('end', resolve)
          .on('error', reject);
      });
    }

    // Insert transaction
    const insertTransaction = db.transaction((items) => {
      let inserted = 0;
      const getSub = db.prepare('SELECT id FROM sub_topics WHERE LOWER(name) = LOWER(?) LIMIT 1');
      const getComp = db.prepare('SELECT id FROM company_tags WHERE LOWER(name) = LOWER(?) LIMIT 1');
      const insertCompTag = db.prepare('INSERT OR IGNORE INTO company_tags (name, slug) VALUES (?, ?)');
      const insertQ = db.prepare(`
        INSERT INTO questions (id, sub_topic_id, prompt, difficulty, options, correct_option_id, explanation)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      const insertQC = db.prepare('INSERT OR IGNORE INTO question_companies (question_id, company_id) VALUES (?, ?)');

      // fallback default subtopic
      const fallbackSub = db.prepare('SELECT id FROM sub_topics LIMIT 1').get().id;

      for (const item of items) {
        if (!item.prompt) continue;

        let subId = fallbackSub;
        if (item.sub_topic_id) {
          subId = item.sub_topic_id;
        } else if (item.subTopic) {
          const match = getSub.get(item.subTopic);
          if (match) subId = match.id;
        }

        const qId = uuidv4();
        insertQ.run(
          qId,
          subId,
          item.prompt,
          item.difficulty || 1,
          JSON.stringify(item.options || []),
          item.correct_option_id || 'A',
          item.explanation || 'Step-by-step solution.'
        );

        // Process company tags
        const companyList = item.companies || [];
        for (const compName of companyList) {
          if (!compName) continue;
          let compRow = getComp.get(compName);
          if (!compRow) {
            insertCompTag.run(compName, compName.toLowerCase().replace(/\s+/g, '-'));
            compRow = getComp.get(compName);
          }
          if (compRow) {
            insertQC.run(qId, compRow.id);
          }
        }
        inserted++;
      }
      return inserted;
    });

    const count = insertTransaction(questionsToAdd);
    invalidateQuestionCaches();
    fs.unlinkSync(filePath); // Cleanup upload file

    res.json({ success: true, count, message: `Successfully imported ${count} questions!` });
  } catch (err) {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.status(500).json({ error: 'Failed to process bulk upload: ' + err.message });
  }
});

module.exports = router;

