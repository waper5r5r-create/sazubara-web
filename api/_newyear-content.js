// 2027 신년운세 "2027년이 보낸 편지". 풀이자 다온.
// 2027년 세운 丁未와 달별 월건을 내 일간·일지에 대조해 서버에서 문장을 조합한다.
// 무료(한 해 총평·1월)와 유료(2~12월)를 나눠, 결제 전에는 유료 문장이 응답에 실리지 않는다.
const more = require('./_newyear-more');
const concept = {
  id: '20270101-7a3e-4c1d-9b52-6d0e8f4a1c27',
  title: '2027 신년운세',
  tagline: '2027년이 보낸 편지 12통',
  category: '신년운세',
  cover_img_url: '/assets/daon/cover-thumb.webp',
  active: true,
  price_krw: 4900
};

const GAN = '甲乙丙丁戊己庚辛壬癸';
const GAN_KR = {甲:'갑',乙:'을',丙:'병',丁:'정',戊:'무',己:'기',庚:'경',辛:'신',壬:'임',癸:'계'};
const ZHI_KR = {子:'자',丑:'축',寅:'인',卯:'묘',辰:'진',巳:'사',午:'오',未:'미',申:'신',酉:'유',戌:'술',亥:'해'};
const WX_ORDER = ['목','화','토','금','수'];
const ZHI_WX = {子:'수',丑:'토',寅:'목',卯:'목',辰:'토',巳:'화',午:'화',未:'토',申:'금',酉:'금',戌:'토',亥:'수'};
const ganWx = g => WX_ORDER[Math.floor(GAN.indexOf(g) / 2)];
const ganYang = g => GAN.indexOf(g) % 2 === 0;

const YEAR = {gan:'丁', zhi:'未'};
// 양력 달에 가장 오래 머무는 월건
const MONTHS = [
  ['辛','丑'],['壬','寅'],['癸','卯'],['甲','辰'],['乙','巳'],['丙','午'],
  ['丁','未'],['戊','申'],['己','酉'],['庚','戌'],['辛','亥'],['壬','子']
];
const SCENE = ['jan','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter','winter'];

const SS_NAME = {bigyeon:'비견',geopjae:'겁재',siksin:'식신',sanggwan:'상관',pyeonjae:'편재',jeongjae:'정재',pyeongwan:'편관',jeonggwan:'정관',pyeonin:'편인',jeongin:'정인'};
const SS_SCORE = {bigyeon:0,geopjae:-1,siksin:2,sanggwan:-1,pyeonjae:1,jeongjae:2,pyeongwan:0,jeonggwan:2,pyeonin:1,jeongin:2};
const ZHI_SCORE = {same:1,liuhe:2,sanhe:2,chong:-2,xing:-1,hai:-1,yuanjin:-1,none:0};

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

