// 결제 승인 뒤 구매 기록 저장 실패 대비 (fix-pay-save). 가짜 fetch·가짜 데이터만 씀.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const WT = path.join(__dirname, '..');
process.env.SUPABASE_URL = 'https://database.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-key';
process.env.TOSS_SECRET_KEY = 'test-secret-key';
process.env.TOSSPAY_API_KEY = 'sk_test_x';
const unlock = require(path.join(WT, 'api/unlock'));
const reportUnlock = require(path.join(WT, 'api/reports/unlock'));
const save = require(path.join(WT, 'api/_save-unlock'));
save._delay = 0;

let tables, approvals, failInserts, tossMode, tpStatus;
function reset(fails, mode) {
  tables = { devices: [], account_devices: [], paid_unlocks: [], report_unlocks: [], payment_failures: [],
    report_concepts: [{ id: 'theme', title: '테스트', active: true, price_krw: 990 }] };
  approvals = new Map(); failInserts = fails; tossMode = mode || 'idem'; tpStatus = 'PAY_APPROVED';
  global.fetch = async (url, options = {}) => {
    const u = new URL(url);
    if (u.hostname === 'api.tosspayments.com') {
      if (options.method === 'POST') {
        const b = JSON.parse(options.body);
        const done = { totalAmount: b.amount, orderId: b.orderId, status: 'DONE', currency: 'KRW', approvedAt: 'now' };
        if (approvals.has(b.orderId)) {
          if (tossMode === 'already') return Response.json({ code: 'ALREADY_PROCESSED_PAYMENT', message: '이미 처리된 결제' }, { status: 400 });
          return Response.json(approvals.get(b.orderId)); // 같은 Idempotency-Key: 같은 응답, 다시 승인 안 함
        }
        approvals.set(b.orderId, done); return Response.json(done);
      }
      const key = decodeURIComponent(u.pathname.split('/').pop());
      const hit = [...approvals.values()].find(a => 'pk-' + a.orderId === key);
      return hit ? Response.json(hit) : Response.json({}, { status: 404 });
    }
    if (u.hostname === 'pay.toss.im') {
      const b = JSON.parse(options.body);
      if (u.pathname.endsWith('/status')) return Response.json({ code: 0, payStatus: tpStatus, amount: 2900, payToken: 't', mode: 'TEST' });
      if (u.pathname.endsWith('/execute')) { approvals.set(b.orderNo, 1); tpStatus = 'PAY_COMPLETE'; return Response.json({ code: 0, amount: 2900, approvalTime: 'now', mode: 'TEST' }); }
    }
    const name = u.pathname.split('/').pop(), table = tables[name];
    assert.ok(table, 'unexpected table ' + name);
    if (options.method === 'POST') {
      const row = JSON.parse(options.body);
      if (name === 'devices') { if (!table.some(r => r.device_id === row.device_id)) table.push(row); return Response.json({}); }
      if (name === 'payment_failures') { table.push(row); return Response.json({}, { status: 201 }); }
      if (failInserts > 0) { failInserts--; return Response.json({ message: 'db down' }, { status: 500 }); }
      if (table.some(r => r.order_id === row.order_id)) return Response.json({}, { status: 409 });
      table.push(row); return Response.json([row], { status: 201 });
    }
    const rows = table.filter(r => [...u.searchParams.entries()].every(([k, v]) => !v.startsWith('eq.') || String(r[k]) === v.slice(3)));
    return Response.json(rows);
  };
}
async function call(handler, body) {
  const req = { method: 'POST', url: '/', body, headers: {} };
  const res = { code: 200, setHeader() {}, status(n) { this.code = n; return this; }, json(d) { this.data = d; return this; } };
  await handler(req, res); return { status: res.code, ...res.data };
}
const card = { paymentKey: 'pk-o1', orderId: 'o1', amount: 990, deviceId: 'dev-1', unlockKey: 'feature-today-premium' };

test('저장이 잠깐 실패해도 다시 시도해서 열린다', async () => {
  reset(2);
  const r = await call(unlock, card);
  assert.equal(r.ok, true); assert.equal(tables.paid_unlocks.length, 1); assert.equal(approvals.size, 1);
});

test('끝내 저장 못 하면 503 SAVE_RETRY + 기록, 다시 열면 이중 승인 없이 복구', async () => {
  for (const mode of ['idem', 'already']) {
    reset(99, mode);
    const r = await call(unlock, card);
    assert.equal(r.status, 503); assert.equal(r.error, 'SAVE_RETRY'); assert.match(r.message, /결제는 됐어요/);
    assert.equal(tables.paid_unlocks.length, 0);
    const log = tables.payment_failures[0];
    assert.equal(log.code, 'SAVE_RETRY'); assert.equal(log.order_id, 'o1'); assert.match(log.extra, /amount:990/);
    failInserts = 0;
    const again = await call(unlock, card);
    assert.equal(again.ok, true, mode); assert.equal(tables.paid_unlocks.length, 1); assert.equal(approvals.size, 1);
    assert.equal((await call(unlock, card)).ok, true); assert.equal(tables.paid_unlocks.length, 1);
  }
});

test('ensureDevice가 throw해도 500이 아니라 다시 시도한다', async () => {
  reset(0);
  const real = global.fetch; let n = 0;
  global.fetch = async (url, o) => (String(url).endsWith('/devices') && n++ < 1) ? Promise.reject(new Error('net')) : real(url, o);
  const r = await call(unlock, card);
  assert.equal(r.ok, true); assert.equal(tables.paid_unlocks.length, 1);
});

test('토스페이: 저장 실패 뒤 다시 열면 승인은 한 번만', async () => {
  reset(99);
  const body = { provider: 'tosspay', orderId: 'tp1', deviceId: 'dev-2', unlockKey: 'compat-a-b' };
  const r = await call(unlock, body);
  assert.equal(r.error, 'SAVE_RETRY'); assert.equal(approvals.size, 1);
  failInserts = 0;
  assert.equal((await call(unlock, body)).ok, true); assert.equal(approvals.size, 1); assert.equal(tables.paid_unlocks.length, 1);
});

test('리포트 결제도 같은 방식', async () => {
  reset(99);
  const prep = await call(reportUnlock, { action: 'prepare', deviceId: 'dev-3', conceptId: 'theme', stage: 'story' });
  const body = { paymentKey: 'pk-' + prep.orderId, orderId: prep.orderId, amount: prep.amount, quote: prep.quote, deviceId: 'dev-3', conceptId: 'theme', stage: 'story' };
  const r = await call(reportUnlock, body);
  assert.equal(r.status, 503); assert.equal(r.error, 'SAVE_RETRY'); assert.equal(tables.payment_failures.length, 1);
  failInserts = 0;
  assert.equal((await call(reportUnlock, body)).ok, true); assert.equal(approvals.size, 1); assert.equal(tables.paid_unlocks.length, 1);
});
