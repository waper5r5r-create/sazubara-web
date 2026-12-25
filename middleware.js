// 주제별 링크 카드. 네이버·카카오 같은 미리보기는 화면 스크립트를 실행하지 않고 처음 받은 HTML만 읽어요.
// 그래서 첫 화면(/) 주소에 ?newyear, ?go=love 같은 값이 있으면 서버에서 og:title·og:description·og:image를 바꿔서 보내요.
// utm 같은 다른 값이 함께 붙어 있어도 같은 카드가 나와요. 값이 없으면 손대지 않고 원래 index.html을 그대로 보내요.
export const config = { matcher: '/' };

const SITE = 'https://www.byeolcheop.com';
// path 는 그 콘텐츠의 대표 주소. og:url·canonical 에 쓴다(홈 주소로 두면 일부 앱이 홈 카드를 대신 보여 준다).
const CARDS = {
  newyear: { path: '/?c=2027', title: '2027 신년운세, 2027년이 보낸 편지 | 별첩사주', desc: '나의 2027년, 언제 가장 좋을까? 한 해 총평과 1월 편지는 무료예요.' },
  ian: { path: '/?c=ian', title: '이안의 비밀 | 별첩사주', desc: '누가 나에게 빠지고 나는 언제 무너질까? 두 장까지 무료로 읽어요.' },
  yeonseo: { path: '/?c=yeonseo', title: '여우의 인연 장부 | 별첩사주', desc: '끊긴 인연, 아직 이어져 있을까? 첫 장은 무료예요.' },
  fork: { path: '/?c=fork', title: '2027 갈림길 | 별첩사주', desc: '버틸까, 나갈까. 둘 중 무엇을 골라야 덜 후회할지 내 사주로 읽어요.' },
  siwoo: { path: '/?c=siwoo', title: '2027 이직·합격 타이밍 | 별첩사주', desc: '2027년 상반기, 언제 움직이면 좋을까? 서류·면접·연락하기 좋은 때를 읽어요.' },
  love: { path: '/?c=love', title: '연애 사주 | 별첩사주', desc: '나는 어떤 사람에게 끌릴까? 앞부분은 무료로 읽어요.' },
  wealth: { path: '/?c=money', title: '재물 사주 | 별첩사주', desc: '돈을 모으는 힘과 새는 습관, 내 사주로 읽어요. 앞부분은 무료예요.' },
  career: { path: '/?c=work', title: '직업 사주 | 별첩사주', desc: '나에게 맞는 일은 따로 있을까? 앞부분은 무료로 읽어요.' },
  marriage: { path: '/?c=marriage', title: '결혼 사주 | 별첩사주', desc: '나는 언제쯤 결혼하게 될까? 앞부분은 무료로 읽어요.' },
  compat: { path: '/?compat', title: '무료 궁합 | 별첩사주', desc: '두 사람 생일만 넣으면 잘 맞는 점과 엇갈리는 점을 볼 수 있어요.' },
  today: { path: '/?today', title: '오늘의 운세 | 별첩사주', desc: '오늘, 이번 주, 이번 달 내 흐름을 무료로 봐요.' }
};
// 주소의 ?c= 값 → 카드 이름
const SLUGS = { '2027': 'newyear', ian: 'ian', yeonseo: 'yeonseo', fork: 'fork', siwoo: 'siwoo', love: 'love', money: 'wealth', work: 'career', marriage: 'marriage' };

export function cardKey(params) {
  const c = params.get('c');
  if (c && Object.prototype.hasOwnProperty.call(SLUGS, c)) return SLUGS[c];
  for (const k of ['newyear', 'ian', 'yeonseo', 'fork', 'siwoo']) if (params.has(k)) return k;
  const go = params.get('go');
  if (go && ['love', 'wealth', 'career', 'marriage'].indexOf(go) !== -1) return go;
  if (params.has('compat')) return 'compat';
  if (params.has('today')) return 'today';
  if (params.has('invite')) return 'compat';
  return null;
}

const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function setMeta(html, attr, name, value) {
  const re = new RegExp('(<meta ' + attr + '="' + name + '" content=")[^"]*(")');
  return html.replace(re, (m, a, b) => a + esc(value) + b);
}

export function applyCard(html, key) {
  const card = CARDS[key];
  if (!card) return html;
  const image = SITE + '/og/' + key + '.jpg?v=3';
  html = setMeta(html, 'property', 'og:url', SITE + card.path);
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, (m, a, b) => a + SITE + card.path + b);
  html = setMeta(html, 'property', 'og:title', card.title);
  html = setMeta(html, 'property', 'og:description', card.desc);
  html = setMeta(html, 'property', 'og:image', image);
  html = setMeta(html, 'property', 'og:image:alt', card.title);
  html = setMeta(html, 'name', 'twitter:title', card.title);
  html = setMeta(html, 'name', 'twitter:image', image);
  html = setMeta(html, 'name', 'description', card.desc);
  return html.replace(/<title>[^<]*<\/title>/, '<title>' + esc(card.title) + '</title>');
}

export default async function middleware(request) {
  const url = new URL(request.url);
  const key = cardKey(url.searchParams);
  if (!key) return;
  const res = await fetch(new URL('/index.html', url));
  if (!res.ok) return;
  const html = applyCard(await res.text(), key);
  return new Response(html, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate' }
  });
}
