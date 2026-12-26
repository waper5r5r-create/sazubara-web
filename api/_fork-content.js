// 2027 갈림길: "둘 중 뭘 골라야 덜 후회할까". 4,900원.
// 2027년 세운 丁未와 달별 월건을 내 일간·일지에 대조해, 고민 여섯 개의 두 갈래를 서버에서 조합한다.
// 무료: 결정 성향 한 줄, 고른 고민의 두 갈래 첫 문장, 결론 내기 좋은 달 하나.
// 유료: 여섯 고민 모두 두 갈래의 얻는 것·치르는 것, 기운이 더 실리는 쪽과 이유, 질문, 언제까지,
//       그리고 태어난 날 아래 글자(일지)로 갈리는 지금 마음·두 갈래·확인할 것(_fork-branch.js).
// 결제 전에는 유료 문장이 응답에 실리지 않는다.
const { shishen, zhiRelation, MONTHS } = require('./_newyear-content');
const { branch } = require('./_fork-branch');

const concept = {
  id: 'b8cfda29-592e-473f-be61-cd75e5ffe536',
  title: '2027 갈림길',
  tagline: '둘 중 뭘 골라야 덜 후회할까',
  category: '신년운세',
  cover_img_url: '/assets/fork/cover-thumb.webp?v=2',
  active: true,
  price_krw: 4900
};

const GAN = '甲乙丙丁戊己庚辛壬癸';
const ZHI = '子丑寅卯辰巳午未申酉戌亥';
const YEAR = { gan: '丁', zhi: '未' };
const SS_NAME = { bigyeon: '비견', geopjae: '겁재', siksin: '식신', sanggwan: '상관', pyeonjae: '편재', jeongjae: '정재', pyeongwan: '편관', jeonggwan: '정관', pyeonin: '편인', jeongin: '정인' };
const GROUP = { bigyeon: 'peer', geopjae: 'peer', siksin: 'output', sanggwan: 'output', pyeonjae: 'wealth', jeongjae: 'wealth', pyeongwan: 'officer', jeonggwan: 'officer', pyeonin: 'resource', jeongin: 'resource' };
const ZHI_SCORE = { same: 1, liuhe: 2, sanhe: 2, chong: -2, xing: -1, hai: -1, yuanjin: -1, none: 0 };
// 올해 일지 관계가 움직이는 쪽(act)에 얹는 값: 부딪히면 바뀌기 쉽고, 맞물리면 머물기 쉽다.
const REL_LEAN = { chong: 1, xing: 0, hai: 0, yuanjin: 0, same: 0, liuhe: -1, sanhe: -1, none: 0 };

// 고민 여섯 개. act = 움직이는 쪽, hold = 지키는 쪽.
// lean: 그 해(또는 그 달)의 십성이 움직이는 쪽에 얼마나 힘을 싣는가 (-2~2).
const CONCERNS = [
  { id: 'quit', act: '나갈까', hold: '버틸까', label: '버틸까 / 나갈까',
    lean: { bigyeon: 1, geopjae: 2, siksin: 1, sanggwan: 2, pyeonjae: 1, jeongjae: -1, pyeongwan: 1, jeonggwan: -2, pyeonin: 0, jeongin: -1 } },
  { id: 'confess', act: '고백할까', hold: '기다릴까', label: '고백할까 / 기다릴까',
    lean: { bigyeon: 0, geopjae: 1, siksin: 2, sanggwan: 1, pyeonjae: 2, jeongjae: 1, pyeongwan: 0, jeonggwan: 1, pyeonin: -1, jeongin: -1 } },
  { id: 'breakup', act: '헤어질까', hold: '더 볼까', label: '헤어질까 / 더 볼까',
    lean: { bigyeon: 1, geopjae: 1, siksin: 0, sanggwan: 2, pyeonjae: -1, jeongjae: -1, pyeongwan: 1, jeonggwan: -1, pyeonin: 1, jeongin: -2 } },
  { id: 'start', act: '시작할까', hold: '미룰까', label: '시작할까 / 미룰까',
    lean: { bigyeon: 2, geopjae: 1, siksin: 2, sanggwan: 1, pyeonjae: 2, jeongjae: 0, pyeongwan: 0, jeonggwan: 0, pyeonin: 1, jeongin: -1 } },
  { id: 'spend', act: '쓸까', hold: '모을까', label: '쓸까 / 모을까',
    lean: { bigyeon: -1, geopjae: -2, siksin: 1, sanggwan: 0, pyeonjae: 1, jeongjae: -2, pyeongwan: -1, jeonggwan: 0, pyeonin: 1, jeongin: 1 } },
  { id: 'move', act: '떠날까', hold: '머물까', label: '떠날까 / 머물까',
    lean: { bigyeon: 1, geopjae: 1, siksin: 1, sanggwan: 1, pyeonjae: 2, jeongjae: -1, pyeongwan: 1, jeonggwan: -1, pyeonin: 1, jeongin: -2 } }
];

