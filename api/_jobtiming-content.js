// 초안: 2027 상반기 이직·합격 타이밍. 풀이자 시우(사주 보는 헤드헌터).
// 2027년 세운 丁未와 1~6월 월건을 내 일간·일지에 대조해 문장을 조합한다.
// 두 갈래: stay(재직 중, 이직 고민) / prep(준비 중, 취업 준비).
// 무료: 일하는 기운 한 줄, 상반기 주제, "좋은 달 2번 · 조심할 달 1번" 개수만. 유료: 달 이름과 할 일 전부.
const more = require('./_jobtiming-more');
const more2 = require('./_jobtiming-more2');
const more3 = require('./_jobtiming-more3');
const more4 = require('./_jobtiming-more4');
const more5 = require('./_jobtiming-more5');
const more6 = require('./_jobtiming-more6');
const more7 = require('./_jobtiming-more7');
const more8 = require('./_jobtiming-more8');
const more9 = require('./_jobtiming-more9');
const more10 = require('./_jobtiming-more10');
const more11 = require('./_jobtiming-more11');
const ZHI_TEXT = require('./_jobtiming-branch');
const concept = {
  id: '20270301-5c2e-4b8a-9f1d-3a7e6b0c4d91',
  title: '2027 상반기 이직·합격 타이밍',
  tagline: '사주 보는 헤드헌터 시우의 추천서',
  category: '일·진로',
  cover_img_url: '/assets/siwoo/cover-thumb.webp?v=2',
  active: true,
  price_krw: 7900
};

const GAN = '甲乙丙丁戊己庚辛壬癸';
const GAN_KR = {甲:'갑',乙:'을',丙:'병',丁:'정',戊:'무',己:'기',庚:'경',辛:'신',壬:'임',癸:'계'};
const ZHI_KR = {子:'자',丑:'축',寅:'인',卯:'묘',辰:'진',巳:'사',午:'오',未:'미',申:'신',酉:'유',戌:'술',亥:'해'};
const WX_ORDER = ['목','화','토','금','수'];
const ZHI_WX = {子:'수',丑:'토',寅:'목',卯:'목',辰:'토',巳:'화',午:'화',未:'토',申:'금',酉:'금',戌:'토',亥:'수'};
const ganWx = g => WX_ORDER[Math.floor(GAN.indexOf(g) / 2)];
const ganYang = g => GAN.indexOf(g) % 2 === 0;
const YEAR = {gan:'丁', zhi:'未'};
// 2027년 1~6월에 가장 오래 머무는 월건
const MONTHS = [['辛','丑'],['壬','寅'],['癸','卯'],['甲','辰'],['乙','巳'],['丙','午']];

function shishen(day, other) {
  const a = WX_ORDER.indexOf(ganWx(day)), b = WX_ORDER.indexOf(ganWx(other)), same = ganYang(day) === ganYang(other);
  switch ((b - a + 5) % 5) {
    case 0: return same ? 'bigyeon' : 'geopjae';
    case 1: return same ? 'siksin' : 'sanggwan';
    case 2: return same ? 'pyeonjae' : 'jeongjae';
    case 3: return same ? 'pyeongwan' : 'jeonggwan';
    default: return same ? 'pyeonin' : 'jeongin';
  }
}
const pair = (a, b) => [a, b].sort().join('');
const set = list => new Set(list.map(s => pair(s[0], s[1])));
const LIUHE = set(['子丑','寅亥','卯戌','辰酉','巳申','午未']);
const SANHE = ['申子辰','亥卯未','寅午戌','巳酉丑'];
const CHONG = set(['子午','丑未','寅申','卯酉','辰戌','巳亥']);
const XING = set(['寅巳','巳申','丑戌','戌未','子卯']);
const HAI = set(['子未','丑午','卯辰','申亥','酉戌']);
const YUANJIN = set(['寅酉','卯申','辰亥','巳戌']);
function zhiRelation(a, b) {
  if (a === b) return 'same';
  const k = pair(a, b);
  if (LIUHE.has(k)) return 'liuhe';
  if (SANHE.some(g => g.includes(a) && g.includes(b))) return 'sanhe';
  if (CHONG.has(k)) return 'chong';
  if (XING.has(k)) return 'xing';
  if (HAI.has(k)) return 'hai';
  if (YUANJIN.has(k)) return 'yuanjin';
  return 'none';
}

// 일(합격·자리)에 맞춘 점수: 인정받는 기운과 서류·도움의 기운이 높고, 경쟁의 기운이 낮다.
const SS_SCORE = {jeonggwan:3,pyeongwan:2,jeongin:2,pyeonin:1,siksin:1,jeongjae:1,pyeonjae:1,sanggwan:0,bigyeon:0,geopjae:-1};
const ZHI_SCORE = {liuhe:2,sanhe:2,same:0,chong:0,xing:-1,hai:-1,yuanjin:-1,none:0};

// 태어난 날의 글자: 일하는 모습
const STYLE = {
  甲:{image:'곧게 자라는 큰 나무',line:'한번 정한 방향으로 끝까지 자라는 사람이에요. 일에서도 맡은 자리를 키워 가는 힘이 강해요.',
    fit:'성장 단계가 분명하고, 내가 맡은 영역을 넓혀 갈 수 있는 자리가 잘 맞아요. 처음부터 끝까지 책임지는 프로젝트형 일에서 빛나요.',
    strength:'면접에서는 "처음 맡아서 키운 일" 하나를 숫자로 보여 주세요. 끈기와 책임감이 가장 설득력 있는 무기예요.',
    caution:'방향이 맞지 않는 회사에서는 크게 지쳐요. 연봉보다 내가 클 수 있는 구조인지 먼저 확인하세요.'},
  乙:{image:'어디서든 길을 찾는 덩굴꽃',line:'환경에 맞춰 자리를 찾아가는 유연한 사람이에요. 사람 사이를 잇고 분위기를 살리는 데 강해요.',
    fit:'협업이 많고 사람을 연결하는 자리가 잘 맞아요. 조직 문화가 부드러운 곳에서 실력이 더 잘 드러나요.',
    strength:'면접에서는 "어려운 사람과 일을 풀어 낸 경험"을 이야기하세요. 조율하는 힘이 당신의 강점이에요.',
    caution:'분위기를 맞추느라 내 의견을 삼키기 쉬워요. 입사 전에 팀이 의견을 어떻게 나누는지 물어보세요.'},
  丙:{image:'세상을 밝히는 한낮의 해',line:'어디서든 눈에 띄고 분위기를 이끄는 사람이에요. 앞에 나서서 보여 주는 일에 힘이 나요.',
    fit:'발표, 기획, 고객을 만나는 일처럼 내가 드러나는 자리가 잘 맞아요. 성과가 눈에 보이는 팀에서 신이 나요.',
    strength:'면접에서는 밝은 에너지가 첫인상을 좌우해요. 내가 이끈 일의 결과를 자신 있게 말하세요.',
    caution:'열정이 빨리 타오르는 만큼 빨리 지칠 수 있어요. 일의 속도와 쉬는 리듬이 맞는 곳인지 살펴보세요.'},
  丁:{image:'어둠을 밝히는 촛불',line:'섬세하게 살피고 한 사람 한 사람을 챙기는 사람이에요. 깊이 몰입하는 일에서 실력이 커져요.',
    fit:'전문성을 깊이 파는 자리, 디테일이 중요한 일이 잘 맞아요. 나를 믿고 맡겨 주는 리더가 있는 곳에서 빛나요.',
    strength:'면접에서는 꼼꼼하게 챙겨서 문제를 막은 경험을 이야기하세요. 세심함이 곧 신뢰가 돼요.',
    caution:'마음에 상처를 받으면 오래가요. 팀 분위기와 사람을 미리 알아볼 방법을 찾아보세요.'},
  戊:{image:'든든하게 버티는 큰 산',line:'흔들리지 않고 중심을 잡는 사람이에요. 사람들이 기대고 믿는 역할을 자연스럽게 맡아요.',
    fit:'안정적인 조직에서 큰 그림을 관리하는 자리가 잘 맞아요. 운영, 관리, 책임자 역할에서 힘이 나요.',
    strength:'면접에서는 위기에서 팀을 지킨 경험을 이야기하세요. 믿음직함이 가장 큰 강점이에요.',
    caution:'변화를 늦게 받아들이는 편이라 새 환경에 익숙해지는 데 시간이 걸려요. 첫 달은 조급해하지 마세요.'},
  己:{image:'무엇이든 길러 내는 기름진 밭',line:'사람과 일을 차곡차곡 키워 내는 사람이에요. 실무를 꼼꼼히 챙기며 결과를 쌓아요.',
    fit:'실무가 탄탄해야 하는 자리, 사람을 가르치고 키우는 자리가 잘 맞아요. 꾸준함이 인정받는 곳에서 오래 가요.',
    strength:'면접에서는 작은 일을 쌓아 큰 결과를 만든 과정을 보여 주세요. 성실함이 숫자로 증명돼요.',
    caution:'맡은 일이 계속 늘어나기 쉬워요. 업무 범위와 평가 기준을 입사 전에 물어보세요.'},
  庚:{image:'단단하게 벼려진 쇠',line:'결단이 빠르고 원칙이 분명한 사람이에요. 해야 할 일을 정확하게 끝내는 힘이 있어요.',
    fit:'목표와 기준이 분명한 조직이 잘 맞아요. 문제를 해결하고 결정을 내리는 자리에서 실력이 드러나요.',
    strength:'면접에서는 어려운 결정을 내리고 결과를 만든 경험을 말하세요. 추진력이 당신의 무기예요.',
    caution:'말이 직설적으로 들릴 수 있어요. 면접에서는 결론 뒤에 이유를 한 번 더 부드럽게 붙이세요.'},
  辛:{image:'빛나게 다듬어진 보석',line:'감각이 좋고 완성도를 중요하게 여기는 사람이에요. 결과물을 반짝이게 다듬는 능력이 있어요.',
    fit:'품질과 감각이 중요한 일, 브랜드나 결과물의 수준이 높은 회사가 잘 맞아요. 나를 귀하게 대하는 곳에서 오래 가요.',
    strength:'면접에서는 포트폴리오나 결과물을 직접 보여 주세요. 완성도가 말보다 먼저 설득해요.',
    caution:'기준이 높아 스스로를 지치게 할 수 있어요. 잘한 일도 하루에 하나씩 적어 보세요.'},
  壬:{image:'멀리 흐르는 큰 강',line:'생각의 폭이 넓고 흐름을 읽는 사람이에요. 새로운 판을 보고 움직이는 데 강해요.',
    fit:'변화가 빠르고 넓게 움직이는 일이 잘 맞아요. 전략, 해외, 신사업처럼 큰 흐름을 다루는 자리에서 빛나요.',
    strength:'면접에서는 시장이나 흐름을 보고 먼저 움직인 경험을 이야기하세요. 넓은 시야가 강점이에요.',
    caution:'관심이 여러 곳으로 퍼지기 쉬워요. 지원할 회사는 세 곳 이하로 좁혀 깊게 준비하세요.'},
  癸:{image:'조용히 스며드는 이슬비',line:'조용하지만 깊이 생각하고 정확하게 움직이는 사람이에요. 남들이 놓친 것을 찾아내요.',
    fit:'분석, 연구, 기획처럼 생각의 깊이가 필요한 자리가 잘 맞아요. 차분하게 집중할 수 있는 환경에서 실력이 커져요.',
    strength:'면접에서는 꼼꼼하게 조사해서 찾아낸 것을 이야기하세요. 통찰력이 조용한 무기예요.',
    caution:'혼자 끌어안고 버티다 지치기 쉬워요. 힘들 때 말할 수 있는 팀인지 미리 살펴보세요.'}
};

