// 2026-12-17 사이트 점검·결재 반영분 테스트 (연서 캘린더·10년 흐름은 main의 conversion-pass.test.js가 지킨다)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ysCss = fs.readFileSync(path.join(root, 'assets/yeonseo/yeonseo.css'), 'utf8');
const ysJs = fs.readFileSync(path.join(root, 'assets/yeonseo/yeonseo.js'), 'utf8');

// 같은 선택자 규칙이 여러 번 나오면 마지막 값이 이긴다
function lastZ(css, selector) {
  const re = new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\{[^}]*z-index:(\\d+)', 'g');
  let m, z = null;
  while ((m = re.exec(css))) z = +m[1];
  return z;
}

test('연서: 돌아가기 버튼(.ys-top)이 연출 레이어(.ys-layer)보다 위에 있다', () => {
  const top = lastZ(ysCss, '.ys-top'), layer = lastZ(ysCss, '.ys-layer');
  assert.ok(top !== null && layer !== null, 'z-index를 찾지 못함');
  assert.ok(top > layer, '.ys-top z-index ' + top + ' <= .ys-layer ' + layer);
});

/* 결제 칸은 실제로 그려진 글로 본다. 환불 안내는 '제한된다' + '이럴 때는 환불한다(오류·중복 결제)'가 함께 있어야 한다 */
const pay = require('./_page');
const refundOf = (a) => pay.text((a.after.match(/<p class="pay-refund">[\s\S]*?(?=<p class="pay-links">)/) || [''])[0]);

test('신년운세(다온) 결제 칸에도 다른 상품과 같은 환불 제한 문구가 있다', () => {
  const all = pay.payAreas();
  assert.ok(all['2027'].html.includes('<section class="ny-offer"'), 'ny-offer를 찾지 못함');
  assert.match(refundOf(all['2027']), /환불이 제한돼요/);
  assert.equal(refundOf(all['2027']), refundOf(all.love));
});

test('결제 칸이 있는 상품은 모두 환불 제한 문구를 보여 준다', () => {
  const all = Object.entries(pay.payAreas());
  assert.equal(all.length, 9);
  for (const [slug, a] of all) {
    const t = refundOf(a);
    assert.match(t, /환불이 제한돼요/, '환불 문구 빠진 결제 칸: ' + slug);
    assert.match(t, /오류/, slug); assert.match(t, /중복 결제/, slug);
  }
});

// 무료 사주풀이 10년 흐름: 대운 천간은 같은 오행이 두 번씩 이어져(예: 戊→己) 같은 묶음 라벨이 연달아 나올 수 있다
function loadDaeun() {
  const a = html.indexOf('var DAEUN_LABEL=');
  const fn = html.indexOf('function daeunChapterHtml', a);
  const end = html.indexOf('\n}\n', fn) + 3;
  const g = html.slice(html.indexOf('var SS_GROUP='), html.indexOf(';', html.indexOf('var SS_GROUP=')) + 1);
  const ctx = { esc: (s) => String(s) };
  vm.createContext(ctx);
  vm.runInContext(g + '\n' + html.slice(a, end) + '\nthis.daeunChapterHtml=daeunChapterHtml;', ctx);
  return ctx.daeunChapterHtml;
}
const dw = (startAge, ss, current) => ({ startAge, endAge: startAge + 9, ss, ganKr: '무', zhiKr: '오', current: !!current });

test('10년 흐름: 다음 구간이 다른 묶음이면 그 라벨을 그대로 알려 준다', () => {
  const f = loadDaeun();
  const out = f({ daeun: [dw(27, '정재', true), dw(37, '편관')] });
  assert.ok(out.includes('37세부터는 역할이 커지는 10년이 시작돼요.'), out);
});

test('환불 정책 링크 줄은 결제 칸의 환불 문구를 한 번 더 쓰지 않는다', () => {
  const all = Object.entries(pay.payAreas());
  assert.equal(all.length, 9);
  for (const [slug, a] of all) {
    const rows = a.after.match(/<p class="pay-links">[\s\S]*?<\/p>/g) || [];
    assert.equal(rows.length, 1, slug + ' 환불 정책 링크 줄');
    assert.ok(rows[0].includes('href="/legal.html#refund"'), rows[0]);
    assert.ok(!/환불이 (?:제한|어려)/.test(rows[0]), '같은 문구가 두 번 나옴: ' + rows[0]);
  }
});

test("'계산 방법 보기'는 원국표 아래에 접혀 있다", () => {
  assert.ok(/function calcHowHtml\(result\)/.test(html));
  assert.ok(html.includes('<summary>계산 방법 보기'), '접는 제목 없음');
});

