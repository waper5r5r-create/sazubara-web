// 기준표 D-07: 결제 카드는 위에서부터 ① 구성 칩 ② 가격 ③ 버튼 ④ 결제수단·환불 ⑤ 후기 ⑥ 누적 수 순서.
const test=require('node:test');const assert=require('node:assert');
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const pick=n=>{const i=html.indexOf('function '+n+'(');assert.ok(i>=0,n);let d=0,j=html.indexOf('{',i);for(;j<html.length;j++){if(html[j]==='{')d++;else if(html[j]==='}'&&--d===0)break;}return html.slice(i,j+1);};

/* 결제 칸 9개를 실제로 그려서 본다(토스 심사 조건). 보통 브라우저와 카카오톡 안 두 경우 */
const {payAreas,text,html:page}=require('./_page');
const areas=[['보통 브라우저',payAreas()],['카카오톡 안',payAreas({ua:'Mozilla/5.0 KAKAOTALK/25.9.0'})]];
const each=fn=>{for(const [where,all] of areas){assert.equal(Object.keys(all).length,9);for(const [slug,a] of Object.entries(all))fn(a,where+' '+slug);}};

test('every checkout card: chips, then the price button, then payment methods and refund',()=>{
  each((a,name)=>{
    /* 무엇이 얼마나 남았는지가 단추 위에, 실제 분량과 같은 수로 */
    const left=text(a.before).match(/(\d+)(?:개|장|통)[^.]{0,20}?남아 있어요/);assert.ok(left,name+' 남은 분량');assert.equal(Number(left[1]),a.left,name+' 남은 분량');
    assert.deepEqual(a.button.match(/\d[\d,]*원/g),[a.price.toLocaleString('ko-KR')+'원'],name+' 단추 가격');assert.match(a.button,/전체 보기/,name);
    const t=a.after,at=['offer-assure','pay-refund','legal.html#refund'].map(k=>t.indexOf(k));
    assert.ok(at[0]>=0&&at[1]>at[0]&&at[2]>at[1],name+' 단추 아래 결제 방식 → 환불 → 환불 정책 순서: '+at);
  });
});

test('결제 칸 9개: 결제 방식·자동결제 없음·즉시 제공·1년·환불 예외·환불 정책 링크가 단추 바로 아래에 있다 (토스 심사)',()=>{
  each((a,name)=>{
    /* 단추와 안내 사이에 다른 글이 끼지 않는다 */
    assert.match(a.after,/^(?:<div class="[^"]*">)?<div class="pay-terms">/,name+' 안내가 단추 바로 아래');
    const terms=a.after.slice(a.after.indexOf('<div class="pay-terms">')),near=text(terms.slice(0,terms.indexOf('</div>')));
    assert.match(near.slice(0,90),/자동결제 없음/,name);assert.match(near.slice(0,90),/카드 · 간편결제/,name);
    assert.match(near,/결제 즉시 제공/,name);assert.match(near,/결제일로부터 1년간 다시 보기/,name);
    assert.match(near,/오류[^.]*(?:환불|제외)/,name+' 오류일 때');assert.match(near,/중복 결제[^.]*(?:환불|제외)/,name+' 두 번 결제했을 때');
    assert.match(terms,/<a href="\/legal\.html#refund"[^>]*>[^<]*환불 정책/,name);
    assert.doesNotMatch(near,/undefined|NaN|평생|기간 제한 없이/,name);
  });
});

test('결제 칸 9개: 환불이 제한된다고 분명히 적고, 한 칸에서 되풀이하지 않는다',()=>{
  each((a,name)=>assert.equal((text(a.after).match(/환불이 제한돼요/g)||[]).length,1,name));
});

test('앱 안에서 열면 다시 보기 링크 안내가 단추 바로 위에 한 번 나오고, 보통 브라우저에는 나오지 않는다',()=>{
  for(const [where,all] of areas)for(const [slug,a] of Object.entries(all)){
    const n=(a.html.match(/class="pay-inapp"/g)||[]).length;assert.equal(n,where==='카카오톡 안'?1:0,where+' '+slug);
    if(n)assert.match(a.before,/<p class="pay-inapp">[^<]*<\/p>$/,slug);
  }
});

test('990원·2,900원 작은 결제 칸도 가격·즉시 제공·1년·환불 제한과 예외를 보여 준다',()=>{
  const p=require('./_page').loadPage({expose:['lockedCardHtml','worryOfferHtml']});
  for(const h of [p.lockedCardHtml(2900,'제목','설명','보기',[['3가지','속마음']]),p.worryOfferHtml(990,'제목','설명','보기',[['4개 운','돈']])]){
    const t=text(h);assert.match(t,/(?:2,900|990)원 · 1회 결제/);assert.match(t,/제공 시점: 결제 즉시/);assert.match(t,/자동결제 없음/);assert.match(h,/href="\/legal\.html#refund"/);assert.match(t,/이용 기간: 결제일로부터 1년간 다시 보기/);assert.match(t,/환불이 제한돼요\(오류·중복 결제 제외\)/);
  }
  assert.equal((page.match(/function (?:lockedCardHtml|worryOfferHtml)\(/g)||[]).length,2);
});

test('the reviews and buyer count line goes after the payment and refund lines, reviews first',()=>{
  const fill=pick('fillOfferProof');
  assert.match(fill,/assure\.parentNode\.appendChild\(p\)/);
  assert.ok(!/insertBefore\(p,assure\)/.test(fill));
  const f=new Function(pick('offerProofText')+';return offerProofText;')();
  assert.equal(f({buyers:12,reviews:{count:3,average:4.666}}),'구매자 후기 ★ 4.7 (3개) · 지금까지 구매한 분 12명');
});