// 2027년 상반기 주제: 올해 기운이 나에게 어떤 의미인지
const THEME = {
  bigyeon:{title:'같은 길을 걷는 사람이 기회를 주는 반기',
    body:'2027년 상반기에는 나와 비슷한 일을 하는 사람들이 자주 곁에 와요. 혼자 공고를 찾기보다 아는 사람의 소개와 추천이 문을 열어 주는 흐름이에요.',
    stay:'지금 회사의 동료나 예전 동료가 좋은 자리를 연결해 줄 수 있어요. 조용히 이력서를 정리하고, 믿을 만한 사람에게만 이직 생각을 알려 두세요.',
    prep:'같은 목표를 가진 사람들과 함께 준비하면 속도가 붙어요. 스터디나 커뮤니티에서 들어오는 정보를 놓치지 마세요.'},
  geopjae:{title:'경쟁 속에서 내 자리를 따내는 반기',
    body:'2027년 상반기에는 욕심과 의욕이 커지는 만큼 경쟁도 치열해져요. 같은 자리를 두고 겨루는 일이 많지만, 그만큼 내가 단단해지는 흐름이에요.',
    stay:'더 나은 조건을 향한 마음이 강해져요. 다만 홧김에 그만두기 쉬운 해라, 합격 소식을 받기 전에는 사직 이야기를 꺼내지 마세요.',
    prep:'지원자가 몰리는 자리에서 겨루게 돼요. 남들과 다른 나만의 이야기 한 가지를 분명히 만들어 두세요.'},
  siksin:{title:'잘하는 일이 결과로 보이는 반기',
    body:'2027년 상반기에는 내가 잘하고 좋아하는 일이 자연스럽게 드러나요. 꾸준히 쌓아 온 결과물이 다음 자리로 가는 열쇠가 되는 흐름이에요.',
    stay:'지금 하는 일에서 낸 성과를 정리해 두면 그대로 이직 무기가 돼요. 포트폴리오를 먼저 만들고 움직이세요.',
    prep:'결과물로 보여 주는 지원이 잘 통해요. 과제, 작업물, 경험을 한 장으로 정리해 두세요.'},
  sanggwan:{title:'틀을 바꾸고 새 길을 여는 반기',
    body:'2027년 상반기에는 익숙한 방식이 답답해지고 새로운 길이 궁금해져요. 직무를 바꾸거나 다른 분야로 옮기는 생각이 커지는 흐름이에요.',
    stay:'지금 자리에 대한 불만이 커질 수 있어요. 불만을 말로 쏟기보다 옮길 곳을 먼저 찾는 데 힘을 쓰세요.',
    prep:'남들과 다른 방식으로 나를 보여 줄 때 눈에 띄어요. 다만 면접에서는 솔직함이 날카롭게 들리지 않게 다듬으세요.'},
  pyeonjae:{title:'넓게 움직일수록 기회가 오는 반기',
    body:'2027년 상반기에는 바깥 활동이 늘고 생각지 못한 제안이 들어오기 쉬워요. 많이 만나고 많이 알아볼수록 길이 넓어지는 흐름이에요.',
    stay:'헤드헌터 연락이나 외부 제안이 늘 수 있어요. 조건이 좋아 보여도 숫자와 역할을 꼼꼼히 비교한 뒤에 결정하세요.',
    prep:'지원 범위를 조금 넓혀 보세요. 생각하지 못한 업계에서 좋은 자리가 보일 수 있어요.'},
  jeongjae:{title:'조건과 생활이 안정되는 반기',
    body:'2027년 상반기에는 꾸준히 해 온 만큼 돌아오는 흐름이에요. 연봉과 조건, 생활의 안정이 중요한 기준이 되는 반기예요.',
    stay:'연봉 협상이나 처우 개선을 이야기하기 좋은 흐름이에요. 옮기기 전에 지금 회사에서 받을 수 있는 것부터 확인해 보세요.',
    prep:'안정적인 회사, 오래 다닐 수 있는 자리가 잘 맞아요. 화려함보다 조건과 성장 구조를 보고 고르세요.'},
  pyeongwan:{title:'부담을 넘고 한 단계 올라서는 반기',
    body:'2027년 상반기에는 책임과 압박이 커질 수 있어요. 쉽지 않은 시험대가 오지만, 넘고 나면 내 위치가 달라지는 흐름이에요.',
    stay:'일이 버겁게 느껴져 도망치고 싶어질 수 있어요. 지금이 힘들어서인지, 정말 옮길 때인지 한 번 구분해 보세요.',
    prep:'경쟁이 센 시험이나 큰 회사에 도전할 힘이 있어요. 체력과 마음을 먼저 챙기면 끝까지 버틸 수 있어요.'},
  jeonggwan:{title:'인정받고 자리를 잡는 반기',
    body:'2027년 상반기에는 내가 해 온 일을 사람들이 알아봐 줘요. 합격, 승진, 좋은 조건의 자리처럼 내 이름이 자리 잡는 흐름이에요.',
    stay:'좋은 회사로 옮기기에 잘 맞는 해예요. 다만 지금 회사에서도 승진 기회가 올 수 있으니 두 길을 함께 열어 두세요.',
    prep:'합격 소식이 들려오기 좋은 해예요. 원하는 회사에 망설이지 말고 지원서를 내 보세요.'},
  pyeonin:{title:'방향을 다시 고르는 반기',
    body:'2027년 상반기에는 생각이 깊어지고, 내가 정말 원하는 일이 무엇인지 다시 묻게 돼요. 공부나 전문 분야로 방향을 트는 흐름이에요.',
    stay:'당장 옮기기보다 다음 커리어를 위한 공부나 자격을 먼저 챙기면 좋아요. 준비가 끝나면 움직임이 훨씬 가벼워져요.',
    prep:'전문성을 보여 주는 준비가 잘 통해요. 자격증, 포트폴리오, 깊이 있는 경험 하나를 만들어 두세요.'},
  jeongin:{title:'도와주는 사람이 길을 여는 반기',
    body:'2027년 상반기에는 나를 믿어 주고 끌어 주는 사람이 곁에 있어요. 서류, 시험, 추천처럼 문서와 사람의 도움이 잘 풀리는 흐름이에요.',
    stay:'예전 상사나 선배의 추천이 좋은 자리로 이어질 수 있어요. 연락이 뜸했던 사람에게 안부를 먼저 전해 보세요.',
    prep:'서류와 시험 운이 좋은 해예요. 선배나 멘토에게 첨삭을 받으면 합격률이 올라가요.'}
};

