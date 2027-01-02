/* 시우의 추천서 — 2027 상반기 이직·합격 타이밍.
   주소에 ?siwoo=1 이 있을 때만 불러온다. 사주 계산은 사이트(JT_ENGINE)가, 문장 조합은 서버(api/_jobtiming-content.js)가 한다.
   결제 전에는 무료 부분만 내려오고, 유료 일곱 장은 서버가 결제를 확인한 기기에만 내려온다. */
(function(){
'use strict';
var G = typeof globalThis!=='undefined' ? globalThis : window;
var CONCEPT_ID='20270301-5c2e-4b8a-9f1d-3a7e6b0c4d91';
var ART='/assets/siwoo/';
function eng(){ return G.JT_ENGINE; }
var reduce = G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches;
var wait = function(ms){ return new Promise(function(r){ setTimeout(r, reduce?0:ms); }); };
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function josa(w,a,b){ var c=String(w).charCodeAt(String(w).length-1); return (c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?a:b; }
function paras(t){ return String(t==null?'':t).split('\n\n').map(function(p){ return '<p>'+esc(p)+'</p>'; }).join(''); }

/* 질문 네 개의 고르기 */
var BRANCH=[['stay','지금 회사에 다니고 있어요'],['prep','일자리를 찾고 있어요']];
var FIELD=[['office','사무·기획·경영지원'],['tech','개발·엔지니어'],['creative','디자인·콘텐츠'],['sales','영업·마케팅·고객'],['care','서비스·교육·돌봄'],['public','공공·공기업·시험']];
var STAGE={stay:[['y1','일한 지 1~3년'],['y4','일한 지 4~7년'],['y8','일한 지 8년 이상']],prep:[['first','첫 일자리를 찾는 중'],['again','쉬었다가 다시 찾는 중'],['switch','다른 분야로 바꾸는 중']]};
var WHY={stay:[['pay','연봉과 조건이 아쉬워서'],['people','사람 때문에 지쳐서'],['growth','더 배울 게 없어서'],['tired','너무 지쳐서'],['unstable','회사가 불안해서']],
  prep:[['docs','서류에서 자꾸 떨어져요'],['interview','면접에서 막혀요'],['direction','어디에 지원할지 모르겠어요'],['gap','쉬는 기간이 길어져 불안해요']]};
var WANT=[['money','연봉'],['stable','안정'],['growth','성장'],['balance','일과 삶의 균형']];

var S={name:'', bd:'', ans:{}, chart:null};
var root, body, stepsEl, liveEl;

function mount(){
  root=document.createElement('div'); root.className='jt'; root.setAttribute('role','dialog'); root.setAttribute('aria-modal','true'); root.setAttribute('aria-label','시우의 추천서'); root.tabIndex=-1;
  root.innerHTML='<div class="jt-wrap"><header class="jt-top"><button type="button" class="jt-x" aria-label="뒤로, 별첩사주 콘텐츠로 돌아가기">뒤로</button><span class="jt-title">이직·합격 타이밍</span><div class="jt-steps" role="img" aria-label="4단계 중 0단계"></div></header><main class="jt-body"></main><p class="jt-live" aria-live="polite"></p></div>';
  var before=document.activeElement, hidden=[];
  /* 뒤 화면은 키보드·화면 낭독기가 닿지 않게 잠근다 */
  Array.prototype.forEach.call(document.body.children, function(el){ if(!el.inert&&el.tagName!=='SCRIPT'){ el.inert=true; hidden.push(el); } });
  document.body.appendChild(root); document.body.style.overflow='hidden'; document.documentElement.classList.remove('wait-jt');
  body=root.querySelector('.jt-body'); stepsEl=root.querySelector('.jt-steps'); liveEl=root.querySelector('.jt-live');
  function close(){ root.remove(); document.body.style.overflow=''; hidden.forEach(function(el){ el.inert=false; }); try{ if(before&&before.focus) before.focus(); }catch(e){} var g=eng(); if(g&&g.home) g.home(); }
  root.querySelector('.jt-x').addEventListener('click',close);
  /* Esc로 닫고, Tab은 창 안에서만 돈다 */
  root.addEventListener('keydown',function(ev){
    if (ev.key==='Escape'){ ev.preventDefault(); close(); return; }
    if (ev.key!=='Tab') return;
    var f=Array.prototype.filter.call(root.querySelectorAll('button,input,a[href],select,textarea,[tabindex]:not([tabindex="-1"])'),function(el){ return !el.disabled&&el.offsetParent!==null; });
    if (!f.length){ ev.preventDefault(); root.focus(); return; }
    var a=f[0], z=f[f.length-1];
    if (ev.shiftKey&&(document.activeElement===a||document.activeElement===root)){ ev.preventDefault(); z.focus(); }
    else if (!ev.shiftKey&&document.activeElement===z){ ev.preventDefault(); a.focus(); }
  });
  try{ root.focus({preventScroll:true}); }catch(e){}
}
/* 시우의 말을 화면 낭독기에 한 번 읽어 준다 (태그는 빼고) */
function speak(lines){ if(!liveEl) return; var t=lines.join(' '); try{ t=new DOMParser().parseFromString(t,'text/html').body.textContent; }catch(e){ t=t.replace(/<[^>]*>/g,''); } liveEl.textContent=''; setTimeout(function(){ liveEl.textContent='시우: '+t; }, 60); }
function step(n){ stepsEl.setAttribute('aria-label','4단계 중 '+n+'단계'); }
function top(){ try{ root.scrollTo({top:0,behavior:reduce?'auto':'smooth'}); }catch(e){ root.scrollTop=0; } }
function bottom(){ try{ root.scrollTo({top:root.scrollHeight,behavior:reduce?'auto':'smooth'}); }catch(e){ root.scrollTop=root.scrollHeight; } }

/* 장면 영상: 소리 없이 반복 재생하고, '소리 켜기'를 누르면 장면 소리(펜·종이)가 들린다. 영상이 없는 장면은 그림만 보여 준다. 지금은 새 배경 그림에 맞는 영상이 아직 없어 비워 두었다. */
var VID={}, sound=false;
function artHtml(img, short){
  if (img==='S1'&&short) img='S1q'; /* 낮은 자리에는 정사각형 그림: AI 표시까지 통째로 보인다 */
  var v=VID[img], src=ART+'video/'+v;
  /* 처음 인사하는 장면은 움직인다(scene-video.js). 움직임 줄이기면 그림만 */
  if (img==='S1') return '<figure class="jt-art" data-s="S1"><span class="sv" data-vid="open-siwoo"><img src="/assets/scene/open-siwoo-first.webp" alt="책상에 기대어 웃으며 인사하는 시우와 창가의 학"></span></figure>';
  return '<figure class="jt-art'+(short?' short':'')+'" data-s="'+img+'" style="background-image:url('+ART+img+'.webp?v='+(img==='S3'?7:8)+')">'+
    (v&&!short&&!reduce?'<video class="jt-v" '+(sound?'':'muted ')+'autoplay loop playsinline preload="auto" poster="'+src+'.webp?v=6" src="'+src+'.mp4?v=6" aria-hidden="true"></video>'+
    '<button type="button" class="jt-sound" aria-pressed="'+sound+'">'+(sound?'소리 끄기':'소리 켜기')+'</button>'+
    '<button type="button" class="jt-pause" aria-pressed="false" aria-label="영상 멈춤">❚❚</button>':'')+'</figure>';
}
function wireArt(){
  var fig=body.querySelector('.jt-art'); if (!fig) return;
  var v=fig.querySelector('video'), b=fig.querySelector('.jt-sound'), pz=fig.querySelector('.jt-pause'); if (!v||!b) return;
  v.addEventListener('error',function(){ v.remove(); b.remove(); if(pz) pz.remove(); });
  if (pz) pz.addEventListener('click',function(){ var stop=!v.paused; if(stop) v.pause(); else { var q=v.play(); if(q&&q.catch) q.catch(function(){}); } pz.textContent=stop?'▶':'❚❚'; pz.setAttribute('aria-label',stop?'영상 재생':'영상 멈춤'); pz.setAttribute('aria-pressed',String(stop)); });
  b.addEventListener('click',function(){ sound=!sound; v.muted=!sound; if(sound){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); } b.textContent=sound?'소리 끄기':'소리 켜기'; b.setAttribute('aria-pressed',String(sound)); });
}
/* 장면: 그림(영상) 한 장 + 시우의 말 */
function scene(img, lines, short){
  body.innerHTML=artHtml(img, short)+'<div class="jt-say"><span class="who">시우</span>'+lines.map(function(l){ return '<p>'+l+'</p>'; }).join('')+'</div><div class="jt-ask"></div>';
  wireArt(); top(); speak(lines); return body.querySelector('.jt-ask');
}
/* 무료 결과 웹툰 컷: 그림 한 장 + 말풍선. 화면에 들어오면 하나씩 나타난다 */
var PANEL={F1:'F1',F2:'F2',F3:'F3'};
function panel(img, lines){
  return '<figure class="jt-panel"><img src="'+ART+PANEL[img]+'.webp?v=5" alt="" loading="lazy" decoding="async">'+
    '<figcaption>'+lines.map(function(l){ return '<p>'+l+'</p>'; }).join('')+'</figcaption></figure>';
}
function wirePanels(){
  var els=body.querySelectorAll('.jt-panel,.jt-card,.jt-letter');
  if (reduce||!('IntersectionObserver' in window)){ return; }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('seen'); io.unobserve(e.target); } }); },{threshold:.2});
  els.forEach(function(e){ e.classList.add('rise'); io.observe(e); });
}
function addSay(lines, stay){ var d=document.createElement('div'); d.className='jt-say'; d.innerHTML='<span class="who">시우</span>'+lines.map(function(l){ return '<p>'+l+'</p>'; }).join(''); body.appendChild(d); if(!stay) bottom(); speak(lines); }

