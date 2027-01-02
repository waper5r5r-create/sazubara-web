/* 2027 갈림길 화면 (시안). 문장은 서버(api/_fork-content.js)가 조합해 free/paid로 내려 준다.
   여기서는 받은 데이터를 세 화면(무료 결과·잠금 미리보기·유료 결과)으로 그리기만 한다.
   사이트에 연결하는 일(주소 ?fork=1, 등록표, 결제)은 등록 결재 뒤에 붙인다. */
(function(G){
'use strict';
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function named(t, name){ return esc(String(t).replace('{name}', name||'')); }

/* 줄기에서 두 갈래로 갈라지는 길. 칸 순서는 고민 제목 순서를 따른다(버틸까 / 나갈까는 지키는 쪽이 왼쪽). */
function holdFirst(label, a){ return String(label||'').indexOf(a.label)!==0; }
function pair(swap, a, b){ return swap?b+a:a+b; }
var STEM='<svg class="fk-stem" viewBox="0 0 300 46" preserveAspectRatio="none" aria-hidden="true">'+
  '<path d="M150 0 V14 C150 30 75 26 75 46" fill="none"/>'+
  '<path d="M150 0 V14 C150 30 225 26 225 46" fill="none"/></svg>';
/* 표지 A 등불 안내인 (2026-12-23 대표님 선택) */
var COVER_IMG="/assets/shelf/fork.webp?v=3";
function cover(img){
  return '<div class="fk-cover">'+(img?'<span class="sv"'+(img===COVER_IMG?' data-vid="cover-fork"':'')+'><img src="'+esc(img)+'" alt="" decoding="async"></span>':'')+
    '<div class="fk-title"><h1>2027 갈림길</h1><p>둘 중 뭘 골라야 덜 후회할까</p></div></div>';
}

function chips(list, on){
  return '<p class="fk-q" id="fk-q">요즘 마음에 걸린 갈림길 하나를 골라 주세요</p><div class="fk-chips" role="group" aria-labelledby="fk-q">'+
    list.map(function(c){ return '<button type="button" class="fk-chip" data-id="'+esc(c.id)+'" aria-pressed="'+(c.id===on)+'">'+esc(c.label)+'</button>'; }).join('')+'</div>';
}

function side(cls, s, body, win){
  return '<div class="fk-side '+cls+(win?' win':'')+'"><h3>'+esc(s.label)+'</h3>'+(win?'<span class="fk-badge">기운이 더 실리는 쪽</span>':'')+body+'</div>';
}

/* 헤어질까 / 더 볼까를 고른 모두에게, 무료와 유료 양쪽에 보인다 */
var SAFE='<p class="fk-safe">두려움이나 위협을 느낀다면 풀이와 상관없이 내 안전부터 챙기세요. 급하면 112, 상담은 여성긴급전화 1366(24시간)이에요.</p>';
function safe(id){ return id==='breakup'?SAFE:''; }

/* 무료 결과: 결정 성향, 고른 고민의 두 갈래 첫 문장, 정하기 좋은 달. 어느 쪽이 이기는지는 보이지 않는다. */
function free(f, name, opt){
  opt=opt||{};
  var sw=holdFirst((f.concerns.filter(function(c){ return c.id===f.concern; })[0]||{}).label, f.a);
  return '<div class="fk-wrap">'+cover(opt.cover||COVER_IMG)+chips(f.concerns, f.concern)+
    '<div class="fk-card"><span class="fk-kicker">'+esc(name)+'님이 결정하는 방식</span><p>'+esc(f.style)+'</p></div>'+
    '<p class="fk-open">'+named(f.opening, name)+'</p>'+safe(f.concern)+
    '<div class="fk-fork">'+STEM+'<div class="fk-sides">'+pair(sw,
      side('act', f.a, '<span class="tag">얻는 것</span><p>'+esc(f.a.first)+'</p>'),
      side('hold', f.b, '<span class="tag">얻는 것</span><p>'+esc(f.b.first)+'</p>'))+
    '</div><p class="fk-hidden">어느 쪽이든 치를 것이 있어요. 2027년에 어느 쪽에 기운이 더 실리는지는 결제하면 볼 수 있어요.</p></div>'+
    (f.month?'<div class="fk-card fk-month"><b>'+esc(f.month)+'월</b><p>이 고민은 <strong>'+esc(f.month)+'월까지</strong> 정해 보면 좋아요. '+esc(f.month)+'월에 어느 쪽에 기운이 실리는지도 결제하면 알려 드려요.</p></div>':'')+
    '<div class="fk-go"><button type="button" class="fk-btn fk-next">어느 쪽에 기운이 실리는지 보기</button></div></div>';
}

/* 잠금 미리보기: 결제하면 열리는 것을 있는 그대로 보여 준다(고민 6개, 갈래마다 얻는 것·치르는 것 두세 가지, 기운과 이유, 질문과 확인할 것, 정할 달). */
function lock(f, opt){
  opt=opt||{};
  var n=f.concerns.length, mine=f.concerns.filter(function(c){ return c.id===f.concern; })[0]||f.concerns[0];
  return '<div class="fk-wrap">'+
    '<div class="fk-card">'+(globalThis.payArtHtml?globalThis.payArtHtml('fork'):'')+'<span class="fk-kicker">'+esc(mine.label)+'</span><h2>2027년에는 어느 쪽에<br>힘이 더 실릴까요?</h2><p class="fk-left">고민 '+n+'개의 전체 풀이가 남아 있어요.</p>'+
    '<ul class="pay-outline">'+
    '<li>고민마다 지금 마음이 움직이는 이유</li>'+
    '<li>2027년에 기운이 더 실리는 쪽과 이유</li>'+
    '<li>결정하기 전에 던질 질문과 확인할 것</li>'+
    '<li>나머지 고민 '+(n-1)+'개의 두 갈래 풀이'+(f.month?'와 <strong>정하기 좋은 달</strong>':'')+'</li>'+'</ul>'+
    '<details class="pay-more"><summary>갈림길 상세 구성</summary><ul class="fk-list">'+
      '<li><b>고민 '+n+'개</b><span>고른 고민 하나만이 아니라 갈림길 '+n+'개를 모두 풀어 드려요.</span></li>'+
      '<li><b>지금 마음</b><span>태어난 날의 글자로 왜 지금 이 고민이 커졌는지 짚어 드려요.</span></li>'+
      '<li><b>두 갈래</b><span>갈래마다 얻는 것과 치르는 것을 두세 가지씩 알려 드려요.</span></li>'+
      '<li><b>기운</b><span>2027년에 어느 쪽에 기운이 더 실리는지와 그 이유를 알려 드려요.</span></li>'+
      '<li><b>확인할 것</b><span>정하기 전에 물어볼 질문과, 내 글자에 맞춘 확인할 것 하나를 드려요.</span></li>'+
      (f.month?'<li><b>정할 달</b><span>나머지 고민 '+(n-1)+'개의 정할 달과 이유를 알려 드려요.</span></li>':'')+'</ul></details></div>'+
    '<div class="fk-card fk-pay-area">'+(globalThis.payPriceHtml?globalThis.payPriceHtml('고민 '+n+'개 전체',4900):'')+(globalThis.payInappHtml?globalThis.payInappHtml():'')+'<button type="button" class="fk-btn pay fk-pay">2027 갈림길 전체 보기 · 4,900원</button>'+(globalThis.payTermsHtml?globalThis.payTermsHtml():'')+'<p class="fk-err" role="status"></p></div></div>';
}

/* 유료 결과: 고른 고민을 펼쳐 두고, 나머지 다섯 개는 접어 둔다.
   branch는 태어난 날 아래 글자로 갈리는 문장. 2027년에 남은 달이 없으면 by가 비어 있다. */
function ps(list){ return list.map(function(t){ return '<p>'+esc(t)+'</p>'; }).join(''); }
function chapterHtml(ch, open){
  var win=ch.lean.side, br=ch.branch, why=ch.lean.why, sw=holdFirst(ch.label, ch.a);
  function body(s){ return '<span class="tag">얻는 것</span>'+ps(s.gain)+'<span class="tag">치르는 것</span>'+ps(s.cost); }
  function deep(s){ return '<div class="fk-deep-side '+s.side+'"><h4>'+esc(s.label)+'</h4><p>'+esc(br[s.side])+'</p></div>'; }
  return '<details class="fk-ch"'+(open?' open':'')+'><summary>'+esc(ch.label)+(ch.by?'<small>'+esc(ch.by.month)+'월까지</small>':'')+'</summary><div class="fk-ch-body">'+safe(ch.id)+
    (br?'<div class="fk-now"><span class="fk-kicker">지금 내 마음</span><p>'+esc(br.now)+'</p></div>':'')+
    '<div class="fk-fork">'+STEM+'<div class="fk-sides">'+pair(sw, side('act', ch.a, body(ch.a), win==='act'), side('hold', ch.b, body(ch.b), win==='hold'))+'</div></div>'+
    (br?'<div class="fk-deep"><span class="fk-kicker">내가 태어난 날 글자로 더 보면</span>'+pair(sw, deep(ch.a), deep(ch.b))+'</div>':'')+
    '<div class="fk-why"><span class="fk-kicker">2027년에 기운이 더 실리는 쪽</span><p>'+esc(why[why.length-1])+'</p></div>'+
    '<span class="fk-kicker fk-ask">정하기 전에 물어볼 것</span><ol class="fk-qs">'+ch.questions.map(function(t){ return '<li>'+esc(t)+'</li>'; }).join('')+'</ol>'+
    (br?'<div class="fk-check"><span class="fk-kicker">그리고 하나만 확인해 보세요</span><p>'+esc(br.check)+'</p></div>':'')+
    (ch.by?'<p class="fk-by">'+esc(ch.by.text)+'</p>':'')+'</div></details>';
}
/* 2027년 두 글자의 뜻은 여섯 고민에 똑같으므로 맨 위에서 한 번만 말한다 */
function paid(p, name, opt){
  opt=opt||{};
  return '<div class="fk-wrap">'+cover(opt.cover||COVER_IMG)+
    '<p class="fk-open">'+esc(name)+'님의 2027년 갈림길 '+p.chapters.length+'개예요. 어느 쪽을 골라도 괜찮아요. 기운이 실리는 쪽은 고를 때 참고해 주세요.</p>'+
    (p.year?'<div class="fk-card fk-year"><span class="fk-kicker">2027년과 나</span>'+ps(p.year)+'</div>':'')+
    p.chapters.map(function(ch, i){ return chapterHtml(ch, i===0); }).join('')+'</div>';
}

G.FORK_VIEW={cover:function(){ return cover(COVER_IMG); }, free:free, lock:lock, paid:paid, esc:esc};
})(typeof globalThis!=='undefined'?globalThis:window);
