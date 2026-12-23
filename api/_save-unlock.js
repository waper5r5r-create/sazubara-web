// 결제 승인이 끝난 뒤 구매 기록(paid_unlocks / report_unlocks)을 저장한다.
// 승인은 됐는데 저장이 잠깐 실패하면 돈만 빠지고 기록이 없게 되므로:
// 1) 짧게 몇 번 다시 시도하고,
// 2) 그래도 안 되면 운영자가 복구할 수 있게 주문번호·항목·금액을 기록하고(이름·연락처 같은 개인정보는 남기지 않음),
// 3) 손님에게는 "결제는 됐어요. 잠시 뒤 다시 열어 주세요"(503 SAVE_RETRY)를 돌려준다.
// 다시 열면 같은 주문번호로 들어온다: 카드 결제는 Idempotency-Key(=orderId)로, 토스페이는 상태 조회로 이중 승인 없이 이어진다.
const { ensureDevice, sbFetch } = require('./_supabase');

const DELAYS = [0, 250, 700];
const wait = ms => new Promise(r => setTimeout(r, ms));

async function rowsFor(table, orderId) {
  const r = await sbFetch('/' + table + '?order_id=eq.' + encodeURIComponent(orderId) + '&select=*');
  if (!r.ok) throw new Error('ORDER_LOOKUP_FAILED');
  return r.json();
}

// 돌려주는 값: { ok:true } 저장됨(또는 같은 주문이 이미 저장돼 있음) / { ok:false, conflict:true } 다른 기기·항목의 주문 / { ok:false, retry:true } 저장 실패
async function saveUnlock({ table, payload, matches, item }) {
  let lastError = '';
  for (let i = 0; i < DELAYS.length; i++) {
    if (DELAYS[i]) await wait(module.exports._delay != null ? module.exports._delay : DELAYS[i]);
    try {
      await ensureDevice(payload.device_id);
      const insert = await sbFetch('/' + table, { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(payload) });
      if (insert.ok) return { ok: true };
      if (insert.status === 409) {
        const saved = await rowsFor(table, payload.order_id);
        if (saved.some(matches)) return { ok: true };
        if (saved.length) return { ok: false, conflict: true };
        lastError = 'INSERT_409_NO_ROW';
        continue;
      }
      lastError = 'INSERT_' + insert.status;
    } catch (e) {
      lastError = String((e && e.message) || e).slice(0, 80);
    }
  }
  const row = {
    code: 'SAVE_RETRY',
    message: 'paid but unlock not saved: ' + lastError,
    order_id: String(payload.order_id).slice(0, 80),
    device_id: String(payload.device_id).slice(0, 64),
    item: String(item || '').slice(0, 160),
    stage: null,
    extra: 'amount:' + payload.amount + ' table:' + table,
    had_local_device: false,
    user_agent: null
  };
  console.error('PAY_SAVE_FAILED', JSON.stringify(row));
  try { await sbFetch('/payment_failures', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(row) }); } catch (e) { /* 기록 실패는 무시 */ }
  return { ok: false, retry: true };
}

const SAVE_RETRY_BODY = { ok: false, error: 'SAVE_RETRY', message: '결제는 됐어요. 구매 기록을 저장하는 중이니 잠시 뒤 다시 열어 주세요.' };

module.exports = { saveUnlock, SAVE_RETRY_BODY, _delay: null };
