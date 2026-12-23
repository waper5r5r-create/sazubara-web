const test = require('node:test');
const assert = require('node:assert');
const fork = require('../api/_fork-content.js');
const ny = require('../api/_newyear-content.js');

const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
const pillars = [];
for (let i = 0; i < 60; i++) pillars.push([GAN[i % 10], ZHI[i % 12]]);

test('fork: every day pillar and concern composes', () => {
  for (const [gan, zhi] of pillars) for (const c of fork.CONCERNS) {
    const r = fork.compose({ gan, zhi, concern: c.id });
    assert.ok(r && r.free && r.paid);
    assert.equal(r.free.concern, c.id);
    assert.equal(r.paid.chapters.length, 6);
    assert.equal(r.paid.chapters[0].id, c.id);
    assert.ok(r.free.month >= 1 && r.free.month <= 12);
    for (const ch of r.paid.chapters) {
      assert.equal(ch.a.gain.length, 2); assert.equal(ch.a.cost.length, 2);
      assert.equal(ch.b.gain.length, 2); assert.equal(ch.b.cost.length, 2);
      assert.equal(ch.questions.length, 3);
      assert.ok(['act', 'hold'].includes(ch.lean.side));
      assert.doesNotMatch(ch.by.text, /는는|까 쪽/);
    }
  }
  assert.equal(fork.compose({ gan: 'x', zhi: '子' }), null);
});

test('fork: free part carries no paid sentences', () => {
  const r = fork.compose({ gan: '戊', zhi: '戌', concern: 'quit' });
  const free = JSON.stringify(r.free);
  for (const ch of r.paid.chapters) for (const side of ['a', 'b']) {
    assert.ok(!free.includes(ch[side].gain[1])); for (const x of ch[side].cost) assert.ok(!free.includes(x));
  }
  for (const w of Object.values(fork.WHY_SS)) assert.ok(!free.includes(w));
});

test('fork: year energy matches the newyear letter', () => {
  for (const [gan, zhi] of pillars) {
    const r = fork.compose({ gan, zhi });
    assert.equal(r.free.ss, ny.compose({ gan, zhi }).free.year.ss);
  }
});

test('fork: no banned words, price 4,900', () => {
  assert.equal(fork.concept.price_krw, 4900);
  const all = JSON.stringify([fork.T, fork.STYLE, fork.QUESTIONS, fork.WHY_SS, fork.WHY_REL]);
  assert.doesNotMatch(all, /바로|즉시|할인|보장|적중|1위|무조건|반드시/);
});

test('fork: both sides win for some people in every concern', () => {
  for (const c of fork.CONCERNS) {
    const sides = new Set(pillars.map(([gan, zhi]) => fork.compose({ gan, zhi, concern: c.id }).paid.chapters[0].lean.side));
    assert.equal(sides.size, 2, c.id);
  }
});

// Codex 교차 검토(12/23) 뒤 더한 것
test('fork: 丁 as each day stem\'s ten god (independent table)', () => {
  const want = { 甲: '상관', 乙: '식신', 丙: '겁재', 丁: '비견', 戊: '정인', 己: '편인', 庚: '정관', 辛: '편관', 壬: '정재', 癸: '편재' };
  for (const [gan, zhi] of pillars) {
    const ss = fork.compose({ gan, zhi }).free.ss;
    assert.ok(ss.includes(want[gan]), gan + ' → ' + ss);
  }
});

test('fork: only real day pillars (stem and branch share yin/yang)', () => {
  assert.equal(fork.compose({ gan: '甲', zhi: '丑' }), null);
  assert.equal(fork.compose({ gan: '乙', zhi: '子' }), null);
  assert.ok(fork.compose({ gan: '甲', zhi: '子' }));
});

test('fork: free part never reveals the winning side or any paid sentence (all 360)', () => {
  for (const [gan, zhi] of pillars) for (const c of fork.CONCERNS) {
    const r = fork.compose({ gan, zhi, concern: c.id });
    assert.deepEqual(Object.keys(r.free).sort(), ['a', 'b', 'concern', 'concerns', 'month', 'opening', 'ss', 'style']);
    assert.equal(r.free.opening, fork.OPENING);
    const free = JSON.stringify(r.free);
    for (const ch of r.paid.chapters) {
      for (const side of ['a', 'b']) { assert.ok(!free.includes(ch[side].gain[1])); for (const x of ch[side].cost) assert.ok(!free.includes(x)); }
      for (const w of ch.lean.why) assert.ok(!free.includes(w));
      for (const q of ch.questions) assert.ok(!free.includes(q));
      assert.ok(!free.includes(ch.by.text));
    }
  }
});

test('fork: the reason ends on the side it recommends, and the month text matches', () => {
  const DO = { quit: ['나가는', '버티는'], confess: ['고백하는', '기다리는'], breakup: ['헤어지는', '더 지켜보는'], start: ['시작하는', '미루는'], spend: ['쓰는', '모으는'], move: ['떠나는', '머무는'] };
  for (const [gan, zhi] of pillars) for (const ch of fork.compose({ gan, zhi }).paid.chapters) {
    const doing = DO[ch.id][ch.lean.side === 'act' ? 0 : 1];
    assert.ok(ch.lean.why[2].includes(doing + ' 쪽'));
    for (const w of Object.values(fork.WHY_SS)) assert.doesNotMatch(w, /쪽/); // 십성 설명은 방향을 말하지 않는다
    assert.ok(ch.by.text.includes(doing + ' 쪽') || ch.by.text.includes('견주어 보기'));
  }
});

test('fork: returned arrays are copies', () => {
  const r1 = fork.compose({ gan: '甲', zhi: '子' });
  const keep = r1.paid.chapters[0].a.gain[0];
  r1.paid.chapters[0].a.gain[0] = 'X'; r1.paid.chapters[0].questions[0] = 'X';
  const r2 = fork.compose({ gan: '甲', zhi: '子' });
  assert.equal(r2.paid.chapters[0].a.gain[0], keep);
  assert.notEqual(r2.paid.chapters[0].questions[0], 'X');
});

test('fork: no 절대 and no money promises', () => {
  const all = JSON.stringify([fork.T, fork.STYLE, fork.QUESTIONS, fork.WHY_SS, fork.WHY_REL, fork.OPENING]);
  assert.doesNotMatch(all, /절대|돈이 돈을|돈으로 남|숫자로 쌓/);
});