// 1~6월 한 줄 도입
const OPEN = [
  '새해에는 회사마다 올해 사람을 얼마나 뽑을지 정해요.',
  '설이 지나면 상반기 공고가 하나둘 올라오기 시작해요.',
  '봄에는 새 공고가 많이 올라와 고를 수 있는 자리가 늘어나요.',
  '4월에는 서류를 통과한 사람들이 면접장에 많이 서요.',
  '5월에는 결과를 받고 다음 선택을 고민하는 사람이 많아요.',
  '6월에는 상반기를 정리하고 하반기 계획을 세워요.'
];

// 달마다 들어오는 기운(십성)에 따른 일의 흐름
const MONTH = {
  bigyeon:{title:'사람이 기회를 데려오는 달',flow:'나와 비슷한 사람들과 만날 일이 늘어요. 소개와 추천으로 들어오는 기회가 많아요.',
    stay:'예전 동료에게 안부를 전해 보세요. 좋은 자리 소식은 공고보다 사람을 통해 먼저 와요.',
    prep:'같이 준비하는 사람들과 정보를 나눠 보세요. 혼자보다 둘이 빨라요.',
    doc:'자기소개서에 함께 일해서 낸 성과를 넣으면 좋아요.',pay:'조건 이야기는 비슷한 경력의 시세부터 알아보고 시작하세요.'},
  geopjae:{title:'경쟁이 치열해지는 달',flow:'같은 자리를 노리는 사람이 많아지는 달이에요. 의욕은 넘치지만 성급한 결정은 피하는 게 좋아요.',
    stay:'홧김에 사직서를 내기 쉬운 달이에요. 결정은 이달이 지나고 다시 생각해도 늦지 않아요.',
    prep:'경쟁률이 높은 공고보다 내 강점이 분명히 맞는 공고를 고르세요.',
    doc:'다른 지원자와 다른 점 한 가지를 첫 문장에 넣으세요.',pay:'욕심이 커지는 달이라 조건을 너무 세게 부르기 쉬워요. 근거를 먼저 준비하세요.'},
  siksin:{title:'실력이 자연스럽게 보이는 달',flow:'잘하는 일을 보여 주기 좋은 달이에요. 결과물이 말보다 먼저 나를 소개해 줘요.',
    stay:'지금 일에서 낸 성과를 정리해 두세요. 이력서의 가장 좋은 재료가 돼요.',
    prep:'과제나 포트폴리오를 다듬기 좋은 달이에요. 결과물 하나를 완성해 보세요.',
    doc:'면접에서 편하게 웃는 모습이 좋은 인상을 줘요. 긴장보다 여유를 보여 주세요.',pay:'내 실력에 맞는 값을 당당히 이야기해도 되는 달이에요.'},
  sanggwan:{title:'새 길이 궁금해지는 달',flow:'익숙한 방식이 답답하게 느껴지는 달이에요. 새로운 직무나 분야에 눈이 가요.',
    stay:'지금 회사에 대한 불만이 커지기 쉬워요. 말로 풀기보다 옮길 곳을 알아보는 데 힘을 쓰세요.',
    prep:'남들과 다른 지원 방식을 시도해 보기 좋아요. 다만 기본 서류부터 꼼꼼히 챙기세요.',
    doc:'면접에서 솔직한 말이 날카롭게 들릴 수 있어요. 불만보다 대안으로 말하세요.',pay:'계약서의 조건을 한 줄씩 확인하세요. 구두 약속은 글로 남겨 두세요.'},
  pyeonjae:{title:'제안이 들어오는 달',flow:'바깥에서 연락과 제안이 늘어나는 달이에요. 많이 만날수록 기회가 보여요.',
    stay:'헤드헌터 연락이나 지인 제안에 답해 보세요. 들어 보는 것만으로도 시장에서 내 값을 알 수 있어요.',
    prep:'지원 범위를 넓혀 보세요. 생각하지 못한 곳에서 좋은 자리가 보여요.',
    doc:'면접에서 회사가 가진 기회를 내가 어떻게 키울지 이야기하세요.',pay:'조건이 좋아 보여도 성과급과 고정급을 나눠서 비교하세요.'},
  jeongjae:{title:'조건을 다지는 달',flow:'꾸준히 해 온 만큼 돌아오는 달이에요. 연봉과 조건을 따지기 좋은 흐름이에요.',
    stay:'연봉 협상이나 처우 이야기를 꺼내기 좋은 달이에요. 옮기기 전에 지금 받을 수 있는 것부터 확인하세요.',
    prep:'오래 다닐 수 있는 회사를 고르기 좋은 달이에요. 복지와 성장 구조를 꼼꼼히 비교하세요.',
    doc:'성실하게 쌓은 경험을 숫자로 보여 주세요. 믿음직함이 통해요.',pay:'조건 협상에 가장 좋은 달이에요. 원하는 숫자를 미리 정해 두세요.'},
  pyeongwan:{title:'시험대에 서는 달',flow:'부담과 책임이 커지는 달이에요. 어려운 관문이 오지만 넘으면 크게 남아요.',
    stay:'일이 버거워 도망치고 싶어질 수 있어요. 지친 마음인지 옮길 때인지 구분해 보세요.',
    prep:'어려운 면접이나 시험에 도전할 힘이 있어요. 마지막까지 버티는 사람이 이기는 달이에요.',
    doc:'압박 질문이 나와도 당황하지 마세요. 어려움을 넘은 경험 하나를 준비해 두세요.',pay:'조건보다 자리의 무게가 큰 달이에요. 역할과 책임을 먼저 확인하세요.'},
  jeonggwan:{title:'합격과 인정이 들어오는 달',flow:'내 노력을 알아봐 주는 달이에요. 합격, 승진, 좋은 자리 소식이 들려오기 쉬워요.',
    stay:'좋은 자리로 옮기기에 가장 잘 맞는 달이에요. 원하던 회사가 있다면 이달에 지원해 보세요.',
    prep:'합격 소식이 오기 좋은 달이에요. 미뤄 둔 지원서를 이달 안에 내세요.',
    doc:'면접에서 바른 태도와 신뢰감이 크게 통해요. 단정한 모습으로 준비하세요.',pay:'좋은 조건의 계약을 만나기 쉬워요. 문서로 받은 조건을 차분히 확인하세요.'},
  pyeonin:{title:'방향을 다시 고르는 달',flow:'생각이 깊어지고 혼자 고민하는 시간이 늘어요. 다음 방향을 정하기 좋은 달이에요.',
    stay:'당장 움직이기보다 다음 자리에서 필요한 공부를 시작해 보세요.',
    prep:'전문성을 키우는 준비에 집중하기 좋아요. 자격이나 공부 하나를 마무리해 보세요.',
    doc:'면접에서는 깊이 있게 파고든 경험이 눈에 띄어요.',pay:'큰 조건보다 배울 수 있는 자리인지 먼저 보세요.'},
  jeongin:{title:'도움과 추천이 들어오는 달',flow:'나를 끌어 주는 사람의 도움이 들어오는 달이에요. 서류와 추천이 잘 풀려요.',
    stay:'예전 상사나 선배에게 추천을 부탁해 보세요. 생각보다 기꺼이 도와줘요.',
    prep:'서류 운이 좋은 달이에요. 선배에게 자기소개서 첨삭을 받아 보세요.',
    doc:'추천서나 레퍼런스가 큰 힘이 돼요. 미리 부탁해 두세요.',pay:'윗사람의 조언을 듣고 조건을 정하면 실수가 줄어요.'}
};

