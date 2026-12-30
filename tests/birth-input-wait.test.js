var test=require('node:test');
var assert=require('node:assert/strict');
var fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function read(file){return fs.readFileSync(path.join(__dirname,'..',file),'utf8');}
var html=read('index.html');
var ys=read('assets/yeonseo/yeonseo.js');
var jt=read('assets/siwoo/siwoo.js');
function part(src,start,end){
 var a=src.indexOf(start),b=src.indexOf(end,a+start.length);
 assert.ok(a>=0&&b>a,start);
 return src.slice(a,b);
}

test('시간을 모를 때의 안내가 각 입력 칸에 있어요',function(){
 var ci=part(html,'function contentIntroForm(','function showContentIntro(');
 var bf=part(html,'function openBirthFlow(','function closeBirthFlow(');
 assert.match(ci,/data-ci="time"[\s\S]*?몰라요[\s\S]*?시간 글자 없이 여섯 글자로 풀어요/);
 assert.match(bf,/몇 시쯤 태어났나요\?[\s\S]*?시간 글자 없이 여섯 글자로 풀어요[\s\S]*?bf-dial-wrap/);
 assert.match(ys,/mode:'time', hint:'[^']*여섯 글자로 풀어 줄게\.'/);
 assert.match(jt,/태어난 시간은 몰라도 괜찮아요\./);
 assert.match(bf,/isLunar:S\.lunar,isLeapMonth:S\.lunar&&S\.leap,unknownTime:S\.unknown,gender:S\.gender\|\|'f',name:S\.name,city:S\.city/);
 assert.match(ys,/unknownTime:!known,gender:gender,name:name,city:city\|\|'서울'/);
});

test('상대 이름을 묻기 전에 별명과 생일을 모를 때 달라지는 점을 알려 줘요',function(){
 var run=ys.slice(ys.indexOf('async function run()'));
 var ask=run.indexOf("S.themName = await askText(");
 var note=run.indexOf('그 사람의 이름과 성별, 생일을 알려 줘');
 assert.ok(note>=0&&note<ask);
 assert.match(run.slice(note,ask),/이름과 성별, 생일.*별명도 돼.*생일을 모르면 둘 사이의 줄은 그리지 않고, 풀이와 연락하기 좋은 날은 네 사주만 보고 알려 줄게/);
 assert.match(run,/if \(S\.them\) await fxLine\(P\)/);
 assert.match(run,/if \(tb\).*S\.them=chart/);
});

test('가림막은 900ms 뒤에 끝나고 먼저 눌러도 한 번만 열려요',function(){
 var src=html.match(/function showSajuReveal\(result,cb\)\{[\s\S]*?setTimeout\(finish,\d+\);\s*\}/);
 assert.ok(src);
 var timers=[],tap,count=0;
 var ov={classList:{add:function(){},remove:function(){}},setAttribute:function(){},addEventListener:function(k,f){if(k==='click')tap=f;}};
 var ctx={
  window:{matchMedia:function(){return {matches:false};}},
  document:{createElement:function(){return ov;},body:{appendChild:function(){}}},
  sajuRevealHtml:function(){return '별';},
  requestAnimationFrame:function(f){f();},
  soundReveal:function(){},revealCover:function(){},revealLift:function(){},
  setTimeout:function(f,ms){timers.push({f:f,ms:ms});}
 };
 vm.runInNewContext(src[0],ctx);
 ctx.showSajuReveal({},function(){count++;});
 assert.equal(timers[0].ms,900);
 tap();timers[0].f();
 assert.equal(count,1);
 assert.match(src[0],/prefers-reduced-motion: reduce/);
});

