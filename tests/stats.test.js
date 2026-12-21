const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const pick = name => { const s = html.indexOf('function ' + name + '('); const e = html.indexOf('\nfunction ', s + 1); return html.slice(s, e); };

test('stats api: small buyer counts are never shown', () => {
  const stats = require('../api/_stats.js');
  assert.equal(stats.BUYERS_MIN, 10);
  const src = fs.readFileSync(path.join(__dirname, '..', 'api', '_stats.js'), 'utf8');
  assert.match(src, /buyers >= BUYERS_MIN \? buyers : null/);
  assert.match(src, /amount=gt\.0/); // 무료로 연 것은 구매로 세지 않는다
  assert.ok(!/name|birth|phone/i.test(src.replace(/^\/\/.*$/gm, '').replace(/readJsonBody|STEP_RE|conceptId/g, '')));
});

test('offer proof line only states real numbers', () => {
  const offerProofText = new Function(pick('offerProofText') + ';return offerProofText;')();
  assert.equal(offerProofText({ buyers: null, reviews: { count: 0, average: null } }), '');
  assert.equal(offerProofText({ buyers: 12, reviews: { count: 0, average: null } }), '지금까지 구매한 분 12명');
  assert.equal(offerProofText({ buyers: null, reviews: { count: 3, average: 4.666 } }), '구매자 후기 ★ 4.7 (3개)');
  assert.ok(!/바로|즉시|할인|최고|1위/.test(pick('offerProofText') + pick('fillOfferProof')));
});

test('step names sent to funnel table match the server rule', () => {
  const steps = [...new Set([...html.matchAll(/trackStep\('([^']+)'/g)].map(m => m[1]))];
  assert.ok(steps.length > 5);
  for (const s of steps) assert.match(s, /^[a-z0-9_]{1,40}$/);
  assert.match(pick('trackStep'), /sendBeacon\('\/api\/stats'/);
});

test('server functions stay within the Vercel Hobby limit (12, middleware included)', () => {
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name.startsWith('_') ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : /\.js$/.test(e.name) ? [e.name] : []);
  const root = path.join(__dirname, '..');
  const n = walk(path.join(root, 'api')).length + (fs.existsSync(path.join(root, 'middleware.js')) ? 1 : 0);
  assert.ok(n <= 12, 'functions: ' + n);
  const v = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  assert.ok(v.rewrites.some(r => r.source === '/api/stats' && r.destination === '/api/reports/reviews?stats=1'));
});
