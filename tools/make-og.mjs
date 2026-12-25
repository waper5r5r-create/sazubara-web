// 공유 배너 만들기: node tools/make-og.mjs [크롬 경로]
// 그림은 저장소에 있는 표지를 쓰고, 글씨는 사이트와 같은 본명조다. 1200x630 JPG로 og/ 에 저장한다.
import {spawn,spawnSync} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {pathToFileURL} from 'node:url';
const root=path.resolve(import.meta.dirname,'..'),chrome=process.argv[2]||'C:/Program Files/Google/Chrome/Application/chrome.exe';
// 이름: [제목, 한 줄, 그림, 바탕색, 그림 자리, 그림 폭]
const C={
 home:['태어난 날에<br>적힌 나의 사주','생년월일만 넣으면<br>무료로 볼 수 있어요','assets/daon/cover.webp','#1a1a2c','50% 12%',620],
 newyear:['2027년이<br>보낸 편지','나의 2027년, 언제 가장 좋을까?','assets/daon/open.webp','#1c1626','50% 8%',620],
 ian:['이안의<br>비밀','누가 나에게 빠지고<br>나는 언제 무너질까?','assets/shelf/ian.webp','#1b1614','50% 6%',620],
 yeonseo:['여우의<br>인연 장부','끊긴 인연, 아직 이어져 있을까?','assets/yeonseo/hero.webp','#0b1026','50% 14%',620],
 fork:['2027<br>갈림길','둘 중 무엇을 골라야<br>덜 후회할까?','assets/shelf/fork.webp','#3a3350','50% 4%',620],
 siwoo:['이직 합격<br>타이밍','2027 상반기,<br>언제 움직이면 좋을까?','assets/shelf/siwoo.webp','#231b17','50% 0',620],
 love:['연애<br>사주','나는 어떤 사람에게 끌릴까?','assets/shelf/love.webp','#1f1916','50% 4%',620],
 wealth:['재물<br>사주','돈을 모으는 힘과<br>새는 습관은?','assets/shelf/money.webp','#1f1510','50% 40%',620],
 marriage:['결혼<br>사주','나는 언제쯤 결혼하게 될까?','assets/shelf/marriage.webp','#170f1e','50% 4%',620],
 career:['직업<br>사주','나에게 맞는 일은 따로 있을까?','assets/shelf/work.webp','#1d1510','50% 6%',620],
 compat:['그 사람과 나,<br>얼마나 맞을까','둘 다 생일만 넣으면<br>무료로 볼 수 있어요','PAIR','#1b1614','50% 0',660],
 today:['오늘은<br>어떤 하루일까','생일로 보는 무료 오늘의 운세','assets/daon/read.webp','#1c1520','50% 12%',620]
};
const u=f=>pathToFileURL(path.join(root,f)).href,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'og-'));
const page=([t,q,img,bg,at,w])=>`<!doctype html><meta charset=utf-8><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@500;700&display=block"><style>
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:${bg};color:#fff;font-family:'Noto Serif KR',serif;word-break:keep-all}
.a{position:absolute;right:0;top:0;width:${w}px;height:630px;display:flex}.a img{flex:1;min-width:0;width:100%;height:630px;object-fit:cover;object-position:${at}}
.a::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,${bg},${bg}00 34%)}
b{position:absolute;left:72px;top:60px;font-size:34px;font-weight:700;letter-spacing:-.04em}
.t{position:absolute;left:72px;bottom:72px}h1{font-size:92px;line-height:1.16;font-weight:700;letter-spacing:-.06em}p{margin-top:26px;font-size:36px;line-height:1.42;font-weight:500;letter-spacing:-.035em;color:#efe7dc}</style>
<div class=a>${img==='PAIR'?`<img src="${u('assets/shelf/ian.webp')}"><img src="${u('assets/shelf/love.webp')}">`:`<img src="${u(img)}">`}</div><b>별첩사주</b><div class=t><h1>${t}</h1><p>${q}</p></div>`;
fs.mkdirSync(path.join(root,'og'),{recursive:true});
const jobs=Object.entries(C);const one=([k,v])=>new Promise(done=>{const h=path.join(tmp,k+'.html'),p=path.join(tmp,k+'.png');fs.writeFileSync(h,page(v));
 spawn(chrome,['--headless=new','--hide-scrollbars','--allow-file-access-from-files','--user-data-dir='+path.join(tmp,'u'+k),'--virtual-time-budget=4000','--window-size=1200,630','--screenshot='+p,pathToFileURL(h).href],{stdio:'ignore'}).on('exit',()=>{
  const r=spawnSync('ffmpeg',['-v','error','-y','-i',p,'-vf','crop=1200:630:0:0','-q:v','3',path.join(root,'og',k+'.jpg')],{encoding:'utf8'});console.log(k,r.status===0?fs.statSync(path.join(root,'og',k+'.jpg')).size:r.stderr.slice(0,200));done()})});
for(let i=0;i<jobs.length;i+=6)await Promise.all(jobs.slice(i,i+6).map(one));
