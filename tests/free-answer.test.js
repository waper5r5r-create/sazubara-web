const test=require('node:test');
const assert=require('node:assert/strict');
const {loadPage,text,payAreas}=require('./_page');
const kinds=['marriage','wealth','love','career'];
const api=loadPage({expose:[
 'computeSaju','freeAnswerHtml','offerAnswerHtml','nyFreeAnswer',
 'nyResultHtml','nyOfferPeekHtml','marriageNextMonths','marriageOffer',
 ...kinds.map(k=>k+'Timeline'),
 ...kinds.map(k=>k+'Flow')
]});
const chart=gender=>api.computeSaju({
 year:1994,month:5,day:12,hour:12,minute:0,
 isLunar:false,isLeapMonth:false,unknownTime:true,
 gender,name:'지은',city:'서울',useCorrection:true
});

for(const kind of kinds){
 test(kind+' 무료 요약은 가장 가까운 좋은 해만 보여 줘요',()=>{
  for(const gender of ['f','m']){
   const result=chart(gender);
   const rows=api[kind+'Timeline'](result,2027);
   const tops=rows.filter(r=>r.top).sort((a,b)=>a.year-b.year);
   const original=JSON.stringify(rows);
   const h=api.freeAnswerHtml(kind,result,rows);
   assert.match(h,/class="free-answer"/);
   assert.match(h,/class="free-next"/);
   assert.ok(h.includes(tops[0].year+'년'));
   for(const r of tops.slice(1))assert.ok(!h.includes(String(r.year)));
   assert.match(h,/나머지 두 해는 언제인지/);
   assert.match(h,/12개월 안에도 좋은 달이 <strong>(?:한|두|세|네|다섯) 번<\/strong>/);
   assert.doesNotMatch(h,/undefined|NaN/);
   assert.equal(JSON.stringify(rows),original);
   const single=api.freeAnswerHtml(kind,result,[tops[0]]);
   assert.doesNotMatch(single,/나머지|0개/);
   const pair=api.freeAnswerHtml(kind,result,[tops[1],tops[0]]);
   assert.match(pair,/나머지 한 해는 언제인지/);
   assert.ok(!pair.includes(String(tops[1].year)));
  }
 });

 test(kind+' 무료 화면에서 요약이 본문보다 먼저 나와요',()=>{
  const m=require('../api/_'+kind+'-content');
  const h=api[kind+'Flow'](m.concept,{
   access:{story:false,detail:false},rows:[],detailRows:[]
  },chart('f'));
  const at=h.indexOf('class="free-answer"');
  assert.ok(at>=0);
  assert.ok(h.indexOf('class="wolha-year"')>at);
  assert.equal((h.match(/class="free-answer"/g)||[]).length,1);
  assert.equal((h.match(/class="offer-answer"/g)||[]).length,1);
  assert.doesNotMatch(h,/undefined|NaN/);
 });

 test(kind+' 구매한 풀이에는 무료 요약과 결제 안내를 넣지 않아요',()=>{
  const m=require('../api/_'+kind+'-content');
  const result=chart('f');
  const h=api[kind+'Flow'](m.concept,{
   access:{story:true,detail:true},
   rows:[m.story],detailRows:[m.detail]
  },result);
  assert.doesNotMatch(h,/class="(?:free-answer|free-next|offer-answer)"/);
  assert.doesNotMatch(h,/지금 본 것|이어서 볼 것/);
 });
}

test('결혼 결제 칸에는 공개한 해와 실제 좋은 달 개수만 넣어요',()=>{
 const result=chart('f'),rows=api.marriageTimeline(result,2027);
 const years=rows.filter(r=>r.top).sort((a,b)=>a.year-b.year);
 const count=api.marriageNextMonths(result).filter(m=>m.top).length;
 const h=api.marriageOffer('story',result,rows);
 const summary=h.match(/<\/h2>(<p class="offer-answer">[\s\S]*?<\/p>)/);
 assert.ok(summary);
 assert.ok(summary[1].includes(years[0].year+'년'));
 assert.ok(summary[1].includes('좋은 달 '+count+'개'));
 for(const r of years.slice(1))assert.ok(!summary[1].includes(String(r.year)));
 assert.doesNotMatch(summary[1],/\d+월/);
});

test('구매한 결혼 풀이를 불러오지 못해도 다시 결제를 권하지 않아요',()=>{
 const m=require('../api/_marriage-content');
 const h=api.marriageFlow(m.concept,{
  access:{story:true,detail:true},rows:[],detailRows:[]
 },chart('f'));
 assert.match(h,/구매한 풀이/);
 assert.doesNotMatch(h,/free-answer|offer-answer|report-stage-buy/);
});

test('신년 첫 화면은 공개한 달과 기존 유료 안내를 유지해요',()=>{
 const free={now:1,best:[2,7,11],watch:4,teasers:[]};
 const h=api.nyResultHtml(free,'지은님',false);
 assert.ok(h.includes('<h2 class="ny-answer">지은님의 2027년,<br><b>2월</b>에 흐름이 좋아요</h2>'));
 assert.ok(h.includes('좋은 달이 <b>두 개 더</b> 있어요.'));
 assert.ok(h.includes('조심할 달은 한 번, <b>4월</b>이에요.'));
 assert.ok(h.includes('좋은 달 3개 중 2개는 가려져 있어요'));
 assert.ok(h.includes('나머지 좋은 달 두 개는 유료 콘텐츠에서 볼 수 있어요'));
 assert.equal((h.match(/\?\?월/g)||[]).length,2);
 assert.match(h,/class="free-answer"/);
 assert.match(h,/class="free-next"/);
 assert.doesNotMatch(h,/7월|11월/);
});

