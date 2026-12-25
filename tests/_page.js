// 여러 테스트가 함께 쓰는 도구. index.html의 화면 코드를 브라우저 없이 읽어 함수와 값을 꺼낸다(파일 이름이 .test.js가 아니라 혼자 돌지 않는다).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html');
const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]);

/* 속성과 innerHTML만 있는 아주 작은 가짜 요소. 어떤 이름으로 찾아도 같은 요소를 돌려주고, 넣은 글을 모두 모아 둔다. */
function fakeElement(written){
  const attrs={},found={};let inner='';
  return {style:{},dataset:{},hidden:false,isConnected:true,attrs,
    classList:{add(){},remove(){},toggle(){},contains(){return false;}},
    addEventListener(){},appendChild(){},focus(){},insertAdjacentHTML(_,h){written.push(h);},
    setAttribute(k,v){attrs[k]=String(v);},getAttribute(k){return k in attrs?attrs[k]:null;},removeAttribute(k){delete attrs[k];},
    querySelector(q){return found[q]||(found[q]=fakeElement(written));},querySelectorAll(){return [];},
    get innerHTML(){return inner;},set innerHTML(h){inner=h;written.push(h);}};
}

/* expose: 밖으로 꺼낼 이름들. set: 화면 코드가 만든 var를 바꿀 때 쓰는 한 줄(예: 'INVITE_LANDING=true'). search: 주소의 ? 뒤 */
function loadPage({expose=[],set='',search='',saved={},fake=false,ua=''}={}){
  const written=[],docRoot=fakeElement(written);
  const document={readyState:'loading',addEventListener(){}};
  if(fake)Object.assign(document,{querySelector:q=>docRoot.querySelector(q),querySelectorAll:()=>[],getElementById:id=>docRoot.querySelector('#'+id),documentElement:docRoot,body:docRoot});
  const ctx={document,window:{},navigator:ua?{userAgent:ua}:{},location:{search,hash:'',href:'https://localhost/'+search,origin:'https://localhost',pathname:'/'},
    localStorage:{getItem:k=>k in saved?saved[k]:null,setItem(){},removeItem(){}},console,setTimeout(){},clearTimeout(){},URLSearchParams,URL,Date,Math,Intl};
  const source=scripts.join('\n').replace(/\}\)\(\);\s*$/,set+';globalThis.__page={'+expose.join(',')+'};})();');
  vm.createContext(ctx);vm.runInContext(source,ctx);
  return Object.assign(ctx.__page,{written,ctx});
}

/* 글자색·바탕색 대비(WCAG). 색은 #rgb 또는 #rrggbb */
function luminance(hex){const h=hex.length===4?'#'+[...hex.slice(1)].map(c=>c+c).join(''):hex;
  const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4);return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}

/* 새 디자인의 색 이름표(plain.css). 밤 화면은 밝은 화면 값 위에 덮어쓴다 */
function themeTokens(){
  const css=read('assets/ui/plain.css').replace(/\/\*[\s\S]*?\*\//g,'');
  const grab=head=>{const t={};for(const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))if(m[1].trim()===head)for(const v of m[2].matchAll(/(--[\w-]+):([^;]+)/g))t[v[1]]=v[2].trim();return t;};
  const light=grab(':root'),dark=Object.assign({},light,grab('html[data-theme="dark"]'));
  const solve=t=>v=>{let s=v;for(let i=0;i<5&&/^var\(/.test(s);i++)s=t[s.slice(4).split(/[),]/)[0]]||'';return s;};
  return {css,light:solve(light),dark:solve(dark)};
}
/* 한 선택자에 적힌 값. 여러 번 나오면 마지막 것 */
function cssValue(css,selector,prop){
  let out=null;
  for(const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))if(m[1].split(',').some(s=>s.trim()===selector))for(const v of m[2].split(';')){const i=v.indexOf(':');if(v.slice(0,i).trim()===prop)out=v.slice(i+1).trim();}
  return out;
}
/* 유료 콘텐츠 9개의 결제 칸을 '아무것도 사지 않은 손님'에게 실제로 그려지는 그대로 만든다.
   돌려주는 값: {slug:{html:결제 칸 전체, before:단추 앞, button:단추, after:단추 뒤, price:서버가 받는 값, left:남아 있어야 할 분량}}. ua로 앱 안 브라우저를 흉내 낸다. */