/* 고르기 */
function choose(box, q, list, stay){
  return new Promise(function(done){
    var w=document.createElement('div'); w.innerHTML='<p class="jt-q">'+esc(q)+'</p><div class="jt-chips">'+list.map(function(x){ return '<button type="button" class="jt-chip" data-v="'+esc(x[0])+'">'+esc(x[1])+'</button>'; }).join('')+'</div>';
    box.appendChild(w); if(!stay) bottom();
    w.querySelectorAll('.jt-chip').forEach(function(b){ b.addEventListener('click',function(){
      w.querySelectorAll('.jt-chip').forEach(function(x){ x.disabled=true; }); b.classList.add('on'); b.disabled=false;
      setTimeout(function(){ done(b.dataset.v); }, reduce?0:260);
    }); });
  });
}
function ask(box, q, ph, hint, check, go){
  return new Promise(function(done){
    var w=document.createElement('div'); w.innerHTML='<p class="jt-q">'+esc(q)+'</p><form class="jt-row"><input class="jt-in" autocomplete="off" placeholder="'+esc(ph)+'"><button class="jt-btn" type="submit">'+(go||'다음')+'</button></form>'+(hint?'<p class="jt-hint">'+esc(hint)+'</p>':'')+'<p class="jt-err" role="alert"></p>';
    box.appendChild(w); var f=w.querySelector('form'), inp=w.querySelector('input'), err=w.querySelector('.jt-err');
    setTimeout(function(){ try{ inp.focus({preventScroll:true}); }catch(e){} }, 300);
    f.addEventListener('submit',function(ev){ ev.preventDefault(); var v=inp.value.trim(), m=check?check(v):(v?'':'이름이나 별명을 적어 주세요.');
      if (m){ err.textContent=m; return; } inp.disabled=true; f.querySelector('button').disabled=true; done(v); });
  });
}
function labelOf(list, v){ for(var i=0;i<list.length;i++) if(list[i][0]===v) return list[i][1]; return ''; }
/* 질문 한 개 = 한 화면: 장면 + 시우의 말 + 몇 번째 질문인지 + 고르기 */
function quiz(n, img, lines, q, list){
  var box=scene(img, lines, true);
  box.insertAdjacentHTML('beforeend','<p class="jt-qn">질문 '+n+' / 5</p>');
  return choose(box, q, list);
}
function normDate(v){ var d=String(v).replace(/[^0-9]/g,''); return d.length===8?d:''; }
function validDate(s){ if(!/^\d{8}$/.test(s)) return false; var y=+s.slice(0,4),m=+s.slice(4,6),d=+s.slice(6,8),x=new Date(y,m-1,d); return y>=1940&&y<=2012&&x.getMonth()===m-1&&x.getDate()===d; }
function ymdKr(v){ return (+v.slice(0,4))+'년 '+(+v.slice(4,6))+'월 '+(+v.slice(6,8))+'일'; }

