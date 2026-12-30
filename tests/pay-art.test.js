const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'index.html'),'utf8');

test('결제 그림을 추가한 인라인 스크립트 전체와 외부 스크립트의 문법',()=>{
 const scripts=[...source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
 const names=['payArtHtml','marriageOffer','wealthOffer','careerOffer','loveOffer','ianOfferHtml','newYearPageHtml'];
 const changed=scripts.filter(m=>names.some(n=>m[2].includes('function '+n+'(')));
 assert.ok(changed.length>0,'수정한 인라인 스크립트가 있어야 한다');
 for(const name of names){
  assert.equal(changed.filter(m=>m[2].includes('function '+name+'(')).length,1,name+' 함수가 한 번 있어야 한다');
 }
 for(const m of changed){
  const offset=source.slice(0,m.index).split('\n').length-1;
  new vm.Script(m[2],{filename:'index.html',lineOffset:offset});
 }
 for(const file of ['assets/yeonseo/yeonseo.js','assets/siwoo/siwoo.js','assets/fork/fork.js']){
  new vm.Script(fs.readFileSync(path.join(root,file),'utf8'),{filename:file});
 }
});

test('공통 결제 함수의 전역 등록과 실제 페이지 초기화',()=>{
 const start=source.indexOf('function payArtHtml(');
 const end=source.indexOf('function payInappHtml(',start);
 assert.ok(start>=0&&end>start);
 const context=vm.createContext({});
 vm.runInContext(source.slice(start,end),context,{filename:'pay-art-inline.js'});
 assert.equal(typeof context.payArtHtml,'function');
 assert.match(context.payArtHtml('marriage'),/pay-art-marriage/);
 assert.match(context.payArtHtml('wealth'),/pay-art-wealth/);
 assert.equal(context.payArtHtml('unknown'),'');
 assert.doesNotMatch(source,/\blobalThis\b/);
 assert.equal((source.match(/globalThis\.payArtHtml=payArtHtml;/g)||[]).length,1);
 assert.equal((source.match(/globalThis\.payInappHtml=payInappHtml;/g)||[]).length,1);
 assert.equal((source.match(/globalThis\.payTermsHtml=payTermsHtml;/g)||[]).length,1);
 const {loadPage}=require('./_page');
 const page=loadPage({expose:['payArtHtml','payInappHtml','payTermsHtml']});
 assert.equal(typeof page.payArtHtml,'function');
 assert.equal(typeof page.payInappHtml,'function');
 assert.equal(typeof page.payTermsHtml,'function');
 assert.match(page.payTermsHtml(),/환불이 제한돼요/);
});

const expected={
 marriage:{title:'결혼 사주',price:7900,files:[['marriage/scenes/detail-talk.webp',1200,800]]},
 wealth:{title:'재물 사주',price:7900,files:[['wealth/scenes/ledger-open.webp',960,1200],['wealth/scenes/receipt.webp',960,960],['wealth/scenes/timeline.webp',960,1200]]},
 love:{title:'연애 사주',price:7900,files:[['love/scenes/greeting.webp',1200,800]]},
 career:{title:'직업 사주',price:7900,files:[['career/scenes/compass-gift.webp',1200,800]]},
 ny:{title:'2027 신년운세',price:4900,files:[['daon/bundle.webp',900,1200]]},
 yeonseo:{title:'여우의 인연 장부',price:9900,files:[['yeonseo/hero.webp',1053,1404]]},
 siwoo:{title:'이직·합격 타이밍',price:7900,files:[['siwoo/E2.webp',900,1600]]},
 fork:{title:'2027 갈림길',price:4900,files:[['fork/first.webp',1080,1440]]},
 ian:{title:'이안의 비밀',price:7900,files:[['scene/ian2.webp',960,1280]]}
};

function attr(tag,name){
 const match=tag.match(new RegExp('(?:^|\\s)'+name+'="([^"]*)"'));
 return match?match[1]:null;
}

function keyOf(a,slug){
 const keys=Object.keys(expected).filter(k=>a.button.includes(expected[k].title+' 전체 보기'));
 assert.equal(keys.length,1,slug+' 결제 단추 제목');
 return keys[0];
}

function artOf(before,key){
 const mark='<div class="pay-art pay-art-'+key+'">';
 const start=before.indexOf(mark);
 assert.ok(start>=0,key+' 공통 그림 영역');
 assert.equal(before.indexOf(mark,start+mark.length),-1,key+' 그림 영역 중복');
 /* 그림 칸은 '받는 것' 앞에 있고, 그 목록이 시작되는 곳에서 끝난다 */
 const rest=before.slice(start),end=rest.search(/<ul class="pay-outline"|<details class="pay-more"/);
 assert.ok(end>0,key+' 그림 다음 받는 것');
 return rest.slice(0,end);
}

function webpSize(data){
 assert.equal(data.toString('ascii',0,4),'RIFF');
 assert.equal(data.toString('ascii',8,12),'WEBP');
 const type=data.toString('ascii',12,16);
 if(type==='VP8X'){
  return [data.readUIntLE(24,3)+1,data.readUIntLE(27,3)+1];
 }
 if(type==='VP8 '){
  assert.equal(data.readUIntLE(23,3),0x2a019d);
  return [data.readUInt16LE(26)&0x3fff,data.readUInt16LE(28)&0x3fff];
 }
 if(type==='VP8L'){
  assert.equal(data[20],0x2f);
  const bits=data.readUInt32LE(21);
  return [(bits&0x3fff)+1,((bits>>>14)&0x3fff)+1];
 }
 assert.fail('알 수 없는 WebP 형식 '+type);
}

for(const [browser,options] of [
 ['일반 브라우저',{}],
 ['카카오톡 안',{ua:'Mozilla/5.0 KAKAOTALK/25.9.0'}]
]){
 test(browser+' 결제 칸 9곳에 실제 그림 파일과 원본 크기 및 설명이 있다',()=>{
  const {payAreas}=require('./_page');
  const entries=Object.entries(payAreas(options));
  assert.equal(entries.length,9);
  const seen=new Set();
  for(const [slug,a] of entries){
   const key=keyOf(a,slug);
   assert.ok(!seen.has(key),slug+' 중복 결제 칸');
   seen.add(key);
   const art=artOf(a.before,key);
   const images=art.match(/<img\b[^>]*>/g)||[];
   assert.equal(images.length,expected[key].files.length,slug+' 그림 수');
   images.forEach((tag,i)=>{
    const [file,width,height]=expected[key].files[i];
    const src=attr(tag,'src');
    assert.ok(src,slug+' 그림 경로');
    assert.equal(src.split('?')[0],'/assets/'+file,slug+' 그림 선택');
    const target=path.join(root,'assets',file);
    assert.ok(fs.existsSync(target),target+' 파일 없음');
    const stat=fs.statSync(target);
    assert.ok(stat.isFile()&&stat.size>0,target+' 빈 그림 파일');
    const data=fs.readFileSync(target);
    assert.equal(data.toString('ascii',0,4),'RIFF',target+' RIFF 헤더');
    assert.equal(data.toString('ascii',8,12),'WEBP',target+' WebP 형식');
    assert.deepEqual(webpSize(data),[width,height],target+' 실제 그림 크기');
    assert.equal(attr(tag,'width'),String(width),slug+' 원본 너비');
    assert.equal(attr(tag,'height'),String(height),slug+' 원본 높이');
    assert.ok((attr(tag,'alt')||'').trim(),slug+' 대체 설명');
    assert.equal(attr(tag,'loading'),'lazy',slug);
    assert.equal(attr(tag,'decoding'),'async',slug);
   });
   const details=a.before.indexOf('<details class="pay-more">');
   const artStart=a.before.indexOf('<div class="pay-art pay-art-');
   const price=a.before.indexOf('<p class="pay-price">');
   assert.ok(artStart>=0&&artStart<details&&details<price,slug+' 그림, 받는 것, 가격 순서');
   const detailHtml=a.before.slice(details,price);
   assert.ok(detailHtml.includes('</details>'),slug+' 가격 앞에서 상세 목차 종료');
   assert.equal((detailHtml.match(/<details\b/g)||[]).length,(detailHtml.match(/<\/details>/g)||[]).length,slug+' 상세 목차 닫힘');
   if(key!=='wealth'){
    assert.match(art,/class="pay-art-name">[^<]+<\/span>/,slug+' 인물 이름');
    assert.match(art,/class="pay-art-quote">“[^”]+”<\/span>/,slug+' 인물 한마디');
    const outline=a.before.match(/<ul class="pay-outline">([\s\S]*?)<\/ul>/);
    assert.ok(outline,slug+' 요약 목록');
    const count=(outline[1].match(/<li\b/g)||[]).length;
    assert.ok(count>0&&count<=5,slug+' 요약 목록 '+count+'개');
    assert.ok(a.before.indexOf(outline[0])<details,slug+' 요약 다음 상세 목차');
    assert.equal((art.match(/<figure\b/g)||[]).length,1,slug+' 그림 한 장');
   }
   if(key==='marriage'){
    for(const word of ['배우자 별 카드','12개월','3년','10년','다툼','양가 가족','체크리스트','궁합','갈등 대응법','결혼 준비 로드맵','함께 나눌 질문']){
     assert.ok(detailHtml.includes(word),'결혼 상세 구성 '+word);
    }
   }
   if(key==='wealth'){
    for(const word of ['재물 장부 카드','충동구매','가계부','빌려주기','동업','부업','12개월','3년','금비의 영수증','재물 창고']){
     assert.ok(detailHtml.includes(word),'재물 상세 구성 '+word);
    }
   }
   if(key==='love'){
    for(const word of ['마음의 꽃 카드','10가지','12개월','3년','10년','해랑의 처방전','궁합','이별과 회복']){
     assert.ok(detailHtml.includes(word),'연애 상세 구성 '+word);
    }
   }
   if(key==='career'){
    for(const word of ['일의 지도 카드','10가지','12개월','3년','10년','서림의 처방전','연봉 협상','번아웃','커리어 로드맵']){
     assert.ok(detailHtml.includes(word),'직업 상세 구성 '+word);
    }
   }
   if(key==='yeonseo'||key==='siwoo'){
    assert.equal((detailHtml.match(/<li\b/g)||[]).length,7,slug+' 상세 목록 7개 보존');
   }
   if(key==='fork'){
    for(const word of ['지금 마음','두 갈래','기운','확인할 것','얻는 것과 치르는 것']){
     assert.ok(detailHtml.includes(word),'갈림길 상세 구성 '+word);
    }
   }
   if(key==='ny'){
    assert.match(detailHtml,/ny-all-months/);
    assert.match(detailHtml,/ny-peek/);
   }
   if(key==='ian'){
    assert.match(detailHtml,/ian-teasers/);
    assert.doesNotMatch(art,/door-gap\.webp/);
   }
  }
  assert.deepEqual([...seen].sort(),Object.keys(expected).sort());
 });

 test(browser+' 재물 사주에만 탭 3개와 대응하는 그림 3장이 있다',()=>{
  const {payAreas,text}=require('./_page');
  const entries=Object.entries(payAreas(options));
  assert.equal(entries.length,9);
  let wealthCount=0;
  for(const [slug,a] of entries){
   const key=keyOf(a,slug);
   const tabs=a.before.match(/<button\b[^>]*role="tab"[^>]*>[^<]*<\/button>/g)||[];
   const panels=a.before.match(/<figure\b[^>]*role="tabpanel"[^>]*>/g)||[];
   if(key!=='wealth'){
    assert.equal(tabs.length,0,slug+' 탭 없음');
    assert.equal(panels.length,0,slug+' 탭 패널 없음');
    assert.doesNotMatch(a.before,/data-pay-tab=/,slug);
    continue;
   }
   wealthCount++;
   assert.equal(tabs.length,3,slug);
   assert.equal(panels.length,3,slug);
   assert.deepEqual(tabs.map(t=>text(t).trim()),['재물 장부','금비의 영수증','좋은 시기']);
   assert.equal(tabs.filter(t=>attr(t,'aria-selected')==='true').length,1);
   tabs.forEach((tab,i)=>{
    assert.equal(attr(tab,'type'),'button');
    assert.equal(attr(tab,'data-pay-tab'),String(i));
    assert.equal(attr(tab,'aria-selected'),i===0?'true':'false');
    assert.ok(attr(tab,'id'));
    assert.ok(attr(panels[i],'id'));
    assert.equal(attr(tab,'aria-controls'),attr(panels[i],'id'));
    assert.equal(attr(panels[i],'aria-labelledby'),attr(tab,'id'));
    assert.equal(/\shidden(?:\s|>)/.test(panels[i]),i!==0);
   });
   assert.equal(new Set(tabs.map(t=>attr(t,'id'))).size,3);
   assert.equal(new Set(panels.map(t=>attr(t,'id'))).size,3);
   const art=artOf(a.before,key);
   assert.match(art,/유료 구성 미리보기/);
   assert.match(art,/장부 11칸 · 12개월 흐름 · 심층 리포트 18개 항목/);
   assert.match(art,/1 \/ 3/);
   assert.doesNotMatch(art,/\d{4}년|\d[\d,]*원|\d+%/);
  }
  assert.equal(wealthCount,1);
 });

 test(browser+' 결제 가격과 환불 문구 및 안내 순서를 그대로 유지한다',()=>{
  const {payAreas,text}=require('./_page');
  const entries=Object.entries(payAreas(options));
  assert.equal(entries.length,9);
  for(const [slug,a] of entries){
   const key=keyOf(a,slug);
   const item=expected[key];
   assert.equal(text(a.button).trim(),item.title+' 전체 보기 · '+item.price.toLocaleString('ko-KR')+'원',slug);
   assert.equal(a.price,item.price,slug);
   assert.deepEqual(a.button.match(/\d[\d,]*원/g),[item.price.toLocaleString('ko-KR')+'원'],slug);
   assert.match(a.after,/^(?:<div class="[^"]*">)?<div class="pay-terms">/,slug);
   assert.ok(a.after.includes('<p class="offer-assure">한 번 결제 · 자동결제 없음 · 1년 다시 보기<br>카드 · 간편결제 · 가입 없이</p>'),slug+' 결제 방식');
   assert.ok(a.after.includes('<p class="pay-refund"><b>환불</b>결제 즉시 제공 · 결제일로부터 1년간 다시 보기<br>결제 후 바로 열람되는 디지털 콘텐츠라, 결제가 끝나면 환불이 제한돼요(오류·중복 결제 제외).</p>'),slug+' 환불 문구');
   assert.equal((a.after.match(/환불이 제한돼요/g)||[]).length,1,slug);
   assert.match(a.after,/href="\/legal\.html#refund"/,slug);
   assert.match(a.after,/결제·환불 문의/,slug);
   const order=['offer-assure','pay-refund','legal.html#refund'].map(k=>a.after.indexOf(k));
   assert.ok(order[0]>=0&&order[0]<order[1]&&order[1]<order[2],slug+' 결제 안내 순서');
   const inapp=a.before.match(/<p class="pay-inapp">[^<]*<\/p>/g)||[];
   assert.equal(inapp.length,options.ua?1:0,slug);
   if(options.ua)assert.ok(a.before.endsWith(inapp[0]),slug+' 앱 안 안내 위치');
   const left=text(a.before).match(/(\d+)(?:개|장|통)[^.]{0,20}?남아 있어요/);
   assert.ok(left,slug+' 남은 분량');
   assert.equal(Number(left[1]),a.left,slug);
  }
 });
}

test('재물 탭은 위임한 클릭 이벤트 하나로 그림과 선택 상태를 함께 바꾼다',()=>{
 const start=source.indexOf('function payArtHtml(');
 const exportAt=source.indexOf('globalThis.payArtHtml=payArtHtml;',start);
 const end=source.indexOf('function payInappHtml(',exportAt);
 assert.ok(start>=0&&exportAt>start&&end>exportAt);
 const listeners=[];
 const context={
  document:{
   addEventListener(type,fn){listeners.push({type,fn});}
  }
 };
 vm.runInNewContext(source.slice(start,end),context);
 assert.equal(typeof context.payArtHtml,'function');
 assert.equal(listeners.length,1);
 assert.equal(listeners[0].type,'click');
 const tabs=[0,1,2].map(i=>({
  selected:i===0?'true':'false',
  getAttribute(name){return name==='data-pay-tab'?String(i):null;},
  setAttribute(name,value){
   assert.equal(name,'aria-selected');
   this.selected=value;
  },
  closest(selector){
   if(selector==='button[data-pay-tab]')return this;
   if(selector==='.pay-art-wealth')return gallery;
   return null;
  }
 }));
 const panels=[{hidden:false},{hidden:true},{hidden:true}];
 const pos={textContent:'1 / 3'};
 const gallery={
  querySelectorAll(selector){
   if(selector==='.pay-art-tab')return tabs;
   if(selector==='.pay-art-scene')return panels;
   throw new Error(selector);
  },
  querySelector(selector){
   assert.equal(selector,'.pay-art-pos');
   return pos;
  }
 };
 for(const n of [1,2,0,2,1]){
  listeners[0].fn({target:tabs[n]});
  assert.deepEqual(tabs.map(t=>t.selected),tabs.map((t,i)=>String(i===n)));
  assert.deepEqual(panels.map(p=>p.hidden),panels.map((p,i)=>i!==n));
  assert.equal(pos.textContent,(n+1)+' / 3');
 }
 listeners[0].fn({target:{closest(){return null;}}});
 assert.equal(pos.textContent,'2 / 3');
});

test('결제 그림은 잘리지 않고 움직이지 않으며 높이 범위를 지킨다',()=>{
 const css=fs.readFileSync(path.join(root,'assets/ui/plain.css'),'utf8');
 const image=css.match(/body \.pay-art \.pay-art-scene>img\s*\{([^}]*)\}/);
 assert.ok(image,'공통 결제 그림 스타일');
 assert.match(image[1],/object-fit:\s*contain/);
 assert.match(image[1],/object-position:\s*center/);
 assert.match(image[1],/transform:\s*none!important/);
 assert.match(image[1],/animation:\s*none!important/);
 assert.match(image[1],/transition:\s*none!important/);
 assert.match(image[1],/max-height:\s*250px/);
 const rules=[...css.matchAll(/body \.pay-art(?:-marriage|-wealth)? \.pay-art-scene>img\s*\{([^}]*)\}/g)];
 assert.equal(rules.length,3);
 for(const rule of rules){
  const size=rule[1].match(/height:\s*clamp\((\d+)px,\s*([\d.]+)vw,\s*(\d+)px\)/);
  assert.ok(size,rule[0]);
  const [,min,vw,max]=size.map(Number);
  assert.ok(min>=200&&max<=250&&min<=max);
  for(const width of [360,390]){
   const height=Math.max(min,Math.min(width*vw/100,max));
   assert.ok(height>=200&&height<=250,width+'px 그림 높이 '+height);
  }
 }
 assert.match(css,/\.pay-art-scene\[hidden\]\s*\{\s*display:none!important/);
});
