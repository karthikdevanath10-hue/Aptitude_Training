const path = require('path');
const { v4: uuidv4 } = require('uuid');

let Database;
let db;
try {
  Database = require('better-sqlite3');
  const dbPath = process.env.SQLITE_DB_PATH || path.join(__dirname, '..', 'data.db');
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
} catch (e) {
  console.warn('Native SQLite driver not available in this environment. Falling back to Supabase/cloud mode:', e.message);
}

function initDatabase() {
  if (!db) {
    console.log('Skipping local SQLite init - running in cloud/Supabase mode.');
    return;
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT CHECK(role IN ('STUDENT', 'ADMIN')) DEFAULT 'STUDENT',
      current_streak INTEGER DEFAULT 0,
      longest_streak INTEGER DEFAULT 0,
      last_active_date TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sub_topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      FOREIGN KEY(category_id) REFERENCES categories(id) ON DELETE RESTRICT,
      UNIQUE(category_id, name)
    );

    CREATE TABLE IF NOT EXISTS company_tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY,
      sub_topic_id INTEGER NOT NULL,
      prompt TEXT NOT NULL,
      difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 3) NOT NULL,
      options TEXT NOT NULL, -- JSON array of [{ id: 'A', text: '...' }]
      correct_option_id TEXT NOT NULL,
      explanation TEXT NOT NULL,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(sub_topic_id) REFERENCES sub_topics(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS question_companies (
      question_id TEXT NOT NULL,
      company_id INTEGER NOT NULL,
      PRIMARY KEY(question_id, company_id),
      FOREIGN KEY(question_id) REFERENCES questions(id) ON DELETE CASCADE,
      FOREIGN KEY(company_id) REFERENCES company_tags(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tests (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      category_id INTEGER,
      duration_minutes INTEGER NOT NULL,
      total_marks REAL NOT NULL,
      positive_marking REAL DEFAULT 1.0,
      negative_marking REAL DEFAULT 0.25,
      is_published INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(category_id) REFERENCES categories(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS test_questions (
      test_id TEXT NOT NULL,
      question_id TEXT NOT NULL,
      display_order INTEGER NOT NULL,
      PRIMARY KEY(test_id, question_id),
      FOREIGN KEY(test_id) REFERENCES tests(id) ON DELETE CASCADE,
      FOREIGN KEY(question_id) REFERENCES questions(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS test_attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      test_id TEXT NOT NULL,
      started_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      submitted_at TEXT,
      status TEXT CHECK(status IN ('IN_PROGRESS', 'SUBMITTED', 'EXPIRED')) DEFAULT 'IN_PROGRESS',
      score REAL DEFAULT 0.0,
      accuracy_percentage REAL DEFAULT 0.0,
      total_time_spent_seconds INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(test_id) REFERENCES tests(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS attempt_responses (
      id TEXT PRIMARY KEY,
      attempt_id TEXT NOT NULL,
      question_id TEXT NOT NULL,
      selected_option_id TEXT,
      is_correct INTEGER DEFAULT 0,
      time_spent_seconds INTEGER DEFAULT 0,
      marks_awarded REAL DEFAULT 0.0,
      FOREIGN KEY(attempt_id) REFERENCES test_attempts(id) ON DELETE CASCADE,
      FOREIGN KEY(question_id) REFERENCES questions(id) ON DELETE RESTRICT,
      UNIQUE(attempt_id, question_id)
    );

    CREATE TABLE IF NOT EXISTS daily_user_activity (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      activity_date TEXT NOT NULL,
      tests_completed INTEGER DEFAULT 0,
      questions_attempted INTEGER DEFAULT 0,
      total_time_spent_seconds INTEGER DEFAULT 0,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(user_id, activity_date)
    );

    CREATE TABLE IF NOT EXISTS user_learning_state (
      user_id TEXT PRIMARY KEY,
      state_data TEXT NOT NULL DEFAULT '{}',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_questions_subtopic ON questions(sub_topic_id);
    CREATE INDEX IF NOT EXISTS idx_test_attempts_user ON test_attempts(user_id);
    CREATE INDEX IF NOT EXISTS idx_daily_activity ON daily_user_activity(user_id, activity_date);
  `);

  migrateSchema();
  seedDefaultData();
  ensureAdditionalTests();
}

function migrateSchema() {
  if (!db) return;
  try {
    const userCols = db.pragma('table_info(users)').map(c => c.name);
    if (!userCols.includes('degree')) db.exec("ALTER TABLE users ADD COLUMN degree TEXT DEFAULT 'B.Tech - Computer Science & Engineering'");
    if (!userCols.includes('college')) db.exec("ALTER TABLE users ADD COLUMN college TEXT DEFAULT 'National Institute of Technology'");
    if (!userCols.includes('batch')) db.exec("ALTER TABLE users ADD COLUMN batch TEXT DEFAULT '2026'");
    if (!userCols.includes('target_companies')) db.exec("ALTER TABLE users ADD COLUMN target_companies TEXT DEFAULT 'TCS,Infosys,Wipro,Accenture,Amazon'");
    if (!userCols.includes('streak_freezes')) db.exec("ALTER TABLE users ADD COLUMN streak_freezes INTEGER DEFAULT 1");
    if (!userCols.includes('srn')) db.exec("ALTER TABLE users ADD COLUMN srn TEXT DEFAULT ''");
    if (!userCols.includes('password')) db.exec("ALTER TABLE users ADD COLUMN password TEXT DEFAULT ''");
    if (!userCols.includes('status')) db.exec("ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active'");
  } catch (e) {
    console.warn('Schema migration notice:', e.message);
  }
}

function ensureAdditionalTests() {
  if (!db) return;
  try {
    const sprintTest = db.prepare("SELECT id FROM tests WHERE title LIKE '%Logical & Verbal%'").get();
    if (!sprintTest) {
      const sprintId = uuidv4();
      const logicalCat = db.prepare("SELECT id FROM categories WHERE slug = 'logical'").get();
      db.prepare(`
        INSERT INTO tests (id, title, description, category_id, duration_minutes, total_marks, positive_marking, negative_marking)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        sprintId,
        'Logical & Verbal Placement Sprint',
        'High-yield drill covering Blood Relations, Syllogisms, and Sentence Correction calibrated for Accenture & Cognizant.',
        logicalCat ? logicalCat.id : null,
        10,
        4.0,
        1.0,
        0.25
      );

      const lvQuestions = db.prepare(`
        SELECT q.id FROM questions q
        JOIN sub_topics st ON q.sub_topic_id = st.id
        JOIN categories c ON st.category_id = c.id
        WHERE c.slug IN ('logical', 'verbal')
        LIMIT 4
      `).all();

      const insertTQ = db.prepare('INSERT OR IGNORE INTO test_questions (test_id, question_id, display_order) VALUES (?, ?, ?)');
      lvQuestions.forEach((q, idx) => {
        insertTQ.run(sprintId, q.id, idx + 1);
      });
    }
  } catch (e) {
    console.warn('ensureAdditionalTests notice:', e.message);
  }
}

function seedDefaultData() {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount > 0) return; // Already seeded

  console.log('Seeding initial Aptitude Training data...');

  const insertUser = db.prepare(`
    INSERT INTO users (id, email, full_name, role, current_streak, longest_streak, last_active_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const studentId = 'demo-student-id';
  const adminId = 'demo-admin-id';
  
  // Seed today and past activity date
  const today = new Date().toISOString().split('T')[0];
  insertUser.run(studentId, 'student@aptitudetraining.com', 'Alex Sharma', 'STUDENT', 5, 12, today);
  insertUser.run(adminId, 'admin@aptitudetraining.com', 'Admin Head', 'ADMIN', 1, 1, today);

  // Seed Categories
  const insertCat = db.prepare('INSERT INTO categories (name, slug) VALUES (?, ?)');
  const quantId = insertCat.run('Quantitative Aptitude', 'quantitative').lastInsertRowid;
  const logicalId = insertCat.run('Logical Reasoning', 'logical').lastInsertRowid;
  const verbalId = insertCat.run('Verbal Ability', 'verbal').lastInsertRowid;

  // Seed Subtopics
  const insertSub = db.prepare('INSERT INTO sub_topics (category_id, name, slug) VALUES (?, ?, ?)');
  const subTimeWork = insertSub.run(quantId, 'Time & Work', 'time-and-work').lastInsertRowid;
  const subSpeedDist = insertSub.run(quantId, 'Speed, Distance & Trains', 'speed-distance').lastInsertRowid;
  const subPercentages = insertSub.run(quantId, 'Percentages & Profit/Loss', 'percentages').lastInsertRowid;
  const subPermutation = insertSub.run(quantId, 'Permutation & Probability', 'probability').lastInsertRowid;

  const subBloodRelations = insertSub.run(logicalId, 'Blood Relations', 'blood-relations').lastInsertRowid;
  const subSyllogism = insertSub.run(logicalId, 'Syllogisms', 'syllogisms').lastInsertRowid;
  const subCoding = insertSub.run(logicalId, 'Coding-Decoding', 'coding-decoding').lastInsertRowid;
  const subArrangement = insertSub.run(logicalId, 'Seating Arrangement', 'seating-arrangement').lastInsertRowid;

  const subSentence = insertSub.run(verbalId, 'Sentence Correction', 'sentence-correction').lastInsertRowid;
  const subReading = insertSub.run(verbalId, 'Reading Comprehension', 'reading-comprehension').lastInsertRowid;
  const subVocab = insertSub.run(verbalId, 'Synonyms & Antonyms', 'synonyms-antonyms').lastInsertRowid;

  // Seed Company Tags
  const insertComp = db.prepare('INSERT INTO company_tags (name, slug) VALUES (?, ?)');
  const tcsId = insertComp.run('TCS', 'tcs').lastInsertRowid;
  const wiproId = insertComp.run('Wipro', 'wipro').lastInsertRowid;
  const infosysId = insertComp.run('Infosys', 'infosys').lastInsertRowid;
  const accentureId = insertComp.run('Accenture', 'accenture').lastInsertRowid;
  const amazonId = insertComp.run('Amazon', 'amazon').lastInsertRowid;

  // Question dataset
  const questionsData = [
    {
      sub_topic_id: subTimeWork,
      prompt: 'A can complete a piece of work in 12 days and B in 16 days. They work together for 4 days and then A leaves. How many more days will B take to finish the remaining work?',
      difficulty: 2,
      options: [
        { id: 'A', text: '5.33 days' },
        { id: 'B', text: '6.67 days' },
        { id: 'C', text: '7 days' },
        { id: 'D', text: '4.5 days' }
      ],
      correct_option_id: 'B',
      explanation: 'Work done by A in 1 day = 1/12. Work done by B in 1 day = 1/16.\nWork done by (A + B) in 1 day = 1/12 + 1/16 = 7/48.\nIn 4 days, work completed = 4 * (7/48) = 7/12.\nRemaining work = 1 - 7/12 = 5/12.\nDays taken by B alone = (5/12) / (1/16) = (5/12) * 16 = 20/3 = 6.67 days.',
      companies: [tcsId, wiproId]
    },
    {
      sub_topic_id: subSpeedDist,
      prompt: 'A train 240 m long passes a telegraph pole in 24 seconds. How long will it take to pass a platform 650 m long?',
      difficulty: 1,
      options: [
        { id: 'A', text: '65 seconds' },
        { id: 'B', text: '89 seconds' },
        { id: 'C', text: '95 seconds' },
        { id: 'D', text: '100 seconds' }
      ],
      correct_option_id: 'B',
      explanation: 'Speed of train = Distance / Time = 240 / 24 = 10 m/s.\nTotal distance to cross the platform = Train length + Platform length = 240 + 650 = 890 m.\nTime taken = Total Distance / Speed = 890 / 10 = 89 seconds.',
      companies: [tcsId, infosysId]
    },
    {
      sub_topic_id: subPercentages,
      prompt: 'A shopkeeper marks his goods 25% above the cost price and allows a discount of 12% on the marked price. What is his net gain percentage?',
      difficulty: 1,
      options: [
        { id: 'A', text: '10%' },
        { id: 'B', text: '12%' },
        { id: 'C', text: '15%' },
        { id: 'D', text: '13%' }
      ],
      correct_option_id: 'A',
      explanation: 'Let Cost Price (CP) = 100.\nMarked Price (MP) = 100 + 25 = 125.\nDiscount = 12% of 125 = (12/100) * 125 = 15.\nSelling Price (SP) = 125 - 15 = 110.\nGain = SP - CP = 110 - 100 = 10% profit.',
      companies: [accentureId, wiproId]
    },
    {
      sub_topic_id: subPermutation,
      prompt: 'In how many different ways can the letters of the word "LEADING" be arranged such that the vowels always come together?',
      difficulty: 2,
      options: [
        { id: 'A', text: '360' },
        { id: 'B', text: '480' },
        { id: 'C', text: '720' },
        { id: 'D', text: '5040' }
      ],
      correct_option_id: 'C',
      explanation: 'The word LEADING has 7 letters with vowels: E, A, I (3 vowels) and consonants: L, D, N, G (4 consonants).\nTreat the 3 vowels as one single unit (EAI).\nNow we arrange 4 consonants + 1 group = 5 entities in 5! ways.\nThe 3 vowels inside their group can arrange among themselves in 3! ways.\nTotal arrangements = 5! * 3! = 120 * 6 = 720 ways.',
      companies: [tcsId, amazonId]
    },
    {
      sub_topic_id: subBloodRelations,
      prompt: 'Pointing to a photograph, a woman says: "He is the only son of my grandfather\'s only son." How is the man in the photograph related to the woman?',
      difficulty: 1,
      options: [
        { id: 'A', text: 'Cousin' },
        { id: 'B', text: 'Brother' },
        { id: 'C', text: 'Father' },
        { id: 'D', text: 'Uncle' }
      ],
      correct_option_id: 'B',
      explanation: 'Break down the statement:\n"My grandfather\'s only son" -> The woman\'s father.\n"The only son of my father" -> The woman\'s brother.\nHence, the man is her brother.',
      companies: [tcsId, infosysId, wiproId]
    },
    {
      sub_topic_id: subSyllogism,
      prompt: 'Statements:\n1. All cats are dogs.\n2. All dogs are birds.\nConclusions:\nI. All cats are birds.\nII. Some birds are cats.',
      difficulty: 1,
      options: [
        { id: 'A', text: 'Only conclusion I follows' },
        { id: 'B', text: 'Only conclusion II follows' },
        { id: 'C', text: 'Neither I nor II follows' },
        { id: 'D', text: 'Both I and II follow' }
      ],
      correct_option_id: 'D',
      explanation: 'Since Cats ⊂ Dogs and Dogs ⊂ Birds, by transitivity Cats ⊂ Birds (All cats are birds - I is valid).\nAlso, because non-empty subset relation holds, Some birds are definitely cats (II is valid).\nTherefore, both conclusions I and II follow.',
      companies: [infosysId, accentureId]
    },
    {
      sub_topic_id: subCoding,
      prompt: 'In a certain code language, "ROSE" is written as "TQWI". How will "LEAF" be written in that code?',
      difficulty: 2,
      options: [
        { id: 'A', text: 'NHEJ' },
        { id: 'B', text: 'NGDI' },
        { id: 'C', text: 'NIDJ' },
        { id: 'D', text: 'MHDK' }
      ],
      correct_option_id: 'A',
      explanation: 'Analyze the letter shifts:\nR (+2) -> T\nO (+2) -> Q\nS (+4)? Wait: R(18)+2=T(20), O(15)+2=Q(17), S(19)+4=W(23), E(5)+4=I(9). Pattern is +2, +2, +4, +4.\nApplying to LEAF:\nL (12) + 2 = N (14)\nE (5) + 2 = G (7) or check standard +2, +3, +4, +5? Let\'s check: R(+2)=T, O(+2)=Q, S(+4)=W, E(+4)=I.\nL(+2)=N, E(+3)=H, A(+4)=E, F(+4)=J -> NHEJ.',
      companies: [tcsId, wiproId]
    },
    {
      sub_topic_id: subSentence,
      prompt: 'Select the grammatically correct option to replace the underlined phrase: "Neither the manager nor the employees was aware about the impending acquisition."',
      difficulty: 2,
      options: [
        { id: 'A', text: 'was aware about' },
        { id: 'B', text: 'were aware of' },
        { id: 'C', text: 'are aware in' },
        { id: 'D', text: 'were aware about' }
      ],
      correct_option_id: 'B',
      explanation: 'In a "neither...nor" construction with two subjects of different numbers, the verb agrees with the closer subject ("the employees", which is plural, so "were"). Furthermore, the correct preposition with "aware" is "of", not "about". Hence, "were aware of" is correct.',
      companies: [tcsId, accentureId]
    },
    {
      sub_topic_id: subVocab,
      prompt: 'Choose the option that is nearest in meaning (Synonym) to the word: "EPHEMERAL"',
      difficulty: 1,
      options: [
        { id: 'A', text: 'Eternal' },
        { id: 'B', text: 'Transitory' },
        { id: 'C', text: 'Monumental' },
        { id: 'D', text: 'Resilient' }
      ],
      correct_option_id: 'B',
      explanation: '"Ephemeral" means lasting for a very short time. "Transitory" is an exact synonym. "Eternal" is its direct antonym.',
      companies: [tcsId, infosysId]
    },
    {
      sub_topic_id: subReading,
      prompt: 'Read the statement: "While automation streamlines repetitive industrial tasks, it inevitably places a premium on cognitive and interpersonal skills that machines cannot readily replicate." What is the primary implication?',
      difficulty: 2,
      options: [
        { id: 'A', text: 'Automation will eliminate all jobs eventually.' },
        { id: 'B', text: 'Soft skills and analytical thinking will become more valuable as automation increases.' },
        { id: 'C', text: 'Machines will soon master interpersonal communication.' },
        { id: 'D', text: 'Workers should avoid technical domains.' }
      ],
      correct_option_id: 'B',
      explanation: 'The passage argues that as repetitive tasks are automated, skills that machines cannot replicate (cognitive and interpersonal skills) will command a premium (become more valuable).',
      companies: [amazonId, infosysId]
    }
  ];

  const insertQ = db.prepare(`
    INSERT INTO questions (id, sub_topic_id, prompt, difficulty, options, correct_option_id, explanation)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertQC = db.prepare('INSERT INTO question_companies (question_id, company_id) VALUES (?, ?)');

  const createdQuestionIds = [];

  for (const q of questionsData) {
    const qId = uuidv4();
    insertQ.run(
      qId,
      q.sub_topic_id,
      q.prompt,
      q.difficulty,
      JSON.stringify(q.options),
      q.correct_option_id,
      q.explanation
    );
    for (const compId of q.companies) {
      insertQC.run(qId, compId);
    }
    createdQuestionIds.push(qId);
  }

  // Create Default Mock Tests
  const insertTest = db.prepare(`
    INSERT INTO tests (id, title, description, category_id, duration_minutes, total_marks, positive_marking, negative_marking)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertTQ = db.prepare('INSERT INTO test_questions (test_id, question_id, display_order) VALUES (?, ?, ?)');

  const fullMockId = uuidv4();
  insertTest.run(
    fullMockId,
    'TCS NQT Comprehensive Placement Mock',
    'Full simulation of TCS National Qualifier Test covering Quantitative, Logical Reasoning, and Verbal Ability under official marking scheme (+1, -0.25).',
    null,
    15,
    10.0,
    1.0,
    0.25
  );

  createdQuestionIds.forEach((qId, idx) => {
    insertTQ.run(fullMockId, qId, idx + 1);
  });

  const quantSprintId = uuidv4();
  insertTest.run(
    quantSprintId,
    'Quantitative Aptitude Blitz - High Frequency',
    'Focused speed drill on Time & Work, Speed-Distance, and Percentages for Wipro Elite NLTH & Infosys.',
    quantId,
    8,
    4.0,
    1.0,
    0.25
  );

  createdQuestionIds.slice(0, 4).forEach((qId, idx) => {
    insertTQ.run(quantSprintId, qId, idx + 1);
  });

  // Seed sample 30-day activity heatmap for the demo student
  const insertActivity = db.prepare(`
    INSERT INTO daily_user_activity (user_id, activity_date, tests_completed, questions_attempted, total_time_spent_seconds)
    VALUES (?, ?, ?, ?, ?)
  `);

  const now = new Date();
  for (let i = 28; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    // Seed realistic sporadic activity
    if (i % 3 !== 0 || i <= 5) {
      const tests = (i % 2 === 0) ? 1 : 2;
      const questions = tests * 10 + (i % 5);
      const timeSpent = questions * 45;
      insertActivity.run(studentId, dateStr, tests, questions, timeSpent);
    }
  }

  console.log('Seeding complete. Aptitude Database ready.');
}

module.exports = {
  db,
  initDatabase
};

