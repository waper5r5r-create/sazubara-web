// 2027 신년운세(다온) 도입부·무료 맛보기 개선(B-1안)이 실제 화면 코드에 들어갔는지 확인한다.
// ① 첫 화면 결과 카드 ② 좋은 달 1개 공개 + ??월 2개 가림 ③ 결제 영역 제목 자동 교체(두 개) ④ 총평·1월 편지 접기 ⑤ 결제 전 미리보기 블록
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const read=(p)=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const html=read('index.html');
const newyear=require('../api/_newyear-content');

let source=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
source=source.replace(/\}\)\(\);\s*$/,'globalThis.b1Test={newYearPageHtml,hiddenMonthWord,nyOfferPeekHtml};})();');
const sandbox={document:{readyState:'loading',addEventListener(){}},window:{},localStorage:{getItem(){return null;}},console,setTimeout(){},clearTimeout(){},URLSearchParams,URL,Date,Math,Intl,navigator:{},location:{search:''}};
vm.createContext(sandbox);
vm.runInContext(source,sandbox);
const api=sandbox.b1Test;
const GANS='甲乙丙丁戊己庚辛壬癸',ZHIS='子丑寅卯辰巳午未申酉戌亥';

function page(gan,zhi,name){
  const c=newyear.compose({gan,zhi,weak:'금'});
  const free=api.newYearPageHtml({name:name||'민지'},{free:c.free,paid:null,access:{story:false}});
  const owned=api.newYearPageHtml({name:name||'민지'},{free:c.free,paid:c.paid,access:{story:true}});
  return {c,free,owned};
}

