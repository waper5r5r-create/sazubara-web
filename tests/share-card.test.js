// 공유했을 때 보이는 제목과 그림. 9개 콘텐츠의 ?c= 주소가 저마다 다른 카드를 가져야 한다(카카오톡·문자·인스타는 처음 받은 HTML만 읽는다).
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {root,read,html}=require('./_page');
const SLUGS=['2027','ian','yeonseo','fork','siwoo','love','money','marriage','work'];
function load(){
  const src=read('middleware.js').replace(/export default /,'').replace(/export (const|function|async function) /g,'$1 ');
  const ctx={URL,URLSearchParams,Response:class{},fetch(){}};vm.createContext(ctx);vm.runInContext(src+';this.api={cardKey,applyCard,CARDS};',ctx);return ctx.api;
}
const {cardKey,applyCard,CARDS}=load();
const meta=(page,name)=>(page.match(new RegExp('<meta (?:property|name)="'+name+'" content="([^"]*)"'))||[])[1];
function cardOf(query){
  const key=cardKey(new URLSearchParams(query)),page=key?applyCard(html,key):html;
  return {key,url:meta(page,'og:url'),canonical:(page.match(/<link rel="canonical" href="([^"]*)"/)||[])[1],title:meta(page,'og:title'),desc:meta(page,'og:description'),image:meta(page,'og:image'),twTitle:meta(page,'twitter:title'),twImage:meta(page,'twitter:image'),w:meta(page,'og:image:width'),h:meta(page,'og:image:height')};
}
/* JPEG 머리글에서 가로·세로 읽기 */
function jpegSize(b){
  assert.equal(b.readUInt16BE(0),0xffd8,'JPEG가 아님');
  for(let i=2;i<b.length-9;){
    if(b[i]!==0xff){i++;continue;}const m=b[i+1];if(m===0xff){i++;continue;}
    if(m>=0xc0&&m<=0xcf&&![0xc4,0xc8,0xcc].includes(m))return [b.readUInt16BE(i+7),b.readUInt16BE(i+5)];
    i+=2+(m===0x01||(m>=0xd0&&m<=0xd9)?0:b.readUInt16BE(i+2));
  }
  throw new Error('크기를 찾지 못함');
}
const home=cardOf('');

test('9개 콘텐츠의 ?c= 주소는 저마다 자기 카드를 갖고, 광고 꼬리표가 붙어도 같은 카드다',()=>{
  const missing=SLUGS.filter(s=>{const k=cardKey(new URLSearchParams('?c='+s));return !k||!CARDS[k];});
  assert.deepEqual(missing,[],'카드가 없는 주소');
  for(const s of SLUGS)assert.equal(cardOf('?utm_source=ig&c='+s+'&fbclid=x').key,cardOf('?c='+s).key,s);
  assert.equal(cardKey(new URLSearchParams('?c=nothing')),null);
});

test('제목·설명·그림이 9개 모두 서로 다르고 첫 화면 카드와도 다르다',()=>{
  const cards=SLUGS.map(s=>cardOf('?c='+s)).concat(home);
  for(const k of ['title','desc','image']){
    const same={};cards.forEach((c,i)=>{const v=k==='image'?c[k].split('?')[0]:c[k];(same[v]=same[v]||[]).push(SLUGS[i]||'첫 화면');});
    assert.deepEqual(Object.values(same).filter(a=>a.length>1),[],k+'가 같은 주소');
  }
  for(const c of cards){assert.equal(c.twTitle,c.title);assert.equal(c.twImage,c.image);}
});

test('og:url 과 대표 주소(canonical)는 9개가 서로 다르고 첫 화면 주소가 아니며, 그 주소를 열면 같은 콘텐츠다',()=>{
  const cards=SLUGS.map(s=>cardOf('?c='+s)),urls=cards.map(c=>c.url);
  assert.equal(new Set(urls).size,9,'같은 og:url: '+urls.join(' '));
  assert.ok(!urls.includes(home.url),'첫 화면과 같은 og:url');
  cards.forEach((c,i)=>{const u=new URL(c.url);assert.equal(c.canonical,c.url,SLUGS[i]);assert.equal(u.origin,'https://www.byeolcheop.com');assert.equal(u.searchParams.get('c'),SLUGS[i]);});
});

/* 예전 광고 주소와 무료 화면 주소 */
test('?newyear·?ian·?yeonseo·?fork·?siwoo 는 콘텐츠 카드와 같고, ?compat·?today 는 자기 카드를 갖는다',()=>{
  for(const [old,slug] of [['newyear','2027'],['ian','ian'],['yeonseo','yeonseo'],['fork','fork'],['siwoo','siwoo']])
    assert.deepEqual(cardOf('?'+old+'=1'),cardOf('?c='+slug),old);
  const all=[...SLUGS.map(s=>'?c='+s),'?compat=1','?today=1',''].map(cardOf);
  for(const k of ['url','title','image'])assert.equal(new Set(all.map(c=>c[k])).size,12,k);
});

test('공유 그림은 저장소에 있는 1200x630 JPEG이고 300KB 이하다',()=>{
  const bad=[];
  for(const s of SLUGS.concat('compat','today','')){
    const c=cardOf(SLUGS.includes(s)?'?c='+s:s?'?'+s+'=1':''),u=new URL(c.image),file=path.join(root,decodeURIComponent(u.pathname)),name=(s||'첫 화면')+' '+u.pathname;
    assert.equal(u.origin,'https://www.byeolcheop.com',name);
    if(!fs.existsSync(file)){bad.push(name+' 파일 없음');continue;}
    const b=fs.readFileSync(file),size=jpegSize(b).join('x');
    if(size!=='1200x630')bad.push(name+' '+size);
    if(b.length>300*1024)bad.push(name+' '+Math.round(b.length/1024)+'KB');
    assert.equal(c.w+'x'+c.h,'1200x630',name+' 적어 둔 크기');
  }
  assert.deepEqual(bad,[]);
});

/* 그림 설명은 제목이 아니라 그림 내용이고, 카카오·X가 같은 설명을 읽는다 */
test('그림 설명은 12개가 모두 다르고 제목과 다르며 twitter 설명과 같다',()=>{
  const pages=['',...SLUGS.map(s=>'?c='+s),'?compat=1','?today=1'].map(q=>{const k=cardKey(new URLSearchParams(q));return k?applyCard(html,k):html;});
  const alts=pages.map(p=>meta(p,'og:image:alt'));
  assert.equal(new Set(alts).size,12);
  pages.forEach((p,i)=>{assert.ok(alts[i]);assert.notEqual(alts[i],meta(p,'og:title'));assert.equal(meta(p,'twitter:image:alt'),alts[i]);});
});
