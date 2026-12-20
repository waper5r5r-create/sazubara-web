const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const ny = require('../api/_newyear-content.js');

function grab(re) { const m = html.match(re); assert.ok(m, 'missing ' + re); return m[0]; }
const src = [
  grab(/var Y27_KEY=\{[^\n]*\};/),
  grab(/function y27Shishen\(gan\)\{[^\n]*\}/),
  'function pairKey(a,b){ return a<b? a+b : b+a; }',
  grab(/function buildRelMap[^\n]*\n/),
  grab(/var LIUHE = [\s\S]*?function zhiRelation\(a,b\)\{[\s\S]*?\n\}/),
].join('\n') + '\n;({y27Shishen, Y27_KEY, zhiRelation})';
const client = eval(src);
const GAN = '甲乙丙丁戊己庚辛壬癸'.split('');
const ZHI = '子丑寅卯辰巳午未申酉戌亥'.split('');

test('2027 one line: keyword and branch relation match the newyear letter for every day pillar', () => {
  for (const gan of GAN) for (const zhi of ZHI) {
    const out = ny.compose({ gan, zhi });
    assert.ok(out, gan + zhi);
    assert.strictEqual(client.Y27_KEY[client.y27Shishen(gan)], out.free.year.keyword, gan + zhi);
    assert.strictEqual(client.zhiRelation(zhi, '未'), ny.zhiRelation(zhi, '未'), zhi);
  }
});

test('2027 one line sits at the top of the free result and links to real products only', () => {
  assert.match(html, /다시 입력<\/button><\/div>'\+y27LineHtml\(result\)\+pillarHeroHtml/);
  const fn = grab(/function y27LineHtml\(result\)\{[\s\S]*?\n\}/);
  assert.match(fn, /NEWYEAR_CONCEPT\.price_krw/);
  assert.doesNotMatch(fn, /바로|즉시|할인|후기/);
});
