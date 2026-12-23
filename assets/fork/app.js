/* 2027 갈림길을 사이트에 잇는 코드. 주소에 ?fork=1 이 있을 때만 불러온다.
   사주 계산과 결제창은 사이트(FK_ENGINE), 문장은 서버(api/_fork-content.js), 그리기는 fork.js(FORK_VIEW)가 한다.
   유료 문장은 서버가 결제를 확인한 기기에만 내려온다. */
(function(){
'use strict';
var G=typeof globalThis!=='undefined'?globalThis:window, V=G.FORK_VIEW, esc=V.esc;
var CONCEPT_ID='b8cfda29-592e-473f-be61-cd75e5ffe536', KEY='fk-resume';
var S={name:'',bd:'',g:'f',t:null,city:'',concern:'quit'}, chart=null, root, body, seq=0;
function eng(){ return G.FK_ENGINE; }

function validDate(s){ if(!/^\d{8}$/.test(s)) return false; var y=+s.slice(0,4),m=+s.slice(4,6),d=+s.slice(6,8),x=new Date(y,m-1,d); return y>=1940&&y<=2012&&x.getMonth()===m-1&&x.getDate()===d; }
function setChart(){
  var k=!!S.t;
  chart=eng().computeSaju({year:+S.bd.slice(0,4),month:+S.bd.slice(4,6),day:+S.bd.slice(6,8),hour:k?S.t.hour:12,minute:k?(S.t.minute||0):0,isLunar:false,isLeapMonth:false,unknownTime:!k,gender:S.g||'f',name:S.name,city:S.city||'서울',useCorrection:true});
}
/* 결제하고 돌아왔을 때 같은 화면을 펼치려고 입력값을 이 기기에만 남긴다 */
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }
function load(){
  var r=null; try{ r=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){}
  if (!r||!r.name||typeof r.bd!=='string'||!validDate(r.bd)) return false;
  S={name:String(r.name),bd:r.bd,g:r.g||'f',t:r.t||null,city:r.city||'',concern:r.concern||'quit'}; return true;
}
function fetchReport(){
  var e=eng(), p=new URLSearchParams({conceptId:CONCEPT_ID,device_id:(e.device&&e.device())||'',gan:chart.day.gan,zhi:chart.day.zhi,concern:S.concern});
  return fetch('/api/reports/list?'+p.toString(),{cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('FAILED'); return r.json(); }).then(function(d){ if(!d||!d.ok||!d.free) throw new Error('FAILED'); return d; });
}

function mount(){
  root=document.createElement('div'); root.className='fk fk-app'; root.setAttribute('role','dialog'); root.setAttribute('aria-modal','true'); root.setAttribute('aria-label','2027 갈림길'); root.tabIndex=-1;
  root.innerHTML='<header class="fk-top"><button type="button" class="fk-x" aria-label="별첩사주 콘텐츠로 돌아가기"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 5-7 7 7 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>별첩사주</button></header><main class="fk-body"></main>';
  var before=document.activeElement, hidden=[];
  Array.prototype.forEach.call(document.body.children,function(el){ if(!el.inert&&el.tagName!=='SCRIPT'){ el.inert=true; hidden.push(el); } });
  document.body.appendChild(root); document.body.style.overflow='hidden'; body=root.querySelector('.fk-body');
  function close(){ seq++; root.remove(); document.body.style.overflow=''; hidden.forEach(function(el){ el.inert=false; }); try{ if(before&&before.focus) before.focus(); }catch(e){} if(eng().home) eng().home(); }
  root.querySelector('.fk-x').addEventListener('click',close);
  /* Esc로 닫고, Tab은 창 안에서만 돈다 */
  root.addEventListener('keydown',function(ev){
    if (ev.key==='Escape'){ ev.preventDefault(); close(); return; }
    if (ev.key!=='Tab') return;
    var f=Array.prototype.filter.call(root.querySelectorAll('button,input,a[href],summary'),function(el){ return !el.disabled&&el.offsetParent!==null; });
    if (!f.length) return;
    var a=f[0], z=f[f.length-1];
    if (ev.shiftKey&&(document.activeElement===a||document.activeElement===root)){ ev.preventDefault(); z.focus(); }
    else if (!ev.shiftKey&&document.activeElement===z){ ev.preventDefault(); a.focus(); }
  });
}
function show(html){ body.innerHTML=html; root.scrollTop=0; try{ root.focus({preventScroll:true}); }catch(e){} }
function on(sel,fn){ var b=body.querySelector(sel); if(b) b.addEventListener('click',fn); }

/* 이름과 생일 */
function showForm(msg){
  show('<div class="fk-wrap">'+V.cover()+'<form class="fk-form" novalidate>'+
    '<label>이름<input name="n" maxlength="12" autocomplete="given-name" placeholder="이름 또는 별명" value="'+esc(S.name)+'"></label>'+
    '<label>태어난 날 (양력)<input name="b" inputmode="numeric" maxlength="12" placeholder="1995.05.20" value="'+esc(S.bd)+'"></label>'+
    '<p class="fk-err" role="alert">'+esc(msg||'')+'</p><button type="submit" class="fk-btn">내 갈림길 보기</button>'+
    '<small class="fk-small">태어난 날의 두 글자로 풀어 드려요. 앞부분은 무료예요.</small></form></div>');
  var f=body.querySelector('form');
  f.addEventListener('submit',function(ev){
    ev.preventDefault();
    var n=f.n.value.trim(), b=f.b.value.replace(/[^0-9]/g,''), err=f.querySelector('.fk-err');
    if (!n){ err.textContent='이름이나 별명을 적어 주세요.'; f.n.focus(); return; }
    if (!validDate(b)){ err.textContent='태어난 날을 1995.05.20처럼 여덟 자리로 적어 주세요.'; f.b.focus(); return; }
    if (b!==S.bd){ S.t=null; S.city=''; }
    S.name=n; S.bd=b; open();
  });
}
function other(){ return '<button type="button" class="fk-link fk-other">다른 생일로 보기</button>'; }
function wireOther(){ on('.fk-other',function(){ seq++; showForm(); }); }

/* 불러와서 산 기기면 유료, 아니면 무료 화면. keep: 고민만 바꿀 때 보던 자리를 지킨다 */
function open(keep){
  var my=++seq, at=root.scrollTop;
  if (!keep) show('<div class="fk-wrap"><p class="fk-load" role="status">두 갈래를 펼치는 중이에요…</p></div>');
  try{ setChart(); }catch(e){ showForm('생일을 다시 확인해 주세요.'); return Promise.resolve(null); }
  return fetchReport().then(function(d){
    if (my!==seq) return null;
    S.concern=d.free.concern; save();
    if (d.paid) showPaid(d); else showFree(d.free);
    if (keep){ root.scrollTop=at; var c=body.querySelector('.fk-chip[aria-pressed="true"]'); if(c) c.focus({preventScroll:true}); }
    return d;
  }).catch(function(){
    if (my!==seq) return null;
    show('<div class="fk-wrap"><p class="fk-load" role="alert">내용을 불러오지 못했어요.</p><button type="button" class="fk-btn fk-retry">다시 불러오기</button>'+other()+'</div>');
    on('.fk-retry',function(){ open(); }); wireOther(); return null;
  });
}
function showFree(f){
  show(V.free(f,S.name)); body.querySelector('.fk-wrap').insertAdjacentHTML('beforeend',other());
  Array.prototype.forEach.call(body.querySelectorAll('.fk-chip'),function(b){ b.addEventListener('click',function(){ if(b.dataset.id===S.concern) return; S.concern=b.dataset.id; body.querySelector('.fk-next').disabled=true; open(true); }); });
  on('.fk-next',function(){ showLock(f); }); wireOther();
}
/* check: 결제하고 돌아왔는데 내역이 아직 안 보일 때. 첫 누름은 결제창 대신 내역만 다시 확인한다 */
function showLock(f,check){
  show(V.lock(f)); body.querySelector('.fk-wrap').insertAdjacentHTML('beforeend','<button type="button" class="fk-link fk-back">다른 고민 고르기</button>');
  var btn=body.querySelector('.fk-pay'), err=body.querySelector('.fk-err'), label=btn.textContent;
  if (check){ btn.textContent='결제 내역 다시 확인하기'; err.textContent='아직 결제 내역이 보이지 않아요. 잠시 뒤 다시 확인해 주세요.'; }
  on('.fk-back',function(){ showFree(f); });
  btn.addEventListener('click',function(){
    btn.disabled=true; err.textContent=check?'결제 내역을 확인하는 중이에요…':'결제창을 여는 중이에요…';
    /* 이미 구매한 기기면 결제창 대신 유료 화면을 연다 */
    fetchReport().then(function(d){
      if(!btn.isConnected) return;
      if (d.paid){ showPaid(d); return; }
      if (check){ check=false; btn.disabled=false; btn.textContent=label; err.textContent='결제 내역이 없어요. 이미 결제했다면 이용약관에 적힌 연락처로 알려 주세요.'; return; }
      save(); G.FK_ON_OWNED=function(){ open(); }; eng().buy();
      setTimeout(function(){ btn.disabled=false; if(err.isConnected) err.textContent=''; },6000);
    }).catch(function(){ btn.disabled=false; err.textContent=check?'확인하지 못했어요. 잠시 뒤 다시 눌러 주세요.':'결제창을 열지 못했어요. 잠시 뒤 다시 눌러 주세요.'; });
  });
}
function showPaid(d){
  show(V.paid(d.paid,S.name)+(typeof G.reviewSlot==='function'?'<div class="fk-wrap">'+G.reviewSlot(CONCEPT_ID)+'</div>':''));
  body.querySelector('.fk-wrap').insertAdjacentHTML('beforeend',other()); wireOther();
}

function run(){
  mount();
  var back=/[?&]resume=1(&|$)/.test(location.search), had=load();
  if (back) try{ history.replaceState({},'',location.pathname+'?fork=1'); }catch(e){}
  if (!had){
    var m=eng().mine?eng().mine():null;
    if (m&&validDate(m.ymd)){ S.bd=m.ymd; S.g=m.gender||'f'; S.t=m.time||null; S.city=m.city||''; S.name=m.name||''; }
  }
  if (!S.name||!S.bd){ showForm(); return; }
  open().then(function(d){ if(back&&d&&!d.paid) showLock(d.free,true); });
}
if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
})();
