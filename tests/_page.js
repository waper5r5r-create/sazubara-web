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
function loadPage({expose=[],set='',search='',saved={},fake=false}={}){
  const written=[],docRoot=fakeElement(written);
  const document={readyState:'loading',addEventListener(){}};
  if(fake)Object.assign(document,{querySelector:q=>docRoot.querySelector(q),querySelectorAll:()=>[],getElementById:id=>docRoot.querySelector('#'+id),documentElement:docRoot,body:docRoot});
  const ctx={document,window:{},navigator:{},location:{search,hash:'',href:'https://localhost/'+search,origin:'https://localhost',pathname:'/'},
    localStorage:{getItem:k=>k in saved?saved[k]:null,setItem(){},removeItem(){}},console,setTimeout(){},clearTimeout(){},URLSearchParams,URL,Date,Math,Intl};
  const source=scripts.join('\n').replace(/\}\)\(\);\s*$/,set+';globalThis.__page={'+expose.join(',')+'};})();');
  vm.createContext(ctx);vm.runInContext(source,ctx);
  return Object.assign(ctx.__page,{written});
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
const imagesIn=h=>[...h.matchAll(/(?:src|srcset)="(\/[^"?\s]+)/g)].map(m=>m[1]);
const exists=p=>fs.existsSync(path.join(root,p));
module.exports={root,read,html,scripts,loadPage,fakeElement,contrast,themeTokens,cssValue,imagesIn,exists};