// 달의 바탕(지지)이 내 바탕과 맞물리는 모습
const ZHI_LINE = {
  same:'이달은 내 바탕과 같은 기운이 들어와 익숙한 방식대로 움직이고 싶어져요.',
  liuhe:'이달은 내 바탕과 잘 맞물려요. 사람과 조건이 부드럽게 맞춰지는 달이에요.',
  sanhe:'이달은 내 바탕과 손을 잡아요. 함께하는 사람과 힘이 모이는 달이에요.',
  chong:'이달은 내 바탕을 흔드는 기운이 들어와요. 자리를 옮기거나 환경이 바뀌는 일이 생기기 쉬운 변화의 달이에요.',
  xing:'이달은 서류와 절차에서 작은 실수가 생기기 쉬워요. 제출 전에 한 번 더 확인하세요.',
  hai:'이달은 가까운 사람의 말에 마음이 흔들리기 쉬워요. 결정은 내 기준으로 하세요.',
  yuanjin:'이달은 기대와 결과가 미묘하게 어긋나기 쉬워요. 결과가 늦어도 조급해하지 마세요.',
  none:''
};
const WEAK_LINE = {
  목:'내 사주에 적은 나무 기운이 들어와 새로 시작할 힘이 붙어요.',
  화:'내 사주에 적은 불 기운이 들어와 나를 드러내는 힘이 살아나요.',
  토:'내 사주에 적은 흙 기운이 들어와 마음이 안정되고 중심이 잡혀요.',
  금:'내 사주에 적은 쇠 기운이 들어와 결단하고 정리하기 쉬워져요.',
  수:'내 사주에 적은 물 기운이 들어와 생각이 유연해져요.'
};

// 좋은 달에 할 일: 그달 기운의 성격에 맞춘다(좋은 달인데 "쉬어 가라"가 나오지 않게)
const GOLD_DO = {
  bigyeon:{stay:'아는 사람의 추천으로 옮기기 가장 좋은 달이에요. 소개받은 자리가 있다면 이달 안에 지원하세요.',prep:'함께 준비한 사람들과 정보를 모아 이달에 지원서를 집중해서 내세요.'},
  geopjae:{stay:'경쟁은 세지만 의욕이 받쳐 주는 달이에요. 꼭 가고 싶은 한 곳에 힘을 모아 지원하세요.',prep:'경쟁률 높은 곳에서도 밀리지 않는 힘이 있어요. 목표한 곳에 과감히 지원하세요.'},
  siksin:{stay:'결과물로 승부하기 좋은 달이에요. 정리해 둔 성과를 들고 원하는 회사에 지원하세요.',prep:'과제와 작업물을 내는 전형에서 빛나는 달이에요. 이달에 지원서를 넉넉히 내세요.'},
  sanggwan:{stay:'직무를 바꾸거나 새 분야로 옮기기 좋은 달이에요. 평소 궁금했던 자리에 지원해 보세요.',prep:'개성 있는 지원이 통하는 달이에요. 나만의 방식으로 나를 보여 주세요.'},
  pyeonjae:{stay:'들어온 제안을 진지하게 검토하기 좋은 달이에요. 마음에 드는 제안에는 이달에 답하세요.',prep:'지원 범위를 넓히면 뜻밖의 합격이 나오는 달이에요. 평소보다 많이 지원하세요.'},
  jeongjae:{stay:'좋은 조건으로 옮기기 좋은 달이에요. 연봉과 처우를 분명히 협상하고 결정하세요.',prep:'오래 다닐 좋은 회사를 만나기 좋은 달이에요. 조건을 꼼꼼히 비교하고 지원하세요.'},
  pyeongwan:{stay:'큰 회사나 책임 있는 자리에 도전하기 좋은 달이에요. 어렵더라도 끝까지 버티면 합격이 와요.',prep:'어려운 시험과 면접을 넘을 힘이 있는 달이에요. 가장 높은 목표에 도전하세요.'},
  jeonggwan:{stay:'합격과 인정이 들어오는 달이에요. 원하던 회사에 이달 안에 지원하세요.',prep:'합격 소식이 들려오기 좋은 달이에요. 미뤄 둔 지원서를 이달에 꼭 내세요.'},
  pyeonin:{stay:'전문성을 앞세워 옮기기 좋은 달이에요. 내가 깊이 아는 분야의 자리에 지원하세요.',prep:'전문 분야를 살린 지원이 통하는 달이에요. 깊이 있게 준비한 곳에 지원하세요.'},
  jeongin:{stay:'추천과 도움으로 문이 열리는 달이에요. 예전 상사나 선배의 추천을 받아 지원하세요.',prep:'서류 운이 좋은 달이에요. 첨삭받은 지원서를 이달에 내세요.'}
};
const TRAP_AVOID = {
  stay:'이달에는 사직 이야기와 큰 결정을 미루세요. 마음이 흔들려도 한 달만 기다리면 판단이 맑아져요.',
  prep:'이달에는 결과에 일희일비하지 마세요. 떨어져도 다음 달을 위한 연습이라고 생각하세요.'
};

const BRANCH_NAME = {stay:'재직 중', prep:'준비 중'};

function month(gan, dayZhi, weak, i, branch, H) {
  const [mg, mz] = H.months[i], ss = shishen(gan, mg), rel = zhiRelation(dayZhi, mz), t = MONTH[ss];
  const helped = !!weak && (ganWx(mg) === weak || ZHI_WX[mz] === weak);
  return {
    month: i + H.first, pillar: GAN_KR[mg] + ZHI_KR[mz], title: t.title,
    open: OPEN[i], flow: more5.REASON[ss] + ' ' + t.flow, note: [helped ? WEAK_LINE[weak] : ''].filter(Boolean), rel,
    action: t[branch], doc: t.doc, pay: more4.TALK[ss].pay[branch], ss,
    word: more5.WORD[ss][branch], question: more4.TALK[ss].q[branch], say: more4.TALK[ss].say[branch],
    deep: '',
    cal: more3.CAL[branch][i], todo: more5.CHECK[ss][branch], strategy: more2.MONTH_DEEP[ss][branch], care: more5.CARE[ss][branch],
    change: rel === 'chong',
    score: SS_SCORE[ss] + ZHI_SCORE[rel] + (helped ? 1 : 0)
  };
}

// 고를 수 있는 첫 달: 기준 날짜(한국 시각)가 든 달의 다음 달. 2027년 전이면 1월.
// 6월부터는 고를 달이 없다. 그때의 판매 방식이 정해질 때까지 예전처럼 여섯 달 전체에서 고른다(1을 돌려준다).
function firstMonth(date) {
  const k = new Date(date.getTime() + 9 * 3600000), y = k.getUTCFullYear(), m = k.getUTCMonth() + 2;
  return y === 2027 && m <= 6 ? m : 1;
}

// 재직 중: "지금 나가도 될까" 신호
function stayVerdict(gold, months, from, H) {
  // gold는 점수 순서(가장 좋은 달이 먼저)로 들어온다
  const first = gold[0].month, early = first < H.first + 3, soon = early || (from > H.first && first <= from + 1), change = months.filter(m => m.change && m.month >= from).map(m => m.month + '월');
  const base = soon
    ? (early ? H.name + ' 앞쪽에 좋은 흐름이 와요.' : '좋은 달이 가까이 와 있어요.') + ' 지금부터 이력서를 다듬어 ' + first + '월에 움직일 준비를 하세요.'
    : '서두를 때는 아니에요. ' + first + '월을 목표로 차근차근 준비하면 더 좋은 자리를 고를 수 있어요.';
  return {
    title: soon ? '움직일 준비를 시작할 때' : '준비하며 때를 기다릴 때',
    body: [base, change.length ? change.join('·') + '에는 환경이 바뀌는 기운도 함께 들어와 결심이 서기 쉬워요.' : '', '어느 쪽이든 합격 소식을 받은 뒤에 사직을 말하는 게 가장 안전해요.'].filter(Boolean)
  };
}
// 준비 중: 언제 지원하고 언제 면접에 힘을 쏟을지
function prepVerdict(gold) {
  if (gold.length === 1) return {title: gold[0].month + '월이 승부처', body: [gold[0].month + '월에 지원서를 모아서 내고, 면접 준비도 함께 해 두세요.']};
  const [a, b] = gold.map(g => g.month).sort((x, y) => x - y);
  return {
    title: a + '월과 ' + b + '월이 승부처',
    body: [a + '월에는 지원서를 넉넉하게 내고, ' + b + '월에는 면접과 마무리에 힘을 모으세요.', '두 달 사이에는 떨어진 곳의 이유를 정리하며 다음 지원을 다듬으면 좋아요.']
  };
}

