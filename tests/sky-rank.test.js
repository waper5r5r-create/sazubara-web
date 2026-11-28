// 나의 별자리: 친구 3명이 모이면 열리는 순위.
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let source=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
source=source.replace(/\}\)\(\);\s*$/,'globalThis.sr={computeSaju,computeCompat,skyRankData,skyRankHtml};})();');
const sandbox={document:{readyState:'loading',addEventListener(){}},window:{},localStorage:{getItem(){return null;}},console,setTimeout(){},clearTimeout(){},URLSearchParams,URL,Date,Math,Intl};
vm.createContext(sandbox);vm.runInContext(source,sandbox);
const {computeSaju,computeCompat,skyRankData,skyRankHtml}=sandbox.sr;
const base={hour:12,minute:0,isLunar:false,isLeapMonth:false,unknownTime:true,city:'서울',useCorrection:true};
const me=computeSaju({...base,year:1995,month:5,day:8,gender:'f',name:'지우'});
const text=h=>h.replace(/<[^>]*>/g,' ');
function friend(day,gender,name,rel){const b=computeSaju({...base,year:1994,month:3,day,gender,name});if(rel)b._input={rel};return {_sajuB:b,nameB:name,dayGanWxB:b.dayGanWx,score:computeCompat(me,b).scores.total};}

test('ranking stays locked under 3 friends and shows how many are left',()=>{
  const h=skyRankHtml(me,[friend(1,'m','민준'),friend(2,'f','서연')]);
  assert.ok(text(h).includes('1명만 더 모이면 열려요'));
  assert.ok(!h.includes('data-sky-open'));
  assert.ok(h.includes('data-album-invite'));
});

test('ranking opens at 3 friends and every slot points to a friend',()=>{
  const list=[friend(1,'m','민준'),friend(5,'f','서연'),friend(9,'m','하준','work'),friend(14,'f','유나')];
  const h=skyRankHtml(me,list),t=text(h);
  assert.ok(t.includes('친구 4명 중에서 골랐어요'));
  ['나랑 제일 잘 맞는 사람','연애로 보면','친구로 보면','부딪히기 쉬운 사람'].forEach(l=>assert.ok(t.includes(l)));
  assert.equal((h.match(/data-sky-open=/g)||[]).length,4);
  const d=skyRankData(me,list),max=Math.max(...list.map(e=>computeCompat(me,e._sajuB).scores.total));
  assert.equal(d[0].r.c.scores.total,max);
  assert.notEqual(d[1].r.e.nameB,'하준'); // 동료로 고른 사람은 연애 칸에 오지 않는다
  assert.ok(!/undefined|NaN/.test(t));
});
