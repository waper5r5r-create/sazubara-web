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
