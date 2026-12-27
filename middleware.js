// 주제별 링크 카드. 네이버·카카오 같은 미리보기는 화면 스크립트를 실행하지 않고 처음 받은 HTML만 읽어요.
// 그래서 첫 화면(/) 주소에 ?newyear, ?go=love 같은 값이 있으면 서버에서 og:title·og:description·og:image를 바꿔서 보내요.
// utm 같은 다른 값이 함께 붙어 있어도 같은 카드가 나와요. 값이 없으면 손대지 않고 원래 index.html을 그대로 보내요.
export const config = { matcher: '/' };

const SITE = 'https://www.byeolcheop.com';
// path 는 그 콘텐츠의 대표 주소. og:url·canonical 에 쓴다(홈 주소로 두면 일부 앱이 홈 카드를 대신 보여 준다).
const CARDS = {
  newyear: { path: '/?c=2027', title: '2027년이 보낸 편지, 달마다 읽는 신년운세 | 별첩사주', alt: '편지 봉투를 들고 웃는 다온과 붉은 양, 글자 2027년이 보낸 편지', desc: '한 해 총평과 1월 편지는 무료예요. 내게 좋은 달과 조심할 달을 달마다 읽어요.' },
  ian: { path: '/?c=ian', title: '이안의 비밀, 나의 끌림과 연애 | 별첩사주', alt: '향수병을 든 이안과 검은 고양이, 글자 이안의 비밀', desc: '두 장까지 무료예요. 나에게 빠지는 사람과 내가 흔들리는 순간을 이야기로 읽어요.' },
  yeonseo: { path: '/?c=yeonseo', title: '여우의 인연 장부, 끊긴 인연 사주 | 별첩사주', alt: '붉은 장부를 안은 연서와 여우, 글자 여우의 인연 장부', desc: '첫 장은 무료예요. 마음에 남은 그 사람과의 인연을 사주로 읽어요.' },
  fork: { path: '/?c=fork', title: '2027 갈림길, 두 선택을 사주로 | 별첩사주', alt: '등불을 들고 옆을 보는 해온과 사슴, 글자 2027 갈림길', desc: '두 갈래의 첫 문장은 무료예요. 갈래마다 얻는 것과 치르는 것을 읽어요.' },
  siwoo: { path: '/?c=siwoo', title: '2027 상반기 이직·합격 타이밍 | 별첩사주', alt: '사원증을 든 사람과 날개를 편 학, 글자 이직 합격 타이밍', desc: '추천서 첫 줄은 무료예요. 서류, 면접, 연락하기 좋은 때를 사주로 읽어요.' },
  love: { path: '/?c=love', title: '연애 사주, 내가 끌리는 사람 | 별첩사주', alt: '분홍 꽃을 든 사람과 파란 나비, 글자 나는 누구에게 끌릴까', desc: '내 성향과 좋은 해 하나는 무료예요. 내가 끌리는 사람과 인연이 오는 때를 읽어요.' },
  wealth: { path: '/?c=money', title: '재물 사주, 돈을 모으는 힘과 습관 | 별첩사주', alt: '지갑에서 떨어지는 동전을 받는 금비와 두꺼비, 글자 내 돈은 어디로 새고 있을까', desc: '내 성향과 좋은 해 하나는 무료예요. 돈이 들어오고 새는 내 습관을 사주로 읽어요.' },
  career: { path: '/?c=work', title: '직업 사주, 나에게 맞는 일 | 별첩사주', alt: '지도를 짚어 보는 사람과 거북, 글자 나에게 맞는 일은 뭘까', desc: '내 성향과 좋은 해 하나는 무료예요. 나와 잘 맞는 일을 사주로 읽어요.' },
  marriage: { path: '/?c=marriage', title: '결혼 사주, 나의 결혼 시기 | 별첩사주', alt: '붉은 실을 든 월하와 원앙 한 쌍, 글자 나는 언제쯤 결혼하게 될까', desc: '내 성향과 좋은 해 하나는 무료예요. 나는 언제쯤, 어떤 사람과 결혼할지 읽어요.' },
  compat: { path: '/?compat', title: '무료 궁합, 그 사람과 나 | 별첩사주', alt: '장부를 안은 사람과 꽃을 든 사람, 그 위에 엎드린 여우, 글자 그 사람과 나, 얼마나 맞을까', desc: '가입 없이 무료예요. 두 사람 생일로 잘 맞는 점과 엇갈리는 점을 봐요.' },
  today: { path: '/?today', title: '무료 오늘의 운세 | 별첩사주', alt: '작은 카드를 펼쳐 보는 다온과 붉은 양, 글자 오늘은 어떤 하루일까', desc: '가입 없이 무료예요. 오늘, 이번 주, 이번 달 내 흐름을 봐요.' }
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
  const image = SITE + '/og/' + key + '.jpg?v=5';
  html = setMeta(html, 'property', 'og:url', SITE + card.path);
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, (m, a, b) => a + SITE + card.path + b);
  html = setMeta(html, 'property', 'og:title', card.title);
  html = setMeta(html, 'property', 'og:description', card.desc);
  html = setMeta(html, 'property', 'og:image', image);
  html = setMeta(html, 'property', 'og:image:alt', card.alt);
  html = setMeta(html, 'name', 'twitter:title', card.title);
  html = setMeta(html, 'name', 'twitter:image', image);
  html = setMeta(html, 'name', 'twitter:image:alt', card.alt);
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
