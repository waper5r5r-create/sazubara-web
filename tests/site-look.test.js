// 새 디자인(2026-12-25)에서 꼭 지켜야 할 모습: 어두운 화면 기본, 글자 로고, 콘텐츠 9개, 화면 가격과 서버 가격
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {root,read,html,loadPage,fakeElement,payAreas}=require('./_page');
const SLUGS=['2027','ian','yeonseo','fork','siwoo','love','money','marriage','work'];
const won=n=>n.toLocaleString('ko-KR')+'원';
const text=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();

/* 화면을 그리기 전에 도는 밝기 코드를 실제로 돌려, 마지막에 남는 data-theme을 본다. 맨 앞 <html>에 적힌 값에서 시작한다 */
function themeAfterLoad(page,storage){
  const head=page.slice(0,page.search(/<\/head>/i)),written=[],doc=fakeElement(written),meta=fakeElement(written);
  const start=(page.match(/<html[^>]*data-theme="([^"]+)"/)||[])[1];if(start)doc.setAttribute('data-theme',start);
  meta.content=(page.match(/<meta name="theme-color" content="([^"]+)"/)||[])[1];
  const code=[...head.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(s=>s.includes('byeolcheop_theme'));
  assert.ok(code.length,'밝기 코드 없음');
  for(const s of code)vm.runInNewContext(s,{localStorage:storage,document:{documentElement:doc,querySelector:q=>/theme-color/.test(q)?meta:null},matchMedia:()=>({matches:false}),window:{},location:{search:'',hash:''}});
  return {theme:doc.getAttribute('data-theme'),bar:meta.content};
}
const saved=v=>({getItem:()=>v,setItem(){}}),broken={getItem(){throw new Error('막힘');}};

test('저장한 값이 없으면 어두운 화면, 손님이 밝음을 골랐을 때만 밝은 화면(결제·약관 화면도 같다)',()=>{
  for(const f of ['index.html','success.html','fail.html','legal.html','compat.html','404.html']){
    const page=read(f);
    const dark=themeAfterLoad(page,saved(null));assert.equal(dark.theme,'dark',f+' 기본');
    assert.equal(themeAfterLoad(page,saved('dark')).theme,'dark',f);
    assert.equal(themeAfterLoad(page,broken).theme,'dark',f+' 저장 공간이 막힌 브라우저');
    const light=themeAfterLoad(page,saved('light'));assert.notEqual(light.theme,'dark',f+' 밝음');
    if(dark.bar)assert.notEqual(light.bar,dark.bar,f+' 주소창 색도 함께 바뀐다');
  }
});

test('헤더 로고는 글자 별첩사주만 있고 그림이나 기호가 없다',()=>{
  const header=html.match(/<header class="app-header">[\s\S]*?<\/header>/)[0];
  const logo=header.match(/<(span|a|h1|div|button)\b[^>]*class="logo"[^>]*>([\s\S]*?)<\/\1>/);
  assert.ok(logo,'로고 없음');assert.equal(logo[2].trim(),'별첩사주');
  /* 단추 안의 선 아이콘은 괜찮고, 단추 밖에는 그림이 없어야 한다 */
  assert.doesNotMatch(header.replace(/<button\b(?![^>]*class="logo")[\s\S]*?<\/button>/g,''),/<(svg|img|picture|i)\b/);
  const css=fs.readdirSync(path.join(root,'assets/ui')).filter(f=>f.endsWith('.css')).map(f=>read('assets/ui/'+f)).join('\n')+html;
  for(const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))if(/\.logo(?![\w-])/.test(m[1]))assert.doesNotMatch(m[2],/url\(|content:\s*["'][^"']/,m[1].trim());
});

test('콘텐츠 9개가 모두 등록돼 있고 ?c= 주소로 그 콘텐츠가 열린다',()=>{
  const p=loadPage({expose:['CONTENTS']});
  assert.deepEqual([...p.CONTENTS].map(e=>e.slug).sort(),[...SLUGS].sort());
  const open=search=>loadPage({expose:['opened','openContentFromUrl'],search,fake:true,set:'var opened=[];openContentById=function(id){opened.push(String(id));};globalThis.history={state:null,replaceState:function(){}}'});
  for(const slug of SLUGS)for(const q of ['?c='+slug,'?utm_source=ig&c='+slug]){
    const page=open(q);page.openContentFromUrl();
    assert.deepEqual([...page.opened],[String(p.CONTENTS.filter(e=>e.slug===slug)[0].id)],q);
  }
  const none=open('?c=nothing');none.openContentFromUrl();assert.equal(none.opened.length,0,'없는 주소로는 아무것도 열리지 않는다');
});

test('가격: 콘텐츠 탭 표지와 결제 단추에 적힌 값이 서버가 받는 값과 같다',()=>{
  const server=require('../api/_contents'),{STAGE_PRICE}=require('../api/_report-access');
  const p=loadPage({expose:['CONTENTS','renderReportGrid','REPORT_LIST_FALLBACK','contentPrice'],fake:true});
  const price=Object.fromEntries([...p.CONTENTS].map(e=>[e.slug,server.priceOf(e.id,STAGE_PRICE.story)]));
  p.renderReportGrid(p.REPORT_LIST_FALLBACK);const tab=p.written.join('\n');
  for(const e of p.CONTENTS){
    assert.equal(p.contentPrice({id:e.id}),price[e.slug],e.slug);
    const at=tab.indexOf('data-report-id="'+e.id+'"'),cover=text(tab.slice(at,tab.indexOf('</button>',at)));
    assert.deepEqual(cover.match(/[\d,]+원/g),[won(price[e.slug])],e.slug+' 표지: '+cover);
  }
<<<<<<< HEAD
  /* 결제 단추. 자기 화면이 따로 있는 셋은 그 화면 코드에 적힌 값을 모두 본다 */
  const me=p.computeSaju({year:1995,month:5,day:18,hour:12,minute:0,isLunar:false,isLeapMonth:false,unknownTime:true,gender:'f',name:'지은',city:'서울',useCorrection:true});p.STATE.mySaju=me;
  const buy={},idOf=slug=>p.CONTENTS.filter(e=>e.slug===slug)[0].id,concept=slug=>server.byId(idOf(slug)).concept;
  for(const slug of ['love','money','marriage','work']){p.REPORT_READER.concept=concept(slug);buy[slug]=p.stageOfferHtml(concept(slug),'story');}
  const q={gan:me.day.gan,zhi:me.day.zhi,weak:'금',yg:me.year.gan,yz:me.year.zhi,mg:me.month.gan,mz:me.month.zhi,dg:me.day.gan,dz:me.day.zhi,gender:'f'};
  buy['2027']=p.newYearPageHtml(me,server.byId(idOf('2027')).read(q,{story:false}));
  const ian=html.slice(html.indexOf('function ianPageHtml('),html.indexOf('function openIanViewer('));
  assert.match(ian,/data-ian-buy>[^<]*'\+krwFmt\(IAN_CONCEPT\.price_krw\)\+'원/);buy.ian='<button data-ian-buy>'+won(p.CONTENTS.filter(e=>e.slug==='ian')[0].concept.price_krw)+'</button>';
  for(const [slug,f] of [['fork','assets/fork/fork.js'],['siwoo','assets/siwoo/siwoo.js'],['yeonseo','assets/yeonseo/yeonseo.js']])buy[slug]=read(f);
=======
  /* 결제 단추: 아무것도 사지 않은 손님에게 실제로 그려지는 결제 칸 9개. 무료 화면 전체에서 다른 가격이 나오지 않는다 */
  const areas=payAreas();assert.deepEqual(Object.keys(areas).sort(),[...SLUGS].sort());
>>>>>>> 7ba5c2b5c476ff55ecf9947b90ae21fd7df53267
  for(const slug of SLUGS){
    assert.deepEqual(areas[slug].button.match(/\d[\d,]*원/g),[won(price[slug])],slug+' 결제 단추');
    for(const f of text(areas[slug].html).match(/\d[\d,]*원/g))assert.equal(f,won(price[slug]),slug+' 결제 화면');
  }
});
