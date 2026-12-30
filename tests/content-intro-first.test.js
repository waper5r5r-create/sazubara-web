const test=require('node:test');
const assert=require('node:assert/strict');
const {html,read,loadPage}=require('./_page');
const css=read('assets/ui/plain.css');
const slugs=['marriage','2027','love','money','work','ian'];
const p=loadPage({fake:true,expose:['CONTENTS','COVERS','CI_GO','CI_TOC','contentIntroForm','contentPrice','contentIntroOffer','watchContentIntroOffer']});

test('소개 6개에서 생년월일 바로 다음에 무료 시작 단추가 있다',()=>{
 for(const slug of slugs){
  const h=p.contentIntroForm(slug);
  const order=['data-ci="yy"','data-ci="mm"','data-ci="dd"','data-ci="leap"','ci-submit ci-go','data-ci="name"','data-ci="gender"','data-ci="time"','data-ci="city"'];
  let prev=-1;
  for(const key of order){
   const at=h.indexOf(key);
   assert.ok(at>prev,slug+' '+key);
   prev=at;
  }
  assert.equal((h.match(/type="submit"/g)||[]).length,2,slug);
  assert.equal((h.match(/data-ci="err"/g)||[]).length,1,slug);
  assert.ok(h.includes(p.CI_GO[slug]),slug);
  assert.match(p.CI_GO[slug],/^무료로 /);
  assert.ok(p.CI_TOC[slug]!=null,slug);
  for(const val of ['solar','lunar','f','m'])assert.ok(h.includes('data-val="'+val+'"'),slug+' '+val);
  assert.match(h,/data-ci="leapRow" hidden/);
  assert.match(h,/data-ci="time"><option value="">몰라요/);
  assert.match(h,/data-ci="shiftNote" hidden/);
 }
});

test('대표 질문과 무료 범위, 전체 가격을 날짜보다 먼저 따로 보여 준다',()=>{
 const start=html.indexOf('function showContentIntro(');
 const src=html.slice(start,html.indexOf("trackStep('landing_view'",start));
 let prev=-1;
 for(const key of ['v.q','<b>무료</b>','v.free','<b>전체</b>','krwFmt(contentPrice(concept))','contentIntroForm(info.slug)']){
  const at=src.indexOf(key);
  assert.ok(at>prev,key);
  prev=at;
 }
 assert.doesNotMatch(src,/\d,\d{3}원/);
 for(const slug of slugs){
  assert.ok(p.COVERS[slug].q,slug);
  assert.match(p.COVERS[slug].free,/무료$/);
 }
});

test('날짜만 넣으면 남은 필수 칸으로 이동하고 입력을 마치면 기존 제출로 이어진다',()=>{
 const start=html.indexOf("var ciForm=root.querySelector('.ci-form')");
 const last="q('gender').addEventListener('click',function(){setTimeout(ciRefreshPrompt,0);});";
 const end=html.indexOf(last,start);
 assert.ok(start>=0&&end>start);
 const bind=new Function('root','q','window','setTimeout','opts',html.slice(start,end+last.length));
 for(const [name,gender,want,focus] of [
  ['',false,'이름을 적고 성별을 골라 주세요.','name'],
  ['  ',true,'이름이나 별명을 적어 주세요.','name'],
  ['지은',false,'성별을 골라 주세요.','gender'],
  ['지은',true,'','']
 ]){
  const events={};
  let focused='',scroll=null,prevented=false,stopped=false;
  const listen=(key,fn)=>{events[key]=fn;};
  const fields={
   yy:{value:'1994'},mm:{value:'05'},dd:{value:'12'},
   name:{value:name,focus(){focused='name';},addEventListener:listen},
   gender:{querySelector(s){return s==='button'?{focus(){focused='gender';}}:gender;},addEventListener:listen},
   err:{textContent:'',scrollIntoView(options){scroll=options;}}
  };
  const form={isConnected:true,addEventListener:listen,classList:{add(){}}};
  bind({querySelector:()=>form},k=>fields[k],{matchMedia:()=>({matches:false})},fn=>fn(),()=>({}));
  events.submit({preventDefault(){prevented=true;},stopImmediatePropagation(){stopped=true;}});
  assert.equal(fields.err.textContent,want);
  assert.equal(focused,focus);
  assert.equal(prevented,!!want);
  assert.equal(stopped,!!want);
  if(want)assert.equal(scroll.behavior,'smooth');
  else assert.equal(scroll,null);
 }
});

