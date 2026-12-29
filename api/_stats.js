// 결제 칸에 보여 줄 실제 숫자와, 손님이 어디서 나가는지 남기는 단계 기록.
// GET  ?conceptId=…   이 상품을 돈 내고 산 사람 수(기기 기준)와 공개된 구매자 후기 개수·평균 별점.
//                     산 사람이 BUYERS_MIN명보다 적으면 buyers는 null로 보낸다(작은 숫자는 보여 주지 않는다).
// POST { step, content, ref, deviceId }   funnel_events 표에 한 줄. 이름·생일은 받지 않는다.
//                     기록이 실패해도 손님 화면에는 영향이 없다.
// Vercel Hobby는 서버 함수가 12개까지(middleware.js 포함)라 따로 함수를 두지 않는다.
// /api/stats 주소는 vercel.json에서 /api/reports/reviews?stats=1 로 넘겨, 거기서 이 처리기를 부른다.
const { sbFetch, readJsonBody } = require('./_supabase');
const { PRODUCTS, productOf, rowsAt } = require('./_review-products');

const BUYERS_MIN = 10;
const clip = (v, n) => (typeof v === 'string' && v ? v.slice(0, n) : null);
const STEP_RE = /^[a-z0-9_]{1,40}$/;

function keyMatches(productId, key) {
  const p = PRODUCTS[productId];
  if (p.story) return key === 'report-story-' + productId || key === 'report-detail-' + productId;
  return p.match(key);
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method === 'POST') {
    res.setHeader('Cache-Control', 'no-store');
    const b = (await readJsonBody(req)) || {};
    const step = typeof b.step === 'string' ? b.step : '';
    if (!STEP_RE.test(step)) return res.status(400).json({ ok: false });
    const row = { step, content: clip(b.content, 40), ref: clip(b.ref, 40), device_id: clip(b.deviceId, 64) };
    try {
      await sbFetch('/funnel_events', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(row) });
   } catch (e) {
      console.error('[stats] funnel_events insert failed');
      return res.status(503).json({ ok: false });
    }
    return res.status(200).json({ ok: true });
  }
  if (req.method !== 'GET') return res.status(405).json({ ok: false });
  const q = req.query || {};
  const conceptId = typeof q.conceptId === 'string' ? q.conceptId : '';
  if (!productOf(conceptId)) return res.status(404).json({ ok: false });
  try {
    const [paid, ratings] = await Promise.all([
      rowsAt('/paid_unlocks?amount=gt.0&select=unlock_key,device_id&limit=10000'),
      rowsAt('/report_reviews?concept_id=eq.' + encodeURIComponent(conceptId) + '&status=eq.visible&select=rating')
    ]);
    const buyers = new Set(paid.filter(r => r.unlock_key && keyMatches(conceptId, r.unlock_key)).map(r => r.device_id)).size;
    const count = ratings.length;
    const average = count ? Math.round(ratings.reduce((s, r) => s + r.rating, 0) / count * 10) / 10 : null;
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
    return res.status(200).json({ ok: true, buyers: buyers >= BUYERS_MIN ? buyers : null, reviews: { count, average } });
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ ok: false });
  }
};

module.exports.BUYERS_MIN = BUYERS_MIN;