/* 돌아가는 배너는 새 디자인에서 없어지고, 콘텐츠 9개가 표지로 한 번에 보인다. 지키던 뜻은 그대로: 그림이 빠지지 않는다, 저절로 움직이는 것은 손님이 멈출 수 있다. */
const { loadPage, imagesIn, exists } = require('./_page');
function contentTab() {
  const p = loadPage({ expose: ['CONTENTS', 'renderReportGrid', 'REPORT_LIST_FALLBACK', 'starHeroHtml'], fake: true });
  p.renderReportGrid(p.REPORT_LIST_FALLBACK);
  return { CONTENTS: p.CONTENTS, tab: p.written.join('\n'), home: p.starHeroHtml() };
}

test('콘텐츠 탭: 신년운세를 맨 앞으로, 등록된 콘텐츠의 표지가 하나도 빠지지 않고 그림 파일도 있다', () => {
  const { CONTENTS, tab } = contentTab();
  const ids = [...tab.matchAll(/data-report-id="([^"]+)"/g)].map(m => m[1]);
  assert.strictEqual(ids[0], String(CONTENTS[0].id), '신년운세가 맨 앞');
  for (const e of CONTENTS) {
    assert.strictEqual(ids.filter(id => id === String(e.id)).length, 1, e.slug + ' 표지는 한 번');
    if (e.banner) assert.ok(exists(e.banner.img), e.banner.img);
  }
  const pics = imagesIn(tab);
  assert.ok(pics.length >= CONTENTS.length, '표지 그림 ' + pics.length + '장');
  for (const p of pics) assert.ok(exists(p), p);
});

test('저절로 움직이는 것: 넘어가는 배너에는 멈춤 단추가 있어야 하고, 장면 영상은 움직임 줄이기·화면 밖에서 멈춘다 (WCAG 2.2.2)', () => {
  const { tab, home } = contentTab();
  for (const [name, h] of [['콘텐츠 탭', tab], ['첫 화면', home]])
    if (/data-banner-track|data-rf-track/.test(h)) assert.ok(/<button[^>]*aria-label="[^"]*멈추기"/.test(h), name + '의 넘어가는 배너에 멈춤 단추 없음');
  const src = fs.readFileSync(path.join(root, 'assets/ui/scene-video.js'), 'utf8');
  function run(reduced) {
    let seen, made = 0, log = [];
    const video = { classList: { add() {} }, setAttribute() {}, addEventListener() {}, play() { log.push('play'); }, pause() { log.push('pause'); } };
    let child = null;
    const box = { isConnected: true, hasAttribute: () => false, getAttribute: () => 'x', querySelector: () => child, appendChild(v) { child = v; } };
    const document = { body: { nodeType: 1, matches: () => false, querySelectorAll: () => [box] }, createElement() { made++; return video; }, querySelectorAll: () => [] };
    const IntersectionObserver = function (f) { seen = f; this.observe = () => {}; }, MutationObserver = function () { this.observe = () => {}; };
    const window = { IntersectionObserver, MutationObserver, matchMedia: () => ({ matches: reduced }) };
    vm.runInNewContext(src, { window, document, IntersectionObserver, MutationObserver, navigator: {}, setTimeout: f => f(), clearTimeout() {} });
    seen([{ target: box, isIntersecting: true }]);
    const on = log.slice(); log.length = 0;
    seen([{ target: box, isIntersecting: false }]);
    return { made, on, off: log };
  }
  assert.deepStrictEqual(run(true), { made: 0, on: [], off: [] }, '움직임 줄이기면 영상을 만들지 않는다');
  const normal = run(false);
  assert.deepStrictEqual(normal.on, ['play']);
  assert.deepStrictEqual(normal.off, ['pause'], '화면 밖으로 나가면 멈춘다');
  /* 다른 화면이 위를 덮고 있으면 영상을 받지 않고, 덮은 것이 사라지면 재생한다 */
  let cover = true, waits = [], played = 0, watch;
  const over = { contains: () => false }, kid = { muted: true, classList: { add() {} }, setAttribute() {}, addEventListener() {}, play() { played++; }, pause() {} };
  const boxed = { isConnected: true, hasAttribute: () => false, getAttribute: () => 'x', querySelector: () => null, appendChild() {}, getBoundingClientRect: () => ({ top: 0, bottom: 100, left: 0, width: 100 }) };
  boxed.parentNode = { parentNode: { contains: () => false } };
  const doc = { body: { nodeType: 1, matches: () => false, querySelectorAll: () => [boxed] }, createElement: () => kid, querySelectorAll: () => [], elementFromPoint: () => (cover ? over : { contains: () => true }) };
  const IO = function (f) { watch = f; this.observe = () => {}; }, MO = function () { this.observe = () => {}; };
  vm.runInNewContext(src, { window: { IntersectionObserver: IO, MutationObserver: MO, matchMedia: () => ({ matches: false }) }, document: doc, IntersectionObserver: IO, MutationObserver: MO, navigator: {}, innerHeight: 800, setTimeout: f => waits.push(f), clearTimeout() {} });
  watch([{ target: boxed, isIntersecting: true }]);
  waits.shift()();
  assert.equal(played, 0, '덮인 동안에는 재생하지 않는다');
  cover = false; waits.shift()();
  assert.equal(played, 1, '덮은 화면이 사라지면 재생한다');
});