// 한 해 총평: 丁이 내 일간에게 어떤 십성인지
const YEAR_TEXT = {
  bigyeon:{title:'내 사람들과 함께 커 가는 해',keyword:'동료',body:['2027년에는 나와 비슷한 사람들이 자주 곁에 와요. 같은 목표를 가진 사람과 손잡으면 혼자 할 때보다 멀리 갈 수 있어요.','다만 비슷한 만큼 비교도 쉬워져요. 남의 속도보다 내 속도를 믿는 한 해로 만들어 보세요.']},
  geopjae:{title:'경쟁 속에서 내 몫을 지키는 해',keyword:'승부욕',body:['2027년에는 의욕이 커지는 만큼 경쟁할 일도 많아져요. 평소보다 과감해지는 내 모습을 보게 될 거예요.','이 기운은 돈과 사람 문제에서 조심하면 큰 힘이 돼요. 동업, 보증, 큰 지출은 한 번 더 따져 보세요.']},
  siksin:{title:'좋아하는 일이 결과로 돌아오는 해',keyword:'재능',body:['2027년에는 내가 잘하고 좋아하는 일에 자연스럽게 손이 가요. 꾸준히 해 온 것이 작은 성과로 보이기 시작해요.','마음이 여유로워지는 해라 편안함에 머물기 쉬워요. 한 해 끝에 남길 결과물 하나를 정해 두면 좋아요.']},
  sanggwan:{title:'나를 드러내고 틀을 바꾸는 해',keyword:'표현',body:['2027년에는 하고 싶은 말과 아이디어가 많아져요. 익숙한 방식이 답답해지고, 새로운 길을 찾고 싶어져요.','재능이 빛나는 해지만 말이 앞서면 오해도 생겨요. 윗사람 앞에서는 한 박자 쉬고 말하면 훨씬 잘 풀려요.']},
  pyeonjae:{title:'기회를 넓게 잡으러 나가는 해',keyword:'기회',body:['2027년에는 바깥 활동이 늘고 돈과 사람의 흐름이 활발해져요. 생각지 못한 곳에서 제안이 들어올 수 있어요.','큰 기회처럼 보이는 일일수록 숫자를 먼저 확인하세요. 들어오는 만큼 나가기도 쉬운 해예요.']},
  jeongjae:{title:'차곡차곡 쌓여서 남는 해',keyword:'안정',body:['2027년은 꾸준히 한 만큼 돌아오는 해예요. 수입과 지출을 정리하면 눈에 보이는 결과가 남아요.','일상을 튼튼하게 만들기 좋은 때라 저축, 계약, 약속처럼 오래 갈 일을 시작하기에 알맞아요. 너무 아끼느라 즐거움을 놓치지만 않으면 돼요.']},
  pyeongwan:{title:'압박을 넘으며 단단해지는 해',keyword:'도전',body:['2027년에는 책임과 부담이 커질 수 있어요. 쉽지 않은 일이 맡겨지지만, 넘고 나면 내 위치가 달라져요.','몸과 마음이 먼저 지치지 않게 하는 것이 가장 중요해요. 혼자 다 떠안지 말고 도움을 먼저 청해 보세요.']},
  jeonggwan:{title:'인정받고 자리를 잡아 가는 해',keyword:'인정',body:['2027년에는 내가 해 온 일을 사람들이 알아봐 줘요. 직장, 자격, 결혼처럼 자리를 잡는 일이 잘 맞는 해예요.','약속과 원칙을 지킬수록 믿음이 쌓여요. 다만 남의 기대에 맞추느라 내 마음을 놓치지는 마세요.']},
  pyeonin:{title:'혼자 깊어지며 방향을 찾는 해',keyword:'통찰',body:['2027년에는 생각이 깊어지고 혼자 있는 시간이 소중해져요. 새로운 공부나 전문 분야에 끌릴 수 있어요.','생각이 많아져 시작이 늦어지기 쉬워요. 작은 것부터 해 보면서 답을 찾아가면 좋아요.']},
  jeongin:{title:'든든한 도움이 들어오는 해',keyword:'도움',body:['2027년에는 나를 믿어 주고 도와주는 사람이 곁에 있어요. 공부, 자격, 문서 일에 특히 좋은 흐름이에요.','받기만 하면 나태해지기 쉬우니, 도움받은 만큼 움직여 보세요. 마음이 편안해지는 한 해가 될 거예요.']}
};
const YEAR_ZHI = {
  same:'올해 기운이 내 사주 바탕과 같아요. 익숙한 일이 반복되는 듯해도 그만큼 뿌리가 깊어져요.',
  liuhe:'올해 기운이 내 사주 바탕과 잘 맞물려요. 사람 사이의 인연이 부드럽게 이어지는 해예요.',
  sanhe:'올해 기운이 내 사주 바탕과 힘을 합쳐요. 함께하는 일에서 시너지가 나기 쉬워요.',
  chong:'올해 기운이 내 사주 바탕과 부딪혀요. 이사, 이직 같은 변화가 생기기 쉬운데, 미리 준비하면 오히려 좋은 전환점이 돼요.',
  xing:'올해 기운이 내 사주 바탕을 살짝 긁어요. 작은 마찰이 생겨도 크게 받아들이지 않는 게 좋아요.',
  hai:'올해 기운이 내 사주 바탕과 어긋나요. 가까운 사이의 말 한마디를 조금 더 챙겨 주세요.',
  yuanjin:'올해 기운이 내 사주 바탕과 미묘하게 엇갈려요. 서운한 일은 쌓아 두지 말고 그때그때 풀어 주세요.',
  none:'올해 기운은 내 사주 바탕과 크게 부딪히지 않아요. 내가 노력한 만큼 결과가 나오는 편안한 흐름이에요.'
};

