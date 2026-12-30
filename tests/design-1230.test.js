const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {root,read,html,loadPage,payAreas}=require('./_page');
const ys=read('assets/yeonseo/yeonseo.js'),css=read('assets/ui/plain.css');
test('여우 장부 무료 달력은 가린 날의 위치를 드러내지 않아요',()=>{
 assert.doesNotMatch(ys,/fire hide/);
 assert.match(ys,/k in lightKeys\?\(lightKeys\[k\]===0\?'fire':''\)/);
});
test('결제 칸 9곳 모두 단추 앞에 큰 가격이 한 번 있고 단추 가격과 같아요',()=>{
 for(const [slug,a] of Object.entries(payAreas())){
  const p=a.before.match(/<p class="pay-price"><span>[^<]+<\/span><b>([\d,]+)원<\/b><\/p>/g)||[];
  assert.equal(p.length,1,slug);assert.ok(p[0].includes(a.price.toLocaleString('ko-KR')+'원'),slug);
  assert.ok(a.before.indexOf('class="pay-art ')<a.before.indexOf('class="pay-price"'),slug);
 }
});
test('시간을 모르면 세 기둥이라고 말해요',()=>{
 const p=loadPage({expose:['shinsalCardHtml']});
 assert.match(p.shinsalCardHtml(['dohwa'],false),/세 기둥/);assert.match(p.shinsalCardHtml(['dohwa'],true),/네 기둥/);
});
test('궁합 점수는 만점과 점수대 뜻을 함께 적어요',()=>{assert.match(html,/100점 만점/);assert.doesNotMatch(html,/작은 오해만 조심하면 되는/);});
test('무료로 보는 결혼·이직 영상 파일이 있어요',()=>{
 for(const [src,vid] of [[html,'wedtease'],[read('assets/siwoo/siwoo.js'),'jttease']]){assert.ok(src.includes('data-vid=\\"'+vid)||src.includes('data-vid="'+vid));assert.ok(fs.statSync(root+'/assets/scene/'+vid+'.mp4').size>1e5);}
});
test('여우 장부는 밝은 화면에서도 밝은 글씨를 써요',()=>assert.match(css,/\.ys\{--p-ink:#ece8df/));
test('결제 앞 그림은 얼굴이 있는 위쪽을 남기고 가로 그림은 통째로 보여 준다',()=>{
 assert.match(css,/:not\(\.pay-art-wealth\) \.pay-art-scene>img\{height:auto;max-height:none;aspect-ratio:3\/2;object-fit:cover;object-position:50% 0;/);
 assert.match(css,/pay-art-siwoo \.pay-art-scene>img\{aspect-ratio:12\/11;object-position:50% 46%/);
});
