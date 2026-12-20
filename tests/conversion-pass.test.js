// 별첩사주 버그 4건 수정과 전환(가치 블록·잠금 미리보기·개인화 입력) 개선이 실제 화면 코드에 들어갔는지 확인한다.
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const read=(p)=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const html=read('index.html');
const ysCss=read('assets/yeonseo/yeonseo.css');

/* 화면 코드는 닫히는 즉시 실행 함수 안에 있어서, 마지막 줄을 바꿔 필요한 함수만 꺼낸다. */
let source=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
source=source.replace(/\}\)\(\);\s*$/,'globalThis.convTest={daeunChapterHtml,offerFactsHtml,lockPeekHtml,peekItems,hubFactsHtml,focusLeadHtml,focusFirst,bridgeHtml,bridgeCta,stageOfferHtml,CONTENTS,DEEP_TOC,STATE,esc};})();');
const sandbox={document:{readyState:'loading',addEventListener(){}},window:{},localStorage:{getItem(){return null;},setItem(){}},console,setTimeout(){},clearTimeout(){},URLSearchParams,URL,Date,Math,Intl,navigator:{},location:{search:''}};
vm.createContext(sandbox);
vm.runInContext(source,sandbox);
const api=sandbox.convTest;

const zIndex=(sel)=>{const re=new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\{[^}]*z-index:\\s*(-?\\d+)','g');const all=[...ysCss.matchAll(re)];return all.length?Number(all[all.length-1][1]):null;};

test('bug 1: the back button sits above the full-screen effect layer, so it can be tapped',()=>{
  const layer=zIndex('.ys-layer'),top=zIndex('.ys-top');
  assert.equal(layer,5,'연출 레이어는 z-index 5');
  assert.ok(top!=null&&top>layer,'상단 바가 연출 레이어보다 위에 있어야 한다');
  assert.match(ysCss,/\.ys-fx-title\{/,'표지 레이어(.ys-fx-title)는 그대로 둔다');
});

test('bug 2: the 2027 new year paywall states the refund limit like every other product',()=>{
  const at=html.indexOf('data-ny-buy');
  assert.ok(at>0);
  const block=html.slice(at,at+700);
  assert.match(block,/ny-price-note">[\s\S]*?<\/p>/);
  assert.match(block,/환불이 제한돼요\(오류·중복 결제 제외\)/, '신년운세 결제 화면에도 환불 제한 고지를 넣는다');
  for(const key of ['data-ian-buy','data-stage=','unlock-btn']){
    const i=html.indexOf(key);
    assert.ok(i>0,key);
  }
  /* 모든 유료 결제 화면이 같은 문구를 쓴다 */
  const refund=(html.match(/결제가 끝나면 환불이 제한돼요\(오류·중복 결제 제외\)/g)||[]).length;
  assert.ok(refund>=6,'결제 화면마다 환불 고지: '+refund);
});

test('bug 3: the calendar sentence has room under the blue progress bar',()=>{
  const m=ysCss.match(/\.ys-cal-first\{[^}]*margin:\s*([^;]+);/);
  assert.ok(m,'.ys-cal-first 규칙이 있다');
  const top=Number(String(m[1]).trim().split(/\s+/)[0].replace('px',''));
  assert.ok(top>=10,'진행 바와 문장 사이에 최소 10px');
});

test('bug 4: the ten-year strip never repeats the same label back to back',()=>{
  const row=(age,gz,ss,current)=>({startAge:age,endAge:age+9,ganKr:gz.slice(0,1),zhiKr:gz.slice(1),ss,current:!!current});
  /* 지금 10년과 다음 10년이 같은 묶음(재성)인 사주: 예전에는 '결실을 거두는 10년'이 제목과 다음 줄에 연달아 나왔다 */
  const result={daeun:[row(7,'임오','식신'),row(17,'계미','식신'),row(27,'갑신','편재',true),row(37,'을유','정재'),row(47,'병술','편관')]};
  const out=api.daeunChapterHtml(result);
  assert.ok(out.includes('결실을 거두는 10년'),'지금 10년 라벨은 제목에 한 번');
  assert.equal((out.match(/결실을 거두는 10년/g)||[]).length,1,'같은 라벨을 두 번 쓰지 않는다');
  assert.ok(out.includes('흐름이 이어져요'),'같은 흐름이면 그렇게 말한다');
  assert.ok(out.includes('↳ 결실'),'이어진 10년 칩에는 이어짐 표시');
  /* 서로 다른 묶음이면 예전 문장 그대로 */
  const other={daeun:[row(7,'임오','비견',true),row(17,'계미','식신')]};
  const out2=api.daeunChapterHtml(other);
  assert.ok(out2.includes('내 것을 만드는 10년이 시작돼요'));
  assert.ok(!out2.includes('↳'));
});

test('value block: every paid paywall shows the same 분량·구성 chips right above the buy button',()=>{
  const facts=api.offerFactsHtml([['18개 항목','심층 풀이'],['1년','다시 보기']]);
  assert.match(facts,/^<ul class="offer-facts"[^>]*>/);
  assert.equal((facts.match(/<li>/g)||[]).length,2);
  assert.equal(api.offerFactsHtml([]),'','빈 목록은 아무것도 그리지 않는다');
  assert.equal(api.offerFactsHtml(null),'');

  /* 7,900원 주제 사주 4종 + 이야기 게이트 */
  assert.ok(html.includes("var OFFER_FACTS_LIST=[['약 2만 자','내 사주로 쓴 글'],['18개 항목','심층 풀이'],['1년','다시 보기']]"));
  assert.ok((html.match(/\+OFFER_FACTS\+/g)||[]).length>=5,'주제 사주·이야기 게이트 결제부에 같은 블록');
  /* 이안·신년운세·시우·연여·990원·2,900원 결제부 */
  assert.match(html,/offerFactsHtml\(\[\['5장','남은 이야기'\]/);
  assert.match(html,/offerFactsHtml\(\[\['11통','남은 편지'\]/);
  assert.ok(html.includes("[['4개 운','돈·연애·건강·사람']"),'오늘의 운세 프리미엄');
  assert.ok(html.includes("[['3가지','속마음·가까운 날·결혼']"),'궁합 깊이 보기');
  assert.match(read('assets/siwoo/siwoo.js'),/class="jt-facts"/);
  assert.match(read('assets/yeonseo/yeonseo.js'),/class="ys-facts"/);
  assert.match(read('assets/yeonseo/yeonseo.css'),/\.ys-facts\{/);
  assert.match(read('assets/siwoo/siwoo.css'),/\.jt-facts\{/);

  /* 가격 상한: 9,900원을 넘는 상품·패키지를 만들지 않는다 */
  for(const m of html.matchAll(/price_krw:(\d+)/g))assert.ok(Number(m[1])<=9900,'가격 상한 9,900원: '+m[1]);
  for(const m of html.matchAll(/([\d,]+)원/g))assert.ok(Number(m[1].replace(/,/g,''))<=9900||Number(m[1].replace(/,/g,''))>=10000,'표시 가격 확인: '+m[1]);
});

test('lock peek: each free topic ends with a teaser, one blurred line, the remaining count and the real price',()=>{
  const love=api.CONTENTS.filter(c=>c.kind==='love')[0];
  const peek=api.lockPeekHtml(love);
  assert.ok(peek.includes('class="lock-peek"'));
  assert.ok(peek.includes('class="lp-blur"'),'가려 둔 줄');
  assert.ok(peek.includes('18개 항목 중 3개만 열려 있어요'),'남은 항목 수를 정확히');
  assert.equal((peek.match(/<li/g)||[]).length,4,'소개 3줄 + 가린 1줄');
  for(const t of love.intro.slice(0,3))assert.ok(peek.includes(t),t);
  assert.ok(api.lockPeekHtml(api.CONTENTS.filter(c=>c.kind==='pocha')[0]).includes('18개 항목'));
  assert.ok(api.lockPeekHtml(api.CONTENTS.filter(c=>c.kind==='marriage')[0]).includes('18개 항목'));
  /* 다리 버튼 문구에 무엇이 얼마에 열리는지 함께 적는다 */
  assert.equal(api.bridgeCta(love),'앞부분 무료로 읽고, 18개 항목 전체 열기 · 7,900원');
  const bridge=api.bridgeHtml('연애 사주','언제, 어떤 사람과 이어질지 궁금하다면');
  assert.ok(bridge.indexOf('lock-peek')<bridge.indexOf('saju-bridge'),'미리보기가 버튼 위에');
  assert.match(ysCss,/filter:blur\(4px\)|\.lp-blur span\{[^}]*filter:blur\(4px\)/);
  assert.match(html,/\.lock-peek \.lp-blur span\{[^}]*filter:blur\(4px\)/);
});

test('personal input: two optional questions ride along with the birth flow and reach the result',()=>{
  /* 입력 흐름: 마지막 장 앞에 선택형 질문 2개, 고르지 않아도 넘어간다 */
  const flow=html.slice(html.indexOf('function openBirthFlow('),html.indexOf('function closeBirthFlow('));
  assert.match(flow,/data-bf="focus"[^>]*aria-label="지금 가장 궁금한 것"/);
  assert.match(flow,/data-bf="relation"[^>]*aria-label="연애 상태"/);
  for(const w of ['연애','일','돈','결혼'])assert.ok(flow.includes('data-val="'+w+'"'),w);
  for(const w of ['혼자','썸','연애 중','정리 중'])assert.ok(flow.includes('data-val="'+w+'"'),w);
  assert.match(flow,/data-bf-ask-skip/,'건너뛰기');
  assert.match(flow,/var ASK_PAGE=4, FINAL_PAGE=5/);
  assert.match(flow,/data-page="5"/);
  assert.match(flow,/\$\('#f-focus'\)\.value=S\.focus/);
  assert.match(flow,/STATE\.focus=S\.focus/);
  /* 폼 → 결과: 숨은 칸을 읽어 결과에만 쓴다(사주 계산·서버 저장 옵션은 그대로) */
  assert.match(html,/<input type="hidden" id="f-focus"/);
  assert.match(html,/<input type="hidden" id="f-relation"/);
  assert.match(html,/STATE\.focus=\(\$\('#f-focus'\)/);
  assert.ok(!/focus:/.test(html.slice(html.indexOf('var opts = {'),html.indexOf('var result = computeSaju(opts);'))),'사주 옵션에는 싣지 않는다');

  /* 결과 첫 문단과 추천 순서 */
  api.STATE.focus='연애';api.STATE.relation='썸';
  const lead=api.focusLeadHtml({});
  assert.match(lead,/지금 가장 궁금한 건 연애/);
  assert.match(lead,/<b>썸<\/b> 상태로 읽었어요/);
  api.STATE.relation='비공개';
  assert.ok(!api.focusLeadHtml({}).includes('상태로 읽었어요'),'말하지 않기로 한 연애 상태는 쓰지 않는다');
  api.STATE.focus='';api.STATE.relation='';
  assert.equal(api.focusLeadHtml({}),'','고르지 않았으면 아무것도 그리지 않는다');
  api.STATE.focus='돈';
  const list=[{id:'운명의-사람은-언제-올까-fyq1z'},{id:'타고난-재물복은-얼마나-될까-k7dxw'}];
  assert.equal(api.focusFirst(list)[0].id,'타고난-재물복은-얼마나-될까-k7dxw','고른 주제 상품을 앞에');
  api.STATE.focus='';
  assert.deepEqual(api.focusFirst(list),list,'고르지 않았으면 순서 그대로');
});

test('content hub: cards carry a 분량·구성 tag and the chosen topic comes first',()=>{
  const card=api.hubFactsHtml({id:'운명의-사람은-언제-올까-fyq1z'});
  assert.match(card,/class="rc-facts"/);
  assert.ok(card.includes('18개 항목'));
  assert.ok(api.hubFactsHtml({id:'20271201-7a3e-4f1b-9c62-5d8e0b4a1f73'}).includes('장부 7장'));
  assert.ok(api.hubFactsHtml({id:'20270101-7a3e-4c1d-9b52-6d0e8f4a1c27'}).includes('편지 12통'));
  assert.match(html,/\.rc-facts\{/);
  assert.match(html,/function reportSectionsFrom\(list\)\{[\s\S]{0,900}focusFirst\(/,'허브 그룹도 고른 주제부터');
  assert.match(html,/function fillHomeContents\(scope,result\)\{[\s\S]{0,600}focusFirst\(/);
});

test('no fake social proof or invented numbers were added',()=>{
  assert.ok(!/취소선|정가\s*[\d,]+\s*원.*할인/.test(html));
  assert.ok(!/누적\s*[\d,]+\s*명/.test(html));
  assert.ok(!/후기\s*[\d,]+\s*개/.test(html));
  assert.ok(!/베타 후기|가짜 후기|만족도\s*\d+%/.test(html));
});
