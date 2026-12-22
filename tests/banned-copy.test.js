// 기준표 D-14: 화면·유료 글에 나가면 안 되는 문구를 자동으로 막는다.
// 가짜 후기·수치, 근거 없는 취소선 정가·할인율, "100% 적중·소름" 같은 단정, 타사 비방,
// 가격 옆 재촉 문구(바로·즉시), "산/샀다면" 같은 말.
const test=require('node:test');const assert=require('node:assert');
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const PAGES=['index.html','compat.html','legal.html','success.html','fail.html','404.html'];
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
// 사람이 보는 글만 남긴다: <style> 안, /* 주석 */, 줄 끝 // 주석은 뺀다.
const visible=s=>s.replace(/<style[\s\S]*?<\/style>/g,' ').replace(/\/\*[\s\S]*?\*\//g,' ').replace(/(^|[^:'"\\])\/\/[^\n]*/g,'$1');
const sources=()=>{
  const api=fs.readdirSync(path.join(root,'api')).filter(f=>/^_.*\.js$/.test(f)).map(f=>'api/'+f);
  return PAGES.concat(api).map(f=>({f,s:visible(read(f))}));
};
const hits=(re)=>{const out=[];for(const {f,s} of sources())for(const m of s.matchAll(re))out.push(f+': '+s.slice(Math.max(0,m.index-25),m.index+25).replace(/\s+/g,' '));return out;};

test('no sure-hit claims (100% 적중·소름·백발백중)',()=>{
  assert.deepEqual(hits(/적중|소름|백발백중|100\s*%\s*(맞|정확|확실)|틀림없이 (맞|이루)/g),[]);
});

test('no fake discounts: no strike-through prices, % off, 정가·특가',()=>{
  assert.deepEqual(hits(/<(del|strike)\b|\d+\s*%\s*(할인|OFF|off)|정가|특가|한정 할인|원래 가격|할인가/g),[]);
  const css=fs.readdirSync(path.join(root,'assets')).filter(f=>f.endsWith('.css')).map(f=>read('assets/'+f)).join('\n')
    +PAGES.map(f=>(read(f).match(/<style[\s\S]*?<\/style>/g)||[]).join('\n')).join('\n');
  assert.ok(!/line-through/.test(css),'취소선 가격은 실제 판매 근거가 있을 때만');
});

test('no hard-coded reviews, stars or buyer counts (only from /api/stats and the review API)',()=>{
  assert.deepEqual(hits(/★\s*\d\.\d|\d\.\d\s*점|[\d,]+\s*명이\s*(선택|구매|봤|읽었)|누적\s*[\d,]+\s*(명|건)|만족도\s*\d/g),[]);
});

test('no putting down other services',()=>{
  assert.deepEqual(hits(/타사|다른 (사주|운세|타로) (앱|사이트|서비스)(보다|는 )/g),[]);
});

test('say 구매한, not 산/샀다면',()=>{
  assert.deepEqual(hits(/산다면|샀다면|사신 분|사셨다면/g),[]);
});

test('no rushing words next to a price; only the payment-terms lines may say 바로·즉시',()=>{
  const OK=/결제 즉시 제공|결제 즉시 열리고|결제 후 바로 열람되는/g;
  const bad=[];
  for(const {f,s} of sources()){
    const t=s.replace(OK,'');
    for(const m of t.matchAll(/바로|즉시/g)){
      const near=t.slice(Math.max(0,m.index-40),m.index+40);
      if(/\d,\d{3}원|\d+원에|할인|마감|오늘만|지금 결제/.test(near))bad.push(f+': '+near.replace(/\s+/g,' '));
    }
  }
  assert.deepEqual(bad,[]);
});

test('no fear or medical/investment certainty',()=>{
  assert.deepEqual(hits(/단명|요절|큰일 납니다|저주|피를 보|완치|병이 낫|투자하면 (돈|수익)|주식을 사세요|코인을 사세요/g),[]);
});