/* 사주: 태어난 날의 두 글자와 가장 적은 기운 */
function chartOf(bd, gender, time, city){
  var known=!!time;
  return eng().computeSaju({year:+bd.slice(0,4),month:+bd.slice(4,6),day:+bd.slice(6,8),hour:known?time.hour:12,minute:known?(time.minute||0):0,isLunar:false,isLeapMonth:false,unknownTime:!known,gender:gender||'f',name:S.name,city:city||'서울',useCorrection:true});
}
function weakest(r){ var c=r.wxCount||{},best='',n=Infinity; ['목','화','토','금','수'].forEach(function(w){ var v=c[w]||0; if(v<n){n=v;best=w;} }); return best; }
function query(extra){
  var e=eng(), r=S.chart, p=new URLSearchParams({conceptId:CONCEPT_ID, device_id:(e&&e.device&&e.device())||'', gan:r.day.gan, zhi:r.day.zhi, weak:weakest(r),
    branch:S.ans.branch, field:S.ans.field, stage:S.ans.stage, why:S.ans.why, want:S.ans.want});
  return p.toString()+(extra||'');
}
function fetchReport(){ return fetch('/api/reports/list?'+query(),{cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('FAILED'); return r.json(); }); }

/* 결제하고 돌아오거나 다시 들어왔을 때 같은 추천서를 펼치려고 입력값을 이 기기에만 남긴다 */
var KEY='jt-resume';
function save(){ try{ localStorage.setItem(KEY, JSON.stringify({name:S.name, bd:S.bd, g:S.g, t:S.t||null, city:S.city||'', ans:S.ans})); }catch(e){} }
function load(){
  var r=null; try{ r=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){}
  if (!r||!validDate(r.bd)||!r.ans||!r.ans.branch) return false;
  S.name=r.name||''; S.bd=r.bd; S.g=r.g||'f'; S.t=r.t||null; S.city=r.city||''; S.ans=r.ans; S.chart=chartOf(S.bd,S.g,S.t,S.city); return true;
}

