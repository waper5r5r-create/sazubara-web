#!/usr/bin/env node
/* 손님 여정 검사. 처음 온 손님으로 첫 화면 → 생일 → 결과 → 콘텐츠 탭 → 9개 무료 풀이 → 결제 단추 앞까지 실제로 누른다.

   쓰는 법
     node tools/e2e-journey.mjs                          이 저장소를 직접 띄워서 검사(서버를 따로 켤 필요 없음)
     node tools/e2e-journey.mjs --root ../a1226-dev      다른 작업 폴더를 검사
     node tools/e2e-journey.mjs --url http://localhost:8080   이미 켜 둔 로컬 서버를 검사
     --shots <폴더>  화면 캡처(푸터 개인정보는 가림)   --light  밝은 화면으로   --only 390,kakao  일부만   --json <파일>  결과 저장
   끝나는 값: 0 통과 / 1 문제 있음 / 2 실행 못 함

   안전
     - localhost·127.0.0.1 주소만 받는다. 크롬은 로컬과 구글 글꼴 말고는 어디에도 연결하지 못하게 막아 둔다(DB·실제 사이트·토스 접속 불가).
     - /api 는 서버로 보내지 않고 이 도구가 대신 답한다. 콘텐츠 목록과 무료 풀이는 api/_contents.js 의 함수를 '아무것도 사지 않은 손님'으로
       불러 만들고(읽기만), 나머지(통계·후기·구매 목록·설정)는 빈 답이다. 저장 요청(GET이 아닌 것)은 보내지 않고 센다. 키는 읽지 않는다.
     - 결제 단추는 누르지 않는다. 가격이 적힌 단추는 누르는 함수가 거부하고, 결제 요청이 나가면 실패로 적는다.

   검사하지 못하는 것: 실제 휴대폰, 실제 인스타·카카오톡 앱(여기서는 앱 이름표와 낮은 화면만 흉내), 휴대폰 키보드가 올라온 화면, 토스 결제창, 실제 서버와 DB. */
import {spawn} from 'node:child_process';import fs from 'node:fs';import http from 'node:http';import os from 'node:os';import path from 'node:path';
import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';

const args=process.argv.slice(2),opt=n=>{const i=args.indexOf('--'+n);return i<0?null:args[i+1];},has=n=>args.includes('--'+n);
const root=path.resolve(opt('root')||path.join(path.dirname(fileURLToPath(import.meta.url)),'..'));
const stop=m=>{console.error(m);process.exit(2);};
if(typeof WebSocket==='undefined')stop('node 22 이상이 필요해요.');
const LOCAL=['localhost','127.0.0.1'];
if(has('url')){let u;try{u=new URL(opt('url'));}catch{stop('주소를 읽지 못했어요.');}
  if(!/^https?:$/.test(u.protocol)||!LOCAL.includes(u.hostname))stop('로컬 주소(localhost, 127.0.0.1)만 검사해요: '+u.hostname);}
const chromePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>p&&fs.existsSync(p));
if(!chromePath)stop('크롬을 찾지 못했어요. CHROME_PATH로 알려 주세요.');

const IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ';
const ANDROID='Mozilla/5.0 (Linux; Android 15; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) ';
/* motion: 움직임을 켠 채로(나머지는 '움직임 줄이기'로 빠르게) · direct: 광고 주소(?c=)로 처음 들어온 손님까지 */
const VIEWS=[
  {key:'390',name:'390px 휴대폰',w:390,h:844,ua:IPHONE+'Version/18.5 Mobile/15E148 Safari/604.1',motion:true},
  {key:'360',name:'360px 휴대폰',w:360,h:780,ua:ANDROID+'Chrome/140.0.0.0 Mobile Safari/537.36'},
  {key:'insta',name:'인스타그램 안(390×660)',w:390,h:660,ua:IPHONE+'Mobile/15E148 Instagram 390.0.0.30.85 (iPhone16,1; iOS 18_5; ko_KR; ko; scale=3.00; 1179x2556)',direct:true},
  {key:'kakao',name:'카카오톡 안(360×600)',w:360,h:600,ua:ANDROID+'Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36 KAKAOTALK/25.9.0 (INAPP)'}
].filter(v=>!opt('only')||opt('only').split(',').includes(v.key));
if(!VIEWS.length)stop('--only 에는 390,360,insta,kakao 중에서 적어 주세요.');
const won=n=>n.toLocaleString('ko-KR')+'원';

