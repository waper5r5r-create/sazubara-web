// 초대받은 친구: 처음 등록하면 궁합보다 먼저 자기 별 동물 카드를 받는다.
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let source=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
source=source.replace(/\}\)\(\);\s*$/,'globalThis.ir={computeSaju,inviteRevealHtml,myStarType};})();');
const sandbox={document:{readyState:'loading',addEventListener(){}},window:{},localStorage:{getItem(){return null;}},console,setTimeout(){},clearTimeout(){},URLSearchParams,URL,Date,Math,Intl};
vm.createContext(sandbox);vm.runInContext(source,sandbox);
const {computeSaju,inviteRevealHtml,myStarType}=sandbox.ir;
const text=h=>h.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');

test('the reveal shows my own animal card and leads to the pair with the inviter',()=>{
  const me=computeSaju({year:1994,month:3,day:14,hour:12,minute:0,isLunar:false,isLeapMonth:false,unknownTime:true,gender:'f',name:'지은',city:'서울',useCorrection:true});
  const t=myStarType(me),h=inviteRevealHtml(me),tx=text(h);
  assert.ok(h.includes('/assets/guardians/'+t.asset+'.webp'));
  assert.ok(h.includes('/assets/guardians/back.webp'));
  assert.ok(tx.includes('지은님의 별 동물'));
  assert.ok(tx.includes(t.title));
  assert.ok(tx.includes('초대한 친구와 우리 사이 보기'));
  assert.ok(h.includes('data-inv-go'));
  assert.ok(!/undefined|NaN/.test(tx));
});

test('only a first registration shows the reveal; an earlier one goes straight to the pair',()=>{
  assert.match(html,/if \(data\.registered && STATE\.mySaju && myStarType\(STATE\.mySaju\)\) openInviteReveal\(STATE\.mySaju, goPair\);\s*else goPair\(\);/);
});

test('the Kakao invite picture shows the sender\'s own animal card, with a file for every animal',()=>{
  assert.match(html,/kakaoShare\(text, url, '우리 사이 보기', title, image\)/);
  assert.ok(fs.existsSync(path.join(__dirname,'..','kakao-invite.jpg')));
  for (const m of html.matchAll(/title:'[^']+',asset:'([^']+)'/g)) assert.ok(fs.existsSync(path.join(__dirname,'..','kakao-invite-'+m[1]+'.jpg')),m[1]);
});
