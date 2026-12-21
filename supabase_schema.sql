-- ========================================================
-- APTITUDE TRAINING SUPABASE POSTGRESQL SCHEMA & SEED DATA
-- Copy and paste this directly into Supabase SQL Editor
-- ========================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS & PROFILES
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::TEXT,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT CHECK (role IN ('STUDENT', 'ADMIN')) DEFAULT 'STUDENT',
    current_streak INT DEFAULT 0,
    longest_streak INT DEFAULT 0,
    last_active_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. SUB-TOPICS
CREATE TABLE IF NOT EXISTS sub_topics (
    id SERIAL PRIMARY KEY,
    category_id INT REFERENCES categories(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT uq_category_subtopic UNIQUE (category_id, name)
);

-- 4. COMPANY TAGS
CREATE TABLE IF NOT EXISTS company_tags (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    slug TEXT UNIQUE NOT NULL
);

-- 5. QUESTIONS
CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::TEXT,
    sub_topic_id INT REFERENCES sub_topics(id) ON DELETE RESTRICT,
    prompt TEXT NOT NULL,
    difficulty SMALLINT CHECK (difficulty BETWEEN 1 AND 3) NOT NULL,
    options JSONB NOT NULL,
    correct_option_id VARCHAR(10) NOT NULL,
    explanation TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. QUESTION - COMPANY RELATIONS
CREATE TABLE IF NOT EXISTS question_companies (
    question_id TEXT REFERENCES questions(id) ON DELETE CASCADE,
    company_id INT REFERENCES company_tags(id) ON DELETE CASCADE,
    PRIMARY KEY (question_id, company_id)
);

-- 7. TESTS / MOCK EXAMS
CREATE TABLE IF NOT EXISTS tests (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::TEXT,
    title TEXT NOT NULL,
    description TEXT,
    category_id INT REFERENCES categories(id) ON DELETE SET NULL,
    duration_minutes INT NOT NULL,
    total_marks DECIMAL(6, 2) NOT NULL,
    positive_marking DECIMAL(4, 2) DEFAULT 1.00,
    negative_marking DECIMAL(4, 2) DEFAULT 0.25,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. TEST QUESTIONS
CREATE TABLE IF NOT EXISTS test_questions (
    test_id TEXT REFERENCES tests(id) ON DELETE CASCADE,
    question_id TEXT REFERENCES questions(id) ON DELETE RESTRICT,
    display_order INT NOT NULL,
    PRIMARY KEY (test_id, question_id)
);

-- 9. TEST ATTEMPTS
CREATE TABLE IF NOT EXISTS test_attempts (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::TEXT,
    user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
    test_id TEXT REFERENCES tests(id) ON DELETE RESTRICT,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE,
    status TEXT CHECK (status IN ('IN_PROGRESS', 'SUBMITTED', 'EXPIRED')) DEFAULT 'IN_PROGRESS',
    score DECIMAL(6, 2) DEFAULT 0.00,
    accuracy_percentage DECIMAL(5, 2) DEFAULT 0.00,
    total_time_spent_seconds INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. ATTEMPT RESPONSES
CREATE TABLE IF NOT EXISTS attempt_responses (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::TEXT,
    attempt_id TEXT REFERENCES test_attempts(id) ON DELETE CASCADE,
    question_id TEXT REFERENCES questions(id) ON DELETE RESTRICT,
    selected_option_id VARCHAR(10),
    is_correct BOOLEAN DEFAULT FALSE,
    time_spent_seconds INT DEFAULT 0,
    marks_awarded DECIMAL(4, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT uq_attempt_question UNIQUE (attempt_id, question_id)
);

-- 11. DAILY USER ACTIVITY (FOR HEATMAP)
CREATE TABLE IF NOT EXISTS daily_user_activity (
    id SERIAL PRIMARY KEY,
    user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
    activity_date DATE NOT NULL,
    tests_completed INT DEFAULT 0,
    questions_attempted INT DEFAULT 0,
    total_time_spent_seconds INT DEFAULT 0,
    CONSTRAINT uq_user_activity_date UNIQUE (user_id, activity_date)
);

-- 12. PER-USER LEARNING STATE (Lessons, Notes, Bookmarks, Mistakes, Study Plan, Doubts)
CREATE TABLE IF NOT EXISTS user_learning_state (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    state_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_questions_subtopic ON questions(sub_topic_id);
CREATE INDEX IF NOT EXISTS idx_test_attempts_user ON test_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_test_attempts_user_status_submitted ON test_attempts(user_id, status, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_test_questions_order ON test_questions(test_id, display_order);
CREATE INDEX IF NOT EXISTS idx_attempt_responses_attempt ON attempt_responses(attempt_id);
CREATE INDEX IF NOT EXISTS idx_daily_user_activity_date ON daily_user_activity(user_id, activity_date);

-- ROW LEVEL SECURITY (Private tables protected from direct anon key access; backend uses service_role)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempt_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_user_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_learning_state ENABLE ROW LEVEL SECURITY;

-- ========================================================
-- INITIAL SEED DATA
-- ========================================================

-- Insert Demo Users
INSERT INTO users (id, email, full_name, role, current_streak, longest_streak, last_active_date)
VALUES 
    ('demo-student-id', 'student@aptitudetraining.com', 'Alex Sharma', 'STUDENT', 5, 12, CURRENT_DATE),
    ('demo-admin-id', 'admin@aptitudetraining.com', 'Admin Head', 'ADMIN', 1, 1, CURRENT_DATE)
ON CONFLICT (email) DO NOTHING;

-- Insert Categories
INSERT INTO categories (id, name, slug) VALUES 
    (1, 'Quantitative Aptitude', 'quantitative'),
    (2, 'Logical Reasoning', 'logical'),
    (3, 'Verbal Ability', 'verbal')
ON CONFLICT (id) DO NOTHING;

-- Insert Subtopics
INSERT INTO sub_topics (id, category_id, name, slug) VALUES
    (1, 1, 'Time & Work', 'time-and-work'),
    (2, 1, 'Speed, Distance & Trains', 'speed-distance'),
    (3, 1, 'Percentages & Profit/Loss', 'percentages'),
    (4, 1, 'Permutation & Probability', 'probability'),
    (5, 2, 'Blood Relations', 'blood-relations'),
    (6, 2, 'Syllogisms', 'syllogisms'),
    (7, 2, 'Coding-Decoding', 'coding-decoding'),
    (8, 3, 'Sentence Correction', 'sentence-correction'),
    (9, 3, 'Synonyms & Antonyms', 'synonyms-antonyms'),
    (10, 3, 'Reading Comprehension', 'reading-comprehension')
ON CONFLICT (id) DO NOTHING;

-- Insert Companies
INSERT INTO company_tags (id, name, slug) VALUES
    (1, 'TCS', 'tcs'),
    (2, 'Wipro', 'wipro'),
    (3, 'Infosys', 'infosys'),
    (4, 'Accenture', 'accenture'),
    (5, 'Amazon', 'amazon')
ON CONFLICT (id) DO NOTHING;

-- Insert Seed Questions
INSERT INTO questions (id, sub_topic_id, prompt, difficulty, options, correct_option_id, explanation)
VALUES 
(
    'q-tcs-1', 1,
    'A can complete a piece of work in 12 days and B in 16 days. They work together for 4 days and then A leaves. How many more days will B take to finish the remaining work?',
    2,
    '[{"id":"A","text":"5.33 days"},{"id":"B","text":"6.67 days"},{"id":"C","text":"7 days"},{"id":"D","text":"4.5 days"}]'::jsonb,
    'B',
    'Work done by A in 1 day = 1/12. Work done by B in 1 day = 1/16.\nWork done by (A + B) in 1 day = 1/12 + 1/16 = 7/48.\nIn 4 days, work completed = 4 * (7/48) = 7/12.\nRemaining work = 1 - 7/12 = 5/12.\nDays taken by B alone = (5/12) / (1/16) = 20/3 = 6.67 days.'
),
(
    'q-tcs-2', 2,
    'A train 240 m long passes a telegraph pole in 24 seconds. How long will it take to pass a platform 650 m long?',
    1,
    '[{"id":"A","text":"65 seconds"},{"id":"B","text":"89 seconds"},{"id":"C","text":"95 seconds"},{"id":"D","text":"100 seconds"}]'::jsonb,
    'B',
    'Speed of train = 240 / 24 = 10 m/s.\nTotal distance = 240 + 650 = 890 m.\nTime taken = 890 / 10 = 89 seconds.'
),
(
    'q-wipro-1', 3,
    'A shopkeeper marks his goods 25% above cost price and allows a discount of 12% on marked price. What is his net gain percentage?',
    1,
    '[{"id":"A","text":"10%"},{"id":"B","text":"12%"},{"id":"C","text":"15%"},{"id":"D","text":"13%"}]'::jsonb,
    'A',
    'Let CP = 100. MP = 125. Discount = 12% of 125 = 15. SP = 125 - 15 = 110. Gain = 10%.'
),
(
    'q-amazon-1', 4,
    'In how many different ways can the letters of the word "LEADING" be arranged such that the vowels always come together?',
    2,
    '[{"id":"A","text":"360"},{"id":"B","text":"480"},{"id":"C","text":"720"},{"id":"D","text":"5040"}]'::jsonb,
    'C',
    'Vowels E, A, I (3 vowels) as 1 unit + 4 consonants = 5 units arranged in 5! ways.\n3 vowels arrange in 3! ways.\nTotal = 5! * 3! = 120 * 6 = 720.'
),
(
    'q-infosys-1', 5,
    'Pointing to a photograph, a woman says: "He is the only son of my grandfather''s only son." How is the man in the photograph related to the woman?',
    1,
    '[{"id":"A","text":"Cousin"},{"id":"B","text":"Brother"},{"id":"C","text":"Father"},{"id":"D","text":"Uncle"}]'::jsonb,
    'B',
    'Grandfather''s only son is her father. Her father''s only son is her brother.'
)
ON CONFLICT (id) DO NOTHING;

-- Map Company Tags
INSERT INTO question_companies (question_id, company_id) VALUES
    ('q-tcs-1', 1), ('q-tcs-1', 2),
    ('q-tcs-2', 1), ('q-tcs-2', 3),
    ('q-wipro-1', 2), ('q-wipro-1', 4),
    ('q-amazon-1', 1), ('q-amazon-1', 5),
    ('q-infosys-1', 1), ('q-infosys-1', 3)
ON CONFLICT DO NOTHING;

-- Create Default Tests
INSERT INTO tests (id, title, description, category_id, duration_minutes, total_marks, positive_marking, negative_marking)
VALUES 
(
    'test-mock-tcs-nqt',
    'TCS NQT Comprehensive Placement Mock',
    'Full simulation of TCS National Qualifier Test covering Quantitative, Logical Reasoning, and Verbal under official marking (+1, -0.25).',
    NULL,
    15,
    5.0,
    1.00,
    0.25
),
(
    'test-mock-quant-blitz',
    'Quantitative Aptitude Blitz - High Frequency',
    'Focused speed drill on Time & Work, Speed-Distance, and Percentages for Wipro & Infosys.',
    1,
    8,
    3.0,
    1.00,
    0.25
)
ON CONFLICT (id) DO NOTHING;

-- Link Test Questions
INSERT INTO test_questions (test_id, question_id, display_order) VALUES
    ('test-mock-tcs-nqt', 'q-tcs-1', 1),
    ('test-mock-tcs-nqt', 'q-tcs-2', 2),
    ('test-mock-tcs-nqt', 'q-wipro-1', 3),
    ('test-mock-tcs-nqt', 'q-amazon-1', 4),
    ('test-mock-tcs-nqt', 'q-infosys-1', 5),
    ('test-mock-quant-blitz', 'q-tcs-1', 1),
    ('test-mock-quant-blitz', 'q-tcs-2', 2),
    ('test-mock-quant-blitz', 'q-wipro-1', 3)
ON CONFLICT DO NOTHING;