// 일간으로 본 결정 성향 (무료 한 줄)
const STYLE = {
  甲: '마음이 정해지면 곧게 밀고 나가는 편이에요. 대신 정하기 전까지 오래 서 있어요.',
  乙: '주변을 살피며 길을 고르는 편이에요. 남의 말이 많을수록 내 마음이 흐려져요.',
  丙: '느낌이 오면 빨리 정하는 편이에요. 정한 뒤에 이유를 찾을 때가 많아요.',
  丁: '겉으로는 조용해도 속으로 오래 따져 보는 편이에요. 한번 정하면 잘 안 바꿔요.',
  戊: '쉽게 흔들리지 않지만, 그만큼 움직이기까지 시간이 걸리는 편이에요.',
  己: '모두에게 괜찮은 답을 찾다가 정작 내 답은 미루는 편이에요.',
  庚: '맺고 끊는 게 분명한 편이에요. 다만 정한 뒤에 마음이 아픈 걸 늦게 알아요.',
  辛: '실수하지 않으려고 끝까지 재는 편이에요. 완벽한 때를 기다리다 놓칠 때가 있어요.',
  壬: '여러 길을 동시에 그려 보는 편이에요. 고를 게 많을수록 결정이 늦어져요.',
  癸: '마음속으로 이미 답을 알면서도 확인을 받고 싶어 하는 편이에요.'
};