const OPENING = [
  '새해 첫 편지예요. 차가운 공기만큼 마음을 또렷하게 정리하기 좋은 달이에요.',
  '입춘이 지나면 올해의 기운이 본격적으로 움직여요. 올해 하고 싶은 일을 슬슬 꺼내 볼까요?',
  '겨우내 움츠렸던 것들이 싹을 틔우는 달이에요. 새로 시작한 일에 물을 주는 마음으로 지내 보세요.',
  '꽃이 피는 만큼 바깥 약속도 늘어나는 달이에요. 어디에 시간을 쓸지 골라 보면 좋아요.',
  '날이 따뜻해지고 몸도 가벼워지는 달이에요. 미뤄 둔 일을 해치우기 좋아요.',
  '한 해의 절반이 다가와요. 지금까지 온 길을 한 번 돌아보기 좋은 달이에요.',
  '올해와 같은 기운이 가장 진해지는 달이에요. 올해의 주제가 또렷하게 드러나요.',
  '더위가 절정에 이르는 달이에요. 무리하기보다 힘을 나눠 쓰는 게 좋아요.',
  '바람이 선선해지면서 결과가 하나둘 보이는 달이에요. 무엇을 거둘지 살펴보세요.',
  '정리하고 다듬기 좋은 달이에요. 필요 없는 것을 덜어 내면 남은 것이 빛나요.',
  '한 해의 끝이 보이기 시작해요. 벌여 놓은 일을 차분히 마무리해 보세요.',
  '올해의 마지막 편지예요. 고마운 사람을 떠올리며 내년을 준비해 보세요.'
];
const MONTH_ZHI = {
  same:'이달은 내 사주 바탕과 같은 기운이 들어와서 내 고집과 습관이 강해지기 쉬워요.',
  liuhe:'이달은 내 사주 바탕과 잘 맞물리는 기운이 들어와 사람 사이가 부드러워져요.',
  sanhe:'이달은 내 사주 바탕과 손잡는 기운이 들어와 함께하는 일에 힘이 붙어요.',
  chong:'이달은 내 사주 바탕과 부딪히는 기운이 들어와요. 계획이 바뀌거나 이동할 일이 생길 수 있으니 일정에 여유를 두세요.',
  xing:'이달은 내 사주 바탕을 건드리는 기운이 들어와요. 사소한 일로 예민해지기 쉬우니 서류와 약속을 꼼꼼히 챙기세요.',
  hai:'이달은 내 사주 바탕과 어긋나는 기운이 들어와요. 가까운 사람과 오해가 생기면 빨리 푸는 게 좋아요.',
  yuanjin:'이달은 내 사주 바탕과 미묘하게 엇갈리는 기운이 들어와요. 괜한 서운함이 생겨도 하루 지나고 다시 생각해 보세요.',
  none:''
};
const WEAK_LINE = {
  목:'내 사주에 적은 목 기운이 들어오는 달이라, 새로운 시작에 힘이 붙어요.',
  화:'내 사주에 적은 화 기운이 들어오는 달이라, 표현력과 활기가 살아나요.',
  토:'내 사주에 적은 토 기운이 들어오는 달이라, 마음이 안정되고 중심이 잡혀요.',
  금:'내 사주에 적은 금 기운이 들어오는 달이라, 결단하고 정리하기 쉬워져요.',
  수:'내 사주에 적은 수 기운이 들어오는 달이라, 생각이 유연해지고 지혜가 생겨요.'
};