test('연서의 짧은 대사와 긴 대사는 길이에 맞게 기다리고 누르면 바로 넘어가요',async function(){
 var src=part(ys,'function hold(ms)','function me(text)');
 var timers=[];
 var ctx={
  reduce:false,vnTap:null,
  vnBox:{classList:{add:function(){}}},
  vnPrev:{classList:{remove:function(){}}},vnText:{},
  typeLine:function(t){return Promise.resolve(t);},
  setTimeout:function(f,ms){timers.push(ms);return timers.length;},
  clearTimeout:function(){}
 };
 vm.runInNewContext(src,ctx);
 async function check(text,ms){
  var p=ctx.say([text,'다음']);
  await new Promise(function(resolve){setImmediate(resolve);});
  assert.equal(timers.pop(),ms);
  assert.equal(typeof ctx.vnTap,'function');
  ctx.vnTap();
  await p;
  assert.equal(ctx.vnTap,null);
 }
 await check('안녕',1000);
 await check('가'.repeat(40),2400);
 ctx.reduce=true;
 await check('안녕',0);
 assert.match(part(ys,'function askChoice(','function askDate('),/reduce\?0:260/);
});

test('키보드가 가릴 때만 움직이고 포커스가 빠지면 여백을 되돌려요',function(){
 var src=part(html,'/* 키보드가 가린 만큼만','function openBirthFlow(');
 var events={},vvEvents={},frames=[];
 var vv={height:440,offsetTop:0,addEventListener:function(k,f){vvEvents[k]=f;}};
 var box={style:{paddingBottom:'',bottom:''},scrollTop:0,getBoundingClientRect:function(){return {top:56,bottom:800};}};
 var button={getClientRects:function(){return [1];},getBoundingClientRect:function(){return {top:470-box.scrollTop,bottom:530-box.scrollTop};}};
 var group={querySelector:function(){return button;}};
 var field={
  isConnected:true,matches:function(){return true;},
  closest:function(s){return s==='.ys-chat'?null:s==='.bf-pages'?box:group;},
  getBoundingClientRect:function(){return {top:350-box.scrollTop,bottom:400-box.scrollTop};}
 };
 var doc={activeElement:field,addEventListener:function(k,f){events[k]=f;}};
 var ctx={
  document:doc,window:{innerHeight:800,visualViewport:vv},
  getComputedStyle:function(){return {paddingBottom:'20px'};},
  requestAnimationFrame:function(f){frames.push(f);return frames.length;}
 };
 function flush(){while(frames.length)frames.shift()();}
 vm.runInNewContext(src,ctx);
 events.focusin();flush();
 assert.equal(box.style.paddingBottom,'380px');
 assert.equal(box.scrollTop,102);
 vvEvents.resize();flush();
 assert.equal(box.scrollTop,102);
 vv.height=800;vvEvents.resize();flush();
 assert.equal(box.style.paddingBottom,'');
 box.scrollTop=0;button.getBoundingClientRect=function(){return {top:830,bottom:890};};vvEvents.resize();flush();
 assert.equal(box.scrollTop,0,'키보드가 없으면 자동 포커스로 화면을 밀지 않는다');
 button.getBoundingClientRect=function(){return {top:470-box.scrollTop,bottom:530-box.scrollTop};};
 ctx.window.innerHeight=440;vv.height=440;vvEvents.resize();flush();
 assert.ok(box.scrollTop>0,'화면 자체가 줄어드는 휴대폰에서도 움직인다');
 ctx.window.innerHeight=800;vv.height=800;box.scrollTop=0;
 doc.activeElement=null;events.focusout();flush();
 assert.equal(box.style.paddingBottom,'');
 assert.doesNotThrow(function(){vm.runInNewContext(src,{window:{}});});
});

test('모바일 입력 글자는 16px 이상이고 기존 여정 선택자를 유지해요',function(){
 var css=read('assets/ui/plain.css'),ysCss=read('assets/yeonseo/yeonseo.css');
 assert.match(css,/\.bf-city select\{font-size:16px\}/);
 assert.match(css,/\.jt \.jt-in\{font-size:20px\}/);
 assert.match(ysCss,/\.ys-letter textarea\{box-sizing:border-box;font-size:16px\}/);
 assert.match(ysCss,/\.ys-ask \.ys-field\{font-size:20px\}/);
 assert.match(html,/class="ci-form"/);
 assert.match(html,/class="rs-buy ci-submit ci-go"/);
 assert.match(html,/root\.id='birth-flow'/);
 assert.match(ys,/class="ys-ask"/);
 assert.match(ys,/class="ys-choices/);
 assert.match(jt,/jt-next/);
});
