/* 장면 영상: <span class="sv" data-vid="이름">안의 그림(영상 첫 장면)을 먼저 보여 주고,
   그 칸이 화면에 들어올 때만 /assets/scene/이름.mp4를 받아 소리 없이 재생한다. 화면 밖으로 나가면 멈춘다.
   움직임 줄이기나 데이터 절약을 켠 사람, 영상이 재생되지 않는 기기에서는 그림만 보인다. */
(function(){
'use strict';
if(!('IntersectionObserver' in window)||!('MutationObserver' in window))return;
var reduce=window.matchMedia('(prefers-reduced-motion:reduce)'),net=navigator.connection;
function still(){return reduce.matches||!!(net&&net.saveData);}
function make(box){
 var v=document.createElement('video');
 v.muted=true;v.playsInline=true;v.loop=!box.hasAttribute('data-once');v.preload='auto';
 v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.tabIndex=-1;
 v.addEventListener('playing',function(){v.classList.add('is-on');});
 if(box.hasAttribute('data-next'))v.addEventListener('error',function(){v.remove();box.classList.add('is-next');});
 v.src='/assets/scene/'+box.getAttribute('data-vid')+'.mp4?v=3';
 box.appendChild(v);return v;
}
/* 그림 두 장: <span class="sv" data-next>는 반쯤 보이면 둘째 그림으로 한 번 밝아진다 */
var io2=new IntersectionObserver(function(list){list.forEach(function(e){
 clearTimeout(e.target.svNext);if(!e.isIntersecting)return;
 /* 영상이 있는 칸은 영상이 안 나올 때만 둘째 그림으로 바꾼다 */
 if(e.target.hasAttribute('data-vid')&&!still())return;
 e.target.svNext=setTimeout(function(){e.target.classList.add('is-next');io2.unobserve(e.target);},still()?0:900);
});},{threshold:.5});
/* 다른 화면(소개·콘텐츠)이 위를 덮고 있으면 영상을 받지 않고 기다린다 */
function covered(box){
 if(!document.elementFromPoint)return false;
 var r=box.getBoundingClientRect(),y=(Math.max(r.top,0)+Math.min(r.bottom,innerHeight))/2;
 var el=document.elementFromPoint(r.left+r.width/2,y),near=box.parentNode.parentNode;
 return !!(el&&near&&!el.contains(box)&&!near.contains(el));
}
var io=new IntersectionObserver(function(list){list.forEach(function(e){
 var v=e.target.querySelector('video');
 clearTimeout(e.target.svWait);
 if(!e.isIntersecting||still()){if(v)v.pause();return;}
 /* 잠깐 스쳐 간 칸이나 구매한 사람에게 곧 사라질 무료 화면의 영상은 받지 않는다 */
 e.target.svWait=setTimeout(function start(){
  if(!e.target.isConnected||still())return;
  if(covered(e.target)){if(v)v.pause();e.target.svWait=setTimeout(start,1200);return;}
  v=v||make(e.target);
  if(!v.ended){var p=v.play();if(p&&p.catch)p.catch(function(){});}
 },v?0:400);
});},{threshold:.15});
function scan(node){
 if(node.nodeType!==1)return;
 if(node.matches('.sv[data-vid]'))io.observe(node);
 if(node.matches('.sv[data-next]'))io2.observe(node);
 node.querySelectorAll('.sv[data-next]').forEach(function(b){io2.observe(b);});
 node.querySelectorAll('.sv[data-vid]').forEach(function(b){io.observe(b);});
}
scan(document.body);
new MutationObserver(function(rs){rs.forEach(function(r){r.addedNodes.forEach(scan);});}).observe(document.body,{childList:true,subtree:true});
if(reduce.addEventListener)reduce.addEventListener('change',function(){if(reduce.matches)document.querySelectorAll('.sv>video').forEach(function(v){v.pause();v.remove();});});
})();