// 고민 × 갈래 × 올해 기운 묶음: 얻는 것과 치르는 것. 첫 문장(gain[0])은 무료로 보인다.
const T = {
  quit: {
    act: {
      peer: { gain: ['내 이름으로 서는 경험을 얻어요.', '나와 비슷한 사람들 사이에서 내 몫을 다시 세울 수 있어요.'], cost: ['처음 몇 달은 기댈 곳이 줄어요.', '같은 자리를 노리는 사람이 많아 비교에 지칠 수 있어요.'] },
      output: { gain: ['참았던 말과 재주를 마음껏 꺼낼 수 있어요.', '새 자리에서 내 방식이 더 빨리 눈에 띄어요.'], cost: ['말이 앞서 관계에 금이 갈 수 있어요.', '자리를 옮기는 과정이 생각보다 길게 느껴져요.'] },
      wealth: { gain: ['일한 만큼 돌아오는 자리로 옮길 기회가 와요.', '숫자로 내 가치를 다시 매겨 볼 수 있어요.'], cost: ['당장의 돈 계산에 마음이 바빠져요.', '안정된 월급을 잠시 내려놓아야 할 수 있어요.'] },
      officer: { gain: ['나를 누르던 틀에서 벗어나 숨을 돌려요.', '더 큰 책임을 맡을 자리로 가는 문이 열려요.'], cost: ['새 자리의 규칙과 눈치에 다시 적응해야 해요.', '나간 이유를 여러 번 설명해야 할 수 있어요.'] },
      resource: { gain: ['배우고 싶던 것을 배울 시간을 얻어요.', '나에게 맞는 일이 무엇인지 다시 정리돼요.'], cost: ['준비 기간이 길어지면 마음이 조급해져요.', '수입이 줄어드는 달을 버틸 계획이 필요해요.'] }
    },
    hold: {
      peer: { gain: ['쌓아 둔 자리를 지키며 내 편을 늘릴 수 있어요.', '함께 버틴 사람들과 더 단단해져요.'], cost: ['비슷한 사람과 계속 비교되는 피로가 남아요.', '내 몫을 주장해야 할 순간이 자주 와요.'] },
      output: { gain: ['지금 자리에서 내 재주를 새로 보여 줄 판이 생겨요.', '익숙한 곳이라 시도에 드는 힘이 적어요.'], cost: ['하고 싶은 말을 삼키는 날이 늘어요.', '답답함이 쌓이면 엉뚱한 데서 터질 수 있어요.'] },
      wealth: { gain: ['안정된 수입 위에서 다음을 차분히 준비해요.', '쌓은 경력이 다음 조건을 이야기할 때 힘이 돼요.'], cost: ['더 나은 조건을 놓쳤다는 생각이 들 수 있어요.', '일은 늘고 보상은 그대로인 달이 있어요.'] },
      officer: { gain: ['버틴 만큼 인정과 자리가 따라와요.', '맡은 일을 끝까지 해낸 사람이라는 평이 남아요.'], cost: ['책임이 늘어 쉬는 시간이 줄어요.', '윗사람과의 긴장이 한동안 이어져요.'] },
      resource: { gain: ['일하면서 자격과 공부를 함께 챙길 수 있어요.', '도와주는 사람이 곁에 있어 덜 외로워요.'], cost: ['변화 없이 하루가 흘러가는 느낌이 들어요.', '준비만 하다 때를 넘길 수 있어요.'] }
    }
  },
  confess: {
    act: {
      peer: { gain: ['마음을 숨기느라 쓰던 힘을 내려놓아요.', '친구 같은 편안함에서 한 걸음 나아갈 수 있어요.'], cost: ['지금의 편한 사이가 잠시 어색해질 수 있어요.', '같은 사람을 마음에 둔 누군가와 부딪힐 수 있어요.'] },
      output: { gain: ['내 마음을 내 말로 전하는 경험을 얻어요.', '표현한 만큼 상대도 마음을 열기 쉬워져요.'], cost: ['말이 너무 많으면 부담으로 느껴질 수 있어요.', '답을 기다리는 동안 마음이 들뜨고 지쳐요.'] },
      wealth: { gain: ['애매한 사이를 분명한 관계로 바꿀 기회예요.', '함께하는 시간이 눈에 보이는 약속으로 이어져요.'], cost: ['조건을 따지는 마음이 끼어들 수 있어요.', '만남에 드는 시간과 돈이 늘어요.'] },
      officer: { gain: ['진지한 마음이라는 게 상대에게 전해져요.', '관계에 이름이 붙어 마음이 놓여요.'], cost: ['거절이 생각보다 무겁게 남을 수 있어요.', '주변 눈을 신경 쓰느라 말을 고르게 돼요.'] },
      resource: { gain: ['오래 품은 마음을 정리할 수 있어요.', '상대를 이해하려 애쓴 시간이 대화로 이어져요.'], cost: ['생각이 많아 타이밍을 놓칠 수 있어요.', '말한 뒤에 혼자 곱씹는 밤이 생겨요.'] }
    },
    hold: {
      peer: { gain: ['지금의 편한 사이를 지키며 상대를 더 알아가요.', '서두르지 않아 내 마음이 진짜인지 확인돼요.'], cost: ['다른 사람이 먼저 다가갈 수 있어요.', '친구로 굳어질까 마음이 쓰여요.'] },
      output: { gain: ['말 대신 행동으로 마음을 보여 줄 시간을 벌어요.', '상대의 반응을 보며 표현을 다듬을 수 있어요.'], cost: ['참은 마음이 엉뚱한 농담으로 새어 나와요.', '기다리는 동안 마음이 식을까 걱정돼요.'] },
      wealth: { gain: ['관계에 필요한 준비를 차분히 갖출 수 있어요.', '상대가 나와 맞는 사람인지 현실적으로 볼 수 있어요.'], cost: ['계산이 길어지면 마음이 메말라요.', '좋은 때를 숫자로만 고르다 놓칠 수 있어요.'] },
      officer: { gain: ['상대가 먼저 마음을 보여 줄 여지를 남겨요.', '내 체면과 마음을 함께 지킬 수 있어요.'], cost: ['기다림이 길어지면 스스로를 탓하게 돼요.', '분명한 답이 없어 마음이 무거워요.'] },
      resource: { gain: ['상대를 더 깊이 이해할 시간을 얻어요.', '마음이 정리되면 말이 훨씬 쉬워져요.'], cost: ['생각만 하다 한 해가 갈 수 있어요.', '혼자 키운 기대가 커질 수 있어요.'] }
    }
  },
  breakup: {
    act: {
      peer: { gain: ['나를 먼저 챙기는 연습을 해요.', '내 시간과 친구들을 다시 찾아요.'], cost: ['함께 아는 사람들 사이에서 어색함이 남아요.', '혼자라는 느낌이 생각보다 크게 와요.'] },
      output: { gain: ['참던 말을 끝내고 숨이 트여요.', '나다운 모습을 다시 꺼낼 수 있어요.'], cost: ['헤어지는 말이 날카로워질 수 있어요.', '끝낸 뒤에도 하지 못한 말이 남아요.'] },
      wealth: { gain: ['서로 얽힌 생활을 정리하고 내 계획을 세워요.', '내 돈과 시간을 다시 내 뜻대로 써요.'], cost: ['함께 쓰던 것들을 나누는 일이 번거로워요.', '생활이 바뀌는 비용이 들어요.'] },
      officer: { gain: ['나를 누르던 관계에서 벗어나요.', '내가 지킬 선이 어디인지 분명해져요.'], cost: ['주변의 말과 시선을 견뎌야 해요.', '책임을 다하지 못했다는 마음이 남을 수 있어요.'] },
      resource: { gain: ['나를 돌보는 시간을 되찾아요.', '이 관계에서 배운 것이 다음 만남의 기준이 돼요.'], cost: ['정든 마음이 쉽게 떨어지지 않아요.', '혼자 생각하는 시간이 길어져요.'] }
    },
    hold: {
      peer: { gain: ['서로 대등하게 말하는 사이로 다시 맞출 기회예요.', '함께 버틴 시간이 믿음으로 남아요.'], cost: ['누가 더 맞추는지 신경전이 이어질 수 있어요.', '같은 다툼이 되풀이될 수 있어요.'] },
      output: { gain: ['솔직한 대화로 관계를 새로 다듬을 수 있어요.', '서운한 점을 말로 풀 기회가 와요.'], cost: ['말이 거칠어지면 상처가 커져요.', '대화가 잔소리처럼 들릴 수 있어요.'] },
      wealth: { gain: ['함께 쌓은 생활을 지켜요.', '현실적인 계획을 같이 세우며 다시 가까워져요.'], cost: ['마음보다 조건 때문에 남는 건 아닌지 흔들려요.', '돈 문제로 다툼이 생길 수 있어요.'] },
      officer: { gain: ['서로에 대한 책임을 다시 확인해요.', '약속을 정해 지키면 관계가 단단해져요.'], cost: ['의무감만 남을까 두려울 수 있어요.', '참는 쪽이 한 사람으로 기울 수 있어요.'] },
      resource: { gain: ['상대를 이해할 시간을 더 가져요.', '서로 돌보는 마음이 다시 살아날 수 있어요.'], cost: ['결정을 미룬다는 답답함이 남아요.', '내가 너무 맞춰 주고 있지 않은지 살펴야 해요.'] }
    }
  },
  start: {
    act: {
      peer: { gain: ['내 힘으로 시작하는 자신감을 얻어요.', '함께할 동료가 생각보다 빨리 모여요.'], cost: ['비슷한 걸 하는 사람이 많아 차이를 보여야 해요.', '혼자 다 하려다 지칠 수 있어요.'] },
      output: { gain: ['머릿속에만 있던 걸 세상에 내놓아요.', '내가 만든 것에 반응이 오는 기쁨이 있어요.'], cost: ['처음 결과가 기대보다 작을 수 있어요.', '여러 가지를 벌이다 마무리가 늦어질 수 있어요.'] },
      wealth: { gain: ['돈이 되는 길을 직접 시험해 볼 수 있어요.', '작게 시작해도 숫자로 결과가 보여요.'], cost: ['처음에는 들어가는 돈이 먼저 나가요.', '수익을 서두르면 판단이 흐려져요.'] },
      officer: { gain: ['스스로 정한 일을 책임지는 경험을 얻어요.', '해낸 만큼 주변의 인정이 따라와요.'], cost: ['지켜야 할 규칙과 서류가 많아요.', '부담감에 잠을 설칠 수 있어요.'] },
      resource: { gain: ['배운 것을 써 보는 첫 무대가 생겨요.', '도와주는 사람의 조언이 큰 힘이 돼요.'], cost: ['준비가 덜 된 느낌이 계속 따라와요.', '배울 게 끝없이 보여 속도가 느려요.'] }
    },
    hold: {
      peer: { gain: ['같이 할 사람을 고를 시간을 벌어요.', '나만의 차이를 더 다듬을 수 있어요.'], cost: ['비슷한 걸 남이 먼저 시작할 수 있어요.', '기다리는 동안 의욕이 식을 수 있어요.'] },
      output: { gain: ['아이디어를 더 다듬어 완성도를 높여요.', '시작하기 전에 비용과 준비 상태를 한 번 더 살필 수 있어요.'], cost: ['하고 싶은 마음이 답답함으로 바뀌어요.', '생각만 늘고 손은 안 갈 수 있어요.'] },
      wealth: { gain: ['돈을 모으며 탄탄하게 준비해요.', '숫자를 따져 볼 시간을 얻어요.'], cost: ['좋은 기회가 지나갈 수 있어요.', '계산만 하다 시작할 이유를 잃을 수 있어요.'] },
      officer: { gain: ['지금 맡은 일을 마무리하고 깔끔하게 시작할 수 있어요.', '필요한 자격과 허락을 먼저 갖춰요.'], cost: ['남의 허락을 기다리느라 늦어질 수 있어요.', '책임이 겁나 미루는 건 아닌지 살펴야 해요.'] },
      resource: { gain: ['충분히 배우고 시작해 실수를 줄여요.', '나를 도와줄 사람을 먼저 찾을 수 있어요.'], cost: ['준비가 끝나지 않는 느낌이 이어져요.', '때가 지나 처음 마음이 흐려질 수 있어요.'] }
    }
  },
  spend: {
    act: {
      peer: { gain: ['함께하는 자리에 쓰며 사람을 얻어요.', '내 몫을 당당히 챙기는 경험이 돼요.'], cost: ['남과 비교해 더 쓰게 될 수 있어요.', '빌려주거나 나눠 낸 돈이 돌아오지 않을 수 있어요.'] },
      output: { gain: ['나를 키우는 데 쓴 돈이 재주로 돌아와요.', '좋아하는 일에 쓰며 기운이 살아나요.'], cost: ['기분 따라 쓰는 돈이 늘어요.', '작은 지출이 모여 크게 느껴져요.'] },
      wealth: { gain: ['쓴 만큼 나에게 남는 곳을 골라 써 볼 수 있어요.', '큰 물건을 살 때 좋은 조건을 만날 수 있어요.'], cost: ['한 번에 크게 나가 마음이 불안할 수 있어요.', '욕심을 내면 계획보다 커져요.'] },
      officer: { gain: ['필요한 자격과 장비에 쓰면 일에 힘이 붙어요.', '체면을 지킬 자리에 제대로 쓸 수 있어요.'], cost: ['보여 주기 위한 지출이 생겨요.', '갚아야 할 돈이 늘면 부담이 커져요.'] },
      resource: { gain: ['배움과 건강에 쓴 돈이 오래 남아요.', '집이나 문서에 쓰는 돈이 안정감을 줘요.'], cost: ['당장 눈에 보이는 결과가 늦어요.', '쓸지 말지 오래 고민하느라 지쳐요.'] }
    },
    hold: {
      peer: { gain: ['남과 비교하는 지출을 줄여 통장이 단단해져요.', '모은 돈이 내 힘이 돼요.'], cost: ['모임에서 빠지는 날이 늘 수 있어요.', '아끼는 모습이 인색해 보일까 신경 쓰여요.'] },
      output: { gain: ['쓰고 싶은 마음을 다스리는 힘이 생겨요.', '모은 돈으로 나중에 크게 시도할 수 있어요.'], cost: ['좋아하는 걸 참느라 기운이 빠져요.', '참은 만큼 한 번에 터질 수 있어요.'] },
      wealth: { gain: ['목표한 금액에 얼마나 가까워졌는지 눈으로 확인해요.', '불안한 때를 버틸 여유가 생겨요.'], cost: ['돈이 들어올 기회를 지나칠 수 있어요.', '아끼는 데만 마음이 가 피곤해져요.'] },
      officer: { gain: ['빚과 고정비를 정리해 마음이 가벼워져요.', '계획대로 지키는 습관이 남아요.'], cost: ['꼭 필요한 데까지 아끼다 손해를 볼 수 있어요.', '규칙이 너무 빡빡하면 오래 못 가요.'] },
      resource: { gain: ['미래를 위한 준비금을 차근차근 마련해요.', '돈 공부를 하며 다음 선택을 준비해요.'], cost: ['나를 돌보는 데 쓰는 돈까지 줄일 수 있어요.', '준비만 하다 쓸 때를 놓칠 수 있어요.'] }
    }
  },
  move: {
    act: {
      peer: { gain: ['새 곳에서 내 자리를 처음부터 만들 수 있어요.', '나와 맞는 사람들을 새로 만나요.'], cost: ['익숙한 사람들과 멀어지는 쓸쓸함이 있어요.', '처음 몇 달은 혼자 해결할 일이 많아요.'] },
      output: { gain: ['새 환경이 새로운 생각을 불러와요.', '내가 원하는 생활을 그려 볼 수 있어요.'], cost: ['적응하는 데 생각보다 힘이 들어요.', '들뜬 마음에 준비를 건너뛸 수 있어요.'] },
      wealth: { gain: ['일과 생활비 조건을 새로 견주어 볼 수 있어요.', '생활비 구조를 새로 짤 기회예요.'], cost: ['옮기는 데 드는 돈이 커요.', '집과 계약 문제로 신경 쓸 일이 많아요.'] },
      officer: { gain: ['나를 누르던 환경에서 벗어나요.', '새 자리에서 더 큰 역할을 맡을 수 있어요.'], cost: ['새 곳의 규칙에 다시 맞춰야 해요.', '떠나는 이유를 주변에 설명해야 해요.'] },
      resource: { gain: ['배우고 싶던 곳, 쉬고 싶던 곳으로 갈 수 있어요.', '나를 돌볼 여유가 생겨요.'], cost: ['돕던 사람들과 거리가 생겨요.', '돌아올 길을 자꾸 떠올리게 돼요.'] }
    },
    hold: {
      peer: { gain: ['곁에 있는 사람들과 더 가까워져요.', '익숙한 곳에서 내 자리를 넓혀요.'], cost: ['떠난 사람들 소식에 마음이 흔들려요.', '같은 자리에서 비교가 이어져요.'] },
      output: { gain: ['익숙한 곳을 새롭게 꾸밀 힘이 생겨요.', '여기서 해 보고 싶은 걸 먼저 해 봐요.'], cost: ['떠나고 싶은 마음이 문득문득 올라와요.', '답답함을 풀 데가 필요해요.'] },
      wealth: { gain: ['옮기는 비용을 아껴 다른 곳에 써요.', '지금 계약과 생활을 유리하게 다시 맞출 수 있어요.'], cost: ['더 좋은 조건을 놓쳤다는 생각이 들 수 있어요.', '오르는 비용을 감당해야 할 수 있어요.'] },
      officer: { gain: ['맡은 자리를 지켜 믿음을 얻어요.', '버틴 시간이 경력과 평판으로 남아요.'], cost: ['내 뜻보다 의무로 머무는 느낌이 들 수 있어요.', '변화를 미룬 대가가 나중에 올 수 있어요.'] },
      resource: { gain: ['가족과 도와주는 사람 곁에서 안정돼요.', '익숙한 곳에서 준비를 단단히 해요.'], cost: ['편안함에 머물다 기회를 지나칠 수 있어요.', '새로운 자극이 줄어 지루해져요.'] }
    }
  }
};