/* ---------- 서버 흉내 ---------- */
const need=createRequire(path.join(root,'package.json'));
const server=need(path.join(root,'api/_contents.js'));
const GUEST={story:false,detail:false};
const STAGE=+(/STAGE_PRICE\s*=[^{]*\{\s*story:\s*(\d+)/.exec(fs.readFileSync(path.join(root,'api/_report-access.js'),'utf8'))||[])[1];
if(!STAGE)stop('api/_report-access.js 에서 기본 가격(STAGE_PRICE.story)을 찾지 못했어요.');
const FILES={newyear:'2027',ian:'ian',yeonseo:'yeonseo',jobtiming:'siwoo',fork:'fork',love:'love',wealth:'money',career:'work',marriage:'marriage'};
const CONTENTS=Object.entries(FILES).map(([f,slug])=>{const c=need(path.join(root,'api/_'+f+'-content.js')).concept;return {slug,id:String(c.id),title:c.title,price:server.priceOf(c.id,STAGE)};});
const catalog=server.catalog(server.CONTENTS.filter(c=>c.place===null).map(c=>({...c.concept,price_krw:STAGE})));
function answer(url,method){
  const p=url.pathname,q=Object.fromEntries(url.searchParams);
  if(method!=='GET')return [200,{ok:true}];
  if(p==='/api/reports/list'){
    if(!q.conceptId)return [200,{ok:true,rows:catalog}];
    const c=server.byId(q.conceptId);if(!c)return [404,{ok:false,error:'UNKNOWN_CONCEPT'}];
    const body=c.read(q,GUEST);return body?[200,{ok:true,...body}]:[400,{ok:false,error:'MISSING_SAJU'}];
  }
  if(p==='/api/config')return [200,{clientKey:'',tosspay:'off'}];
  return [200,{ok:true,rows:[]}];
}
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.mp4':'video/mp4','.woff2':'font/woff2','.json':'application/json','.xml':'text/xml','.txt':'text/plain'};
async function serve(){
  const s=http.createServer((req,res)=>{
    let p='/';try{p=decodeURIComponent(new URL(req.url,'http://x').pathname);}catch{}
    if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);
    if(!f.startsWith(root+path.sep)||p.startsWith('/api/')||!MIME[path.extname(f)]||!fs.existsSync(f)){res.writeHead(404);return res.end();}
    res.writeHead(200,{'content-type':MIME[path.extname(f)],'cache-control':'max-age=60'});fs.createReadStream(f).pipe(res);
  });
  await new Promise(r=>s.listen(0,'127.0.0.1',r));return s;
}

/* ---------- 크롬 ---------- */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* --no-proxy-server: 이 PC에서는 새 프로필 크롬이 프록시를 찾느라 첫 화면이 20~30초 멈춘다(사이트 문제가 아님) */
async function launch(){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bc-e2e-'));
  const proc=spawn(chromePath,['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--hide-scrollbars','--mute-audio','--no-proxy-server','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-background-networking','--disable-component-update','--disable-sync',
    '--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows',
    '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost , EXCLUDE 127.0.0.1 , EXCLUDE fonts.googleapis.com , EXCLUDE fonts.gstatic.com',...(process.env.CI?['--no-sandbox']:[]),'about:blank'],{stdio:'ignore'});
  const portFile=path.join(dir,'DevToolsActivePort');let line=null;
  for(let i=0;i<100&&!line;i++){await sleep(100);try{const t=fs.readFileSync(portFile,'utf8').split('\n');if(t[1])line=t;}catch{}}
  if(!line){proc.kill();throw new Error('크롬이 열리지 않았어요');}
  const ws=new WebSocket('ws://127.0.0.1:'+line[0]+line[1].trim());await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  let n=0;const wait=new Map(),on=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const w=wait.get(m.id);wait.delete(m.id);if(w)m.error?w[1](new Error(m.error.message)):w[0](m.result);}else{const f=on.get(m.sessionId);if(f)f(m.method,m.params);}};
  const send=(method,params={},sessionId)=>new Promise((r,j)=>{const id=++n;wait.set(id,[r,j]);ws.send(JSON.stringify({id,method,params,sessionId}));});
  return {send,on,async close(){
    try{await Promise.race([send('Browser.close'),sleep(1500)]);}catch{}try{ws.close();}catch{}
    if(proc.exitCode===null)await Promise.race([new Promise(r=>proc.once('exit',r)),sleep(2500)]);
    if(proc.exitCode===null)proc.kill();
    for(let i=0;i<5;i++)try{fs.rmSync(dir,{recursive:true,force:true});break;}catch{await sleep(300);}
  }};
}

