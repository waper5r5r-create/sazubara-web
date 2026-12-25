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

test('2027 one line comes after the chart without prices; the paid card comes after the free reading', () => {
  // 무료 결과를 먼저 읽게: 원국·세 줄 요약 → 2027 한 줄(가격 없음) … 신살 → 결제 카드
  // 새 결과 순서: ① 나를 말하는 한 문장 → ② 원국 → ③ 이런 사람이에요 → ④ 무료 2027 카드 … ⑤ 결제 카드(신살 다음). 실제로 그려서 본다
  const { loadPage } = require('./_page');
  const p = loadPage({ expose: ['computeSaju', 'everydaySajuHtml', 'shinsalPeekHtml', 'pillarHeroHtml', 'STATE'], fake: true });
  const me = p.computeSaju({ year: 1995, month: 5, day: 18, hour: 12, minute: 0, isLunar: false, isLeapMonth: false, unknownTime: true, gender: 'f', name: '지은', city: '서울', useCorrection: true }); p.STATE.mySaju = me;
  const out = p.everydaySajuHtml(me), shinsal = p.shinsalPeekHtml(me);
  const order = ['btn-edit-saju', 'class="rs-self"', p.pillarHeroHtml(me).slice(0, 60), '지은님은 이런 사람이에요', '<section class="y27-line" ', shinsal, '<section class="y27-line y27-pay"'].map((k) => out.indexOf(k));
  assert.ok(shinsal && order.every((x, i) => x >= 0 && (!i || x > order[i - 1])), '순서: ' + order);
  // 무료 2027 카드가 끝날 때까지는 어떤 가격도, 결제 카드 전까지는 신년운세 가격이 나오지 않는다
  assert.doesNotMatch(out.slice(0, order[6]), /4,900원/);
  assert.doesNotMatch(out.slice(0, out.indexOf('</section>', order[4])).replace(/<[^>]+>/g, ''), /\d,\d{3}원|\d{3}원/);
  const line = grab(/function y27LineHtml\(result\)\{[\s\S]*?\n\}/);
  assert.doesNotMatch(line, /price_krw|REPORT_STAGE_PRICE|krwFmt|원</);
  assert.match(line, /무료 총평·1월 편지 읽어 보기/);
  const pay = grab(/function y27OfferHtml\(result\)\{[\s\S]*?\n\}/);
  assert.match(pay, /NEWYEAR_CONCEPT\.price_krw/);
  for (const fn of [line, pay]) assert.doesNotMatch(fn, /바로|즉시|할인|후기/);
  assert.match(html, /trackStep\('y27_go'/); // 이벤트 이름은 그대로
});

test('contents tab: 2027 newyear card always leads the all-stories list', () => {
  const fn = grab(/function reportSectionsFrom\(list\)\{[\s\S]*?\n\}/);
  const run = new Function('contentOf', 'reportStageOwned', 'focusFirst', fn + ';return reportSectionsFrom;');
  const reg = { ny: { group: 'year', feature: { title: 't' }, banner: { img: 'x' } }, a: { group: 'story', banner: { rotate: true } }, b: { group: 'topic' } };
  const list = [{ id: 'a', category: '연애' }, { id: 'b', category: '일·진로' }, { id: 'ny', category: '신년운세' }];
  const groups = run(c => reg[c.id], () => false, x => x.slice().reverse())(list);
  const all = groups.find(g => g.title === '모든 이야기');
  assert.equal(all.rows[0].id, 'ny');
  assert.ok(groups.find(g => g.feature).rows.some(c => c.id === 'ny'));
});
