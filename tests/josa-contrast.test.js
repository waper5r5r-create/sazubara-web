const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'assets', 'ui', 'design-system.css'), 'utf8');
const pick = name => { const s = html.indexOf('function ' + name + '('); return html.slice(s, html.indexOf('}', s) + 1); };
const { jo, joRo } = new Function(pick('hasBatchimKr') + pick('jo') + html.slice(html.indexOf('function joRo('), html.indexOf("'로';}", html.indexOf('function joRo(')) + 6) + ';return {jo,joRo};')();

test('조사: 받침에 맞춰 은/는·이/가·을/를·으로/로', () => {
  for (const w of ['목', '금']) { assert.equal(jo(w, '은', '는'), '은'); assert.equal(jo(w, '이', '가'), '이'); }
  for (const w of ['토', '수', '화']) { assert.equal(jo(w, '은', '는'), '는'); assert.equal(jo(w, '이', '가'), '가'); }
  assert.equal(jo('무', '은', '는'), '는'); assert.equal(jo('경', '은', '는'), '은');
  assert.equal(jo('정재', '을', '를'), '를'); assert.equal(jo('비견', '을', '를'), '을');
  assert.equal(joRo('신·자·진'), '으로'); assert.equal(joRo('인·오·술'), '로'); assert.equal(joRo('해·묘·미'), '로');
});

test('조사: 값 뒤에 고정된 조사가 남아 있지 않음', () => {
  assert.doesNotMatch(html, /\+'\)(은|는|이|가|을|를|과|와)[ ']/); // 오행(설명)은 → 받침 따라
  assert.doesNotMatch(html, /\)\+'\('\+esc\(p\.wx\)\+'\)(<\/strong>)?(은|는) /);
  assert.doesNotMatch(html, /v\.(domWx|weakWx)\+'는/);
  assert.doesNotMatch(html, /esc\(y\.zhi\)\+'를/);
  assert.doesNotMatch(html, /roles\.join\(' · '\)\+'을/);
  assert.doesNotMatch(html, /groupKr\)\+'로/);
  assert.match(html, /CR_GIFT\[aw\]\+'\)'\+jo\(aw,'은','는'\)/);
});

const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

test('밝은 결제 칸(다온·이안)의 안내 글씨 대비 4.5:1 이상', () => {
  const assure = css.match(/\.ny-offer \.offer-assure,\.ian-offer \.offer-assure\{color:(#[0-9a-f]{6})\}/);
  const refund = css.match(/\.ny-offer \.offer-refund,\.ian-offer \.offer-refund\{color:(#[0-9a-f]{6})\}/);
  assert.ok(assure && refund);
  for (const bg of ['#fbf4e4', '#dfe3ec']) {
    assert.ok(ratio(assure[1], bg) >= 4.5, assure[1] + ' on ' + bg);
    assert.ok(ratio(refund[1], bg) >= 4.5, refund[1] + ' on ' + bg);
  }
});