// 기운이 더 실리는 쪽의 이유: 올해 천간 丁이 내 일간에게 어떤 십성인가
const WHY_SS = {
  bigyeon: '2027년의 丁(정)은 나와 같은 기운이라, 내 뜻대로 정하려는 힘이 커져요.',
  geopjae: '2027년의 丁(정)은 나와 겨루는 기운이라, 마음이 쉽게 가만있지 않아요.',
  siksin: '2027년의 丁(정)은 내가 만들어 내는 기운이라, 생각을 행동으로 옮기기 쉬워요.',
  sanggwan: '2027년의 丁(정)은 틀을 깨는 기운이라, 참아 온 것을 그대로 두기 어려워요.',
  pyeonjae: '2027년의 丁(정)은 기회를 잡는 기운이라, 눈앞의 선택지가 넓어 보여요.',
  jeongjae: '2027년의 丁(정)은 차곡차곡 쌓는 기운이라, 손에 쥔 것을 꼼꼼히 따지게 돼요.',
  pyeongwan: '2027년의 丁(정)은 나를 시험하는 기운이라, 부담스러운 일과 마주하기 쉬워요.',
  jeonggwan: '2027년의 丁(정)은 자리와 인정의 기운이라, 책임과 약속을 무겁게 여기게 돼요.',
  pyeonin: '2027년의 丁(정)은 새로 배우는 기운이라, 다른 길도 한 번쯤 살펴보고 싶어져요.',
  jeongin: '2027년의 丁(정)은 나를 돕는 기운이라, 곁에 있는 것들이 더 소중하게 느껴져요.'
};
const WHY_REL = {
  chong: '2027년의 未(미)가 내가 태어난 날 글자와 부딪혀요. 그대로 있으려 해도 바뀌는 일이 생기기 쉬운 해예요.',
  xing: '2027년의 未(미)가 내가 태어난 날 글자와 서로 긁어요. 어느 쪽을 골라도 작은 마찰은 각오하는 게 좋아요.',
  hai: '2027년의 未(미)가 내가 태어난 날 글자와 살짝 엇갈려요. 남의 말보다 내 마음을 기준으로 삼으세요.',
  yuanjin: '2027년의 未(미)가 내가 태어난 날 글자와 서먹해요. 서운함 때문에 내리는 결정은 한 번 더 미뤄 보세요.',
  same: '2027년의 未(미)가 내가 태어난 날 글자와 같아요. 내가 원래 원하던 쪽이 답에 가까워요.',
  liuhe: '2027년의 未(미)가 내가 태어난 날 글자와 손을 잡아요. 지금 곁에 있는 것과 더 잘 맞물리는 해예요.',
  sanhe: '2027년의 未(미)가 내가 태어난 날 글자와 한 팀이 돼요. 함께하는 사람들과 맞춰 가는 쪽이 편안해요.',
  none: '2027년의 未(미)는 내가 태어난 날 글자와 크게 부딪히지 않아요. 결정은 오롯이 내 몫이에요.'
};

