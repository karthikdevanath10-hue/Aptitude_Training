const fs = require('fs');
const os = require('os');
const path = require('path');

// Use an isolated temporary SQLite database so tests never touch real Supabase or data.db
const testDbPath = path.join(os.tmpdir(), `aptitudex-test-${Date.now()}.db`);
process.env.NODE_ENV = 'test';
process.env.SQLITE_DB_PATH = testDbPath;

const request = require('supertest');
const app = require('../src/server');
const { db } = require('../src/db');

afterAll(() => {
  try {
    if (db) db.close();
  } catch {
    // ignore close errors
  }
  for (const suffix of ['', '-wal', '-shm']) {
    const file = `${testDbPath}${suffix}`;
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
  }
});

describe('AptitudeX Backend API', () => {
  test('unknown route returns 404', async () => {
    const res = await request(app).get('/this-does-not-exist');
    expect(res.statusCode).toBe(404);
  });

  test('GET /api/health returns UP', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
  });

  test('POST /api/user/signup rejects empty form', async () => {
    const res = await request(app).post('/api/user/signup').send({});
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBeTruthy();
  });

  test('signup, login with correct password, and reject wrong password', async () => {
    const email = `test.student.${Date.now()}@example.com`;
    const signupRes = await request(app).post('/api/user/signup').send({
      full_name: 'Test Student',
      email,
      password: 'secret123',
    });
    expect(signupRes.statusCode).toBe(201);
    expect(signupRes.body.user.email).toBe(email);

    const okLogin = await request(app).post('/api/user/login').send({
      email,
      password: 'secret123',
    });
    expect(okLogin.statusCode).toBe(200);
    expect(okLogin.body.success).toBe(true);

    const badLogin = await request(app).post('/api/user/login').send({
      email,
      password: 'wrong-password',
    });
    expect(badLogin.statusCode).toBe(401);
  });

  test('GET /api/tests and GET /api/questions return seeded records', async () => {
    const [testsRes, questionsRes] = await Promise.all([
      request(app).get('/api/tests'),
      request(app).get('/api/questions'),
    ]);
    expect(testsRes.statusCode).toBe(200);
    expect(Array.isArray(testsRes.body)).toBe(true);
    expect(testsRes.body.length).toBeGreaterThan(0);

    expect(questionsRes.statusCode).toBe(200);
    expect(Array.isArray(questionsRes.body)).toBe(true);
    expect(questionsRes.body.length).toBeGreaterThan(0);
  });

  test('start test hides answer keys and submit grades responses', async () => {
    const testsRes = await request(app).get('/api/tests');
    const firstTestId = testsRes.body[0].id;

    const startRes = await request(app)
      .post(`/api/tests/${firstTestId}/start`)
      .send({ userId: 'demo-student-id' });
    expect(startRes.statusCode).toBe(200);
    expect(startRes.body.attempt_id).toBeTruthy();
    expect(startRes.body.questions.length).toBeGreaterThan(0);
    expect(startRes.body.questions[0].correct_option_id).toBeUndefined();

    const submitRes = await request(app)
      .post(`/api/tests/attempt/${startRes.body.attempt_id}/submit`)
      .send({
        responses: startRes.body.questions.map((q) => ({
          question_id: q.id,
          selected_option_id: 'A',
          time_spent_seconds: 5,
        })),
      });
    expect(submitRes.statusCode).toBe(200);
    expect(submitRes.body.status).toBe('SUBMITTED');
    expect(typeof submitRes.body.total_score).toBe('number');
  });

  test('POST /api/questions/bulk-upload rejects missing file', async () => {
    const res = await request(app).post('/api/questions/bulk-upload');
    expect(res.statusCode).toBe(400);
  });

  test('API responses include security headers and hide x-powered-by', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.body.security).toBeDefined();
    expect(res.body.security.headers).toBe(true);
  });

  test('learning state is persisted and isolated per user account', async () => {
    const u1 = await request(app).post('/api/user/signup').send({
      full_name: 'Gmail User One',
      email: `user1.${Date.now()}@gmail.com`,
      password: 'pw1',
    });
    const u2 = await request(app).post('/api/user/signup').send({
      full_name: 'Gmail User Two',
      email: `user2.${Date.now()}@gmail.com`,
      password: 'pw2',
    });
    const id1 = u1.body.user.id;
    const id2 = u2.body.user.id;

    const saveRes = await request(app)
      .put(`/api/user/${id1}/learning-state`)
      .send({
        state_data: {
          lessons: { 'lesson-1': { completed: true } },
          formulas: ['f-pct-frac'],
        },
      });
    expect(saveRes.statusCode).toBe(200);
    expect(saveRes.body.synced).toBe(true);

    const get1 = await request(app).get(`/api/user/${id1}/learning-state`);
    expect(get1.statusCode).toBe(200);
    expect(get1.body.state_data.formulas).toContain('f-pct-frac');
    expect(get1.body.state_data.lessons['lesson-1'].completed).toBe(true);

    const get2 = await request(app).get(`/api/user/${id2}/learning-state`);
    expect(get2.statusCode).toBe(200);
    expect(get2.body.state_data).toEqual({});
  });

  test('batch autosave persists answers and duplicate submit is idempotent', async () => {
    const testsRes = await request(app).get('/api/tests');
    const firstTestId = testsRes.body[0].id;

    const startRes = await request(app)
      .post(`/api/tests/${firstTestId}/start`)
      .send({ userId: 'demo-student-id' });
    const attemptId = startRes.body.attempt_id;
    const firstQ = startRes.body.questions[0];

    const saveRes = await request(app)
      .put(`/api/tests/attempt/${attemptId}/autosave`)
      .send({
        userId: 'demo-student-id',
        responses: [{ question_id: firstQ.id, selected_option_id: 'B', time_spent_seconds: 12 }],
      });
    expect(saveRes.statusCode).toBe(200);
    expect(saveRes.body.saved_count).toBe(1);

    const statusRes = await request(app).get(`/api/tests/attempt/${attemptId}/status`);
    expect(statusRes.statusCode).toBe(200);
    expect(statusRes.body.saved_responses.length).toBe(1);
    expect(statusRes.body.saved_responses[0].selected_option_id).toBe('B');

    const payload = {
      responses: startRes.body.questions.map((q) => ({
        question_id: q.id,
        selected_option_id: 'B',
        time_spent_seconds: 10,
      })),
    };
    const [sub1, sub2] = await Promise.all([
      request(app).post(`/api/tests/attempt/${attemptId}/submit`).send(payload),
      request(app).post(`/api/tests/attempt/${attemptId}/submit`).send(payload),
    ]);
    expect(sub1.statusCode).toBe(200);
    expect(sub2.statusCode).toBe(200);
    expect(sub1.body.status).toBe('SUBMITTED');
    expect(sub2.body.status).toBe('SUBMITTED');
    expect(Boolean(sub1.body.already_submitted || sub2.body.already_submitted)).toBe(true);
  });
});