function base(input, H = HALF1) {
  const {gan, zhi} = input || {};
  if (typeof gan !== 'string' || !GAN.includes(gan) || gan.length !== 1 || typeof zhi !== 'string' || !ZHI_KR[zhi]) return null;
  const branch = input.branch === 'prep' ? 'prep' : 'stay', from = input.from >= H.first && input.from <= H.last ? input.from : H.first;
  const weak = WX_ORDER.includes(input.weak) ? input.weak : '';
  const months = H.months.map((_, i) => month(gan, zhi, weak, i, branch, H));
  let weakSeen = 0;
  months.forEach(m => { if (m.note.length) { weakSeen++; if (weakSeen === 2) m.note = ['이달에도 부족한 기운이 채워져 한결 가볍게 움직일 수 있어요.']; else if (weakSeen > 2) m.note = []; } });
  // 같은 관계가 여러 달 나오면 다음 문단을 써서 연속으로 겹치지 않게 한다
  const seen = {};
  months.forEach(m => { const n = seen[m.rel] || 0; seen[m.rel] = n + 1; const v = more4.REL_DEEP[m.rel][branch]; m.deep = v[n % v.length]; });
  // 하반기 편만: 상반기 편 '하반기 맛보기'가 알려 준 달은 지나지 않았으면 반드시 좋은 달에 넣는다
  const told = H.told ? H.told(gan, zhi) : 0;
  const ranked = months.filter(m => m.month >= from).sort((a, b) => (b.month === told) - (a.month === told) || b.score - a.score || H.tie.indexOf(a.month) - H.tie.indexOf(b.month));
  // 남은 달이 셋 이상이면 좋은 달 둘·조심할 달 하나, 둘이면 하나씩, 하나면 좋은 달만
  const gold = ranked.slice(0, ranked.length >= 3 ? 2 : 1);
  const trap = ranked.slice(gold.length).sort((a, b) => a.score - b.score || b.month - a.month)[0];
  const yearSs = shishen(gan, YEAR.gan), style = STYLE[gan], theme = H.theme[yearSs], deep = more.DEEP[gan], td = more.THEME_DEEP[yearSs];
  const best = gold[0].month;
  // 하반기 맛보기: 7~12월 중 점수가 가장 높은 달 하나(같으면 이른 달)
  const h2 = more.H2_MONTHS.map(([mg, mz], i) => { const ss = shishen(gan, mg), rel = zhiRelation(zhi, mz); return {month: i + 7, title: MONTH[ss].title, score: SS_SCORE[ss] + ZHI_SCORE[rel]}; })
    .sort((a, b) => b.score - a.score || a.month - b.month)[0];
  // 좋은 달·조심할 달의 한 달 글도 같은 말을 하게 맞춘다
  gold.forEach(g => { g.action = GOLD_DO[g.ss][branch]; g.mark = 'gold'; g.why = more2.MONTH_DEEP[g.ss].goldWhy; g.strategy = g.deep; g.deep = ''; });
  if (trap) { trap.action = TRAP_AVOID[branch]; trap.mark = 'trap'; trap.title = more5.TRAP[trap.ss].title; trap.flow = more5.REASON[trap.ss] + ' ' + more5.TRAP[trap.ss].flow; trap.why = more2.MONTH_DEEP[trap.ss].trapWhy; trap.strategy = trap.deep; trap.deep = ''; }
  // 표시 없는 달은 전략 문단이 할 일을 담고 있어 할 일 줄을 따로 두지 않는다
  months.forEach(m => { if (!m.mark) m.action = null; });
  // 앞 흐름과 결이 다른 바탕 문단은 '다만'으로 이어 붙인다
  months.forEach(m => { if (!m.mark && more5.NEG_REL.includes(m.rel)) m.deep = '다만 ' + m.deep; });
  months.forEach(m => { delete m.ss; delete m.rel; });
  const goldOut = gold.slice().sort((a, b) => a.month - b.month).map(g => ({month: g.month, title: g.title, why: g.why, ss: shishen(gan, H.months[g.month - H.first][0])}));
  const trapOut = trap && {month: trap.month, title: trap.title, why: trap.why};
  months.forEach(m => { delete m.why; });
  const tp = branch === 'prep' ? (more4.THEME_PREP[yearSs] || {}) : {}, gp = branch === 'prep' ? (more4.GAN_PREP[gan] || {}) : {};
  const verdict = branch === 'stay' ? stayVerdict(gold, months, from, H) : prepVerdict(gold);
  verdict.body.unshift(more2.VERDICT_WHY[yearSs][branch]);
  const job = more2.JOB[gan];
  return {
    free: {
      branch: BRANCH_NAME[branch],
      style: {image: style.image, line: style.line + ' ' + more4.MISS[gan]},
      theme: {title: theme.title, body: theme.body},
      summary: {gold: gold.length, trap: trap ? 1 : 0, from, tease: gold.length < 2 ? '' : '가장 좋은 달은 ' + H.season(best) + '에 있어요. 정확한 두 달과 그달에 할 일, 조심할 한 달은 추천서 나머지 장에서 짚어 드릴게요.'},
      teasers: months.map(m => ({month: m.month}))
    },
    paid: {
      letter: more2.LETTER[branch],
      verdict,
      jobs: job.jobs, answer: more4.ANSWER[gan], payStyle: job.pay, first: job.first,
      theme: [theme[branch], tp.more || td.more, more4.YEAR_REL[zhiRelation(zhi, YEAR.zhi)][branch]],
      check: tp.check || td.check,
      work: deep.work, goodPlace: deep.good, badPlace: deep.bad, intro: deep.intro, weakQ: gp.weakQ || deep.weakQ, burnout: gp.burnout || deep.burnout,
      h2: {month: h2.month, title: h2.title, line: '하반기에는 ' + h2.month + '월이 가장 좋은 흐름이에요. 상반기에 움직이지 못했다면 이때를 다음 목표로 잡아 보세요.'},
      closing: more.CLOSING[yearSs],
      gold: goldOut,
      trap: trapOut,
      months,
      fit: style.fit, strength: style.strength, caution: gp.caution || style.caution,
      card: {month: best, label: '나의 2027 전환점'}
    }
  };
}

// ── 6차: 글자로 보여 주는 사주 근거 ──
const more12 = require('./_jobtiming-more12');
const more13 = require('./_jobtiming-more13');
const more14 = require('./_jobtiming-more14');
const more15 = require('./_jobtiming-more15');
const more16 = require('./_jobtiming-more16');
const more17 = require('./_jobtiming-more17');
const ST3 = require('./_jobtiming-story3'), ST56 = require('./_jobtiming-story56');
const ST1 = require('./_jobtiming-story1'), ST2 = require('./_jobtiming-story2'), ST7 = require('./_jobtiming-story7');
// 기운으로 본 사람 궁합: 나를 다듬는 기운, 받쳐 주는 기운, 내가 다루는 기운
const CTRL = {목:'금', 화:'수', 토:'목', 금:'화', 수:'토'}, FEED = {목:'수', 화:'목', 토:'화', 금:'토', 수:'금'}, RULE = {목:'토', 화:'금', 토:'수', 금:'목', 수:'화'};
function people(wx) {
  const N = more12.WX_NAME, P = more15.PERSON, c = CTRL[wx], f = FEED[wx], r = RULE[wx];
  return '사주로 사람 사이를 보면 이래요. 나를 다듬는 ' + N[c] + ' 기운의 사람, 그러니까 ' + P[c] + ' 윗사람 밑에서 나는 가장 빨리 자라요. 처음엔 깐깐하게 느껴져도 그 사람이 내 실력의 틀을 잡아 줘요.\n\n나를 받쳐 주는 ' + N[f] + ' 기운의 사람, ' + P[f] + ' 선배는 힘들 때 기대기 좋은 사람이에요. 내가 다루는 ' + N[r] + ' 기운의 사람, ' + P[r] + ' 동료와는 일을 나눠 맡을 때 손발이 잘 맞아요.';
}
const jEul = w => w + (hasB(w) ? '을' : '를');
const hasB = w => (w.charCodeAt(w.length - 1) - 0xAC00) % 28 !== 0;
const jEun = w => w + (hasB(w) ? '은' : '는');
const jGa = w => w + (hasB(w) ? '이' : '가');
const jRo = w => { const c = (w.charCodeAt(w.length - 1) - 0xAC00) % 28; return w + (c === 0 || c === 8 ? '로' : '으로'); };
const jIeyo = w => w + (hasB(w) ? '이에요' : '예요');
// 위 글자·아래 글자가 내 사주와 어떻게 만나는지 쉬운 말로
function relText(zhi, z) {
  const rel = zhiRelation(zhi, z);
  return '아래 글자 ' + jEun(ZHI_KR[z]) + ' 내 바탕 글자 ' + ZHI_KR[zhi] + '(' + zhi + ')' + (hasB(ZHI_KR[zhi]) ? '과 ' : '와 ') + more12.REL_NAME[rel] + (rel === 'sanhe' ? '(' + more12.SANHE_GROUP[z] + ' 세 글자가 한 무리)' : '') + '예요.';
}
// 그달의 이름. 내 바탕과 어떻게 만나는지는 새 원고(ZHI_TEXT)의 why가 이어서 말한다
function monthSaju(i, H) {
  const [g, z] = H.months[i];
  return (i + H.first) + "월은 '" + GAN_KR[g] + ZHI_KR[z] + '(' + g + z + ")'의 달이에요. ";
}