// 한 사람이 같은 십성을 두 번 만나는 달(1·11월, 2·12월)이 있어 문장을 두 벌씩 둔다.
const AREA = {
  bigyeon:{
    title:['함께할 사람이 보이는 달','내 페이스를 지키는 달'],
    love:['친구처럼 편한 사람에게 눈이 가요. 연인이 있다면 같이 할 취미를 만들어 보세요.','서로 고집을 세우기 쉬운 달이에요. 이기려 하기보다 먼저 들어 주면 금방 풀려요.'],
    money:['모임과 경조사로 나가는 돈이 늘어요. 이번 달 한도를 먼저 정해 두세요.','함께 돈을 쓰는 일은 정산을 분명히 하세요. 작은 금액일수록 바로 나누는 게 좋아요.'],
    work:['혼자 끙끙대던 일은 동료와 나눠 보세요. 같이 하면 속도가 붙어요.','남과 비교하면 힘이 빠져요. 내가 지난달보다 나아진 점 하나만 보세요.'],
    health:['에너지는 넘치는데 과하게 쓰기 쉬워요. 운동은 강도보다 꾸준함을 챙기세요.','승부욕에 무리하기 쉬운 달이에요. 어깨와 허리를 자주 풀어 주세요.'],
    tip:['함께할 사람 한 명에게 먼저 연락해 보세요.','이번 달은 내 계획표대로 움직여 보세요.']
  },
  geopjae:{
    title:['욕심과 기회가 함께 오는 달','내 것을 잘 지키는 달'],
    love:['끌리는 사람이 생기면 마음이 빠르게 커져요. 서두르지 말고 상대의 속도도 살펴보세요.','경쟁자가 신경 쓰이거나 질투가 나기 쉬워요. 솔직하게 말하는 편이 나아요.'],
    money:['충동 지출과 투자 욕심이 커지는 달이에요. 큰돈은 하루 지나고 결정하세요.','빌려주는 돈과 보증은 피하는 게 좋아요. 거절해도 관계는 무너지지 않아요.'],
    work:['추진력이 좋아 밀어붙이기 좋아요. 다만 공을 나누는 걸 잊지 마세요.','내 성과를 분명히 남겨 두세요. 메일이나 기록으로 확인해 두면 안심이에요.'],
    health:['몸을 쓰는 활동에 힘이 나지만 다치기도 쉬워요. 시작 전에 몸을 풀어 주세요.','잠이 줄기 쉬운 달이에요. 늦은 약속은 줄이고 수면 시간을 먼저 챙기세요.'],
    tip:['사고 싶은 것은 장바구니에 하루만 넣어 두세요.','돈 얘기가 나오면 바로 답하지 말고 시간을 달라고 하세요.']
  },
  siksin:{
    title:['즐거운 일이 결과가 되는 달','여유 속에 재능이 보이는 달'],
    love:['편하게 웃는 모습이 매력으로 보여요. 맛있는 걸 함께 먹는 자리에서 인연이 깊어져요.','꾸미지 않은 내 모습이 통하는 달이에요. 연인에게 작은 음식 선물을 해 보세요.'],
    money:['내 재주나 취미가 돈이 되는 길이 보여요. 작게라도 시작해 보세요.','먹고 즐기는 지출이 늘어요. 기분 좋게 쓰되 예산 안에서만 쓰세요.'],
    work:['잘하는 일에 집중하면 칭찬이 따라와요. 결과물을 남에게 보여 주세요.','아이디어가 잘 떠오르는 달이에요. 바로 메모해 두면 나중에 큰 도움이 돼요.'],
    health:['입맛이 살아나 체중이 늘기 쉬워요. 저녁 한 끼만 가볍게 먹어 보세요.','마음이 편해 쉬어 가기 좋은 달이에요. 산책 습관을 만들기 좋아요.'],
    tip:['좋아하는 일 하나를 사람들에게 보여 주세요.','이번 달 가장 즐거웠던 일을 적어 두세요.']
  },
  sanggwan:{
    title:['내 목소리를 내는 달','말을 고르면 빛나는 달'],
    love:['표현이 솔직해져서 매력이 커져요. 다만 농담이 지나치지 않게만 조심하세요.','서운함이 날카로운 말로 나가기 쉬워요. 하고 싶은 말은 한 번 고쳐서 전해 보세요.'],
    money:['기분 따라 쓰는 돈이 늘어요. 나를 꾸미는 지출은 한 가지만 고르세요.','창의적인 일로 돈 벌 기회가 보여요. 다만 계약 조건은 꼼꼼히 확인하세요.'],
    work:['새로운 제안을 꺼내기 좋은 달이에요. 불만보다 대안으로 말하면 통해요.','윗사람과 부딪히기 쉬워요. 맞는 말이라도 때와 장소를 골라 말하세요.'],
    health:['긴장이 목과 어깨로 오기 쉬워요. 말을 많이 한 날은 쉬는 시간을 챙기세요.','예민해지면 잠이 얕아져요. 잠들기 전 휴대폰을 일찍 내려놓아 보세요.'],
    tip:['하고 싶은 말을 글로 먼저 적어 보세요.','보내기 전에 메시지를 한 번만 다시 읽어 보세요.']
  },
  pyeonjae:{
    title:['기회를 만나러 나가는 달','크게 보고 작게 움직이는 달'],
    love:['새로운 사람을 만날 일이 많아져요. 모임에 빠지지 말고 나가 보세요.','활발한 만큼 가벼워 보일 수 있어요. 마음이 있는 사람에게는 분명하게 표현하세요.'],
    money:['뜻밖의 수입이나 돈 벌 기회가 보여요. 다만 나가는 돈도 커지니 금액부터 확인하세요.','투자 이야기가 솔깃하게 들려요. 정하기 전에 조건과 손해 볼 수 있는 금액부터 따져 보세요.'],
    work:['바깥 활동과 영업에 힘이 붙어요. 사람을 많이 만날수록 일이 풀려요.','일을 넓히기 좋지만 다 잡으려 하면 놓쳐요. 우선순위 세 개만 정하세요.'],
    health:['약속이 많아 체력이 빨리 닳아요. 일주일에 하루는 집에서 쉬세요.','이동이 많은 달이에요. 무리한 일정은 줄이고 안전에도 신경 쓰세요.'],
    tip:['평소 안 가던 모임에 한 번 나가 보세요.','큰 결정 전에 숫자를 표로 적어 보세요.']
  },
  jeongjae:{
    title:['돈과 생활이 안정되는 달','차곡차곡 쌓이는 달'],
    love:['믿음직한 모습이 호감을 사요. 진지한 만남이나 관계를 다지기 좋은 달이에요.','잔잔하지만 깊어지는 달이에요. 연인과 미래 이야기를 나눠 보세요.'],
    money:['고정 수입과 저축에 좋은 달이에요. 자동이체나 적금을 시작해 보세요.','새는 돈을 찾기 좋아요. 쓰지 않는 구독부터 정리해 보세요.'],
    work:['맡은 일을 꼼꼼히 끝내면 평가가 올라가요. 눈에 띄지 않아도 쌓이고 있어요.','마무리가 좋은 달이에요. 밀린 일을 끝내고 다음 계획을 세워 보세요.'],
    health:['생활 리듬이 잘 잡혀요. 식사와 잠 시간을 정해 두면 컨디션이 좋아져요.','앉아 있는 시간이 길어지기 쉬워요. 한 시간에 한 번은 일어나서 움직이세요.'],
    tip:['이번 달 목표 저축액을 하나 정해 보세요.','지난 석 달의 지출 내역을 한 번 살펴보세요.']
  },
  pyeongwan:{
    title:['부담을 넘어 강해지는 달','힘을 아껴 쓰는 달'],
    love:['카리스마 있는 사람에게 끌리기 쉬워요. 나를 존중하는지 먼저 살펴보세요.','일에 지쳐 예민해지기 쉬워요. 연인에게 힘들다고 먼저 말해 주세요.'],
    money:['예상 못 한 지출이 생길 수 있어요. 비상금을 조금 남겨 두세요.','과태료나 수리비 같은 돈이 나가기 쉬워요. 납부일과 계약일을 한 번 확인하세요.'],
    work:['어려운 일이 맡겨지지만 해내면 인정이 커요. 혼자 다 하려 하지 마세요.','압박이 큰 달이에요. 급한 일부터 줄 세우면 생각보다 할 만해져요.'],
    health:['스트레스가 몸으로 오기 쉬워요. 평소보다 일찍 쉬고 아프면 미루지 마세요.','긴장이 풀리지 않는 달이에요. 숨을 고르는 시간을 하루 10분만 만들어 보세요.'],
    tip:['도움이 필요한 일 하나를 먼저 부탁해 보세요.','이번 달은 약속 하나를 줄여 쉬는 시간을 만드세요.']
  },
  jeonggwan:{
    title:['인정받는 일이 생기는 달','내 자리가 단단해지는 달'],
    love:['진지하게 만날 사람이 보이는 달이에요. 소개팅이나 좋은 자리에 나가 보세요.','관계를 약속으로 다지기 좋아요. 중요한 이야기를 꺼내기 좋은 달이에요.'],
    money:['정해진 수입이 늘거나 좋은 조건을 만나기 쉬워요. 연봉이나 계약 이야기를 해 보세요.','문서와 계약 이야기가 순조롭기 쉬워요. 금액과 날짜는 꼼꼼히 확인하세요.'],
    work:['그동안의 노력을 윗사람이 알아봐요. 내 성과를 차분히 알려 보세요.','승진, 자격, 지원 같은 일에 좋은 달이에요. 미뤘던 지원서를 내 보세요.'],
    health:['규칙적인 생활이 잘 맞아요. 건강검진을 미뤄 왔다면 이번 달에 받아 보세요.','책임감에 어깨가 뭉치기 쉬워요. 퇴근 후에는 일을 내려놓는 연습을 하세요.'],
    tip:['내가 한 일을 정리해서 한 번 보여 주세요.','미뤄 둔 지원이나 신청을 이번 달에 끝내 보세요.']
  },
  pyeonin:{
    title:['혼자 생각이 깊어지는 달','새로운 공부에 끌리는 달'],
    love:['혼자 있고 싶어져 연락이 뜸해지기 쉬워요. 짧은 안부라도 먼저 보내 보세요.','생각이 많아 상대의 말을 곱씹게 돼요. 궁금하면 직접 물어보는 게 빨라요.'],
    money:['돈보다 배움에 쓰고 싶어져요. 나에게 투자하는 지출은 괜찮아요.','큰 수입보다 지키는 달이에요. 새로운 투자는 조금 더 공부한 뒤로 미루세요.'],
    work:['전문성을 쌓기 좋은 달이에요. 자료를 파고들면 남들이 못 본 걸 찾아요.','기획과 분석에 좋아요. 다만 혼자 오래 쥐고 있지 말고 중간에 공유하세요.'],
    health:['생각이 많아 잠들기 어려울 수 있어요. 낮에 햇볕을 쬐며 걸어 보세요.','끼니를 거르기 쉬운 달이에요. 소화가 잘되는 음식으로 챙겨 드세요.'],
    tip:['배우고 싶은 것 하나를 등록해 보세요.','고민을 적어 보고, 오늘 할 수 있는 일만 고르세요.']
  },
  jeongin:{
    title:['도움의 손길이 들어오는 달','마음이 편안해지는 달'],
    love:['나를 아껴 주는 사람의 마음이 보여요. 받은 만큼 고맙다고 표현해 주세요.','편안하게 기댈 수 있는 달이에요. 가족과 연인에게 시간을 내 보세요.'],
    money:['윗사람이나 가족의 도움, 좋은 정보가 들어와요. 문서로 하는 재테크가 잘 맞아요.','당장 큰돈보다 오래 갈 준비에 좋아요. 집이나 보험 서류를 정리해 보세요.'],
    work:['공부와 자격, 문서 일이 잘 풀려요. 선배에게 조언을 구하면 길이 보여요.','주변의 도움으로 일이 쉬워져요. 혼자 고민하지 말고 먼저 물어보세요.'],
    health:['마음이 안정돼 몸을 돌보기 좋은 달이에요. 다만 활동량이 줄지 않게 조금씩 움직이세요.','푹 쉬기 좋은 달이에요. 잠을 충분히 자면 컨디션이 크게 좋아져요.'],
    tip:['고마운 사람에게 안부를 전해 보세요.','이번 달에는 나를 위한 쉬는 날을 하루 잡아 보세요.']
  }
};