// 정하기 전에 스스로 물어볼 질문
const QUESTIONS = {
  quit: ['지금 힘든 게 일 때문인가요, 사람 때문인가요?', '나간다면 가장 먼저 하고 싶은 일은 무엇인가요?', '1년 뒤 이 자리에 그대로 있다면 어떤 기분일까요?'],
  confess: ['상대가 거절해도 지금 사이를 지킬 수 있을까요?', '내가 바라는 건 관계일까요, 내 마음을 알리는 걸까요?', '말하지 않고 한 해가 지나면 후회할까요?'],
  breakup: ['이 사람과 있을 때 나는 나답나요?', '같은 문제로 몇 번째 다투고 있나요?', '헤어진다면 가장 그리울 것과 가장 홀가분할 것은 무엇인가요?'],
  start: ['처음 석 달 동안 버틸 돈과 시간이 있나요?', '작게 시험해 볼 방법은 없을까요?', '시작하지 않으면 1년 뒤 무엇이 아쉬울까요?'],
  spend: ['이 돈이 1년 뒤에도 나에게 남아 있을까요?', '쓰고 싶은 마음이 피로 때문은 아닌가요?', '모은 돈으로 꼭 하고 싶은 일이 있나요?'],
  move: ['떠나고 싶은 게 장소인가요, 지금의 나인가요?', '옮긴 곳에서 첫 달을 어떻게 보낼지 그려지나요?', '여기 남는다면 무엇을 바꿔 보고 싶나요?']
};