async function run(){
  mount();
  if (/[?&]resume=1(&|$)/.test(location.search)){
    try{ history.replaceState({},'',location.pathname+'?siwoo=1'); }catch(e){}
    if (load()){ await openPaid(null, true); return; }
  }
  /* 전에 결제한 추천서가 있으면 다시 펼칠지 먼저 묻는다 */
  if (load()){
    var owned=null; try{ owned=await fetchReport(); }catch(e){}
    if (owned&&owned.ok&&owned.paid){
      var b0=scene('S4',[(S.name?esc(S.name)+'님, ':'')+'다시 오셨네요.','지난번에 봉인해 드린 추천서는 그대로 있어요.'],true);
      var again=await choose(b0,'어떻게 할까요?',[['old','지난 추천서 다시 보기'],['new','처음부터 새로 쓰기']]);
      if (again==='old'){ render(owned); return; }
    }
    S={name:'', bd:'', ans:{}, chart:null};
  }
  step(1);
  var mine=eng()&&eng().mine?eng().mine():null; if (mine&&!validDate(mine.ymd)) mine=null;
  /* 생일을 아는 손님은 첫 화면에 시우 얼굴과 고르는 단추가 함께 보이게 낮은 정지 그림을 쓴다(영상은 오른쪽 아래 AI 표시가 보여야 해서 위로 올려 자르지 않는다) */
  var box=scene('S1',['사주 보는 헤드헌터 시우예요.','2027년 상반기, 언제 움직이면 좋을지<br>추천서 한 장에 써 드릴게요.'], !!mine);
  if (mine){
    addSay([(mine.name?esc(mine.name)+'님, ':'')+'별첩에 저장된 생일이 있네요. '+ymdKr(mine.ymd)+'생, 이걸로 볼까요?'], true);
    body.querySelector('.jt-art').classList.add('first');
    var use=await choose(body,'',[['yes','네, 그걸로 봐 주세요'],['no','다른 생일로 볼게요']], true);
    if (use==='yes'){ S.bd=mine.ymd; S.g=mine.gender; S.t=mine.time; S.city=mine.city; S.name=mine.name||''; }
  }
  if (!S.name){ S.name=await ask(body,'이름이 어떻게 되세요?','이름 또는 별명','',null,'무료로 추천서 첫 줄 보기'); }
  if (!S.bd){
    step(2); box=scene('S2',[esc(S.name)+'님, 반가워요.','태어난 날을 알려 주세요. 그날의 두 글자가 추천서의 첫 줄이 돼요.']);
    var raw=await ask(box,'태어난 날 (양력)','1995.05.20','태어난 시간은 몰라도 괜찮아요.',function(v){ var d=normDate(v); return validDate(d)?'':'1995.05.20처럼 여덟 자리로 적어 주세요.'; });
    S.bd=normDate(raw); S.g='f';
  } else { step(2); }
  S.chart=chartOf(S.bd,S.g,S.t,S.city);
  /* 질문은 한 화면에 하나씩. 시우가 앞 답을 받아 말하고 다음 질문을 건넨다 */
  var nm=esc(S.name), stay;
  S.ans.branch=await quiz(1,'Q1',[nm+'님, 추천서를 쓰기 전에 몇 가지만 여쭤볼게요.','먼저 지금 상황부터요.'],'지금 어떤 상황인가요?',BRANCH);
  stay=S.ans.branch==='stay';
  S.ans.field=await quiz(2,'Q2',[stay?'지금 회사에 계시는군요. 옮길 때를 보는 추천서로 쓸게요.':'새 자리를 찾고 계시는군요. 합격할 때를 보는 추천서로 쓸게요.','어떤 일인지 알면 추천서가 더 또렷해져요.'], stay?'어떤 일을 하고 있나요?':'어떤 일을 하고 싶나요?', FIELD);
  S.ans.stage=await quiz(3,'Q3',['「'+esc(labelOf(FIELD,S.ans.field))+'」 쪽이군요. 적어 둘게요.','지금 어디쯤 와 계신지도 알려 주세요.'],'지금 어느 단계인가요?',STAGE[S.ans.branch]);
  S.ans.why=await quiz(4,'Q4',['좋아요. 이건 조금 솔직하게 여쭤볼게요.','정답은 없어요. 가장 가까운 걸 골라 주세요.'], stay?'옮기고 싶은 가장 큰 이유는요?':'가장 막히는 곳은 어디인가요?', WHY[S.ans.branch]);
  S.ans.want=await quiz(5,'Q5',['말씀해 주셔서 고마워요. 그 마음을 알고 쓰면 추천서가 달라져요.','마지막 질문이에요.'],'다음 자리에서 가장 원하는 건요?',WANT);
  save();
  await showFree();
}