test('신년은 남은 좋은 달만 세고 추천 달의 실제 값은 요약에 넣지 않아요',()=>{
 const free={now:1,best:[2,7,11],watch:4,teasers:[]};
 for(const [now,first,left] of [[1,2,2],[3,7,1],[8,11,0],[12,null,0]]){
  free.now=now;
  const answer=api.nyFreeAnswer(free);
  assert.equal(answer.left,left);
  const h=api.nyResultHtml(free,'지은님',false);
  const peek=api.nyOfferPeekHtml(free);
  assert.match(h,/class="free-answer"/);
  assert.match(peek,/class="lock-peek ny-peek"/);
  assert.match(peek,/data-peek="newyear"/);
  assert.match(peek,/결제하면 여기서부터 이어져요/);
  assert.match(peek,/지금 본 것[\s\S]*이어서 볼 것/);
  assert.equal((peek.match(/class="offer-answer"/g)||[]).length,1);
  if(first)assert.ok(h.includes(first+'월'));
  for(const month of free.best.filter(m=>m>=now).slice(1)){
   assert.ok(!h.includes(month+'월'));
   assert.ok(!peek.includes(month+'월'));
  }
  assert.doesNotMatch(h+peek,/undefined|NaN|좋은 달 0개/);
  assert.equal((h.match(/\?\?월/g)||[]).length,left);
  if(left)assert.ok(peek.includes('좋은 달 '+left+'개'));
  else assert.match(peek,/달마다 잘 맞는 일과 피할 일/);
  assert.doesNotMatch(api.nyResultHtml(free,'지은님',true),/free-answer|free-next|offer-answer|가려져 있어요/);
 }
});

test('신년 무료 편지 미리보기는 공개한 제목을 유지하고 가린 제목은 HTML에도 넣지 않아요',()=>{
 const free={now:1,best:[1,7,11],watch:6,teasers:[
  {month:2,title:'공개 편지 하나'},
  {month:3,title:'공개 편지 둘'},
  {month:4,title:'공개 편지 셋'},
  {month:5,title:'숨긴 편지 넷'},
  {month:7,title:'숨긴 편지 다섯'},
  {month:11,title:'숨긴 편지 여섯'}
 ]};
 const h=api.nyOfferPeekHtml(free);
 for(const t of free.teasers.slice(0,3)){
  assert.ok(h.includes('<b>'+t.month+'월</b>'));
  assert.ok(h.includes(t.title));
 }
 assert.match(h,/class="lp-blur"/);
 assert.doesNotMatch(h,/숨긴 편지|5월|7월|11월/);
 const summary=h.match(/<p class="offer-answer">[\s\S]*?<\/p>/)[0];
 assert.match(summary,/좋은 달 2개와 그 이유/);
 assert.doesNotMatch(summary,/공개 편지|숨긴 편지/);
});

test('신년 미리보기 앞쪽에 유료 추천 달이 있어도 값과 제목을 넣지 않아요',()=>{
 const free={now:1,best:[1,3,4],watch:6,teasers:[
  {month:2,title:'공개 편지'},
  {month:3,title:'비공개 제목 하나'},
  {month:4,title:'비공개 제목 둘'},
  {month:5,title:'비공개 제목 셋'}
 ]};
 const h=api.nyOfferPeekHtml(free);
 assert.match(h,/공개 편지/);
 assert.doesNotMatch(h,/비공개 제목|3월|4월|5월/);
 assert.match(h,/좋은 달 2개와 그 이유/);
});

test('신년 추천 달이 비어 있어도 없는 달을 안내하지 않아요',()=>{
 const free={now:1,best:[],watch:4,teasers:[]};
 const h=api.nyResultHtml(free,'지은님',false)+api.nyOfferPeekHtml(free);
 assert.doesNotMatch(h,/undefined|NaN|0개 더|좋은 달 0개|모두 지나갔어요/);
 assert.match(h,/달마다 잘 맞는 일과 피할 일/);
});

test('네 가지 사주 결제 제목 다음에 두 줄이 있고 기존 결제 순서를 유지해요',()=>{
 const areas=payAreas();
 for(const slug of ['marriage','money','love','work']){
  const a=areas[slug];
  assert.match(a.before,/<\/h2><p class="offer-answer">/);
  assert.match(text(a.before),/지금 본 것.*이어서 볼 것.*남아 있어요/);
  assert.equal((a.before.match(/class="offer-answer"/g)||[]).length,1);
  /* 받는 것 → 큰 가격 → 단추 */
  const gets=a.before.lastIndexOf('class="pay-more"'),price=a.before.indexOf('class="pay-price"');
  assert.ok(gets>0&&price>gets&&a.before.indexOf('offer-answer')<price);
  assert.ok(a.before.slice(price).includes('7,900원'));
  assert.match(a.after,/pay-terms/);
 }
});
