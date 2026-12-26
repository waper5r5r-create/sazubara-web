// 공유 배너 만들기: node tools/make-og.mjs [크롬 경로]
// 그림은 저장소에 있는 표지를 쓰고, 글씨는 사이트와 같은 본명조다. 1200x630 JPG로 og/ 에 저장한다.
import {spawn,spawnSync} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {pathToFileURL} from 'node:url';
const root=path.resolve(import.meta.dirname,'..'),chrome=process.argv[2]||'C:/Program Files/Google/Chrome/Application/chrome.exe';
// 이름: [제목, 한 줄, 그림(여럿이면 나란히), 그림 왼쪽 바탕색, 그림 자리]
// 바탕은 표지의 바탕색을 그대로 이어 한 장의 그림처럼 보이게 한다 (감빛 이야기 · 자줏빛 인연 · 솔빛 일과 돈).
const S='assets/shelf/';
const C={
 home:['태어난 날에<br>적힌 나의 사주','생일만 넣으면 무료',[S+'2027.webp',S+'ian.webp',S+'siwoo.webp',S+'love.webp'],'#161418'],
 newyear:['2027년이<br>보낸 편지','1월 편지까지 무료',S+'2027.webp','#b9643a','50% 8%'],
 ian:['이안의<br>비밀','누가 나에게 빠질까',S+'ian.webp','#92472e','50% 0'],
 yeonseo:['여우의<br>인연 장부','끊긴 인연, 이어질까',S+'yeonseo.webp','#571c2e','50% 4%'],
 fork:['2027<br>갈림길','둘 중 무엇을 고를까',S+'fork.webp','#9c442d','50% 2%'],
 siwoo:['이직 합격<br>타이밍','언제 움직일까',S+'siwoo.webp','#587455','50% 2%'],
 love:['나는 누구에게<br>끌릴까','연애 사주',S+'love.webp','#793a51','50% 4%'],
 wealth:['내 돈은 어디로<br>새고 있을까','재물 사주',S+'money.webp','#4b6342','50% 6%'],
 marriage:['나는 언제쯤<br>결혼하게 될까','결혼 사주',S+'marriage.webp','#a2465e','50% 6%'],
 career:['나에게 맞는<br>일은 뭘까','직업 사주',S+'work.webp','#526c4f','50% 2%'],
 compat:['그 사람과 나,<br>얼마나 맞을까','생일만 넣으면 무료',S+'pair.webp','#5f2739','50% 10%'],
 today:['오늘은<br>어떤 하루일까','무료 오늘의 운세','assets/daon/read.webp','#161418','50% 12%']
};
const u=f=>pathToFileURL(path.join(root,f)).href,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'og-'));
const page=([t,q,img,bg,at])=>{const many=Array.isArray(img);return `<!doctype html><meta charset=utf-8><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&family=Noto+Sans+KR:wght@500&display=block"><style>
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:linear-gradient(90deg,color-mix(in srgb,${bg} 72%,#000) 0,${bg} 52%);color:#fff;font-family:'Noto Serif KR',serif;word-break:keep-all}
.a{position:absolute;right:0;top:0;height:630px;width:${many?600:580}px}.one img{width:100%;height:630px;display:block;object-fit:cover;object-position:${at};-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 16%)}
.many{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.many img{width:100%;height:630px;object-fit:cover}.many img:nth-child(1){object-position:37% 0}.many img:nth-child(2){object-position:33% 0}.many img:nth-child(3){object-position:67% 0}.many img:nth-child(4){object-position:43% 0}
b{position:absolute;left:64px;top:52px;font-size:48px;font-weight:700;letter-spacing:-.04em}
.t{position:absolute;left:64px;bottom:60px}h1{font-size:${many?84:92}px;line-height:1.18;font-weight:700;letter-spacing:-.06em}p{margin-top:22px;font-family:'Noto Sans KR',sans-serif;font-size:54px;line-height:1.25;font-weight:500;letter-spacing:-.035em}</style>
<div class="a ${many?'many':'one'}">${[].concat(img).map(x=>`<img src="${u(x)}">`).join('')}</div><b>별첩사주</b><div class=t><h1>${t}</h1><p>${q}</p></div>`};
fs.mkdirSync(path.join(root,'og'),{recursive:true});
const jobs=Object.entries(C);const one=([k,v])=>new Promise(done=>{const h=path.join(tmp,k+'.html'),p=path.join(tmp,k+'.png');fs.writeFileSync(h,page(v));
 spawn(chrome,['--headless=new','--no-proxy-server','--hide-scrollbars','--allow-file-access-from-files','--user-data-dir='+path.join(tmp,'u'+k),'--virtual-time-budget=4000','--window-size=1200,630','--screenshot='+p,pathToFileURL(h).href],{stdio:'ignore'}).on('exit',()=>{
  const r=spawnSync('ffmpeg',['-v','error','-y','-i',p,'-vf','crop=1200:630:0:0','-q:v','3',path.join(root,'og',k+'.jpg')],{encoding:'utf8'});console.log(k,r.status===0?fs.statSync(path.join(root,'og',k+'.jpg')).size:r.stderr.slice(0,200));done()})});
for(let i=0;i<jobs.length;i+=6)await Promise.all(jobs.slice(i,i+6).map(one));
