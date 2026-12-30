const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const cover=html.slice(html.indexOf('function revealCover(ov){'),html.indexOf('function showReveal(text, sub, cb){'));

function run(pending,page){
 const timers=[],events={},set=new Set(['reveal-overlay']);let removed=0;
 const ov={get className(){return [...set].join(' ');},set className(v){set.clear();v.split(' ').forEach(c=>set.add(c));},
  classList:{add:c=>set.add(c),remove:c=>set.delete(c)},parentNode:{removeChild(){removed++;ov.parentNode=null;}}};
 const ctx={PENDING_REPORT:pending,$:q=>!page?null:/ img$/.test(q)?page.img||null:{},window:{addEventListener:(k,f)=>{events[k]=f;}},setTimeout:(f,ms)=>timers.push({f,ms})};
 vm.runInNewContext(cover+';this.c=revealCover;this.l=revealLift;',ctx);
 ctx.c(ov);return {ctx,ov,set,timers,events,removed:()=>removed};
}
test('콘텐츠로 가는 손님에게는 막을 바로 덮는다',()=>{
 assert.ok(run({concept:{}},true).set.has('now'));
 assert.ok(!run(null,false).set.has('now'));
 assert.match(html,/\.reveal-overlay\.now\{opacity:1;transition:none;\}/);
 assert.match(html,/if\(\$\('\.reveal-overlay\.now'\)\)openReportViewer\(pr\.concept,pr\.stage\);/);
});
test('콘텐츠가 열리면 막을 걷고, 다른 주소로 넘어갈 때는 떠날 때까지 덮어 둔다',()=>{
 const a=run({},true);a.ctx.l(a.ov);assert.ok(a.set.has('hide')&&!a.set.has('now'));a.timers[0].f();assert.equal(a.removed(),1);
 const b=run({},false);b.ctx.l(b.ov);assert.ok(b.set.has('now')&&!b.set.has('hide'));assert.equal(b.timers[0].ms,4000);
 b.events.pagehide();assert.ok(b.set.has('hide'));
});
test('첫 그림이 늦으면 그림이 온 뒤에 막을 걷고 1.2초를 넘기지 않는다',()=>{
 const on={},img={complete:false,addEventListener:(k,f)=>{on[k]=f;}},a=run({},{img});a.ctx.l(a.ov);
 assert.ok(a.set.has('now'));assert.equal(a.timers[0].ms,1200);on.load();assert.ok(a.set.has('hide'));
 const n=a.timers.length;a.timers[0].f();assert.equal(a.timers.length,n,'두 번 걷지 않는다');
});
test('궁합 링크 보내기는 사주가 없어도 홈으로 보내지 않고 링크 칸을 연다',()=>{
 assert.equal((html.match(/else openCompatInviteForm\(\);/g)||[]).length,2);
 assert.ok(!/doShareCompatInvite\(STATE\.mySaju\);else\{switchTab\('saju'\)/.test(html));
});