// 무료 첫 줄. 어느 쪽이 이기는지 드러내지 않는다(그건 유료).
const OPENING = '2027년의 {name}님에게는 어느 쪽을 골라도 얻는 것과 치르는 것이 함께 있어요.';

// '…는 쪽' 꼴
const DOING = { quit: ['나가는', '버티는'], confess: ['고백하는', '기다리는'], breakup: ['헤어지는', '더 지켜보는'], start: ['시작하는', '미루는'], spend: ['쓰는', '모으는'], move: ['떠나는', '머무는'] };

const pickSide = (score, gan) => (score > 0 ? 'act' : score < 0 ? 'hold' : (GAN.indexOf(gan) % 2 === 0 ? 'act' : 'hold'));

// 고를 수 있는 첫 달: 기준 날짜(한국 시각)가 든 달의 다음 달부터. 2027년 전이면 1월부터, 남은 달이 없으면 13.
function firstMonth(date) {
  const k = new Date(date.getTime() + 9 * 3600000), y = k.getUTCFullYear();
  return y < 2027 ? 1 : y > 2027 ? 13 : k.getUTCMonth() + 2;
}

// 결론 내기 좋은 달: 그 달의 십성이 이긴 쪽에 힘을 싣고, 그 달 지지가 내 일지와 잘 맞는 달.
// 그 달 십성이 이긴 쪽을 미는 달을 먼저 고르고, 그 안에서 지지가 잘 맞는 달. 미는 달이 없으면 지지만 본다(문구도 중립).
function decideMonth(c, side, gan, zhi, from) {
  const sign = side === 'act' ? 1 : -1;
  let best = null;
  MONTHS.forEach(([mg, mz], i) => {
    if (i + 1 < from) return;
    const dir = sign * c.lean[shishen(gan, mg)], rel = ZHI_SCORE[zhiRelation(zhi, mz)];
    const key = [dir > 0 ? 1 : 0, dir + rel];
    if (!best || key[0] > best.key[0] || (key[0] === best.key[0] && key[1] > best.key[1])) best = { month: i + 1, key, push: dir > 0 };
  });
  return best;
}