// ── 5차: 날짜 짚기와 7장 구성 ──
// 날의 기운: 2000년 1월 1일이 戊午(60갑자 55번째, 0부터 54)인 것을 기준으로 센다.
const ZHI_ORDER = '子丑寅卯辰巳午未申酉戌亥';
const WEEK = '일월화수목금토';
// 2027년 공휴일(주말 제외 평일만 의미 있음): 신정, 설 연휴와 대체공휴일 여유, 삼일절, 어린이날, 부처님오신날
const HOLIDAY = new Set(['1-1', '2-5', '2-6', '2-7', '2-8', '2-9', '3-1', '5-5', '5-13']);
function dayPillar(m, d) {
  const days = Math.round((Date.UTC(2027, m - 1, d) - Date.UTC(2000, 0, 1)) / 86400000);
  const i = ((54 + days) % 60 + 60) % 60;
  return [GAN[i % 10], ZHI_ORDER[i % 12]];
}
const md = (m, d) => m + '월 ' + d + '일 (' + WEEK[new Date(Date.UTC(2027, m - 1, d)).getUTCDay()] + ')';
const KIND_SCORE = {
  docs: {jeongin:3, siksin:2, pyeonin:1},
  meet: {jeonggwan:3, pyeongwan:2, jeongjae:1},
  talk: {pyeonjae:2, bigyeon:1, jeongjae:1, jeongin:1}
};
const BAD_REL = ['chong', 'xing', 'hai', 'yuanjin'];
// 그달의 기운이 자리 잡은 7일 이후 평일 가운데서 고른다
function pickDays(gan, zhi, m, seen, H = HALF1) {
  seen = seen || new Set();
  const once = (k, a, b) => { if (seen.has(k + '#2')) return ''; if (seen.has(k)) { seen.add(k + '#2'); return b; } seen.add(k); return a; };
  const last = new Date(Date.UTC(2027, m, 0)).getUTCDate(), list = [];
  for (let d = H.day0; d <= last; d++) {
    const wd = new Date(Date.UTC(2027, m - 1, d)).getUTCDay();
    if (wd === 0 || wd === 6 || H.holiday.has(m + '-' + d)) continue;
    const [dg, dz] = dayPillar(m, d);
    list.push({d, ss: shishen(gan, dg), rel: zhiRelation(zhi, dz)});
  }
  const used = new Set(), items = [];
  for (const kind of ['docs', 'meet', 'talk']) {
    const best = list.filter(x => !used.has(x.d) && !BAD_REL.includes(x.rel))
      .map(x => ({...x, s: (KIND_SCORE[kind][x.ss] || 0) + (x.rel === 'liuhe' || x.rel === 'sanhe' ? (kind === 'talk' ? 2 : 1) : 0)}))
      .filter(x => x.s > 0)
      .sort((a, b) => b.s - a.s || a.d - b.d)[0];
    if (!best) continue;
    used.add(best.d);
    items.push({kind, ...best});
  }
  // 날짜 순서로 놓은 뒤 문장을 붙여야 첫 번째 말이 먼저 나온다
  const out = items.sort((a, b) => a.d - b.d).map(x => {
    const rel = more6.DAY_REL[x.rel] ? ' ' + once('rel' + x.rel, more6.DAY_REL[x.rel], more8.DAY_REL2[x.rel]) : '';
    const [dg, dz] = dayPillar(m, x.d);
    const pil = m + '월 ' + x.d + "일은 '" + GAN_KR[dg] + ZHI_KR[dz] + "'일로, 위 글자 " + GAN_KR[dg] + '(' + dg + ')' + (hasB(GAN_KR[dg]) ? '이 ' : '가 ') + more12.WX_NAME[ganWx(dg)] + ' 기운이에요. ';
    let relLine = '';
    if (x.rel === 'liuhe' || x.rel === 'sanhe') { const full = relText(zhi, dz), short = '아래 글자 ' + jGa(ZHI_KR[dz]) + ' 이번에도 내 바탕과 잘 맞물려요.'; relLine = !seen.has('R:' + full) ? (seen.add('R:' + full), ' ' + full) : !seen.has('R:' + short) ? (seen.add('R:' + short), ' ' + short) : ''; }
    return {kind: more6.DAY_KIND[x.kind].name, md: md(m, x.d), why: pil + once('ss' + x.ss, more6.DAY_WHY[x.ss], more8.DAY_WHY2[x.ss]) + relLine, use: once('use' + x.kind, more6.DAY_KIND[x.kind].use, '')};
  });
  const hold = list.find(x => x.rel === 'chong' && !used.has(x.d));
  const hz = hold ? dayPillar(m, hold.d) : null;
  return {items: out, hold: hold ? {md: md(m, hold.d), why: m + '월 ' + hold.d + "일은 '" + GAN_KR[hz[0]] + ZHI_KR[hz[1]] + "'일로, 아래 글자 " + jGa(ZHI_KR[hz[1]]) + ' 내 바탕 글자 ' + ZHI_KR[zhi] + (hasB(ZHI_KR[zhi]) ? '과 ' : '와 ') + '정면으로 부딪혀요. ' + once('hold', '큰 결정이나 중요한 답은 이날 미뤄 두세요.', '이날도 큰 답은 하루 미뤄 두세요.')} : null};
}

// 두 좋은 달이 붙어 있을 때만 앞달 결과를 말한다. 석 달 넘게 떨어지면 결과는 벌써 나와 있다.
const AFTER_FIRST = gap => gap <= 2 ? '첫 번째 좋은 달에 지원한 곳에서 연락이 올 수 있는 때예요. ' : '앞서 지원하며 들은 조언이 있다면 이번 지원에 살려 보세요. ';
// 좋은 달인데 아래 글자끼리는 부딪치거나 어긋날 때: 왜 그래도 좋은 달인지
// 남은 달이 하나뿐이면(trap이 없음) 견준 것이 아니므로 고른 까닭 대신 조심할 점을 말한다
const GOLD_BUT = (ss, only) => only ? '아래 글자끼리는 편하지 않은 달이라, 큰 결정은 조건을 한 번 더 살핀 뒤에 하세요.'
  : '아래 글자끼리는 편하지 않은 달이지만, ' + (SS_SCORE[ss] > 0 ? '위 글자의 기운이 좋아서 함께 따졌을 때 좋은 달로 골랐어요.' : '남은 달 가운데서는 움직이기 나은 달이에요.');
const SECOND_GOLD = {
  stay:'여러 곳과 조건 이야기를 하게 된다면 표로 나란히 놓고 비교하세요. 첫 번째 좋은 달에 움직이지 못했다면 이달이 다시 오는 기회예요.',
  prep:'면접이 여러 개 잡히면 하루에 두 곳 이상 겹치지 않게 일정을 나누세요. 첫 번째 좋은 달에 지원을 많이 내지 못했다면 이달이 다시 오는 기회예요.'
};

// 달 목록 위 한 줄: 무엇을 보고 골랐는지. 점수는 윗글자·아랫글자(와 모자란 기운)를 함께 보고, 그달의 장면은 아랫글자로 쓴다(하반기 편도 같이 쓴다).
const whyLine = weak => '좋은 달과 조심할 달은 태어난 날의 두 글자' + (weak ? '와 부족한 기운을' : '를') + ' 함께 보고 골랐어요. 그달에 겪기 쉬운 일은 주로 태어난 날과 그달의 아래 글자가 어떻게 만나는지 보고 풀었어요. 달의 기운은 1일이 아니라 매달 4~8일쯤 바뀌어요.';

// 편마다 다른 것(달, 원고, 공휴일). 하반기 편은 api/_jobtiming2-content.js가 같은 모양으로 넘긴다. 안 넘기면 상반기 편.
// day0: 그달의 기운이 자리 잡은 뒤 날짜를 고르기 시작하는 날. tie: 점수가 같으면 채용이 몰리는 달(상반기는 3·4월)부터.
const HALF1 = {name: '상반기', first: 1, last: 6, months: MONTHS, tie: [3, 4, 2, 5, 1, 6], day0: 7, holiday: HOLIDAY,
  zhi: ZHI_TEXT, theme: THEME, field: more11.FIELD_MONTH, want: more11.WANT_MONTH,
  season: m => m <= 2 ? '겨울이 끝나기 전' : m <= 5 ? '봄' : '초여름'};