/* 추천서를 받아 오는 동안 진입 연출: 추천서를 펼친 시우(미소) → 동그라미 친 달력(놀람) → 금빛 봉인이 찍힌 추천서에 내 한 줄.
   사이트 공용 틀(window.StoryEntry)을 쓴다. 같은 탭에서는 한 번만, '움직임 줄이기'면 건너뛴다. 결제 안내는 넣지 않는다. */
function entryStart(){
  var SE=G.StoryEntry; if (!SE||!SE.wanted('se-siwoo')) return null;
  var nm=S.name?S.name+'님':'';
  return SE.start(root,{key:'se-siwoo',theme:'siwoo',fx:'dust',label:'시우가 추천서 첫 장을 보여 주는 장면',who:'시우',tap:'화면을 누르면 추천서를 펼쳐요',
    shots:[{src:ART+'E1.webp?v=2',alt:'추천서를 건네며 웃는 시우',pos:'50% 100%'},{src:ART+'E2.webp?v=2',alt:'달력에 동그라미를 치는 시우',pos:'50% 100%'}],
    faces:[{src:ART+'face.webp?v=1',size:'125px auto',pos:'-52px -38px'},{src:ART+'face2.webp?v=1',size:'125px auto',pos:'-47px -28px'}],
    lines:[(nm?nm+', ':'')+'추천서를 쓰기 시작했어요.','어디 보자… 사주를 펼쳐 보니 첫 줄이 떠올랐어요.'],
    paper:{seal:{text:'推'},kicker:(S.name?S.name+'님 추천서':'내 추천서')+' · 2027 상반기',head:['내 추천서'],sign:'헤드헌터 시우'},
    fill:function(f){ var st=f.style||{},th=f.theme||{}; return {head:st.image?['「'+st.image+'」']:null,kw:th.title||'',title:f.firstLine||''}; },
    after:function(){ return root.querySelector('.jt-x'); }});
}
async function showFree(){
  step(3);
  var box=scene('S3',['잠시만요. 사주를 펼쳐 볼게요…'],true), data=null, fx=entryStart();
  try{ data=await fetchReport(); }catch(e){}
  if (!data||!data.ok||!data.free){ if(fx) fx.end(); box.innerHTML='<p class="jt-err">추천서를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</p>'; return; }
  if (data.paid){ if(fx) fx.end(); render(data); return; }
  if (fx) await new Promise(function(res){ fx.ready(data.free,res); });
  var f=data.free, nm=esc(S.name), c=f.chars||{}, cal=f.calendar||[], open=cal.filter(function(x){ return x.open; })[0], two=!f.summary||f.summary.gold!==1, trap=!f.summary||f.summary.trap;
  S.two=two; S.from=f.summary&&f.summary.from||1;
  /* 무료 결과는 웹툰처럼: 시우 컷(말풍선) → 내 두 글자 → 올해 흐름 → 여섯 달 달력(한 달만 공개) → 추천서 첫 줄 → 가려 둔 다음 장 */
  body.innerHTML=
    panel('F1',[nm+'님 사주를 펼쳐 보니…','잠깐, 이건 꼭 먼저 말씀드려야겠어요.'])+
    '<div class="jt-card jt-chars"><span class="jt-kicker">태어난 날의 두 글자</span>'+
      '<div class="pair"><div><b>'+esc(c.gan)+'</b><small>'+esc(c.ganKr)+' · 나 자신</small></div><div><b>'+esc(c.zhi)+'</b><small>'+esc(c.zhiKr)+' · 내 바탕</small></div></div>'+
      '<h3>「'+esc(f.style.image)+'」</h3>'+paras(f.style.line)+'<p class="sub">바탕에는 '+esc(c.base)+'이 있어요.</p></div>'+
    panel('F2',['2027년 상반기 흐름도 같이 볼게요.',nm+'님에게 오는 기운은…'])+
    '<div class="jt-card"><span class="jt-kicker">2027 상반기 주제</span><h3>'+esc(f.theme.title)+'</h3>'+paras(f.theme.body)+'</div>'+
    '<div class="jt-card jt-cal"><span class="jt-kicker">2027 상반기 여섯 달</span><div class="months">'+
      cal.map(function(x){ return x.open?'<div class="m open"><span>'+x.month+'월</span><small>좋은 달</small></div>':x.past?'<div class="m past"><span>'+x.month+'월</span><small>지나간 달</small></div>':'<div class="m"><span>'+x.month+'월</span><small>봉투 안에</small></div>'; }).join('')+
      '</div>'+(open?'<p class="reveal"><b>'+open.month+'월</b> 「'+esc(open.title)+'」</p>':'')+
      '<p>'+(two?'좋은 달은 두 번, 조심할 달은 한 번 있어요. 그중 '+(open?open.month+'월 하나만':'하나만')+' 먼저 알려 드릴게요. 나머지 좋은 달과 조심할 달, 서류 내기·면접 보기 좋은 날짜는 봉투 안에 있어요.':'상반기에 남은 좋은 달은 한 번이에요. '+(trap?'조심할 달 한 번과 ':'')+'서류 내기·면접 보기 좋은 날짜는 봉투 안에 있어요.')+'</p></div>'+
    panel('F3',['그래서 '+nm+'님 추천서 첫 줄은','이렇게 적었어요.'])+
    '<div class="jt-letter">'+esc(f.firstLine)+'</div>'+
    '<div class="jt-go"><button type="button" class="jt-btn gold jt-next">'+(two?'좋은 두 달과 날짜 보기':'좋은 날짜 보기')+'</button></div>';
  wirePanels(); top();
  body.querySelector('.jt-next').addEventListener('click', showPay);
}

