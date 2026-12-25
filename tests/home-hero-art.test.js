// 홈 첫 화면 그림: 다온 1장. 초대 링크 화면에는 넣지 않고, 주소로 다른 후보 그림을 바꿔 보는 기능도 없다
const test=require('node:test');const assert=require('node:assert');const vm=require('node:vm');
const {html,scripts,loadPage,imagesIn,exists,fakeElement}=require('./_page');
const hero=opt=>loadPage(Object.assign({expose:['starHeroHtml']},opt)).starHeroHtml();
const art=h=>(h.match(/<div class="home-art[\s\S]*?<\/div>/)||[''])[0];

test('홈 히어로: 다온 그림(휴대폰용·큰 화면용) 파일이 있고, 미리 받는 그림과 주소가 같다',()=>{
  const used=imagesIn(art(hero()));
  assert.ok(used.length>=1&&used.every(p=>p.startsWith('/assets/daon/')),used.join());
  for(const p of used)assert.ok(exists(p),p);
  /* 첫 그림을 미리 받는 코드가 다른 그림을 받으면 같은 화면에서 두 번 받게 된다 */
  const preload=scripts.find(s=>s.includes("l.rel='preload'"));assert.ok(preload,'미리 받기 코드 없음');
  for(const phone of [true,false]){
    const head=[];
    vm.runInNewContext(preload,{location:{search:'',hash:''},localStorage:{getItem:()=>null},matchMedia:()=>({matches:phone}),document:{head:{appendChild:e=>head.push(e)},createElement:()=>fakeElement([])}});
    assert.equal(head.length,1);assert.ok(used.includes(head[0].href),head[0].href+' 는 첫 화면에 쓰지 않는 그림');
  }
});
test('홈 히어로: 다온 고정, 초대 링크 화면은 제외, 후보 전환 기능 없음',()=>{
  const invited=hero({set:'INVITE_LANDING=true'});
  assert.ok(art(invited),'초대 화면 그림 칸');assert.ok(!invited.includes('/assets/daon/'),'초대 화면에 다온이 나오면 안 된다');
  for(const p of imagesIn(art(invited)))assert.ok(exists(p),p);
  assert.equal(hero({search:'?hero=ian'}),hero());assert.equal(hero({search:'?hero=off'}),hero());
  assert.doesNotMatch(html,/heroArt\(|HERO_ARTS/);
});