test('별도 첫 화면 3개는 표지의 무료 범위와 실제 결제 가격을 쓴다',()=>{
 const server=require('../api/_contents');
 const {STAGE_PRICE}=require('../api/_report-access');
 for(const slug of ['yeonseo','siwoo','fork']){
  const e=p.CONTENTS.find(x=>x.slug===slug);
  const price=server.priceOf(e.id,STAGE_PRICE.story);
  const free=p.COVERS[slug].free.replace(/\s*무료$/,'');
  assert.equal(p.contentIntroOffer(slug),'무료 '+free+' · 전체 '+price.toLocaleString('ko-KR')+'원');
 }
});

test('별도 첫 화면에 안내를 한 번 넣고 결제 복귀 화면은 건드리지 않는다',()=>{
 const watch=new Function('location','document','MutationObserver','URLSearchParams','contentIntroOffer','('+p.watchContentIntroOffer.toString()+')();');
 for(const [slug,selector] of [['yeonseo','.ys-fx-title .ys-title'],['siwoo','.jt-art'],['fork','.fk-app .fk-form']]){
  const lines=[];
  let disconnected=false;
  const parent={
   textContent:'안녕하세요. 사주 보는 헤드헌터, 시우예요.',
   querySelector:()=>null,
   insertBefore(line){lines.push(line);}
  };
  const target={parentNode:parent,appendChild(line){lines.push(line);}};
  const doc={body:{},querySelector:s=>s===selector?target:null,createElement:()=>({})};
  class Observer{
   observe(){}
   disconnect(){disconnected=true;}
  }
  watch({search:'?'+slug+'=1&resume=1'},doc,Observer,URLSearchParams,p.contentIntroOffer);
  assert.equal(lines.length,0,slug);
  watch({search:'?'+slug+'=1'},doc,Observer,URLSearchParams,p.contentIntroOffer);
  assert.equal(lines.length,1,slug);
  assert.equal(lines[0].textContent,p.contentIntroOffer(slug));
  assert.ok(disconnected,slug);
 }
});

test('모바일 표지는 짧은 화면에서도 날짜와 시작 단추 자리를 남긴다',()=>{
 assert.match(css,/\.ci \.cv-art\{[^}]*30svh/);
 assert.match(css,/max-height:700px\)\s*\{\s*\.ci \.cv-art\{height:180px\}/);
 assert.match(css,/\.ci \.ci-go\{[^}]*min-height:56px[^}]*background:#cf3341/);
 for(const [width,height] of [[390,844],[360,780],[390,660]]){
  const short=height<=700;
  const art=short?180:Math.min(264,Math.max(180,height*.30));
  const bottom=48+art+(short?12:16)+Math.ceil((short?22:23)*1.35*2)+(short?4:8)+48+(short?8:12)+44+48+44+(short?8:12)+56;
  assert.ok(bottom<=height,width+'x'+height+' 윤달과 두 줄 질문까지 포함한 단추 하단 '+bottom);
 }
});

test('입력을 다 채운 자리에도 시작 단추가 하나 더 있다',()=>{
 const form=html.slice(html.indexOf('function contentIntroForm('),html.indexOf('function contentIntroMore('));
 assert.equal((form.match(/type="submit"/g)||[]).length,2);
 assert.ok(form.lastIndexOf('ci-go-last')>form.indexOf('data-ci="city"'));
});
test('결과 요약과 이어 보기 글 모양은 콘텐츠 화면에 걸려 있다',()=>{
 for(const s of ['.free-answer{','.offer-answer>span{'])assert.ok(css.includes('#report-page-root '+s),s);
 assert.doesNotMatch(css,/#saju-result \.(free-answer|offer-answer)/);
});
