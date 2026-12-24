/* 연애 사주 첫 화면(견본). 0초에 결론·이유·무료 범위·가격이 보이고, 근거가 된 내 글자에 불이 들어온 뒤 내 꽃이 핀다.
   계산은 하지 않는다. 사이트(index.html의 loveHeroData)가 준 값을 그리기만 한다.
   기본 모습이 '다 핀 뒤'라서, 움직임이 꺼져 있거나 멈춰도 내용이 빠지지 않는다. */
(function(G){
'use strict';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function r1(n){return Math.round(n*10)/10;}

/* ---- 꽃: 일간마다 종류가 다르고, 내 오행 개수로 꽃잎과 잎의 수가 달라진다 ---- */
/* [밝은 끝, 가운데, 짙은 속, 선] */
var TONE={갑:['#ffe9a3','#f6bd45','#c97a1c','#fff3cf'],을:['#ffc7cf','#ee7b91','#a83253','#ffe3e8'],병:['#ffd0a8','#f58662','#bd3f3f','#ffe8d6'],정:['#ffe0ea','#f3a3c0','#c4608c','#fff0f5'],무:['#fffaf0','#ead9ea','#b98fbd','#ffffff'],기:['#ffffff','#e9e6fb','#b6acdf','#ffffff'],경:['#ffffff','#f2ecd2','#c9c07c','#ffffff'],신:['#ffffff','#e8f3e4','#a5cba4','#ffffff'],임:['#cfe0ff','#8ea8f2','#5a63c4','#e6eeff'],계:['#cfeaff','#6fb2f0','#3c73c4','#e6f5ff']};
function round(L,W){return 'M0 0C'+-W+' '+r1(-L*.35)+' '+r1(-W*.9)+' '+-L+' 0 '+-L+'C'+r1(W*.9)+' '+-L+' '+W+' '+r1(-L*.35)+' 0 0Z';}
function point(L,W){return 'M0 0C'+-W+' '+r1(-L*.4)+' '+r1(-W*.55)+' '+r1(-L*.8)+' 0 '+-L+'C'+r1(W*.55)+' '+r1(-L*.8)+' '+W+' '+r1(-L*.4)+' 0 0Z';}
function petal(d,angle,delay,fill){return '<g transform="rotate('+r1(angle)+')"><path class="lh-p" style="--d:'+delay.toFixed(2)+'s" d="'+d+'" fill="url(#'+(fill||'lhP')+')"/></g>';}
function ring(n,d,off,t0,step){var h='';for(var i=0;i<n;i++)h+=petal(d,off+360/n*i,t0+i*(step||.02));return h;}
function floret(x,y,r,n,delay,eye){var h='';for(var i=0;i<n;i++)h+='<path transform="rotate('+r1(360/n*i)+')" d="'+round(r,r1(r*.62))+'" fill="url(#lhF)"/>';return '<g transform="translate('+r1(x)+' '+r1(y)+')"><g class="lh-p" style="--d:'+delay.toFixed(2)+'s">'+h+'<circle r="'+r1(r*.2)+'" fill="'+eye+'"/></g></g>';}
var GA=2.39996;
function spread(n,R,f){var h='';for(var i=0;i<n;i++){var a=i*GA,q=R*Math.sqrt((i+.5)/n);h+=f(Math.cos(a)*q,Math.sin(a)*q,i);}return h;}
var BLOOM={
 갑:function(k){var n=16+k;return ring(n,point(52,9),0,0,.012)+ring(n,point(45,8),180/n,.12,.012)+'<g class="lh-p" style="--d:.1s"><circle r="19" fill="#5a3413"/>'+spread(46,17,function(x,y){return '<circle cx="'+r1(x)+'" cy="'+r1(y)+'" r="1.3" fill="#e0a04a"/>';})+'</g>';},
 을:function(k){return ring(5+(k>1?1:0),round(48,34),0,0,.04)+ring(5,round(37,27),36,.12,.03)+ring(4,round(26,20),12,.22,.03)+ring(3,round(16,13),50,.3,.03)+'<path class="lh-line" d="M-5 1C-6-6 5-7 6 0C6 7-7 8-9 0C-10-10 7-12 10-2" />';},
 병:function(k){var h='<g transform="translate(0 34)">'+petal(round(74,26),-15,0)+petal(round(74,26),15,.05);if(k>1)h+=petal(round(78,22),0,.08);return h+petal(round(70,25),-27,.14)+petal(round(70,25),27,.18)+petal(round(64,27),0,.24)+'</g>';},
 정:function(k){return ring(9+k,round(52,23),0,0,.016)+ring(9,round(42,21),18,.1,.016)+ring(8,round(32,17),6,.2,.016)+ring(6,round(21,13),24,.3,.02)+'<g class="lh-p" style="--d:.42s">'+spread(12,7,function(x,y){return '<circle cx="'+r1(x)+'" cy="'+r1(y)+'" r="1.5" fill="#ffd98a"/>';})+'</g>';},
 무:function(k){var a=[-14,14,-44,44,-27,27].concat(k>1?[-9,9]:[0]),h='';a.forEach(function(x,i){h+=petal(point(i<2?84:i<4?66:74,i<2?20:i<4?17:21),x,i*.05);});return '<g transform="translate(0 36)">'+h+'</g>';},
 기:function(k){var pts=[],h='',n=22+k*3;for(var i=0;i<n;i++){var a=i*GA,q=50*Math.sqrt((i+.5)/n);pts.push([Math.cos(a)*q*1.12,Math.sin(a)*q*.9-4]);}pts.forEach(function(p){h+='<path class="lh-twig" d="M0 48Q'+r1(p[0]*.25)+' '+r1(p[1]*.4+18)+' '+r1(p[0])+' '+r1(p[1])+'"/>';});pts.forEach(function(p,i){h+=floret(p[0],p[1],5+(i%3)*1.3,5+(i%2),i*.018,'#ffe6a6');});return h;},
 경:function(k){var h=ring(3,point(58,19),0,0,.05)+ring(3,point(56,16),60,.12,.05);if(k>1)h+=ring(3,point(34,10),30,.2,.03);h+='<g class="lh-p" style="--d:.34s">';for(var i=0;i<6;i++)h+='<g transform="rotate('+(i*60+30)+')"><path d="M0 0Q3-14 1-25" stroke="#d8d48c" stroke-width="1.4" fill="none"/><ellipse cx="1" cy="-27" rx="2.2" ry="4" fill="#c8762b"/></g>';return h+'<circle r="4" fill="#b9c66f"/></g>';},
 신:function(k){var n=6+Math.min(3,k),h='<path class="lh-twig is-main" d="M0 60C-6 0 4-46 34-50C48-51 56-42 58-32"/>';for(var i=0;i<n;i++){var t=.28+i*(.7/(n-1)),u=1-t,x=3*u*u*t*-6+3*u*t*t*4+t*t*t*46,y=u*u*u*60+3*u*t*t*-46+t*t*t*-46,s=1.15-.4*(i/(n-1)),side=i%2?1:-1;x+=side*9;h+='<path class="lh-twig" d="M'+r1(x-side*9)+' '+r1(y)+'Q'+r1(x)+' '+r1(y-3)+' '+r1(x)+' '+r1(y+5)+'"/><g transform="translate('+r1(x)+' '+r1(y+4)+') scale('+s.toFixed(2)+')"><path class="lh-p" style="--d:'+(i*.07).toFixed(2)+'s" d="M0 0C-9 0-11 8-11 15Q-9 13-6 17Q-3 14 0 18Q3 14 6 17Q9 13 11 15C11 8 9 0 0 0Z" fill="url(#lhP)"/></g>';}return h;},
 임:function(k){return '<circle class="lh-p" r="44" stroke="none" fill="#4a55ad" fill-opacity=".45"/>'+spread(24+k*2,47,function(x,y,i){return floret(x,y,11.5,4,i*.016,'#f4f1ff');});},
 계:function(k){return spread(9+k,38,function(x,y,i){return floret(x,y,14,5,i*.04,'#ffd766');});}
};
function budSvg(x,y,a,delay){return '<g transform="translate('+x+' '+y+') rotate('+a+')"><g class="lh-bud" style="--d:'+delay+'s"><path d="M0 2C-9-3-8-18 0-26C8-18 9-3 0 2Z" fill="url(#lhB)"/><path d="M0 4C-8 1-9-8-6-13C-5-7-2-4 0-3C2-4 5-7 6-13C9-8 8 1 0 4Z" fill="#7da777"/></g></g>';}
function flower(d){
 var t=TONE[d.stem]||TONE['기'],k=Math.max(0,Math.min(3,(d.own||1)-1)),lean=(d.seed%5-2)*3,leaves=1+Math.max(0,Math.min(3,d.wood||0)),bx=100+lean;
 var h='<svg class="lh-flower" viewBox="0 0 200 220" role="img" aria-label="'+esc(d.flower)+' 한 송이가 피고 봉오리 두 개가 달린 그림"><defs>'+
  '<radialGradient id="lhP" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="62"><stop offset="0" stop-color="'+t[2]+'"/><stop offset=".45" stop-color="'+t[1]+'"/><stop offset="1" stop-color="'+t[0]+'"/></radialGradient>'+
  '<radialGradient id="lhF" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="13"><stop offset="0" stop-color="'+t[2]+'"/><stop offset=".5" stop-color="'+t[1]+'"/><stop offset="1" stop-color="'+t[0]+'"/></radialGradient>'+
  '<linearGradient id="lhB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+t[1]+'"/><stop offset="1" stop-color="'+t[2]+'"/></linearGradient>'+
  '<radialGradient id="lhG"><stop offset="0" stop-color="'+t[1]+'" stop-opacity=".5"/><stop offset="1" stop-color="'+t[1]+'" stop-opacity="0"/></radialGradient></defs>'+
  '<circle class="lh-halo" cx="'+bx+'" cy="72" r="92" fill="url(#lhG)"/>'+
  '<path class="lh-stem" pathLength="1" d="M100 220C'+(100-lean*2)+' 180 '+(bx+lean)+' 140 '+bx+' '+(d.stem==='신'?126:92)+'"/>'+
  '<path class="lh-stem is-thin" pathLength="1" d="M100 204Q70 188 50 152"/><path class="lh-stem is-thin" pathLength="1" d="M100 196Q136 180 152 142"/>';
 for(var i=0;i<leaves;i++){var s=i%2?1:-1,y=204-i*15;h+='<g transform="translate(100 '+y+') rotate('+s*(58+i*4)+')"><path class="lh-leaf" style="--d:'+(i*.08).toFixed(2)+'s" d="'+point(34-i*3,9)+'"/></g>';}
 return h+budSvg(50,152,-24,.1)+budSvg(152,142,22,.2)+'<g class="lh-bloom" style="stroke:'+t[3]+'" transform="translate('+bx+' 70)">'+(BLOOM[d.stem]||BLOOM['기'])(k)+'</g></svg>';
}

/* 장면: 지금은 그림. 나중에 video 주소를 넣으면 같은 자리에 영상이 들어가고, 그림은 첫 장면으로 남는다. */
function scene(m){
 if(m.video)return '<video class="lh-media" src="'+esc(m.video)+'" poster="'+esc(m.src)+'" muted playsinline autoplay preload="metadata" aria-label="'+esc(m.alt)+'"></video>';
 return '<img class="lh-media" src="'+esc(m.src)+'" alt="'+esc(m.alt)+'" decoding="async" fetchpriority="high">';
}
/* d.kind가 있으면(재물·직업·결혼) 그림과 이름만 바뀐다: {kind,topic,kicker,name}
   d: {who,me,why,bloom,free,price,stem,flower,own,wood,seed,cells:[{h,name,key}],scene,still} */
function html(d){
 var art=d.kind?G.TOPIC_HERO_ART[d.kind](d):flower(d),name=d.kind?d.name:d.flower,kick=d.kind?d.kicker:d.who+' 꽃, '+d.flower,topic=d.topic||'연애 사주';
 var facts='<p class="lh-facts"><span><b>무료</b> '+esc(d.free)+'</span><span><b>전체</b> '+esc(d.price)+'</span></p>';
 var words='<p class="lh-kicker">'+esc(kick)+'</p><h2 class="lh-title">'+esc(d.me)+'</h2><p class="lh-why">'+esc(d.why)+'</p>'+facts;
 if(d.still)return '<section class="love-hero is-still" aria-label="'+esc(topic)+' 결론"><div class="lh-mini">'+art+'<p>'+esc(name)+'</p></div><div class="lh-words">'+words+'</div></section>';
 return '<section class="love-hero" aria-label="'+esc(topic)+' 첫 화면"><div class="lh-scene">'+scene(d.scene)+'</div>'+
  '<button type="button" class="lh-sound" aria-pressed="false">소리 켜기</button>'+
  '<div class="lh-words">'+words+'</div>'+
  '<div class="lh-garden"><div class="lh-grow">'+art+'</div><p class="lh-note"><b>'+esc(d.bloom)+'</b><span>'+esc(d.rest||'나머지 두 해는 전체 풀이에서 열려요.')+'</span></p>'+
  '<ol class="lh-cells" aria-label="내 사주 네 글자">'+d.cells.map(function(c){return '<li class="'+(c.key?'is-key':'')+(c.h?'':' is-empty')+'"><b lang="zh-Hant">'+esc(c.h||'?')+'</b><small>'+esc(c.name)+'</small></li>';}).join('')+'</ol></div>'+
  '<button type="button" class="lh-next">무료로 이어서 읽기</button></section>';
}

/* 소리: 파일 없이 짧은 종소리만 만든다. 누른 사람에게만 난다. */
var ctx=null;
function bell(f,at,vol){[1,2.01,3.02].forEach(function(m,i){var o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+at;o.frequency.value=f*m;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol/(1+i*2.5),t+.015);g.gain.exponentialRampToValueAtTime(0.0001,t+1.5-i*.35);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+1.6);});}
function mute(){if(ctx){try{ctx.close();}catch(e){}ctx=null;}}
function chime(){mute();try{ctx=new (G.AudioContext||G.webkitAudioContext)();bell(440,.5,.05);[587,740,880,1175].forEach(function(f,i){bell(f,1.65+i*.16,.035);});}catch(e){ctx=null;}}

function mount(host,d,go){
 host.innerHTML=html(d);var el=host.firstChild;if(d.still)return el;
 function play(){el.classList.remove('is-play');void el.offsetWidth;el.classList.add('is-play');}
 function next(){el.classList.remove('is-play');mute();go();}
 var snd=el.querySelector('.lh-sound');
 snd.addEventListener('click',function(ev){ev.stopPropagation();var on=snd.getAttribute('aria-pressed')!=='true';snd.setAttribute('aria-pressed',String(on));snd.textContent=on?'소리 끄기':'소리 켜기';if(on){play();chime();}else mute();});
 el.addEventListener('click',next);play();return el;
}
G.LOVE_HERO={mount:mount,html:html,flower:flower,mute:mute,stems:Object.keys(BLOOM)};
if(typeof module!=='undefined'&&module.exports)module.exports=G.LOVE_HERO;
})(typeof globalThis!=='undefined'?globalThis:window);
