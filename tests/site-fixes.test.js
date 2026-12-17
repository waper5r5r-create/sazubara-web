// 2026-12-17 실제 사이트 점검에서 나온 문제 4개가 다시 생기지 않게 지키는 테스트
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

const REFUND = '결제가 끝나면 환불이 제한돼요(오류·중복 결제 제외)';

test('신년운세(다온) 결제 칸에도 다른 상품과 같은 환불 제한 문구가 있다', () => {
  const start = html.indexOf('<section class="ny-offer"');
  assert.ok(start > 0, 'ny-offer를 찾지 못함');
  const block = html.slice(start, html.indexOf('</section>', start));
  assert.ok(block.includes('결제 후 바로 열람되는 디지털 콘텐츠라, ' + REFUND), '신년운세 환불 문구 없음');
});

test('결제 칸이 있는 상품은 모두 환불 제한 문구를 보여 준다', () => {
  // 사이트 안 결제 칸: '결제일로부터 1년간 다시 보기'가 있는 줄마다 환불 문구도 함께 있어야 한다
  const lines = html.split('\n').filter((l) => l.includes('1년간 다시 보기') && /offer|ny-price-note|ian-note/.test(l));
  assert.ok(lines.length >= 7, '결제 칸 줄 수가 예상보다 적음: ' + lines.length);
  lines.forEach((l) => assert.ok(l.includes(REFUND), '환불 문구 빠진 결제 칸: ' + l.slice(0, 120)));
  assert.ok(ysJs.includes(REFUND), '연서 결제 칸 환불 문구 없음');
});

test('연서 캘린더: 안내 문장은 카드 안에 있고, 진행 바 아래에 간격이 있다', () => {
  assert.ok(/<div class="ys-calwrap"><p class="ys-cal-say">여우불이 켜지는 날은/.test(ysJs), '안내 문장이 카드 안에 없음');
  assert.ok(!/bubbles:\[\{type:'box',text:'여우불이 켜지는 날은/.test(ysJs), '카드 밖 말풍선이 남아 있음');
  assert.ok(/\.ys-calwrap \.ys-gauge\{[^}]*margin-bottom:(1[2-9]|[2-9]\d)px/.test(ysCss), '진행 바 아래 간격 없음');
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

test('10년 흐름: 다음 구간이 같은 묶음이면 같은 라벨을 두 번 쓰지 않는다', () => {
  const f = loadDaeun();
  const out = f({ daeun: [dw(17, '식신'), dw(27, '편재', true), dw(37, '정재'), dw(47, '편관')] });
  const label = '결실을 거두는 10년';
  assert.strictEqual(out.split(label).length - 1, 1, '라벨이 두 번 나옴: ' + out);
  assert.ok(out.includes('37세부터도 같은 흐름이 10년 더 이어져요'), out);
});

test('10년 흐름: 다음 구간이 다른 묶음이면 그 라벨을 그대로 알려 준다', () => {
  const f = loadDaeun();
  const out = f({ daeun: [dw(27, '정재', true), dw(37, '편관')] });
  assert.ok(out.includes('37세부터는 역할이 커지는 10년이 시작돼요.'), out);
});

test('환불 정책 링크 줄은 결제 칸의 환불 문구를 한 번 더 쓰지 않는다', () => {
  const rows = html.match(/<p class="offer-refund">[\s\S]*?<\/p>/g) || [];
  assert.ok(rows.length >= 6, '환불 정책 링크 줄 수: ' + rows.length);
  rows.forEach((r) => {
    assert.ok(r.includes('href="/legal.html#refund"'), r);
    assert.ok(!r.includes('환불이 제한'), '같은 문구가 두 번 나옴: ' + r);
  });
});

test("'계산 방법 보기'는 원국표 아래에 접혀 있다", () => {
  assert.ok(/function calcHowHtml\(result\)/.test(html));
  assert.ok(html.includes('<summary>계산 방법 보기'), '접는 제목 없음');
});

test('콘텐츠 탭 맨 위 돌아가는 배너: 신년운세 뒤에 이안·연서·서림 새 그림이 붙는다', () => {
  for (const k of ['ian-v2', 'yeonseo-v2', 'career-v3']) {
    assert.ok(html.includes("banner:{rotate:true,img:'/assets/banners/" + k + ".webp'"), k + ' 배너 없음');
    assert.ok(fs.existsSync(path.join(root, 'assets/banners/' + k + '.webp')), k + '.webp 파일 없음');
  }
  assert.ok(/function featureTrackHtml\(rows\)/.test(html) && /function wireFeatureTrack\(root\)/.test(html), '돌아가는 배너 코드 없음');
  assert.ok(html.includes("(isNew?'<i>NEW</i>':'')"), 'NEW는 원래 큰 배너에만');
  assert.ok(/prefers-reduced-motion: reduce\)'\)\.matches\)return;\n    var timer=setInterval|matches\)return;\s*var timer=setInterval/.test(html), '움직임 줄이기 설정이면 자동 넘김을 멈춰야 함');
});

test('돌아가는 배너: 멈춤 버튼이 있고, 마우스·포커스가 있는 동안과 멈춤 상태에서는 넘기지 않는다 (WCAG 2.2.2)', () => {
  assert.ok(html.includes('class="rf-pause" data-rf-pause aria-pressed="false" aria-label="배너 자동 넘김 멈추기"'), '멈춤 버튼 없음');
  assert.ok(html.includes("if(stopped||hover||focus||"), '멈춤·마우스·포커스 조건 없음');
  assert.ok(/addEventListener\('mouseleave'/.test(html) && /addEventListener\('focusout'/.test(html), '마우스·포커스가 빠지면 다시 넘겨야 함');
  assert.ok(/\.rf-pause\{[^}]*width:44px;height:44px/.test(fs.readFileSync(path.join(root, 'assets/ui/design-system.css'), 'utf8')), '멈춤 버튼 44px');
});
