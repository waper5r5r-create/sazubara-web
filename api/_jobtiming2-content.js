// 2027 하반기 이직·합격 타이밍(7~12월) — 연결 준비. 지금은 꺼져 있다: 등록표(api/_contents.js)에 없어서 목록·결제·본문 어디에도 나오지 않는다.
// 상반기 편(api/_jobtiming-content.js)과 id가 다른 별개 콘텐츠다. 그래서 상반기 편을 구매한 사람의 글은 이 파일이 바뀌어도 그대로다.
// 켜는 순서는 다운로드\별첩_전면개선_1223\이직_하반기\설계.md 에 있다. 켜는 것은 대표님 결정 뒤.
const first = require('./_jobtiming-content');
const {H2_MONTHS} = require('./_jobtiming-more');
const branch = require('./_jobtiming2-branch'), text = require('./_jobtiming2-text');
const {shishen, zhiRelation, ganWx, GAN_KR, ZHI_KR, ZHI_WX, SS_SCORE, ZHI_SCORE} = first.rules;

const concept = {
  id: '20270701-8d4f-4a6c-b2e9-5f1c7a0d3e82',
  title: '2027 하반기 이직·합격 타이밍',
  tagline: '사주 보는 헤드헌터 시우의 추천서',
  category: '일·진로',
  cover_img_url: '/assets/siwoo/cover-thumb.webp?v=2',
  active: false,
  price_krw: 7900
};
const FIRST = 7, LAST = 12;
const MONTHS = H2_MONTHS.map(([gan, zhi], i) => ({month: FIRST + i, gan, zhi}));

// 고를 수 있는 첫 달: 기준 날짜(한국 시각)가 든 달의 다음 달. 7월 전에는 7월, 12월부터는 고를 달이 없어 null.
// 무료는 오늘, 유료는 구매한 날을 넣는다(다시 열어도 그대로).
function firstMonth(date) {
  const k = new Date(date.getTime() + 9 * 3600000), n = (k.getUTCFullYear() - 2027) * 12 + k.getUTCMonth() + 2;
  return n > LAST ? null : Math.max(FIRST, n);
}

// 좋은 달·조심할 달 고르기. 점수와 개수 규칙은 상반기 편과 같고, 점수가 같으면 하반기 공채가 몰리는 9·10월부터 고른다.
// 상반기 편 '하반기 맛보기'에서 가장 좋다고 알려 준 달은 지나지 않았다면 반드시 좋은 달에 넣는다(두 편을 다 산 사람에게 말이 달라지지 않게).
const TIE = [9, 10, 8, 11, 7, 12];
function pick({gan, zhi, weak, from}) {
  if (!GAN_KR[gan] || !ZHI_KR[zhi] || !(from >= FIRST && from <= LAST)) return null;
  const months = MONTHS.map(m => {
    const ss = shishen(gan, m.gan), rel = zhiRelation(zhi, m.zhi), helped = !!weak && (ganWx(m.gan) === weak || ZHI_WX[m.zhi] === weak);
    return {month: m.month, pillar: GAN_KR[m.gan] + ZHI_KR[m.zhi], ss, rel, base: SS_SCORE[ss] + ZHI_SCORE[rel], score: SS_SCORE[ss] + ZHI_SCORE[rel] + (helped ? 1 : 0), past: m.month < from};
  });
  const told = months.slice().sort((a, b) => b.base - a.base || a.month - b.month)[0].month;
  const ranked = months.filter(m => !m.past).sort((a, b) => (b.month === told) - (a.month === told) || b.score - a.score || TIE.indexOf(a.month) - TIE.indexOf(b.month));
  const gold = ranked.slice(0, ranked.length >= 3 ? 2 : 1), trap = ranked.slice(gold.length).sort((a, b) => a.score - b.score || b.month - a.month)[0];
  return {from, months, gold: gold.map(m => m.month).sort((a, b) => a - b), trap: trap ? trap.month : null};
}

// 원고 340칸(2026-12-24 완성). 모양은 아래 missing()에 적혀 있다.
const draft = {branch, ...text};

// 상반기 편이 '하반기 맛보기'로 알려 주는 달
const told = (gan, zhi) => MONTHS.map(m => ({month: m.month, s: SS_SCORE[shishen(gan, m.gan)] + ZHI_SCORE[zhiRelation(zhi, m.zhi)]})).sort((a, b) => b.s - a.s || a.month - b.month)[0].month;

// 2027년 하반기 공휴일 가운데 평일: 제헌절 대체(7/19), 광복절 대체(8/16), 추석 연휴(9/14~16), 개천절 대체(10/4), 한글날 대체(10/11), 성탄절 대체(12/27)
const HOLIDAY = new Set(['7-19', '8-16', '9-14', '9-15', '9-16', '10-4', '10-11', '12-27']);
const HALF2 = {name: '하반기', first: FIRST, last: LAST, months: H2_MONTHS, tie: TIE, day0: 9, holiday: HOLIDAY,
  zhi: branch, theme: text.theme, field: text.field, want: text.want, told,
  season: m => m <= 8 ? '여름' : m <= 11 ? '가을' : '초겨울'};

// 일곱 장 본문. 조립은 상반기 편과 같은 함수를 쓰고, 두 편이 함께 쓰는 글에 남은 '상반기'만 바꾼다.
function compose(input) {
  const out = first.compose(input, HALF2);
  return out && JSON.parse(JSON.stringify(out).replace(/상반기/g, '하반기'));
}

// 블로그팀 원고가 다 찼는지 본다. 빈 칸의 이름을 돌려준다([]이면 완성).
// 모양: {branch: {子: {months: [7~12월 {scene, why, todo}], interview, offer}, …12}, theme: {십신: {title, body, stay, prep}, …10},
//        field: {분야: [7~12월], …6}, want: {바라는 것: [7~12월], …4}}
const SS = Object.keys(SS_SCORE), FIELDS = ['office', 'tech', 'creative', 'sales', 'care', 'public'], WANTS = ['money', 'stable', 'growth', 'balance'];
function missing(draft) {
  const d = draft || {}, out = [], need = (v, name) => { if (typeof v !== 'string' || !v.trim()) out.push(name); };
  for (const z of Object.keys(ZHI_KR)) {
    const b = (d.branch || {})[z] || {};
    MONTHS.forEach((m, i) => ['scene', 'why', 'todo'].forEach(k => need(((b.months || [])[i] || {})[k], `branch.${z}.${m.month}월.${k}`)));
    ['interview', 'offer'].forEach(k => need(b[k], `branch.${z}.${k}`));
  }
  for (const s of SS) ['title', 'body', 'stay', 'prep'].forEach(k => need(((d.theme || {})[s] || {})[k], `theme.${s}.${k}`));
  for (const [key, list] of [['field', FIELDS], ['want', WANTS]]) for (const n of list) MONTHS.forEach((m, i) => need(((d[key] || {})[n] || [])[i], `${key}.${n}.${m.month}월`));
  return out;
}

module.exports = {concept, MONTHS, WHY_LINE: first.whyLine, firstMonth, pick, compose, draft, missing};