function letter(day, dayZhi, weak, index) {
  const [gan, zhi] = MONTHS[index], ss = shishen(day, gan), rel = zhiRelation(dayZhi, zhi), area = AREA[ss];
  const v = index === 10 || index === 11 ? 1 : (index === 0 || index === 1 ? 0 : (index % 2));
  const helped = !!weak && (ganWx(gan) === weak || ZHI_WX[zhi] === weak);
  const score = SS_SCORE[ss] + ZHI_SCORE[rel] + (helped ? 1 : 0);
  return {
    month: index + 1,
    seal: 'm' + String(index + 1).padStart(2, '0'),
    scene: SCENE[index],
    pillar: GAN_KR[gan] + ZHI_KR[zhi],
    ss: SS_NAME[ss],
    title: area.title[v],
    opening: OPENING[index] + ' ' + more.OPENING_MORE[index],
    note: [more.REPEAT_LINE[index] || more.PERSONA[day][ss], MONTH_ZHI[rel], helped ? WEAK_LINE[weak] : ''].filter(Boolean),
    love: area.love[v] + ' ' + more.MORE[ss].love[v],
    money: area.money[v] + ' ' + more.MORE[ss].money[v],
    work: area.work[v] + ' ' + more.MORE[ss].work[v],
    health: area.health[v] + ' ' + more.MORE[ss].health[v],
    tip: area.tip[v],
    good: more.FIT[ss].good[v],
    avoid: more.FIT[ss].avoid[v],
    mood: score >= 3 ? 'cheer' : score >= 1 ? 'smile' : score === 0 ? 'shy' : 'worry',
    score
  };
}

