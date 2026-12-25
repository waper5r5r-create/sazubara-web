// 화면 통일 점검: 화면마다 실제로 보이는 글자 크기·글자색·줄간격·버튼 모서리 종류와 가로 넘침을 센다.
// 사용: node scripts/measure-ui.js [폭=390] [화면이름,..|all] [사이트 폴더=지금 폴더]
// 가짜 사주와 가짜 결제 상태로 이 컴퓨터 안에서만 연다. 사이트 배포에는 들어가지 않는다(.vercelignore).
// 기준: 글자 크기 7가지, 글자색 25가지, 가로 넘침 0. 넘으면 종료 코드 1.
// 재지 않는 것: 그림(svg) 속 글자, 연서·이직(시우)·이안의 연출 장면.
const http=require('http'),fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os');
const [,,WIDTH='390',ONLY='all',ROOT='.']=process.argv,root=path.resolve(ROOT),MAX_SIZE=7,MAX_COLOR=25;
const CHROME=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
process.env.SUPABASE_URL='https://database.invalid';process.env.SUPABASE_SERVICE_ROLE_KEY='test';process.env.TOSS_SECRET_KEY='test';
const T={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.mp4':'video/mp4','.jpg':'image/jpeg','.woff2':'font/woff2'};
function serve(root,port,PAID){const c=require(path.join(root,'api/_contents.js'));return http.createServer((q,r)=>{const u=new URL(q.url,'http://x'),p0=decodeURIComponent(u.pathname);const js=(b)=>{r.writeHead(200,{'content-type':'application/json'});r.end(JSON.stringify(b));};
 if(p0==='/api/reports/list'){const g=Object.fromEntries(u.searchParams),paid=PAID;if(!g.conceptId)return js({ok:true,rows:LIST});const m=c.byId(g.conceptId);if(!m)return js({ok:true,rows:[],access:{}});return js({ok:true,...(m.read(g,{story:paid,detail:paid})||{})});}
 if(p0.startsWith('/api/'))return js({});let p=p0.endsWith('/')?p0+'index.html':p0;const f=path.join(root,p);if(!f.startsWith(path.resolve(root))||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('');}
 r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(port);}
const LIST=JSON.parse(fs.readFileSync(path.join(root,'index.html'),'utf8').match(/REPORT_LIST_FALLBACK=(\[.*?\]);/)[1]).map(c=>({...c,active:true}));
const LOVE='운명의-사람은-언제-올까-fyq1z',WEALTH='타고난-재물복은-얼마나-될까-k7dxw',MARR='dc6f87f4-86a7-47ce-ae91-3f6715dee2b0';
const tab=t=>`(await U(()=>document.querySelector(".tab-btn[data-tab=${t}]"))).click();await W(1200);`;
const card=q=>tab('reports')+`(await U(()=>[...document.querySelectorAll('[data-report-id]')].find(x=>x.dataset.reportId===${JSON.stringify(q)}||x.textContent.includes(${JSON.stringify(q)})))).click();await W(2000);`;
const fork="await U(()=>document.querySelector('.fk-app .fk-body')&&document.querySelector('.fk-app .fk-body').textContent.length>200);await W(500);";
// 이름: [결제한 상태인가, 여는 방법, 주소]
const screens={home:[0,''],today:[0,tab('today')],compat:[0,tab('compat')],reports:[0,tab('reports')],
 love:[0,card(LOVE)],love_paid:[1,card(LOVE)],wealth:[0,card(WEALTH)],wealth_paid:[1,card(WEALTH)],career:[0,card('7c5db9e6-59cb-4a81-8b0a-73da4db7b051')],career_paid:[1,card('7c5db9e6-59cb-4a81-8b0a-73da4db7b051')],marriage:[0,card(MARR)],marriage_paid:[1,card(MARR)],
 newyear:[0,card('20270101-7a3e-4c1d-9b52-6d0e8f4a1c27')+'await W(4000);'],newyear_paid:[1,card('20270101-7a3e-4c1d-9b52-6d0e8f4a1c27')+'await W(4000);'],fork:[0,fork,'?fork=1&resume=1'],fork_paid:[1,fork,'?fork=1&resume=1']};
const AUDIT="(()=>{const root=document.querySelector('#report-page-root')||document.querySelector('.fk-app')||document.body,fs={},co={},ex={},cx={},lh={},rad={};const vis=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return r.width>1&&r.height>1&&s.visibility!=='hidden'&&(e.checkVisibility?e.checkVisibility():true)};\nroot.querySelectorAll('details').forEach(d=>d.open=true);root.querySelectorAll('*').forEach(e=>{if(e.closest('svg,.se-wrap,.story-entry,noscript,script,style'))return;if(!vis(e))return;const s=getComputedStyle(e);const cl=(typeof e.className==='string'?e.className:'').trim().split(/\\\\s+/)[0],pc=(e.parentElement&&typeof e.parentElement.className==='string'?e.parentElement.className:'').trim().split(/\\\\s+/)[0];const nm=(pc?'.'+pc+'>':'')+(cl?'.'+cl:e.tagName.toLowerCase());\nif([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())){const f=parseFloat(s.fontSize)+'';fs[f]=(fs[f]||0)+1;(ex[f]=ex[f]||{})[nm]=1;co[s.color]=(co[s.color]||0)+1;(cx[s.color]=cx[s.color]||{})[nm]=1;if(s.lineHeight!=='normal'){const q=(parseFloat(s.lineHeight)/parseFloat(s.fontSize)).toFixed(2);lh[q]=(lh[q]||0)+1;}}\nif(e.matches('button,.btn-primary,.share-btn')){rad[s.borderRadius]=(rad[s.borderRadius]||0)+1;}});\nconst k=o=>Object.fromEntries(Object.entries(o).map(([a,b])=>[a,Object.keys(b).slice(0,8)]));\nreturn JSON.stringify({fs,co,lh,rad,ex:k(ex),cx:k(cx),over:document.documentElement.scrollWidth-innerWidth})})()";
(async()=>{
 const srv=[serve(root,4411,false),serve(root,4412,true)],prof=fs.mkdtempSync(path.join(os.tmpdir(),'measure-'));
 const ch=cp.spawn(CHROME,['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--no-first-run','--disable-gpu','--no-proxy-server','--disable-background-networking','--hide-scrollbars','--force-prefers-reduced-motion','about:blank'],{stdio:['ignore','ignore','pipe']});
 const url=await new Promise(r=>{let b='';ch.stderr.on('data',d=>{b+=d;const m=b.match(/ws:\/\/\S+/);if(m)r(m[0]);});}),s=new WebSocket(url);await new Promise(r=>s.onopen=r);
 let id=0,bad=0;const cb={};s.onmessage=e=>{const m=JSON.parse(e.data);if(cb[m.id]){cb[m.id](m);delete cb[m.id];}};
 const send=(method,params={},sessionId)=>new Promise(r=>{const i=++id;cb[i]=r;s.send(JSON.stringify({id:i,method,params,sessionId}));}),W=ms=>new Promise(r=>setTimeout(r,ms));
 const names=ONLY==='all'?Object.keys(screens):ONLY.split(','),jobs=names.flatMap(n=>['light','dark'].map(th=>[n,th])),rows={};
 const state=JSON.stringify({lastForm:null,mySajuOpts:{year:1995,month:5,day:18,hour:14,minute:30,isLunar:false,isLeapMonth:false,unknownTime:false,gender:'f',name:'지은',city:'서울',useCorrection:true}}),resume=JSON.stringify({name:'지은',bd:'19950518',g:'f',t:null,city:'',concern:'quit'});
 async function work(){for(let j;j=jobs.shift();){const [n,th]=j,[paid,act,query='']=screens[n],c=(await send('Target.createBrowserContext')).result.browserContextId,t=(await send('Target.createTarget',{url:'about:blank',browserContextId:c})).result.targetId,sid=(await send('Target.attachToTarget',{targetId:t,flatten:true})).result.sessionId,D=(m,p)=>send(m,p,sid);
  await D('Page.enable');await D('Emulation.setDeviceMetricsOverride',{width:+WIDTH,height:800,deviceScaleFactor:1,mobile:+WIDTH<768});
  await D('Page.addScriptToEvaluateOnNewDocument',{source:`try{localStorage.setItem('byeolcheop_theme','${th}');localStorage.setItem('mysaju_state',${JSON.stringify(state)});localStorage.setItem('fk-resume',${JSON.stringify(resume)});}catch(e){}window.W=ms=>new Promise(r=>setTimeout(r,ms));window.U=async f=>{for(let i=0;i<60;i++){let v=null;try{v=f()}catch(e){}if(v)return v;await W(200)}throw new Error('화면을 못 찾음')};`});
  await D('Page.navigate',{url:`http://127.0.0.1:${paid?4412:4411}/${query}`});await W(1800);
  const r=await D('Runtime.evaluate',{expression:`(async()=>{${act}})()`,awaitPromise:true}),a=await D('Runtime.evaluate',{expression:AUDIT,returnByValue:true}),err=r.result.exceptionDetails||a.result.exceptionDetails;
  if(err){bad++;rows[n+' '+th]='재지 못함: '+err.exception.description.slice(0,90);}
  else{const m=JSON.parse(a.result.result.value),size=Object.keys(m.fs),color=Object.keys(m.co),over=size.length>MAX_SIZE||color.length>MAX_COLOR||m.over>0;if(over)bad++;
   rows[n+' '+th]=`크기 ${size.length} (${size.join('/')}) | 글자색 ${color.length} | 줄간격 ${Object.keys(m.lh).join('/')} | 버튼 모서리 ${Object.keys(m.rad).join('/')||'-'} | 가로 넘침 ${m.over}${over?'  ← 기준 넘음':''}`;}
  await send('Target.disposeBrowserContext',{browserContextId:c});}}
 await Promise.all(Array.from({length:6},work));
 for(const n of names)for(const th of ['light','dark'])console.log((n+' '+th).padEnd(20),rows[n+' '+th]);
 console.log(bad?'기준을 넘거나 못 잰 화면 '+bad:'모두 기준 안');
 await send('Browser.close');srv.forEach(x=>x.close());setTimeout(()=>{try{fs.rmSync(prof,{recursive:true,force:true,maxRetries:3});}catch(e){}process.exit(bad?1:0);},500);
})();