function compose(input, H = HALF1) {
  const b = base(input, H);
  if (!b) return null;
  const branch = input.branch === 'prep' ? 'prep' : 'stay', gan = input.gan, zhi = input.zhi, p = b.paid;
  const field = more6.FIELD[input.field] ? input.field : 'office';
  const stageSet = more6.STAGE[branch], stage = stageSet[input.stage] ? input.stage : Object.keys(stageSet)[0];
  const whySet = branch === 'stay' ? more6.WHY : more6.BLOCK, why = whySet[input.why] ? input.why : Object.keys(whySet)[0];
  const want = more6.WANT[input.want] ? input.want : 'growth';
  const F = more6.FIELD[field], S = stageSet[stage], W = whySet[why], N = more6.WANT[want], SAY = more6.SAY, style = STYLE[gan];
  const months = p.months.map((m, i) => {
    const ss = shishen(gan, H.months[i][0]), kind = m.mark, own = H.zhi[zhi].months[i];
    const o = {month: m.month, pillar: m.pillar, title: m.title, mark: m.mark || null, change: m.change, saju: monthSaju(i, H) + own.why,
      story: [own.scene, kind === 'gold' && BAD_REL.includes(zhiRelation(zhi, H.months[i][1])) ? GOLD_BUT(ss, !p.trap) : '', m.mark ? ST3.MONTH3[ss][branch][kind] : ''].filter(Boolean).join('\n\n'),
      word: m.mark ? m.word : '', todo: [own.todo]};
    if (m.mark) o.care = m.care;
    return o;
  });
  const shown = months.filter(m => m.month >= Math.max(H.first, b.free.summary.from - 1));
  const gold = p.gold, g1 = gold[0].month, wx = ganWx(gan), daySeen = new Set(H.months.map(([, z]) => 'R:' + relText(zhi, z)).concat('R:' + relText(zhi, '未'))), weak = WX_ORDER.includes(input.weak) ? input.weak : '';

  const R = more17, recLines = [];
  const rec = (line, memo) => { recLines.push(line); return {t:'rec', line, memo}; };
  const oneDay = gold.length < 2, goldNames = gold.map(g => g.month + '월').join('과 '), show = Math.max(H.first, b.free.summary.from - 1), left = H.last + 1 - show;
  const NUM_MONTH = ['', '한', '두', '세', '네', '다섯', '여섯'][left] + ' 달', openMonths = t => t.replace('1월부터 6월까지', show === H.last ? show + '월' : show + '월부터 ' + H.last + '월까지').replace(H.last + '월를', H.last + '월을'), oneMonth = t => oneDay ? t.replace('좋은 두 달', '좋은 달').replace('가장 중요한 두 달', '가장 중요한 달') : t;
  const c1 = {no:1, title:R.TITLE.c1, blocks:[
    {t:'say', text:R.OPEN.c1[branch]},
    {t:'box', text:"태어난 날의 두 글자는 '" + GAN_KR[gan] + ZHI_KR[zhi] + '(' + gan + zhi + ")'예요. 위 글자 " + GAN_KR[gan] + '(' + gan + ')' + (hasB(GAN_KR[gan]) ? '이' : '가') + ' 나 자신이고, 아래 글자 ' + ZHI_KR[zhi] + '(' + zhi + ')' + (hasB(ZHI_KR[zhi]) ? '이' : '가') + ' 내 바탕이에요. 이 추천서의 날짜와 달은 모두 이 두 글자에 대 보고 골랐어요.'},
    {t:'sec', head:'「' + style.image + '」', text:ST1.STORY1[gan].core + '\n\n' + ST1.STORY1[gan][branch]},
    {t:'sec', head:'그리고 내 바탕, ' + more15.BASE[zhi].name, text:'위 글자가 나 자신이라면, 아래 글자는 내가 서 있는 땅이에요. ' + more15.BASE[zhi].text + (weak ? '\n\n' + more7.WEAK_FILL[weak] : '')},
    {t:'sec', head:'나와 맞는 윗사람과 동료', text:people(wx)},
    {t:'sec', head:S.head, text:S.body},
    {t:'say', text:F.name + ' 안에서 고른다면, 「' + style.image + '」의 기운에는 ' + more16.FIELD_ROLE[field][wx] + '가 가장 잘 맞아요. 같은 분야라도 어떤 자리에 앉느냐에 따라 이 힘이 살기도 하고 묻히기도 해요.'},
    ...(stage === 'switch' || stage === 'first' ? [{t:'list', head:'분야를 넓혀 본다면, 이런 일도 잘 맞아요', items:p.jobs}] : []),
    rec(R.FIRST_LINE[gan], R.MEMO_GAN[gan])
  ]};

  const c2 = {no:2, title:R.TITLE.c2[branch], blocks:[
    {t:'say', text:more15.OPEN2.c2[branch]},
    {t:'sec', head:W.head, text:ST2.STORY2[why] + '\n\n사주로 보면 이 마음에도 이유가 있어요. ' + more8.WHY_WX[why][wx]},
    rec(R.WHY_LINE[why].line, R.WHY_LINE[why].memo),
    {t:'sec', head:'올해 기운이 나에게 주는 것', text:"2027년은 '정미(丁未)'의 해예요. 위 글자 정(丁)은 불 기운이고, " + more12.WX_NAME[ganWx(gan)] + ' 기운인 나에게 불은 ' + more12.SS_PLAIN[shishen(gan, '丁')] + '. ' + relText(zhi, '未') + '\n\n' + p.theme.join(' ')},
    {t:'sec', head:(branch === 'stay' ? '지금 나가도 될까 · ' : '언제 힘을 쏟을까 · ') + p.verdict.title, text:p.verdict.body.join(' ')},
    {t:'say', text:more13.WHY_SHORT[why] + ' 지금, ' + more13.WANT_SHORT[want] + '을 가장 중요하게 본다면 올해 ' + (branch === 'stay' ? '움직일 때는 ' : '힘을 쏟을 때는 ') + goldNames + '이에요. ' + (oneDay ? '왜 그 달인지 ' : '왜 그 두 달인지 ') + (left === 1 ? H.last + '월을' : NUM_MONTH + '을') + ' 펼쳐 볼게요.'}
  ]};

  const [ga, gb = ga] = gold.map(g => g.month), tm = p.trap ? p.trap.month : 0, NUM = ['', '한', '두', '세', '네'];
  let pattern = oneDay ? '올해 ' + H.name + '에 남은 좋은 달은 ' + ga + '월이에요. 지원과 면접 준비를 이달에 모아 두세요.' : gb - ga === 1
    ? '두 좋은 달이 ' + ga + '월과 ' + gb + '월로 붙어 있어요. 한 번의 큰 흐름으로 보고, ' + ga + '월에 지원을 몰아서 내고 ' + gb + '월에 면접과 결정을 마무리하면 좋아요.'
    : '두 좋은 달이 ' + ga + '월과 ' + gb + '월로 떨어져 있어요. 그 사이 ' + NUM[gb - ga - 1] + ' 달은 ' + ga + '월에 낸 지원의 결과를 보고 다음 지원을 다듬는 시간으로 쓰면 돼요.';
  pattern += !tm ? '' : tm < ga ? ' 조심할 달 ' + tm + '월이 좋은 달보다 먼저 와요. 그달에는 서두르지 말고 준비에 힘을 쓰세요.'
    : tm > gb ? ' 조심할 달 ' + tm + '월은 좋은 달이 지난 뒤에 와요. 그 전에 중요한 결정을 마무리해 두면 마음이 편해요.'
    : ' 조심할 달 ' + tm + '월이 두 좋은 달 사이에 끼어 있어요. ' + '제안을 받으면 답할 기한부터 확인하세요. 더 생각할 시간이 필요하면 며칠 더 기다려 줄 수 있는지 먼저 물어보고, 어렵다고 하면 원래 기한 안에 정하세요.';
  const c3 = {no:3, title:show === H.first ? R.TITLE.c3 : '추천 시기 — 2027년 ' + (show === H.last ? show + '월' : show + '월부터 ' + H.last + '월까지'), blocks:[
    {t:'say', text:openMonths(more12.OPEN.c3[branch])},
    {t:'note', text:whyLine(weak)},
    {t:'months', items:shown},
    {t:'say', text:pattern},
    ...(tm ? [{t:'sec', head:'조심할 달 · ' + tm + '월 「' + p.trap.title + '」', text:p.trap.why}] : []),
    ...(H === HALF1 ? [{t:'sec', head:'하반기 맛보기 · ' + p.h2.month + '월 「' + p.h2.title + '」', text:p.h2.line}] : []),
    rec(goldNames + ', 이 사람의 문이 가장 크게 열립니다.', tm ? '단, ' + tm + '월은 「' + p.trap.title + '」. 이달에 받은 제안은 답할 기한부터 확인하고 차분히 볼 것.' : '이달 안에 지원과 면접 일정을 모아 둘 것.'),
    {t:'say', text:oneMonth(SAY.c3.close)}
  ]};

  const c4blocks = [{t:'say', text:oneMonth(more12.OPEN.c4[branch])}];
  gold.forEach((g, i) => {
    c4blocks.push({t:'sec', head:(oneDay ? '좋은 달 · ' : i ? '두 번째 좋은 달 · ' : '첫 번째 좋은 달 · ') + g.month + '월 「' + g.title + '」', text:g.why + (i ? ' ' + AFTER_FIRST(gb - ga) + SECOND_GOLD[branch] : '')});
    c4blocks.push({t:'days', month:g.month, ...pickDays(gan, zhi, g.month, daySeen, H)});
    c4blocks.push({t:'steps', head:g.month + '월, 열흘씩 나눠 할 일', items:more9.GOLD_PLAN[g.ss][branch]});
    c4blocks.push({t:'sec', head:g.month + '월, 내 상황에 맞춰 보면', text:H.field[field][g.month - H.first] + ' ' + H.want[want][g.month - H.first] + ' ' + more10.CALL[g.ss]});
    const gm = p.months[g.month - H.first];
    c4blocks.push({t:'qa', head:g.month + '월 면접과 조건 이야기', items:[[gm.question.replace(/^"|"$/g, ''), gm.doc], [g.month + '월에 조건 이야기가 나오면 어떻게 말할까요?', (want === 'money' && (g.ss === 'pyeonin' || g.ss === 'pyeongwan') ? (g.ss === 'pyeonin' ? '연봉을 가장 중요하게 본다면 더더욱, 이달에는 숫자와 함께 배울 거리도 따져 보세요. 배울 거리가 많은 자리가 다음 숫자를 키워요.' : '연봉을 가장 중요하게 본다면, 이달에는 맡게 될 책임의 크기를 숫자의 근거로 쓰세요. 무거운 자리일수록 처우를 말할 이유도 분명해요.') : gm.pay) + ' 예를 들면 이렇게요. ' + gm.say]]});
  });
  const th = tm ? pickDays(gan, zhi, tm, daySeen, H).hold : null;
  if (tm) c4blocks.push({t:'sec', head:'조심할 달 · ' + tm + '월을 지나는 법', text:more7.TRAP_GUIDE[branch] + (th ? ' 특히 ' + th.md + '을 조심하세요. ' + th.why : '')});
  c4blocks.push({t:'note', text:SAY.c4.note + ' 서류에 좋은 날과 면접에 좋은 날은 따로 골랐어요. 실제 마감일과 면접 일정이 있다면 그쪽을 먼저 따르세요.'});
  const firstDays = c4blocks.find(x => x.t === 'days'), meet = firstDays.items.find(x => x.kind === more6.DAY_KIND.meet.name) || firstDays.items[0], hold = firstDays.hold || th;
  c4blocks.push(rec('추천 일자: ' + meet.md + '. 이날 만난다면 이 사람의 가장 좋은 모습이 전해집니다.', hold ? '단, ' + hold.md + '에는 중요한 답을 미룰 것.' : '날짜를 못 고르는 일이라면 그달 안이라는 것만으로 충분함.'));
  const talkDays = c4blocks.filter(x => x.t === 'days').flatMap(x => x.items.filter(i => i.kind === more6.DAY_KIND.talk.name).map(i => i.md));
  const c4 = {no:4, title:oneMonth(R.TITLE.c4), blocks:c4blocks};

  const c5 = {no:5, title:R.TITLE.c5, blocks:[
    {t:'say', text:more15.OPEN2.c5[branch]},
    {t:'sec', head:'첫 문장', text:p.intro},
    {t:'sec', head:'내 기운으로 쓰는 지원서', text:more14.DOC_WX[wx]},
    {t:'sec', head:F.name + ' 면접, 이렇게 준비하세요', text:ST56.FIELD5[field][branch]},
    {t:'sec', head:'면접에서 조심할 내 버릇', text:H.zhi[zhi].interview},
    {t:'sec', head:'면접에서 통하는 나의 이야기', text:p.answer},
    {t:'sec', head:'꼭 나오는 약점 질문', text:p.weakQ},
    ...(weak ? [{t:'sec', head:'면접 날 곁에 두면 좋은 색 · ' + more8.COLOR[weak].name, text:more8.COLOR[weak].text}] : []),
    rec('면접관께 전합니다. 이 사람은 스스로를 이렇게 소개할 거예요. ' + more7.SAMPLE[field], R.MEMO_INTERVIEW[wx]),
    {t:'say', text:more12.OPEN.c5close[branch]}
  ]};

  const c6 = {no:6, title:R.TITLE.c6, blocks:[
    {t:'say', text:more15.OPEN2.c6[branch]},
    {t:'sec', head:'조건 이야기, 나는 이렇게', text:H.zhi[zhi].offer},
    rec(R.PAY_LINE[want], R.MEMO_PAY[wx]),
    {t:'sec', head:N.head, text:ST56.WANT6[want][branch]},
    {t:'list', head:'조건 이야기에서 쓰면 좋은 문장', items:more10.PHRASE[want]},
    ...(talkDays.length ? [{t:'note', text:'조건 이야기를 꺼낼 날을 고를 수 있다면 ' + talkDays.join(', ') + '처럼 앞에서 짚은 연락하기 좋은 날을 써 보세요.'}] : []),
    {t:'sec', head:'합격한 뒤, 그리고 떨어졌을 때', text:ST56.AFTER6[branch] + '\n\n' + more14.FAIL_WX[wx]},
    {t:'qa', head:'자주 묻는 것들', items:(branch === 'prep' ? more12.QA_PREP_HEAD.concat(more6.QA.prep.slice(2)) : more6.QA.stay).slice(0, tm ? 2 : 1)}
  ]};

  const c7 = {no:7, title:R.TITLE.c7, blocks:[
    {t:'list', head:'완성된 추천서', items:recLines.slice()},
    {t:'say', text:R.OPEN.c7seal},
    {t:'sec', head:'시우가 보내는 편지', text:ST7.LETTER7[why] + ' ' + more11.STAGE_LETTER[stage] + '\n\n' + goldNames + '을 기억해 두세요. ' + more7.LETTER_WANT[want]},
    {t:'sec', head:'마지막 한마디', text:p.closing + ' ' + more9.PS[gan]},
    {t:'list', head:'시우의 ' + H.name + ' 한 장 요약', items:shown.map(x => x.month + '월 · ' + x.title + (x.mark === 'gold' ? ' (좋은 달)' : x.mark === 'trap' ? ' (조심할 달)' : ''))},
    {t:'card', month:p.card.month, label:'시우의 추천서', line:R.FIRST_LINE[gan].split('. ')[0], gold:gold.map(g => g.month)},
    {t:'say', text:R.OPEN.c7open}
  ]};

  const free = b.free;
  free.answers = {field:F.name, stage:S.name, why:W.name, want:N.name};
  free.firstLine = R.FIRST_LINE[gan];
  // 무료 맛보기: 태어난 날 두 글자와 바탕, 여섯 달 달력에서 첫 번째 좋은 달 하나만 연다(나머지 좋은 달·조심할 달·날짜는 유료)
  free.chars = {gan, zhi, ganKr: GAN_KR[gan], zhiKr: ZHI_KR[zhi], base: more15.BASE[zhi].name, image: style.image};
  free.calendar = months.map(m => m.month === g1 ? {month: m.month, open: true, title: m.title} : {month: m.month, open: false, ...(m.month < show ? {past: true} : {})});
  if (!oneDay) free.summary.tease += ' 좋은 두 달 안에서 서류 내기 좋은 날과 면접 보기 좋은 날도 날짜로 알려 드려요.';
  return {free, paid:{chapters:[c1, c2, c3, c4, c5, c6, c7], gold:gold.map(g => g.month), trap:tm || null}};
}

module.exports = {concept, compose, base, firstMonth, dayPillar, pickDays, MONTHS, STYLE, THEME, MONTH, whyLine,
  rules: {shishen, zhiRelation, ganWx, GAN_KR, ZHI_KR, ZHI_WX, SS_SCORE, ZHI_SCORE}};