// 내 사주로 조합한 편지. 잘못된 입력이면 null.
function compose(input) {
  const {gan, zhi} = input || {};
  if (typeof gan !== 'string' || gan.length !== 1 || !GAN.includes(gan) || typeof zhi !== 'string' || !ZHI_KR[zhi]) return null;
  const weak = WX_ORDER.includes(input.weak) ? input.weak : '';
  const letters = MONTHS.map((_, i) => letter(gan, zhi, weak, i));
  const ranked = letters.slice().sort((a, b) => b.score - a.score || a.month - b.month);
  const yearSs = shishen(gan, YEAR.gan), yearRel = zhiRelation(zhi, YEAR.zhi), year = YEAR_TEXT[yearSs];
  return {
    free: {
      year: {ss: SS_NAME[yearSs], title: year.title, keyword: year.keyword, body: ['2027년은 정미년이에요. 따뜻한 불의 기운과 마른 흙의 기운이 한 해를 이끌어요. 이 기운이 ' + more.STEM_IMAGE[gan] + '처럼 태어난 당신에게는 ' + more.KEYWORD_WITH[yearSs] + ' 다가와요.', more.YEAR_PERSON[gan]].concat(year.body, YEAR_ZHI[yearRel]), dayGan: GAN_KR[gan] + ganWx(gan)},
      best: ranked.slice(0, 3).map(l => l.month).sort((a, b) => a - b),
      watch: ranked[ranked.length - 1].month,
      letter: letters[0],
      teasers: letters.slice(1).map(l => ({month: l.month, seal: l.seal, title: l.title}))
    },
    paid: {
      letters: letters.slice(1),
      yearAreas: more.YEAR_AREA[yearSs],
      ending: {
        best: ranked.slice(0, 3).sort((a, b) => a.month - b.month).map(l => ({month: l.month, title: l.title, why: l.month > 10 && ranked.slice(0, 3).some(o => o.month === l.month - 10) ? (l.month - 10) + '월과 같은 기운이 다시 들어와 좋은 흐름을 이어 가는 달이에요.' : more.BEST_WHY[shishen(gan, MONTHS[l.month - 1][0])]})),
        watch: (l => {
          const ss = shishen(gan, MONTHS[l.month - 1][0]), rel = zhiRelation(zhi, MONTHS[l.month - 1][1]);
          return {month: l.month, title: l.title, why: more.WATCH_WHY_REL[rel] || more.WATCH_WHY_SS[ss] || more.WATCH_WHY_DEFAULT};
        })(ranked[ranked.length - 1]),
        remember: more.REMEMBER[yearSs]
      }
    }
  };
}

module.exports = {concept, compose, shishen, zhiRelation, MONTHS, AREA, YEAR_TEXT};