/* 화면 안에서 쓰는 도구. 칸과 단추는 자리나 순서가 아니라 보이는 이름으로 찾는다 */
const IN_PAGE=`(()=>{
 const f=window.fetch;window.fetch=(u,o)=>{const m=((o&&o.method)||(u&&u.method)||'GET').toUpperCase();if(m!=='GET')__e2e_save(m+' '+(u.url||u));return m==='GET'?f(u,o):Promise.resolve(new Response('{"ok":true}',{status:200,headers:{'Content-Type':'application/json'}}));};
 navigator.sendBeacon=u=>{__e2e_save('BEACON '+u);return true;};
 const x=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,...a){if(m.toUpperCase()!=='GET'){__e2e_save(m+' '+a[0]);throw new Error('저장 요청은 막혀 있어요');}return x.call(this,m,...a);};
 const T=window.__t={el:null};
 /* 칸 이름: 읽어 주는 이름, 감싼 label, 자리 글, 바로 위 질문 */
 T.name=e=>{const out=[e.getAttribute('aria-label')||''];
  if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)){const l=e.closest('label'),fm=e.closest('form'),q=fm&&fm.querySelector('.ys-ask-q'),p=fm&&fm.previousElementSibling;out.push(l?l.textContent:'',e.placeholder||'',q?q.textContent:'',p&&!l?p.textContent.slice(0,60):'');}
  else out.push(e.textContent);return out.join(' ').replace(/\\s+/g,' ').trim();};
 T.seen=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return e.isConnected&&r.width>1&&r.height>1&&s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>.02&&!e.closest('[hidden],[inert]');};
 const BOXES=['.ys','.jt','.fk-app','#report-page-root','#intro-sheet-root>*','#birth-flow'];
 const pick=qs=>{for(const q of qs){const e=document.querySelector(q);if(e&&T.seen(e))return e;}return document.body;};
 T.box=()=>pick(BOXES);T.top=()=>pick(['.se',...BOXES]);
 T.all=(q,root)=>[...(root||document).querySelectorAll(q)].filter(e=>T.seen(e)&&!e.disabled);
 T.price=e=>(e.textContent.match(/\\d[\\d,]*원/)||[''])[0];
 /* 결제 단추: 콘텐츠 화면 안에서 가격이 적힌 단추(아래 붙는 안내 띠와 표지는 빼고) */
 T.pay=()=>T.all('button,a',T.box()).filter(e=>T.price(e)&&!e.closest('.reader-cta,.cv,.covers')).pop()||null;
 T.label=e=>e?(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\\s+/).slice(0,2).join('.'):'')):'없음';
 /* 단추 다섯 곳을 눌러 봤을 때 그 단추가 맞는지 */
 T.cover=e=>{const r=e.getBoundingClientRect(),out=[];for(const [a,b] of [[.5,.5],[.12,.5],[.88,.5],[.5,.2],[.5,.8]]){const X=r.left+r.width*a,Y=r.top+r.height*b,h=document.elementFromPoint(X,Y);if(!h||!(h===e||e.contains(h)))out.push(X<0||Y<0||X>=innerWidth||Y>=innerHeight?'화면 밖':T.label(h));}return out;};
 T.over=W=>{const out=[],d=document.documentElement,b=T.box();if(d.scrollWidth>W+1)out.push('문서 폭 '+d.scrollWidth);if(b!==document.body&&b.scrollWidth>b.clientWidth+1&&getComputedStyle(b).overflowX!=='hidden')out.push(T.label(b)+' 폭 '+b.scrollWidth);
  if(out.length){const w=[...b.querySelectorAll('*')].filter(e=>T.seen(e)&&e.getBoundingClientRect().right>W+1).pop();if(w)out.push('넘친 칸 '+T.label(w));}
  /* 옆으로 밀어 보는 줄이 아닌데 화면 밖으로 나간 단추와 제목 */
  for(const e of T.all('button,h1,h2,h3',b)){const r=e.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight*1.5||!e.textContent.trim()||(r.right<=W+1&&r.left>=-1))continue;let p=e.parentElement,row=false;while(p&&p!==document.body&&p!==b){if(/auto|scroll/.test(getComputedStyle(p).overflowX)&&p.scrollWidth>p.clientWidth+1)row=true;p=p.parentElement;}if(!row)out.push('화면 밖으로 나간 '+T.label(e)+' "'+e.textContent.trim().slice(0,14)+'"');}
  return out.slice(0,4);};
 T.bad=()=>((T.box().innerText||'').match(/.{0,12}(undefined|NaN|\\[object |불러오지 못했|가져오지 못했).{0,12}/)||[''])[0];
})()`;
const MASK=`(()=>{if(!document.getElementById('_m')){const e=document.createElement('style');e.id='_m';e.textContent='footer *,.site-legal *,.deep-foot *{color:transparent!important;text-decoration:none!important;border-color:transparent!important}footer p,footer a,footer div>span,.site-legal p,.site-legal a{background:rgba(128,128,128,.28)!important}';document.head.append(e);}
 const FT='footer,.site-legal,.deep-foot',re=/대표 ?정|사업자등록번호|\\d{3}-\\d{2}-\\d{5}|010-|@gmail|통신판매/;for(const e of document.querySelectorAll('body *'))if(!e.closest(FT)&&!e.children.length&&!/^(SCRIPT|STYLE)$/.test(e.tagName)&&re.test(e.textContent))e.style.visibility='hidden';})()`;

