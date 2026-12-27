// 음력 생일을 한국 음력으로 바꾸는지 본다. 만세력 라이브러리는 중국 시각을 써서 몇몇 달이 하루 이르다.
const test=require('node:test'),assert=require('node:assert/strict');
const {loadPage}=require('./_page.js');
const P=loadPage({expose:['krLunarSolar','computeSaju','bandClockShift','birthDayExists','ledgerThemFrom']});
const iso=(y,m,d)=>{const s=P.krLunarSolar(y,m,d);return [s.getYear(),s.getMonth(),s.getDay()].map((v,i)=>String(v).padStart(i?2:4,'0')).join('-');};
const saju=(y,m,d,o)=>P.computeSaju({year:y,month:m,day:d,hour:12,minute:0,isLunar:false,isLeapMonth:false,unknownTime:true,gender:'f',name:'',city:'서울',useCorrection:true,...(o||{})});
const pillars=r=>JSON.stringify([r.year,r.month,r.day]);

test('한국과 중국의 설날이 다른 해에도 한국 설날이 나온다',()=>{
  for(const [y,day] of [[1966,'1966-01-22'],[1988,'1988-02-18'],[1997,'1997-02-08'],[2027,'2027-02-07'],[2028,'2028-01-27']])assert.equal(iso(y,1,1),day);
});
test('설날과 추석이 같은 해는 그대로다',()=>{
  for(const [y,m,d,day] of [[1985,1,1,'1985-02-20'],[2000,1,1,'2000-02-05'],[2024,1,1,'2024-02-10'],[2025,8,15,'2025-10-06'],[2026,1,1,'2026-02-17'],[2026,8,15,'2026-09-25']])assert.equal(iso(y,m,d),day);
});
test('2012년은 윤3월, 2017년은 윤5월이다',()=>{
  assert.equal(iso(2012,-3,1),'2012-04-21');assert.equal(iso(2012,4,1),'2012-05-21');
  assert.equal(iso(2017,-5,1),'2017-06-24');assert.equal(iso(2017,6,1),'2017-07-23');
  for(const [y,m] of [[2012,-4],[2017,-6],[2023,-3]])assert.throws(()=>P.krLunarSolar(y,m,1));
});
test('1930~2015년: 한 달은 29일이나 30일이고, 달과 달 사이에 빠지거나 겹치는 날이 없다',()=>{
  let prev=null,days=0;const num=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8))/864e5;
  for(let y=1930;y<=2015;y++)for(let m=1;m<=12;m++)for(const mm of [m,-m]){
    let first;try{first=num(iso(y,mm,1));}catch(e){assert.ok(mm<0,y+'-'+mm);continue;}
    if(prev!=null)assert.equal(first,prev+1,y+'년 '+mm+'월 첫날');
    let n=0;for(const d of [1,15,29,30]){let s;try{s=num(iso(y,mm,d));}catch(e){break;}assert.equal(s,first+d-1);n=d;}
    assert.ok(n===29||n===30,y+'-'+mm+' '+n+'일');prev=first+n-1;days+=n;
  }
  assert.ok(days>31000);
});
test('1930~2015년의 음력 1일과 15일이 다른 계산기(ICU 한국 음력)와 같다',()=>{
  const f=new Intl.DateTimeFormat('en-u-ca-dangi',{timeZone:'UTC',month:'numeric',day:'numeric'});
  const bad=[];
  for(let y=1930;y<=2015;y++)for(let m=1;m<=12;m++)for(const mm of [m,-m])for(const d of [1,15]){
    let s;try{s=iso(y,mm,d);}catch(e){continue;}
    const p={};for(const x of f.formatToParts(new Date(s+'T12:00:00Z')))p[x.type]=x.value;
    if(parseInt(p.month,10)!==m||+p.day!==d||/bis/.test(p.month)!==(mm<0))bad.push(y+'/'+mm+'/'+d+' '+s+' '+JSON.stringify(p));
  }
  assert.deepEqual(bad,[]);
});
test('음력으로 넣은 생일과 그날의 양력으로 넣은 생일은 같은 사주다',()=>{
  // 하루 밀리던 달(1988년 1월, 1997년 1월, 1995년 6월)과 밀리지 않던 달
  for(const [ly,lm,ld] of [[1988,1,1],[1997,1,15],[1995,7,1],[1990,5,5],[1985,1,1]]){
    const [y,m,d]=iso(ly,lm,ld).split('-').map(Number);
    assert.equal(pillars(saju(ly,lm,ld,{isLunar:true})),pillars(saju(y,m,d)));
  }
});
test('궁합 상대와 생일 확인도 같은 한국 음력을 쓴다',()=>{
  const r=P.ledgerThemFrom({_input:{year:1988,month:1,day:1,isLunar:true,gender:'m'}});assert.equal(r.ymd,'19880218');
  assert.equal(P.birthDayExists(1988,1,1,true,false),true);assert.equal(P.birthDayExists(2012,4,1,true,true),false);
});
test('화면 코드에서 음력을 바꾸는 곳은 krLunarSolar 하나뿐이다',()=>{
  const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
  assert.equal((html.match(/Lunar\.fromYmd\(/g)||[]).length,1);
});