function showPay(){
  step(4);
  var box=scene('S4',['나머지 줄과 날짜는 이 봉투 안에 담아 두었어요.',(S.two===false?'좋은 달에 꺼내 보시면 좋겠어요.':'좋은 두 달에 꺼내 보시면 좋겠어요.')]);
  /* 봉투가 열리기 직전까지 3초만 보여 준다. 결제하면 openScene에서 끝까지 이어진다 */
  var art=body&&body.querySelector&&body.querySelector('.jt-art');
  if(art) art.innerHTML='<span class="sv" data-vid="jttease" data-once><img src="'+ART+'video/vopen-first.webp" alt="책상 위 봉투를 내려다보는 시우와 학"></span>';
  box.innerHTML='<div class="jt-locked">'+(globalThis.payArtHtml?globalThis.payArtHtml('siwoo'):'')+'<p>추천서 7장이 남아 있어요</p>'+
    '<ul class="pay-outline">'+
    '<li>추천 대상자와 지원 동기</li>'+
    '<li><strong>추천 시기</strong>와 서류·면접·연락하기 좋은 날</li>'+
    '<li>분야별 면접 준비와 연봉·조건</li>'+
    '<li>완성된 추천서와 <strong>시우의 편지</strong></li></ul>'+
    '<details class="pay-more"><summary>추천서 7장 상세 구성</summary><ol>'+
    '<li><b>추천 대상자</b><span>위 글자와 아래 글자가 말하는 나</span></li><li><b>지원 동기</b><span>지금 마음이 움직이는 이유</span></li><li><b>추천 시기</b><span>'+(S.from>2?'2027년 '+(S.from===6?'5월과 6월':(S.from-1)+'월부터 6월까지'):'2027 상반기 여섯 달')+'</span></li>'+
    '<li><b>추천 일자</b><span>서류·면접·연락하기 좋은 날짜</span></li><li><b>면접관에게 전할 말</b><span>분야별 면접 준비</span></li><li><b>처우 의견</b><span>연봉과 조건</span></li><li><b>봉인</b><span>완성된 추천서와 시우의 편지</span></li></ol></details></div>'+
    '<div class="jt-pay">'+(globalThis.payPriceHtml?globalThis.payPriceHtml('추천서 7장 전체',7900):'')+(globalThis.payInappHtml?globalThis.payInappHtml():'')+'<button type="button" class="jt-btn gold jt-open">이직·합격 타이밍 전체 보기 · 7,900원</button>'+(globalThis.payTermsHtml?globalThis.payTermsHtml():'')+'<p class="jt-err" role="status"></p></div>';
  var btn=box.querySelector('.jt-open'), msg=box.querySelector('.jt-err');
  btn.addEventListener('click',function(){ openPaid({btn:btn,msg:msg}); });
}

