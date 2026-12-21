/**
 * Safe, zero-dependency local/staging load test for AptitudeX.
 * Spawns an isolated temporary SQLite backend instance (NEVER hits production Supabase)
 * and measures avg, p95, p99, RPS, and error rates across concurrency tiers: 5 → 10 → 20 → 50 → 100.
 *
 * Run: node backend/scripts/loadTest.js
 */
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const tempDb = path.join(os.tmpdir(), `aptitudex-loadtest-${Date.now()}.db`);
process.env.NODE_ENV = 'test';
process.env.SQLITE_DB_PATH = tempDb;

const app = require('../src/server');
const { db } = require('../src/db');

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

function requestJson(baseUrl, method, route, body = null) {
  return new Promise((resolve) => {
    const started = performance.now();
    const url = new URL(route, baseUrl);
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      url,
      {
        method,
        headers: payload
          ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }
          : {},
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          const durationMs = performance.now() - started;
          let json = null;
          try {
            json = raw ? JSON.parse(raw) : null;
          } catch {
            // ignore non-json
          }
          resolve({ status: res.statusCode, ok: res.statusCode >= 200 && res.statusCode < 400, durationMs, json });
        });
      }
    );
    req.on('error', () => resolve({ status: 0, ok: false, durationMs: performance.now() - started, json: null }));
    if (payload) req.write(payload);
    req.end();
  });
}

async function runStage(baseUrl, label, concurrency, fn) {
  const startAll = performance.now();
  const results = await Promise.all(Array.from({ length: concurrency }, (_, i) => fn(i)));
  const elapsedSec = (performance.now() - startAll) / 1000;
  const durations = results.map((r) => r.durationMs).sort((a, b) => a - b);
  const errors = results.filter((r) => !r.ok).length;
  const avg = durations.reduce((s, d) => s + d, 0) / durations.length;
  const p95 = percentile(durations, 95);
  const p99 = percentile(durations, 99);
  const rps = results.length / Math.max(elapsedSec, 0.001);
  console.log(
    `${label.padEnd(28)} | VUs: ${String(concurrency).padStart(3)} | avg: ${avg.toFixed(1).padStart(6)}ms | p95: ${p95.toFixed(1).padStart(6)}ms | p99: ${p99.toFixed(1).padStart(6)}ms | RPS: ${rps.toFixed(1).padStart(7)} | err: ${errors}`
  );
  return { label, concurrency, avg, p95, p99, rps, errors };
}

async function main() {
  const server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  console.log(`\nAptitudeX Isolated Local Load Test (${baseUrl})\n`);

  try {
    const testsRes = await requestJson(baseUrl, 'GET', '/api/tests');
    const firstTestId = testsRes.json?.[0]?.id;

    for (const vus of [5, 10, 20, 50, 100]) {
      await runStage(baseUrl, 'GET /api/health', vus, () => requestJson(baseUrl, 'GET', '/api/health'));
      await runStage(baseUrl, 'GET /api/analytics/dashboard', vus, () =>
        requestJson(baseUrl, 'GET', '/api/analytics/dashboard?userId=demo-student-id')
      );
      await runStage(baseUrl, 'GET /api/questions', vus, () => requestJson(baseUrl, 'GET', '/api/questions'));
    }

    // Full concurrent exam lifecycle test (50 simultaneous exams)
    console.log('\nConcurrent Mock Exam Lifecycle (start → autosave → submit):');
    let lostAnswers = 0;
    let duplicateEvalErrors = 0;
    const examResults = await Promise.all(
      Array.from({ length: 50 }, async () => {
        const started = performance.now();
        const s = await requestJson(baseUrl, 'POST', `/api/tests/${firstTestId}/start`, { userId: 'demo-student-id' });
        if (!s.ok || !s.json?.attempt_id) return { ok: false, durationMs: performance.now() - started };
        const attemptId = s.json.attempt_id;
        const firstQ = s.json.questions[0];
        const save = await requestJson(baseUrl, 'PUT', `/api/tests/attempt/${attemptId}/autosave`, {
          userId: 'demo-student-id',
          responses: [{ question_id: firstQ.id, selected_option_id: 'B', time_spent_seconds: 8 }],
        });
        const status = await requestJson(baseUrl, 'GET', `/api/tests/attempt/${attemptId}/status`);
        if (!status.json?.saved_responses?.length) lostAnswers += 1;

        const payload = {
          responses: s.json.questions.map((q) => ({ question_id: q.id, selected_option_id: 'B', time_spent_seconds: 5 })),
        };
        const [sub1, sub2] = await Promise.all([
          requestJson(baseUrl, 'POST', `/api/tests/attempt/${attemptId}/submit`, payload),
          requestJson(baseUrl, 'POST', `/api/tests/attempt/${attemptId}/submit`, payload),
        ]);
        if (!sub1.ok || !sub2.ok || !(sub1.json?.already_submitted || sub2.json?.already_submitted)) {
          duplicateEvalErrors += 1;
        }
        return { ok: save.ok && sub1.ok && sub2.ok, durationMs: performance.now() - started };
      })
    );
    const durs = examResults.map((r) => r.durationMs).sort((a, b) => a - b);
    console.log(
      `50 concurrent exams          | avg: ${(durs.reduce((a, b) => a + b, 0) / durs.length).toFixed(1)}ms | p95: ${percentile(durs, 95).toFixed(1)}ms | errors: ${examResults.filter((r) => !r.ok).length} | lost answers: ${lostAnswers} | dup eval errors: ${duplicateEvalErrors}`
    );
  } finally {
    server.close();
    try {
      if (db) db.close();
    } catch {
      // ignore
    }
    for (const suffix of ['', '-wal', '-shm']) {
      const f = `${tempDb}${suffix}`;
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
  }
}

main();