// 두 이유 중 하나가 반대쪽을 가리키면 결론 앞에 그 사실을 먼저 말한다(이유와 결론이 따로 놀지 않게).
function against(c, side, yearSs, yearRel) {
  const sign = side === 'act' ? 1 : -1;
  if (REL_LEAN[yearRel] * sign < 0) return '2027년의 未(미) 기운은 다른 쪽으로 이끌지만, ';
  if (c.lean[yearSs] * sign < 0) return '2027년의 丁(정) 기운은 다른 쪽을 가리키지만, ';
  return '';
}

function chapter(c, gan, zhi, yearSs, yearRel, from) {
  const group = GROUP[yearSs];
  const score = c.lean[yearSs] + REL_LEAN[yearRel];
  const side = pickSide(score, gan);
  const m = decideMonth(c, side, gan, zhi, from), month = m && m.month;
  const doing = DOING[c.id][side === 'act' ? 0 : 1];
  // 모듈 상수를 그대로 내보내지 않는다(받은 쪽이 고쳐도 다음 사람 결과가 바뀌지 않게)
  const card = s => ({ side: s, label: c[s], gain: T[c.id][s][group].gain.slice(), cost: T[c.id][s][group].cost.slice() });
  return {
    id: c.id, label: c.label,
    a: card('act'), b: card('hold'),
    lean: { side, label: c[side], why: [WHY_SS[yearSs], WHY_REL[yearRel], against(c, side, yearSs, yearRel) + '두 기운을 함께 보면 2027년에는 ' + doing + ' 쪽에 기운이 조금 더 실려요.'] },
    questions: QUESTIONS[c.id].slice(),
    branch: branch(c.id, group, zhi),
    by: m && { month, text: month + '월까지 정해 보세요. ' + (m.push ? '이달은 ' + doing + ' 쪽에 기운이 실리는 달이에요.' : '이달은 두 쪽을 차분히 견주어 보기 좋은 달이에요.') }
  };
}