async function openPaid(ui, fromPay){
  if (ui) ui.btn.disabled=true;
  var data=null; try{ data=await fetchReport(); }catch(e){}
  if (ui) ui.btn.disabled=false;
  if (data&&data.ok&&data.paid){ render(data, true); return true; }
  if (!ui){ await showFree(); return false; }
  if (!(data&&data.ok)){ ui.msg.textContent='추천서를 가져오지 못했어요. 잠시 뒤 다시 눌러 주세요.'; return false; }
  var e=eng(); if (!e||!e.buy){ ui.msg.textContent='결제창을 열지 못했어요. 잠시 뒤 다시 눌러 주세요.'; return false; }
  save(); G.JT_ON_OWNED=function(){ openPaid(null); };
  ui.msg.textContent='결제창을 여는 중이에요…'; e.buy();
  setTimeout(function(){ if(ui.msg.isConnected) ui.msg.textContent=''; }, 6000);
  return false;
}

/* 유료 일곱 장 */
function blockHtml(b){
  if (b.t==='say') return '<div class="jt-say"><span class="who">시우</span>'+paras(b.text)+'</div>';
  if (b.t==='box') return '<div class="jt-box">'+paras(b.text)+'</div>';
  if (b.t==='sec') return '<section class="jt-sec"><h3>'+esc(b.head)+'</h3>'+paras(b.text)+'</section>';
  if (b.t==='note') return '<p class="jt-note">'+esc(b.text)+'</p>';
  if (b.t==='list'&&b.head==='완성된 추천서') return '<div class="jt-final"><ol>'+b.items.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ol></div>';
  if (b.t==='list') return '<div class="jt-list"><p>'+esc(b.head)+'</p><ul>'+b.items.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></div>';
  if (b.t==='steps') return '<div class="jt-steps-list"><p>'+esc(b.head)+'</p><dl>'+b.items.map(function(x){ return '<dt>'+esc(x[0])+'</dt><dd>'+esc(x[1])+'</dd>'; }).join('')+'</dl></div>';
  if (b.t==='qa') return '<section class="jt-sec jt-qa"><h3>'+esc(b.head)+'</h3>'+b.items.map(function(x){ return '<details><summary>'+esc(x[0])+'</summary><p>'+esc(x[1])+'</p></details>'; }).join('')+'</section>';
  if (b.t==='rec') return '<div class="jt-rec"><p class="line">'+esc(b.line)+'</p><p class="memo">'+esc(b.memo)+'</p></div>';
  if (b.t==='card') return '<div class="jt-share"><span>시우의 추천서</span><b>“'+esc(b.line)+'”</b><small>좋은 달 '+b.gold.join('·')+'월 · 2027 상반기 이직·합격 타이밍</small></div>';
  if (b.t==='months') return b.items.map(function(m){
    var tag=m.mark==='gold'?'<small>좋은 달</small>':m.mark==='trap'?'<small>조심할 달</small>':'';
    return '<div class="jt-month'+(m.mark?' '+m.mark:'')+'"><h4>'+m.month+'월 · '+esc(m.title)+tag+'</h4><p class="saju">'+esc(m.saju)+'</p>'+paras(m.story)+
      (m.todo?'<ul>'+m.todo.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+(m.care?'<li>'+esc(m.care)+'</li>':'')+'</ul>':'')+(m.word?'<p class="word">“'+esc(m.word)+'”</p>':'')+'</div>';
  }).join('');
  if (b.t==='days') return '<div class="jt-days">'+b.items.map(function(x){ return '<div class="jt-day"><b>'+esc(x.md)+'</b><small>'+esc(x.kind)+'</small><p>'+esc(x.why)+(x.use?' '+esc(x.use):'')+'</p></div>'; }).join('')+
    (b.hold?'<div class="jt-day hold"><b>'+esc(b.hold.md)+'</b><small>미룰 날</small><p>'+esc(b.hold.why)+'</p></div>':'')+'</div>';
  return '';
}
/* 결제 뒤 한 번: 학이 봉투를 건드리면 빛이 나오는 영상(8초). 영상이 안 나오면 열린 봉투 그림으로 밝아진다. 끝나거나 '건너뛰기'를 누르면 일곱 장이 열린다 */
function openScene(done){
  if (reduce){ done(); return; }
  var src=ART+'video/vopen-', fin=false;
  body.innerHTML='<figure class="jt-art jt-open"><img src="'+src+'first.webp" alt="책상 위 봉투를 내려다보는 시우와 학"><img src="'+src+'last.webp" alt="" aria-hidden="true"><video muted playsinline preload="auto" tabindex="-1" src="'+ART+'video/vopen2.mp4" aria-hidden="true"></video></figure>'+
    '<div class="jt-say"><span class="who">시우</span><p>'+(S.name?esc(S.name)+'님, ':'')+'봉투를 열어 볼게요.</p></div>'+
    '<div class="jt-skip"><button type="button" class="jt-btn">건너뛰기</button></div>';
  top();
  var box=body.querySelector('.jt-open'), go=function(){ if(fin) return; fin=true; done(); };
  body.querySelector('.jt-skip button').addEventListener('click', go);
  var v=box.querySelector('video'), plain=null, end=null, fell=false;
  var fall=function(){ if(fell||fin) return; fell=true; clearTimeout(end); v.remove(); box.classList.add('is-next'); setTimeout(go, 3200); };
  v.muted=true;
  v.addEventListener('playing', function(){ clearTimeout(plain); v.classList.add('is-on'); if(!end) end=setTimeout(go, 13000); });
  v.addEventListener('ended', function(){ setTimeout(go, 600); });
  v.addEventListener('error', fall);
  plain=setTimeout(fall, 4000);
  if (navigator.connection&&navigator.connection.saveData) fall();
  else { var p=v.play(); if(p&&p.catch) p.catch(fall); }
}
function render(data, opening){
  if (opening){ openScene(function(){ render(data); }); return; }
  step(4);
  body.innerHTML=artHtml('S4', true)+
    '<div class="jt-say"><span class="who">시우</span><p>'+(S.name?esc(S.name)+'님, ':'')+'봉투를 열었어요. 장마다 추천서에 한 줄씩 적어 두었어요.</p></div>'+
    data.paid.chapters.map(function(c){ return '<section class="jt-chap"><div class="jt-chap-head"><span>'+c.no+'장</span><h2>'+esc(c.title)+'</h2></div>'+c.blocks.map(blockHtml).join('')+'</section>'; }).join('')+
    (typeof G.reviewSlot==='function'?G.reviewSlot(CONCEPT_ID):'');
  wireArt(); top();
}

if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', function(){ run(); }); else run();
})();