const results=[];
class Guest{
  constructor(chrome,view,base){Object.assign(this,{chrome,view,base,problems:[],saves:0});}
  problem(kind,msg){const t=kind+': '+msg;if(!this.problems.includes(t))this.problems.push(t);}
  async open(context,motion){
    const {send,on}=this.chrome;
    const {targetId}=await send('Target.createTarget',{url:'about:blank',newWindow:true,...(context?{browserContextId:context}:{})});this.target=targetId;
    const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});this.s=(m,p)=>send(m,p,sessionId);
    on.set(sessionId,(m,p)=>this.event(m,p));
    await Promise.all([this.s('Page.enable'),this.s('Runtime.enable'),this.s('Network.enable'),this.s('Runtime.addBinding',{name:'__e2e_save'}),
      this.s('Fetch.enable',{patterns:[{urlPattern:'*/api/*'},{urlPattern:'*/_vercel/*'}]}),
      this.s('Emulation.setDeviceMetricsOverride',{width:this.view.w,height:this.view.h,deviceScaleFactor:2,mobile:true}),this.s('Emulation.setTouchEmulationEnabled',{enabled:true}),
      this.s('Emulation.setUserAgentOverride',{userAgent:this.view.ua,acceptLanguage:'ko-KR'}),this.s('Emulation.setFocusEmulationEnabled',{enabled:true}),
      this.s('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:motion?'no-preference':'reduce'}]}),
      this.s('Page.addScriptToEvaluateOnNewDocument',{source:(has('light')?`try{localStorage.setItem('byeolcheop_theme','light')}catch(e){};`:'')+IN_PAGE})]);
    return this;
  }
  event(m,p){
    if(m==='Runtime.bindingCalled'){this.saves++;if(/unlock|tosspay/.test(p.payload))this.problem('결제','결제 요청이 나감 '+p.payload);return;}
    if(m==='Runtime.exceptionThrown'){const d=p.exceptionDetails;this.problem('화면 오류',(d.exception?.description||d.text).split('\n').slice(0,2).join(' ').slice(0,200));return;}
    if(m==='Runtime.consoleAPICalled'&&p.type==='error'){this.problem('화면 오류','console.error '+p.args.map(a=>a.value||a.description||'').join(' ').slice(0,160));return;}
    if(m==='Network.responseReceived'){const u=new URL(p.response.url);if(LOCAL.includes(u.hostname)&&p.response.status>=400&&!u.pathname.startsWith('/_vercel/'))this.problem('없는 파일',p.response.status+' '+u.pathname);return;}
    if(m==='Fetch.requestPaused'){
      const u=new URL(p.request.url);let code=404,body='';
      if(LOCAL.includes(u.hostname)&&u.pathname.startsWith('/api/')){
        let r;try{r=answer(u,p.request.method);}catch(e){r=[500,{ok:false}];this.problem('서버 함수',u.pathname+' '+e.message);}
        code=r[0];body=JSON.stringify(r[1]);
        if(p.request.method!=='GET'){this.saves++;if(/unlock/.test(u.pathname))this.problem('결제','결제 요청이 나감 '+u.pathname);}
      }
      this.s('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:code,responseHeaders:[{name:'Content-Type',value:'application/json; charset=utf-8'}],body:Buffer.from(body).toString('base64')}).catch(()=>{});
    }
  }
  async ev(expression){const r=await this.s('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error('검사 코드 오류 '+(r.exceptionDetails.exception?.description||'').slice(0,200));return r.result.value;}
  /* 화면이 바뀌는 중에는 잠깐 오류가 날 수 있어 시간 안에서 다시 묻는다 */
  async until(expression,ms,what){const end=Date.now()+ms;let err='';for(;;){try{if(await this.ev(expression))return;err='';}catch(e){err=' ('+e.message+')';}if(Date.now()>end)throw new Error(what+' 기다리다 멈춤'+err);await sleep(70);}}
  async go(url){await this.s('Page.navigate',{url:this.base+url});await this.until(`location.href!=='about:blank'&&document.readyState!=='loading'&&!!window.__t`,10000,'화면 열기');}
  /* find: 요소 하나를 고르는 식. 화면 안으로 옮기고, 가려지지 않았는지 본 뒤 진짜로 누른다 */
  async press(find,what,{optional=false,scroll=true,hold=0}={}){
    const got=await this.ev(`(()=>{const e=${find};__t.el=e||null;if(!e)return '';if(__t.price(e)&&!e.closest('.cv,[data-report-id]'))return 'PAY';if(${scroll}){const r=e.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-70)e.scrollIntoView({block:'center',behavior:'instant'});}return 'ok';})()`);
    if(got==='PAY')throw new Error('가격이 적힌 단추는 누르지 않아요: '+what);
    if(!got){if(optional)return false;throw new Error(what+' 단추를 찾지 못함');}
    let c=[],last='';const end=Date.now()+1500;
    for(;;){
      const r=await this.ev(`(()=>{const e=__t.el;if(!e||!__t.seen(e))return null;const r=e.getBoundingClientRect();return {c:__t.cover(e),x:r.left+r.width/2,y:r.top+r.height/2};})()`);
      if(!r)return true; /* 누르기 전에 장이 저절로 넘어가 단추가 사라짐 */
      const at=Math.round(r.x)+','+Math.round(r.y);
      if(!r.c.length&&at===last){const b={x:r.x,y:r.y,button:'left',clickCount:1};await this.s('Input.dispatchMouseEvent',{type:'mousePressed',...b});if(hold)await sleep(hold);await this.s('Input.dispatchMouseEvent',{type:'mouseReleased',...b});return true;}
      c=r.c;last=at;if(Date.now()>end)break;await sleep(60);
    }
    if(c.length)this.problem('가려진 단추',what+' ← '+[...new Set(c)].join(', '));
    await this.ev('__t.el&&__t.el.click()');return true;
  }
  async type(find,value,what){await this.press(find,what);await this.ev('__t.el&&__t.el.focus({preventScroll:true})');await this.s('Input.insertText',{text:value});}
  async look(where){for(const o of await this.ev(`__t.over(${this.view.w})`))this.problem('가로 넘침',where+' '+o);const b=await this.ev('__t.bad()');if(b)this.problem('깨진 글',where+' "'+b+'"');}
  async shot(name){if(!opt('shots'))return;fs.mkdirSync(opt('shots'),{recursive:true});await this.ev(MASK);const {data}=await this.s('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(path.join(opt('shots'),this.view.key+'_'+name+'.jpg'),Buffer.from(data,'base64'));}
  async close(){try{await this.chrome.send('Target.closeTarget',{targetId:this.target});}catch{}}
}

/* 빈칸에 무엇을 적을지: 칸의 이름표를 보고 정한다. 위에서부터 먼저 맞는 것 */
const FILL=[[/그 사람 이름/,'민수'],[/그 사람 생일/,'19930210'],[/태어난 해/,'1995'],[/태어난 달/,'05'],[/태어난 날 \(양력\)|내 생일|1995\.05\.20/,'19950518'],[/태어난 날/,'18'],[/이름|별명/,'지은']];
const FIELDS=`__t.all('input:not([type=checkbox]):not([type=radio]):not([type=hidden])',__t.top()).filter(e=>!e.value&&!e.closest('.bf-exact'))`;
const valueFor=n=>(FILL.find(f=>f[0].test(n))||[])[1];
async function fillFields(g){
  let did=false;
  for(let i=0;i<8;i++){
    const names=await g.ev(FIELDS+'.map(__t.name)'),at=names.findIndex(valueFor);if(at<0)break;
    await g.type(FIELDS+'['+at+']',valueFor(names[at]),names[at].slice(0,20)+' 칸');did=true;await sleep(40);
  }
  return did;
}
const button=re=>`__t.all('button,[role=button]',__t.top()).find(e=>${re}.test(__t.name(e)))`;

/* 생일 입력: 장의 순서를 모른 채, 지금 보이는 장에서 할 수 있는 것을 한다 */
async function birth(g){
  const left=`!!document.querySelector('#birth-flow')&&__t.top().id==='birth-flow'&&!!__t.all('#birth-flow .bf-page')[0]`;
  await g.until(left,4000,'생일 입력 화면');
  const seen=new Set(),end=Date.now()+25000;
  const page=()=>g.ev(`(()=>{const p=__t.all('#birth-flow .bf-page')[0];return p?p.dataset.page+'|'+(p.querySelector('h2')||{}).textContent:'';})()`);
  while(await g.ev(left)){
    if(Date.now()>end)throw new Error('생일 입력이 끝나지 않음: '+await page());
    const now=await page();if(!now){await sleep(80);continue;}
    if(!seen.has(now)){seen.add(now);await g.look('생일 입력 "'+now.split('|')[1]+'"');await g.shot('입력'+seen.size);}
    await fillFields(g);if(await page()!==now)continue;
    if(await g.ev(`!!__t.all('#birth-flow button').find(e=>/^여성/.test(e.textContent.trim())&&!e.classList.contains('on'))`))await g.press(button('/^여성/'),'여성',{optional:true});
    await sleep(60);if(!await g.ev(left)||await page()!==now)continue;
    for(const [re,what] of [['/시간을 몰라요/','시간을 몰라요'],['/^건너뛰기/','건너뛰기'],['/^다음/','다음'],['/풀이 보기|결과 보기|이대로/','풀이 보기']])
      if(await g.ev('!!'+button(re))){await g.press(button(re),'생일 입력의 '+what,{optional:true});break;}
    const t=Date.now();while(Date.now()-t<700&&await g.ev(left)&&await page()===now)await sleep(60);
  }
  if(seen.size<2)g.problem('생일 입력','장이 '+seen.size+'개만 지나감');
}

/* 콘텐츠 한 편: 결제 단추가 보일 때까지 묻는 말에 답하며 앞으로 간다 */
async function walk(g,c,where){
  const end=Date.now()+75000;let last='',same=0;
  while(!await g.ev(`__t.top()===__t.box()&&!!__t.pay()`)){
    if(Date.now()>end)throw new Error('결제 단추까지 가지 못함. 지금 화면 "'+(await g.ev(`(__t.top().innerText||'').replace(/\\s+/g,' ').slice(0,80)`))+'"');
    if(await g.ev(`__t.top().classList.contains('se')`)){await g.press(`document.querySelector('.se .se-skip')`,'진입 장면 건너뛰기',{optional:true});await sleep(150);continue;}
    if(await fillFields(g)){await g.look(where);await g.press(`__t.all('form button:not([type=button])',__t.top())[0]`,'답 보내기',{optional:true});await sleep(100);continue;}
    /* 길게 눌러야 다음 장이 열리는 자리(이안의 시향지) */
    if(await g.ev(`!!__t.all('.ian-hold:not(.is-done) .ian-strip',__t.top())[0]`)){await g.press(`__t.all('.ian-hold:not(.is-done) .ian-strip',__t.top())[0]`,'시향지 길게 누르기',{hold:1350});await sleep(800);continue;}
    if(await g.press(`__t.all('button',__t.top()).find(e=>/^(시간|생일)을 몰라/.test(__t.name(e))&&!e.closest('.chosen,.out')&&!e.classList.contains('on'))`,'몰라요',{optional:true})){await sleep(120);continue;}
    const next=await g.ev(`(()=>{const T=__t,b=T.top(),bad=/뒤로|닫기|돌아가기|이전|공유|저장|처음으로|소리|다른 생일|다시 불러|맡아|상단|위로/,ok=e=>!e.closest('.chosen,.out')&&!T.price(e)&&!bad.test(T.name(e));
      const one=T.all('.ys-ask .ys-send,.ys-choices button,.ys-letter .ys-skip,.ys-go,.jt-chip:not(.on),.jt-next,.fk-next,.ian-door',b).filter(ok)[0]||T.all('button',b).filter(e=>/계속|다음|보기|열기|펼치/.test(T.name(e))&&ok(e)&&!e.closest('summary,.ny-nav')).pop();T.next=one||null;return one?T.name(one).slice(0,30):'';})()`);
    if(next){same=next===last?same+1:0;last=next;if(same>8)throw new Error('"'+next+'"를 눌러도 넘어가지 않음');await g.press('__t.next',next,{optional:true});await sleep(120);}
    else{await g.ev(`(()=>{const v=document.querySelector('.ys-vn-box');if(v&&__t.seen(v)&&!document.querySelector('.ys-layer'))v.click();})()`);await sleep(100);}
  }
  await g.look(where);
  if(await g.ev(`(__t.box().innerText||'').replace(/\\s/g,'').length`)<200)g.problem('무료 풀이',where+' 글이 너무 짧음');
  const height=await g.ev(`(()=>{const b=[__t.box(),...__t.box().querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+100&&/auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a,c)=>c.scrollHeight-a.scrollHeight)[0]||document.scrollingElement;__t.sc=b;return b.scrollHeight;})()`);
  for(const part of [.3,.6]){
    await g.ev(`__t.sc.scrollTo({top:${Math.round(height*part)},behavior:'instant'})`);await sleep(140);await g.look(where+' 중간');
    const bar=await g.ev(`(()=>{const b=document.querySelector('.reader-cta.on');return b?__t.price(b):'';})()`);if(bar&&bar!==won(c.price))g.problem('가격 불일치',where+' 아래 띠 '+bar+' ≠ 서버 '+won(c.price));
  }
  /* 결제 단추 앞: 누르지 않고 보기만 한다 */
  let pay;for(let i=0;i<14;i++){
    pay=await g.ev(`(()=>{const e=__t.pay();if(!e)return null;const r0=e.getBoundingClientRect();if(r0.top<60||r0.bottom>innerHeight-60)e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return {text:e.textContent.trim().replace(/\\s+/g,' '),price:__t.price(e),h:Math.round(r.height),l:Math.round(r.left),r:Math.round(r.right),cover:__t.cover(e)};})()`);
    if(pay&&!pay.cover.length)break;await sleep(120);
  }
  if(!pay)throw new Error('결제 단추가 사라짐');
  if(pay.cover.length)g.problem('가려진 단추',where+' 결제 단추 ← '+[...new Set(pay.cover)].join(', '));
  if(pay.price!==won(c.price))g.problem('가격 불일치',where+' 결제 단추 '+pay.price+' ≠ 서버 '+won(c.price));
  if(pay.h<44)g.problem('작은 단추',where+' 결제 단추 높이 '+pay.h+'px');
  if(pay.l<0||pay.r>g.view.w)g.problem('가로 넘침',where+' 결제 단추');
  await g.look(where+' 결제 앞');return pay.text;
}

async function run(g,name,fn){
  const t=Date.now();let note='';
  try{note=await fn()||'';}catch(e){g.problem('멈춤',e.message);await g.shot('실패_'+name.replace(/[^\w가-힣]/g,'')).catch(()=>{});}
  results.push({view:g.view.key,name,ok:!g.problems.length,problems:g.problems,note,seconds:+((Date.now()-t)/1000).toFixed(1),saves:g.saves});
  await g.close();
}

async function visit(view,base){
  const chrome=await launch();
  try{
    /* 1. 처음 온 손님 */
    const g=await new Guest(chrome,view,base).open(null,!!view.motion);let arrived=false;
    await run(g,'첫 화면 → 생일 → 결과 → 콘텐츠 탭',async()=>{
      await g.go('/');await g.until(`!!document.querySelector('.home-go[data-open-birth]')`,8000,'첫 화면');await g.ev('Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,4000))]).then(()=>1)');
      const theme=await g.ev(`document.documentElement.getAttribute('data-theme')||'light'`);if(theme!==(has('light')?'light':'dark'))g.problem('밝기','처음 온 손님에게 '+theme);
      const main=await g.ev(`(()=>{const e=document.querySelector('.home-go'),r=e.getBoundingClientRect();return {c:__t.cover(e),top:Math.round(r.top),bottom:Math.round(r.bottom)};})()`);
      if(main.c.length)g.problem('가려진 단추','첫 화면 큰 단추가 스크롤 없이 다 보이지 않음('+main.top+'~'+main.bottom+'px) ← '+[...new Set(main.c)].join(', '));
      await g.look('첫 화면');await g.shot('1_첫화면');
      await g.press(`document.querySelector('.home-go')`,'첫 화면 큰 단추');await birth(g);
      await g.until(`(()=>{const r=document.querySelector('#saju-result');return r&&!r.hidden&&r.innerText.length>300&&__t.top()===document.body;})()`,8000,'결과 화면');await sleep(300);
      if(!await g.ev(`/지은/.test(document.querySelector('#saju-result').innerText)`))g.problem('결과','적은 이름이 결과에 없음');
      await g.shot('2_결과');const H=await g.ev('document.documentElement.scrollHeight');
      for(let i=0;i<4;i++){await g.ev(`scrollTo({top:${Math.round(H*i/4)},behavior:'instant'})`);await sleep(90);await g.look('결과');}
      await g.ev(`scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})`);await sleep(150);await g.look('결과 맨 아래');await g.shot('2_결과_맨아래');
      const tab=async(name,view)=>{await g.press(`__t.all('nav button').find(e=>e.textContent.trim()==='${name}')`,'아래 탭 '+name,{scroll:false});await g.until(`!document.querySelector('#view-${view}').hidden&&document.querySelector('#view-${view}').innerText.length>40`,6000,name+' 탭');await sleep(150);await g.look(name+' 탭');};
      await tab('오늘의 운세','today');await tab('궁합','compat');await tab('콘텐츠','reports');
      await g.until(`document.querySelectorAll('#view-reports [data-report-id]').length>=9`,6000,'콘텐츠 표지 9개');await g.shot('3_콘텐츠탭');
      const covers=await g.ev(`[...document.querySelectorAll('#view-reports [data-report-id]')].map(e=>[e.dataset.reportId,__t.price(e),e.disabled])`);
      for(const c of CONTENTS){
        const m=covers.filter(x=>x[0]===c.id);if(m.length!==1){g.problem('콘텐츠 탭',c.slug+' 표지가 '+m.length+'개');continue;}
        if(m[0][1]!==won(c.price))g.problem('가격 불일치',c.slug+' 표지 '+m[0][1]+' ≠ 서버 '+won(c.price));if(m[0][2])g.problem('콘텐츠 탭',c.slug+' 표지가 눌리지 않음');
      }
      arrived=true;return '표지 '+covers.length+'개';
    });
    /* 2. 같은 손님이 콘텐츠 탭에서 표지를 눌러 9개를 읽는다 */
    const jobs=[],slow=['yeonseo','ian','siwoo'],order=[...CONTENTS].sort((a,b)=>slow.includes(b.slug)-slow.includes(a.slug));
    if(arrived)for(const c of order)jobs.push(async()=>{
      const t=await new Guest(chrome,view,base).open(null,!!view.motion);
      await run(t,c.slug+' '+c.title,async()=>{
        await t.go('/#reports');const find=`[...document.querySelectorAll('#view-reports [data-report-id]')].find(e=>e.dataset.reportId===${JSON.stringify(c.id)})`;
        await t.until('!!'+find,8000,c.slug+' 표지');await t.press(find,c.slug+' 표지');
        await t.until(`!!window.__t&&__t.box()!==document.body`,9000,c.slug+' 화면');const pay=await walk(t,c,c.slug);await t.shot('4_'+c.slug+'_결제앞');return pay;
      });
    });
    else results.push({view:view.key,name:'콘텐츠 9개',ok:false,problems:['멈춤: 앞 단계가 끝나지 않아 열어 보지 못함'],note:'',seconds:0,saves:0});
    /* 3. 광고 주소(?c=)로 처음 들어온 손님. 저장된 것이 하나도 없는 새 창에서 연다 */
    if(view.direct)for(const c of order)jobs.push(async()=>{
      const {browserContextId}=await chrome.send('Target.createBrowserContext'),t=await new Guest(chrome,view,base).open(browserContextId,false);
      await run(t,'광고 주소 ?c='+c.slug,async()=>{
        await t.go('/?utm_source=ig&c='+c.slug);await t.until(`!!window.__t&&__t.box()!==document.body`,9000,'?c='+c.slug+' 화면');
        if(await t.ev(`!!document.querySelector('#intro-sheet-root form')`)){
          await t.look('?c='+c.slug+' 소개');await t.shot('5_광고_'+c.slug);await fillFields(t);await t.press(button('/^여성/'),'여성');
          await t.press(`__t.all('#intro-sheet-root form button:not([type=button])')[0]`,'앞부분 무료로 보기');await t.until(`!document.querySelector('#intro-sheet-root form')&&__t.box()!==document.body`,9000,c.slug+' 본문');
        }
        return walk(t,c,'?c='+c.slug);
      });
      await chrome.send('Target.disposeBrowserContext',{browserContextId}).catch(()=>{});
    });
    await Promise.all(Array.from({length:4},async()=>{for(let j;(j=jobs.shift());)await j();}));
  }finally{await chrome.close();}
}

const began=Date.now();let own=null,base=has('url')?new URL(opt('url')).origin:'';
if(!base){own=await serve();base='http://127.0.0.1:'+own.address().port;}
let done=[];
try{done=await Promise.allSettled(VIEWS.map(v=>visit(v,base)));}
finally{if(own){own.closeAllConnections();own.close();}}
let failed=0;
for(const v of VIEWS){console.log('\n■ '+v.name);for(const r of results.filter(r=>r.view===v.key)){if(!r.ok)failed++;console.log((r.ok?'  ✔ ':'  ✖ ')+r.name+' ('+r.seconds+'초)'+(r.note?' — '+r.note:''));for(const p of r.problems)console.log('      '+p);}}
const seconds=((Date.now()-began)/1000).toFixed(1),broken=done.filter(d=>d.status==='rejected');
console.log('\n'+results.length+'개 중 통과 '+(results.length-failed)+', 문제 '+failed+' · '+seconds+'초 · 막은 저장 요청 '+results.reduce((a,r)=>a+r.saves,0)+'개');
if(opt('json'))fs.writeFileSync(opt('json'),JSON.stringify({seconds:+seconds,results},null,1));
for(const b of broken)console.error('실행 못 함:',b.reason);
process.exit(broken.length?2:failed?1:0);