test('B-1 ①: 첫 화면 결과 카드가 좋은 달 첫 번째와 조심할 달을 바로 말한다',()=>{
  const {c,free}=page('甲','子');
  const first=c.free.best[0],watch=c.free.watch;
  assert.ok(free.includes('<section class="ny-result"'),'결과 카드');
  assert.ok(free.includes('민지님의 2027년,<br><b>'+first+'월</b>에 흐름이 좋아요'),'첫 화면 제목');
  assert.ok(free.includes('조심할 달은 한 번, <b>'+watch+'월</b>이에요'),'조심할 달 한 줄');
  assert.ok(free.includes('좋은 달이 <b>두 개 더</b> 있어요'),'좋은 달 두 개 더');
  assert.ok(free.includes('이유는 그 달 편지에 적어 뒀어요'));
  /* 카드가 인사·총평·1월 편지보다 먼저 나온다 */
  const atResult=free.indexOf('class="ny-result"'),atHello=free.indexOf('ny-talk-hello'),atYear=free.indexOf('class="ny-year"'),atLetter=free.indexOf('class="ny-letter"');
  assert.ok(atResult>0&&atResult<atHello&&atHello<atYear&&atYear<atLetter,'결과 카드 → 인사 → 총평 → 1월 편지');
  /* 표지는 작은 띠 하나로 줄이고(큰 표지 그림은 받지 않는다), 손님 이름은 남긴다. 어떤 그림이든 파일이 있고 가벼워야 한다 */
  const cover=(free.match(/<section class="ny-cover ny-cover-mini">[\s\S]*?<\/section>/)||[''])[0];
  const pics=[...cover.matchAll(/<img src="(\/assets\/[^"?]+)/g)].map(m=>path.join(__dirname,'..',m[1]));
  assert.equal(pics.length,1,'작은 표지에 그림 한 장');
  assert.ok(fs.existsSync(pics[0])&&fs.statSync(pics[0]).size<=150*1024,'표지 그림 150KB 이하: '+pics[0]);
  for(const m of cover.matchAll(/data-vid="([^"]+)"/g))assert.ok(fs.existsSync(path.join(__dirname,'../assets/scene',m[1]+'.mp4')),m[1]+'.mp4');
  assert.ok(!free.includes('/assets/daon/cover.webp'));
  assert.ok(free.includes('민지님께'));
  /* 달 봉인 카드 4장: 좋은 달 1개 공개 + ??월 2개 + 조심할 달 */
  assert.equal((free.match(/class="ny-dal /g)||[]).length,4);
  assert.equal((free.match(/<b>\?\?월<\/b>/g)||[]).length,2);
  assert.ok(free.includes('좋은 달 3개 중 2개는 가려져 있어요'));
  assert.ok(free.includes('나머지 좋은 달 두 개는 유료 콘텐츠에서 볼 수 있어요'));
  assert.ok(free.includes('class="ny-dal is-watch"'));
  /* 실제 좋은 달 번호 두 번째·세 번째는 달 카드 이름으로 노출하지 않는다 */
  const hidden=c.free.best.slice(1);
  for(const m of hidden) assert.ok(!free.includes('<b>'+m+'월</b>'),'가린 달 '+m+'월이 달 카드에 이름으로 나오면 안 된다');
});

test('B-1 ①·②: 어떤 사주든 ??월은 정확히 2개이고 결제 제목이 "두 개"로 바뀐다',()=>{
  let checked=0,janGood=null;
  for(const gan of GANS) for(const zhi of ZHIS){
    const {c,free}=page(gan,zhi);
    assert.equal((free.match(/\?\?월/g)||[]).length,2,gan+zhi+' ??월 개수');
    assert.equal(api.hiddenMonthWord({textContent:free}),'두',gan+zhi+' 결제 영역 제목 단어');
    const next=c.free.best[0]!==1?c.free.best[0]:0;
    if(next) assert.ok(free.includes('<b>'+next+'월</b>이 왜 좋은 달인지는 '+next+'월 편지에 있어요'),'잠금 직전 문구');
    else assert.ok(free.includes('남은 좋은 달 두 개</b>의 이유는 그 달 편지에 적어 뒀어요'),'1월이 좋은 달이면 가린 달 이름을 말하지 않는다');
    if(c.free.best[0]===1&&!janGood) janGood={gan,zhi};
    checked++;
  }
  assert.ok(checked>=120);
  assert.ok(janGood,'1월이 좋은 달인 사주가 하나 이상 있어야 한다');
  /* 기존 주제·결혼 사주(??월 3개)는 그대로 "세 개"로 남는다 */
  assert.equal(api.hiddenMonthWord({textContent:'??월 ??월 ??월'}),'세');
  assert.ok(html.includes('hiddenMonthWord(root)'),'결제 영역 제목 교체가 개수를 센다');
  assert.ok(!html.includes("가까운 좋은 달 세 개가<br>아직 가려져 있어요"),'고정 문구 "세 개"는 없앤다');
  /* 다온 페이지 안에 ??월이 있고 잠금 영역(#ny-offer)이 있어 자동 교체가 발동한다 */
  const {free:one}=page('甲','子');
  assert.ok(one.indexOf('??월')>-1&&one.indexOf('id="ny-offer"')>one.indexOf('??월'));
  assert.ok(html.includes('.ny-offer,.ian-offer'),'스크롤 처리 대상에 다온 잠금 영역이 있다');
});

test('B-1 ③: 총평은 첫 문단만 보이고 나머지 4문단은 "더 보기"로 접힌다',()=>{
  const {c,free,owned}=page('甲','子');
  const body=c.free.year.body;
  assert.equal(body.length,5);
  const atFold=free.indexOf('<details class="ny-fold ny-year-more">');
  assert.ok(atFold>0,'총평 접기');
  assert.ok(free.indexOf(escText(body[0]))<atFold,'첫 문단은 접기 밖에 보인다');
  for(const t of body.slice(1)) assert.ok(free.indexOf(escText(t))>atFold,'나머지 문단은 접기 안에 남아 있다(삭제 아님)');
  assert.ok(free.includes('총평 더 보기 (4문단)'));
  assert.ok(!free.includes('class="ny-months"'),'예전 좋은 달 3개 전체 노출 요약은 결과 카드로 옮긴다');
  assert.ok(free.includes('class="ny-year-bg"'),'총평 위 이미지는 흐린 배경으로');
  assert.ok(owned.includes('<details class="ny-fold ny-year-more">'));
  function escText(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
});

test('B-1 ③: 1월 편지는 삭제하지 않고 접어 두되 펼치면 전문이 보인다',()=>{
  const {c,free,owned}=page('甲','子');
  assert.equal((free.match(/class="ny-letter"/g)||[]).length,1);
  assert.equal((free.match(/class="ny-fold ny-letter-more"/g)||[]).length,1);
  assert.ok(free.includes('1월 편지 전체 보기</b>'));
  assert.ok(free.includes('1월 편지 접기</b>'));
  const L=c.free.letter;
  for(const k of ['opening','love','money','work','health','good','avoid','tip']) assert.ok(free.includes(escText(L[k])),'1월 편지 '+k+' 전문 유지');
  /* 결제한 사람에게는 12통 모두 접지 않고 그대로 보인다 */
  assert.equal((owned.match(/class="ny-letter"/g)||[]).length,12);
  assert.equal((owned.match(/ny-letter-more/g)||[]).length,0);
  function escText(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
});

test('B-1 ④: 결제 전 미리보기 블록이 2~12월 구간에 붙는다',()=>{
  const {c,free,owned}=page('甲','子');
  const peek=free.slice(free.indexOf('class="lock-peek ny-peek"'));
  assert.ok(peek,'미리보기 블록');
  assert.ok(free.includes('결제하면 여기서부터 이어져요'));
  assert.ok(peek.includes('class="lp-blur"'),'흐린 미리보기 줄');
  /* 93 = 1월 편지 7 + 2~12월 11통×7 + 한 해 네 가지 4 + 한 해 정리 5 */
  const letters=c.free.teasers.length;
  assert.equal(letters,11);
  const total=7+letters*7+4+5;
  assert.equal(total,93);
  assert.ok(free.includes(total+'개 항목 중 7개만 열려 있어요'),'전체 항목 중 공개 항목 수');
  /* 앞 세 달은 실제 제목, 네 번째 달은 실제 제목을 흐리게 보여 준다 */
  for(const t of c.free.teasers.slice(0,3)) assert.ok(peek.includes('<li><b>'+t.month+'월</b> '+escText(t.title)+'</li>'),'보이는 달 '+t.month);
  assert.ok(peek.includes('<span>'+c.free.teasers[3].month+'월 '+escText(c.free.teasers[3].title)+' · 연애·돈·일·건강과 이달의 한 가지</span>')===false,'가린 달의 실제 제목은 HTML에도 넣지 않는다');
  /* 단순 제목 나열은 접어 두고, 미리보기가 결제 버튼 위에 온다 */
  assert.ok(free.includes('<details class="ny-fold ny-all-months">'));
  assert.ok(free.indexOf('lock-peek ny-peek')<free.indexOf('data-ny-buy'));
  assert.ok(free.indexOf('data-ny-buy')>0&&free.includes('ny-price-note'));
  /* 결제한 화면에는 미리보기·결제 버튼이 없다 */
  assert.ok(!owned.includes('lock-peek ny-peek'));
  assert.ok(!owned.includes('data-ny-buy'));
  /* 가짜 수치·후기 없이 실제 값만 쓴다 */
  assert.ok(!/누적\s*[\d,]+\s*명|만족도\s*\d+%|베타 후기/.test(free));
  function escText(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
});