// from: 고를 수 있는 첫 달(firstMonth). 남은 달이 없으면 by와 month가 null이다.
// 내 사주로 조합한 갈림길. 잘못된 입력이면 null. concern이 없으면 첫 고민(quit)을 무료로 보여 준다.
function compose(input) {
  const { gan, zhi } = input || {};
  if (typeof gan !== 'string' || gan.length !== 1 || !GAN.includes(gan) || typeof zhi !== 'string' || zhi.length !== 1 || !ZHI.includes(zhi) || GAN.indexOf(gan) % 2 !== ZHI.indexOf(zhi) % 2) return null;
  const pick = CONCERNS.find(c => c.id === input.concern) || CONCERNS[0];
  const yearSs = shishen(gan, YEAR.gan), yearRel = zhiRelation(zhi, YEAR.zhi);
  const from = input.from || 1;
  const chapters = CONCERNS.map(c => chapter(c, gan, zhi, yearSs, yearRel, from));
  const mine = chapters.find(ch => ch.id === pick.id);
  return {
    free: {
      concern: pick.id,
      concerns: CONCERNS.map(c => ({ id: c.id, label: c.label })),
      opening: OPENING,
      style: STYLE[gan],
      a: { label: mine.a.label, first: mine.a.gain[0] },
      b: { label: mine.b.label, first: mine.b.gain[0] },
      month: mine.by && mine.by.month,
      ss: SS_NAME[yearSs]
    },
    paid: { first: pick.id, chapters: [mine].concat(chapters.filter(ch => ch !== mine)) }
  };
}

// 화면에 보낼 유료 본문. 새 문장과 뜻이 겹치는 기존 문장은 여기서 빼고,
// 여섯 고민에 똑같은 2027년 설명 두 줄은 year로 한 번만 보낸다.
function deliver(paid) {
  const keep = (list, skip) => list.filter((_, i) => !skip.includes(i));
  return {
    first: paid.first,
    year: paid.chapters[0].lean.why.slice(0, 2),
    chapters: paid.chapters.map(ch => {
      const { skip, ...branch } = ch.branch, side = s => ({ ...s, gain: keep(s.gain, skip[s.side].gain), cost: keep(s.cost, skip[s.side].cost) });
      return { ...ch, a: side(ch.a), b: side(ch.b), lean: { ...ch.lean, why: ch.lean.why.slice(2) }, questions: keep(ch.questions, skip.questions), branch };
    })
  };
}

module.exports = { concept, compose, deliver, firstMonth, CONCERNS, T, STYLE, QUESTIONS, WHY_SS, WHY_REL, OPENING };
