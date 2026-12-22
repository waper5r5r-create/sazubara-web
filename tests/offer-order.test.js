// 기준표 D-07: 결제 카드는 위에서부터 ① 구성 칩 ② 가격 ③ 버튼 ④ 결제수단·환불 ⑤ 후기 ⑥ 누적 수 순서.
const test=require('node:test');const assert=require('node:assert');
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const pick=n=>{const i=html.indexOf('function '+n+'(');assert.ok(i>=0,n);let d=0,j=html.indexOf('{',i);for(;j<html.length;j++){if(html[j]==='{')d++;else if(html[j]==='}'&&--d===0)break;}return html.slice(i,j+1);};

test('every checkout card: chips, then the price button, then payment methods and refund',()=>{
  const buys=[...html.matchAll(/class="btn-primary report-stage-buy"/g)].map(m=>m.index);
  assert.ok(buys.length>=6,'다온·이안·연애·직업·결혼·재물 결제 버튼');
  for(const at of buys){
    const before=html.slice(Math.max(0,at-900),at),after=html.slice(at,at+700);
    const btn=after.slice(0,after.indexOf('</button>'));
    assert.match(before,/offerFactsHtml\(|OFFER_FACTS\+/,'구성 칩이 버튼 위에');
    assert.match(btn,/원/,'버튼에 가격');
    const assure=after.indexOf('offer-assure'),refund=after.indexOf('legal.html#refund');
    assert.ok(assure>0&&refund>assure,'버튼 아래 결제수단, 그 아래 환불');
  }
});

test('the reviews and buyer count line goes after the payment and refund lines, reviews first',()=>{
  const fill=pick('fillOfferProof');
  assert.match(fill,/assure\.parentNode\.appendChild\(p\)/);
  assert.ok(!/insertBefore\(p,assure\)/.test(fill));
  const f=new Function(pick('offerProofText')+';return offerProofText;')();
  assert.equal(f({buyers:12,reviews:{count:3,average:4.666}}),'구매자 후기 ★ 4.7 (3개) · 지금까지 구매한 분 12명');
});