const text=h=>h.replace(/<(?:br|\/p|\/li|\/b|\/h\d)[^>]*>/g,' ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
function payAreas({ua=''}={}){
  const server=require('../api/_contents'),{STAGE_PRICE}=require('../api/_report-access');
  const p=loadPage({expose:['CONTENTS','DEEP_TOC','storyFlowHtml','newYearPageHtml','ianPageHtml','computeSaju','STATE','REPORT_READER'],fake:true,ua});
  const me=p.computeSaju({year:1995,month:5,day:18,hour:12,minute:0,isLunar:false,isLeapMonth:false,unknownTime:true,gender:'f',name:'지은',city:'서울',useCorrection:true});p.STATE.mySaju=me;
  const entry=s=>[...p.CONTENTS].find(e=>e.slug===s),concept=s=>server.byId(entry(s).id).concept;
  const q={gan:me.day.gan,zhi:me.day.zhi,weak:'금',yg:me.year.gan,yz:me.year.zhi,mg:me.month.gan,mz:me.month.zhi,dg:me.day.gan,dz:me.day.zhi,gender:'f',from:1},ask=(s,more,own)=>server.byId(entry(s).id).read({...q,...more},{story:!!own,detail:!!own});
  const html={},left={};
  for(const s of ['love','money','marriage','work']){p.REPORT_READER.concept=concept(s);html[s]=p.storyFlowHtml(concept(s),ask(s),me);left[s]=p.DEEP_TOC[{love:'love',money:'wealth',work:'career',marriage:'marriage'}[s]].length;}
  html['2027']=p.newYearPageHtml(me,ask('2027'));left['2027']=11;
  const gz=x=>x?x.gan+x.zhi:'',w=me.wxCount,iq={year:gz(me.year),month:gz(me.month),day:gz(me.day),time:'',strength:me.strength||'',wx:['목','화','토','금','수'].map(k=>w[k]||0).join(',')},ian=ask('ian',iq);html.ian=p.ianPageHtml(me,ian);left.ian=ask('ian',iq,true).paid.sections.length;
  /* 자기 화면 파일이 따로 있는 셋: 그 파일을 같은 화면 안에서 실행하고, 결제 칸을 그리는 함수가 넣은 글을 받는다 */
  const run=(f,tail)=>vm.runInContext(read(f).replace(/\}\)\(\);\s*$/,tail+'})();'),p.ctx);
  vm.runInContext(read('assets/fork/fork.js'),p.ctx);
  html.fork=p.ctx.FORK_VIEW.lock(require('../api/_fork-content').compose({gan:q.gan,zhi:q.zhi,concern:'quit'}).free);left.fork=require('../api/_fork-content').CONCERNS.length;
  run('assets/siwoo/siwoo.js','globalThis.__siwoo=function(){var box={innerHTML:"",querySelector:function(){return {addEventListener:function(){}};}};step=function(){};scene=function(){return box;};showPay();return box.innerHTML;};');
  html.siwoo=p.ctx.__siwoo();left.siwoo=7;
  p.ctx.document.createElement=()=>fakeElement([]);
  run('assets/yeonseo/yeonseo.js','globalThis.__yeonseo=function(me){var out="";clearInput=function(){};chat={style:{}};comic=function(ps){out=ps[ps.length-1].html;return {then:function(){}};};S.me=me;S.name="지은";showResult({line:Object.keys(LINE_TEXT)[0]},{lights:[],darks:[],gauge:50,rows:[{date:new Date()},{date:new Date()}]});return out;};');
  html.yeonseo=p.ctx.__yeonseo(me);left.yeonseo=7;
  return Object.fromEntries(Object.keys(html).map(s=>{
    const h=html[s],m=[...h.matchAll(/<button[^>]*(?:report-stage-buy|fk-pay|jt-open|ys-open-paid)[^>]*>[\s\S]*?<\/button>/g)];
    if(m.length!==1)throw new Error(s+' 결제 단추가 '+m.length+'개');
    return [s,{html:h,before:h.slice(0,m[0].index),button:text(m[0][0]),after:h.slice(m[0].index+m[0][0].length),price:server.priceOf(entry(s).id,STAGE_PRICE.story),left:left[s]}];
  }));
}
const imagesIn=h=>[...h.matchAll(/(?:src|srcset)="(\/[^"?\s]+)/g)].map(m=>m[1]);
const exists=p=>fs.existsSync(path.join(root,p));
module.exports={root,read,html,scripts,loadPage,fakeElement,contrast,themeTokens,cssValue,imagesIn,exists,payAreas,text};
