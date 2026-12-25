// 공유 배너 만들기: node tools/make-og.mjs [크롬 경로]
// 그림은 저장소에 있는 표지를 쓰고, 글씨는 사이트와 같은 본명조다. 1200x630 JPG로 og/ 에 저장한다.
import {spawn,spawnSync} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {pathToFileURL} from 'node:url';
const root=path.resolve(import.meta.dirname,'..'),chrome=process.argv[2]||'C:/Program Files/Google/Chrome/Application/chrome.exe';
// 이름: [제목, 한 줄, 그림, 바탕색, 그림 자리, 그림 폭]
const C={
 home:['태어난 날에<br>적힌 나의 사주','생일만 넣으면 무료','assets/daon/cover.webp','#161418','50% 12%',620],
 newyear:['2027년이<br>보낸 편지','1월 편지까지 무료','assets/daon/open.webp','#161418','50% 8%',620],
 ian:['이안의<br>비밀','누가 나에게 빠질까','assets/shelf/ian.webp','#161418','50% 6%',620],
 yeonseo:['여우의<br>인연 장부','끊긴 인연, 이어질까','assets/yeonseo/hero.webp','#161418','50% 14%',620],
 fork:['2027<br>갈림길','둘 중 무엇을 고를까','assets/shelf/fork.webp','#161418','50% 4%',620],
 siwoo:['이직 합격<br>타이밍','언제 움직일까','assets/shelf/siwoo.webp','#161418','50% 0',620],
 love:['나는 누구에게<br>끌릴까','연애 사주','assets/shelf/love.webp','#161418','50% 4%',620],
 wealth:['내 돈은 어디로<br>새고 있을까','재물 사주','assets/shelf/money.webp','#161418','50% 40%',620],
 marriage:['나는 언제쯤<br>결혼하게 될까','결혼 사주','assets/shelf/marriage.webp','#161418','50% 4%',620],
 career:['나에게 맞는<br>일은 뭘까','직업 사주','assets/shelf/work.webp','#161418','50% 6%',620],
 compat:['그 사람과 나,<br>얼마나 맞을까','생일만 넣으면 무료','assets/shelf/pair.webp','#161418','50% 0',570],
 today:['오늘은<br>어떤 하루일까','무료 오늘의 운세','assets/daon/read.webp','#161418','50% 12%',620]
};
const u=f=>pathToFileURL(path.join(root,f)).href,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'og-'));
const page=([t,q,img,bg,at,w])=>`<!doctype html><meta charset=utf-8><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&family=Noto+Sans+KR:wght@500&display=block"><style>
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:${bg};color:#fff;font-family:'Noto Serif KR',serif;word-break:keep-all}
.a{position:absolute;right:0;top:0;width:${w}px;height:630px;display:flex}.a img{flex:1;min-width:0;width:100%;height:630px;object-fit:cover;object-position:${at}}
.two{gap:6px}.two img:first-child{object-position:46% 0}.two img:last-child{object-position:36% 0}.a::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,${bg},${bg}00 ${img.includes('pair')?0:34}%)}
b{position:absolute;left:64px;top:52px;font-size:48px;font-weight:700;letter-spacing:-.04em}
.t{position:absolute;left:64px;bottom:60px}h1{font-size:92px;line-height:1.18;font-weight:700;letter-spacing:-.06em}p{margin-top:22px;font-family:'Noto Sans KR',sans-serif;font-size:54px;line-height:1.25;font-weight:500;letter-spacing:-.035em;color:#efe7dc}</style>
<div class="a${img.includes('pair')?' two':''}">${img.includes('pair')?`<img src="${u('assets/shelf/ian.webp')}"><img src="${u('assets/shelf/love.webp')}">`:`<img src="${u(img)}">`}</div><b>별첩사주</b><div class=t><h1>${t}</h1><p>${q}</p></div>`;
fs.mkdirSync(path.join(root,'og'),{recursive:true});
const jobs=Object.entries(C);const one=([k,v])=>new Promise(done=>{const h=path.join(tmp,k+'.html'),p=path.join(tmp,k+'.png');fs.writeFileSync(h,page(v));
 spawn(chrome,['--headless=new','--no-proxy-server','--hide-scrollbars','--allow-file-access-from-files','--user-data-dir='+path.join(tmp,'u'+k),'--virtual-time-budget=4000','--window-size=1200,630','--screenshot='+p,pathToFileURL(h).href],{stdio:'ignore'}).on('exit',()=>{
  const r=spawnSync('ffmpeg',['-v','error','-y','-i',p,'-vf','crop=1200:630:0:0','-q:v','3',path.join(root,'og',k+'.jpg')],{encoding:'utf8'});console.log(k,r.status===0?fs.statSync(path.join(root,'og',k+'.jpg')).size:r.stderr.slice(0,200));done()})});
for(let i=0;i<jobs.length;i+=6)await Promise.all(jobs.slice(i,i+6).map(one));
