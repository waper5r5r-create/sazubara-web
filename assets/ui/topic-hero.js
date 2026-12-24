/* 재물·직업·결혼 첫 화면의 그림. 틀과 움직임은 assets/love/love-hero.js를 같이 쓴다.
   재물 = 저울(들어오는 힘과 새는 힘대로 기움), 직업 = 지도(좋은 해 자리에 깃발), 결혼 = 붉은 실(좋은 해에 묶인 매듭, 끝에 배우자 별).
   계산은 하지 않는다. index.html의 topicHeroData가 준 값을 그리기만 한다. 기본 모습이 '다 그려진 뒤'다. */
(function(G){
'use strict';
function r1(n){return Math.round(n*10)/10;}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function clamp(n,a,b){return Math.max(a,Math.min(b,n));}
function pop(x,y,delay,inner){return '<g transform="translate('+r1(x)+' '+r1(y)+')"><g class="lh-p" style="--d:'+delay.toFixed(2)+'s">'+inner+'</g></g>';}
function open(label,defs,halo){return '<svg class="lh-flower" viewBox="0 0 200 220" role="img" aria-label="'+esc(label)+'"><defs>'+defs+'<radialGradient id="thG"><stop offset="0" stop-color="'+halo+'" stop-opacity=".34"/><stop offset="1" stop-color="'+halo+'" stop-opacity="0"/></radialGradient></defs><circle class="lh-halo" cx="100" cy="86" r="96" fill="url(#thG)"/>';}

/* ---- 저울 ---- */
function tiltOf(d){var t=d.inPow-d.leakPow;return d.verdict==='surplus'?clamp(t*.4,6,14):d.verdict==='deficit'?-clamp(-t*.5,5,10):clamp(t*.25,-2,2);}
function coin(){return '<ellipse cy="2.6" rx="8.5" ry="3.8" fill="#9a6a1d"/><ellipse rx="8.5" ry="3.8" fill="url(#thC)" stroke="#fff0bd" stroke-width=".7"/>';}
function slip(a){return '<g transform="rotate('+a+')"><path d="M-7 0V-33Q0-37 7-33V0Z" fill="#f3efe6" stroke="#b9b2a4" stroke-width=".8"/><path d="M-4-27H4M-4-21H4M-4-15H2" stroke="#8d8798" stroke-width="1.3" fill="none"/></g>';}
function scale(d){
 var a=-tiltOf(d),n=clamp(Math.round(d.inPow/11),2,8),m=clamp(Math.round(d.leakPow/22),1,4),i,coins='',slips='';
 var spot=[[-8,0],[8,0],[0,3],[-8,-6],[8,-6],[0,-4],[0,-11],[-8,-13]];
 for(i=0;i<n;i++)coins+=pop(spot[i][0],spot[i][1]+50,i*.06,coin());
 for(i=0;i<m;i++)slips+=pop((i-(m-1)/2)*8,53,.1+i*.08,slip((i-(m-1)/2)*11));
 function side(x,load){return '<g transform="translate('+x+' 0)"><g class="th-hang" style="--a:'+r1(-a)+'deg"><path class="th-cord" d="M0 0L-18 53M0 0L18 53"/>'+load+'<path d="M-22 53H22Q17 70 0 70Q-17 70-22 53Z" fill="url(#thB)" stroke="#ffe9b0" stroke-width=".8"/><circle r="3.4" fill="#ffe3a0"/></g></g>';}
 return open('왼쪽 접시에 동전, 오른쪽 접시에 영수증을 올린 저울',
  '<linearGradient id="thB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0cd7a"/><stop offset="1" stop-color="#946322"/></linearGradient><linearGradient id="thV"><stop offset="0" stop-color="#a87530"/><stop offset=".45" stop-color="#ffe6a6"/><stop offset="1" stop-color="#946322"/></linearGradient><linearGradient id="thC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffedb0"/><stop offset="1" stop-color="#dca23c"/></linearGradient>','#f0cd7a')+
  '<g class="lh-line th-post"><path d="M97 50H103L104.500 206H95.500Z" fill="url(#thV)" stroke="none"/><path d="M70 220Q74 206 92 204H108Q126 206 130 220Z" fill="url(#thB)" stroke="#ffe9b0" stroke-width=".8"/><circle cx="100" cy="128" r="5.500" fill="url(#thB)" stroke="none"/></g>'+
  '<g transform="translate(100 46)"><g class="th-beam" style="--a:'+r1(a)+'deg"><path d="M-43 0Q-22-10 0-5Q22-10 43 0Q22-3 0 5Q-22-3-43 0Z" fill="url(#thB)" stroke="#ffe9b0" stroke-width=".8"/>'+side(-41,coins)+side(41,slips)+'</g><path d="M0-22L5-10H-5Z" fill="#ffe3a0"/><circle r="7.500" fill="url(#thB)" stroke="#fff0bd" stroke-width="1"/></g></svg>';
}

/* ---- 지도 ---- */
var MARK={
 갑:'<path d="M0 14V-2M0 6L-6 0M0 3L6-3"/><path class="f" d="M0-22C-10-22-14-12-9-6C-14 0-6 6 0 2C6 6 14 0 9-6C14-12 10-22 0-22Z"/>',
 을:'<path d="M-15 13C-4 13-10-2 0-2S6-17 15-17"/><path class="f" d="M-7 7Q-17 5-16-4Q-7-3-7 7ZM0-2Q9 2 13-6Q5-10 0-2ZM5-10Q-3-12-3-20Q5-19 5-10Z"/>',
 병:'<circle class="f" r="8"/><path d="M0-12V-18M0 12V18M-12 0H-18M12 0H18M-8.500-8.500L-13-13M8.500-8.500L13-13M-8.500 8.500L-13 13M8.500 8.500L13 13"/>',
 정:'<path d="M0-20V-14M-5 14H5M0 14V20"/><path class="f" d="M-7-14H7L11 0L7 14H-7L-11 0Z"/><path d="M0-14V14"/>',
 무:'<path class="f" d="M-22 13L-7-15L1-2L7-10L22 13Z"/><path d="M-11-7L-7-3L-3-8"/>',
 기:'<path class="f" d="M-20 12L-10-8H10L20 12Z"/><path d="M-10 12L-5-8M0 12V-8M10 12L5-8M-15 2H15"/>',
 경:'<path class="f" d="M-18 12L-15-4L-4-14L9-10L18 2L16 12Z"/><path d="M-4-14L0 0L-6 12M0 0L18 2"/>',
 신:'<path class="f" d="M-10-12H10L17-3L0 16L-17-3Z"/><path d="M-17-3H17M-10-12L-5-3L0 16L5-3L10-12"/>',
 임:'<path d="M-20-8Q-13-15-6-8T8-8T22-8M-22 0Q-15-7-8 0T6 0T20 0M-20 8Q-13 1-6 8T8 8T22 8"/>',
 계:'<path class="f" d="M-9-14Q-17-1-9 1Q-1-1-9-14ZM8-8Q0 5 8 7Q16 5 8-8ZM-4 4Q-12 17-4 19Q4 17-4 4Z"/>'};
var ROAD=[[[100,178],[100,152],[46,156],[48,126]],[[48,126],[50,94],[138,120],[142,88]],[[142,88],[146,60],[104,66],[100,40]]];
function cut(b,t){function m(p,q){return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];}var a=m(b[0],b[1]),c=m(b[1],b[2]),e=m(b[2],b[3]),f=m(a,c),g=m(c,e),h=m(f,g);return [[b[0],a,f,h],[h,g,e,b[3]]];}
function seg(b){return 'C'+b.slice(1).map(function(p){return r1(p[0])+' '+r1(p[1]);}).join(' ');}
function map(d){
 var flip=d.seed%2,road=ROAD.map(function(b){return b.map(function(p){return flip?[200-p[0],p[1]]:p;});});road[0][0]=[131,178];road[0][1]=[131,150];
 var u=.75+1.35*clamp(d.at,0,9)/9,k=Math.floor(u),two=cut(road[k],u-k),f=two[0][3],i,done='M131 178',rest='M'+r1(f[0])+' '+r1(f[1])+seg(two[1]);
 for(i=0;i<k;i++)done+=seg(road[i]);done+=seg(two[0]);for(i=k+1;i<3;i++)rest+=seg(road[i]);
 var sx=function(x){return flip?200-x:x;},hill=function(x,y,s,w){return '<path transform="translate('+sx(x)+' '+y+') scale('+s+')" d="M-14 6L-4-9L2-1L6-6L14 6"'+(w?' opacity=".75"':'')+'/>';};
 var marks='<g transform="translate('+sx(58)+' 50) scale(1)">'+(MARK[d.stem]||MARK['기'])+'</g>'+(d.own>1?'<g transform="translate('+sx(142)+' 142) scale(.72)">'+(MARK[d.stem]||MARK['기'])+'</g>':'');
 function pin(x,y,delay){return pop(x,y,delay,'<path d="M0 0C-3-6-7-8-7-13A7 7 0 0 1 7-13C7-8 3-6 0 0Z" fill="#8b7a5c" stroke="#efe0bb" stroke-width=".8"/><circle cy="-13" r="2.400" fill="#efe0bb"/>');}
 var p2=cut(road[2],.42)[0][3],p3=road[2][3];
 return open(d.name+' 지도에서 길을 따라 깃발 하나가 꽂힌 그림','<linearGradient id="thM" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1e2bd"/><stop offset="1" stop-color="#cfb680"/></linearGradient><linearGradient id="thR"><stop offset="0" stop-color="#5a3320"/><stop offset=".45" stop-color="#a56f45"/><stop offset="1" stop-color="#4a2818"/></linearGradient>','#7fd0c4')+
  '<path class="lh-stem th-road" pathLength="1" d="M100 220V178"/>'+
  '<g transform="translate(-31 0)"><g class="lh-line th-sheet"><path d="M20 20Q100 10 180 20V174Q100 184 20 174Z" fill="url(#thM)" stroke="none"/><path d="M27 27Q100 18 173 27V167Q100 176 27 167Z" fill="none" stroke="#a98a55" stroke-width=".8"/>'+
  '<rect x="11" y="12" width="13" height="170" rx="5" fill="url(#thR)" stroke="none"/><rect x="176" y="12" width="13" height="170" rx="5" fill="url(#thR)" stroke="none"/>'+
  '<g class="th-ink">'+marks+hill(150,44,.8,1)+hill(76,104,.7,1)+hill(148,116,.7,1)+hill(50,154,.7,1)+'</g></g>'+
  '<path class="lh-twig th-rest" d="'+rest+'"/><path class="lh-stem th-road is-map" pathLength="1" d="'+done+'"/>'+pin(p2[0],p2[1],.15)+pin(p3[0],p3[1],.25)+
  pop(f[0],f[1],.45,'<ellipse rx="7" ry="3" fill="#5a3320" opacity=".45"/><path d="M0 0V-34" stroke="#4a2818" stroke-width="2.400" stroke-linecap="round"/><path d="M1-34Q11-39 18-33T31-33L27-25L31-17Q24-13 17-17T1-17Z" fill="#d4483f" stroke="#ffe3c4" stroke-width=".9"/>')+'</g></svg>';
}

/* ---- 붉은 실 ---- */
var STAR={목:['#eaffdc','#8fd08a'],화:['#fff0e2','#ff9a7a'],토:['#fff6d8','#e9bf62'],금:['#ffffff','#c9d3ee'],수:['#eaf4ff','#86b4f5']};
function star(n,R,q){var p='',i;for(i=0;i<n*2;i++){var r=i%2?q:i%4&&n>5?R*.72:R,a=Math.PI*i/n-Math.PI/2;p+=(i?'L':'M')+r1(Math.cos(a)*r)+' '+r1(Math.sin(a)*r);}return p+'Z';}
function thread(d){
 var c=STAR[d.wx]||STAR['토'],flip=d.seed%2?-1:1,X=function(x){return 100+(x-100)*flip;},n=4+d.zhiNo%3*2,loops=5+clamp(d.own-1,0,2),i,knot='',dots='',pts=[],cnt=4+d.zhiNo%4;
 for(i=0;i<loops;i++)knot+='<g transform="rotate('+r1(360/loops*i)+')"><path class="lh-p" style="--d:'+(i*.05).toFixed(2)+'s" d="M0 0C-13-9-10-26 0-26S13-9 0 0Z"/></g>';
 for(i=0;i<cnt;i++){var a=(d.zhiNo*30+i*(300/cnt))*Math.PI/180,q=36+(i*7+d.zhiNo*5)%15;pts.push([100+Math.cos(a)*q*1.35,40+Math.sin(a)*q*.62]);}
 pts.forEach(function(p,j){dots+='<circle cx="'+r1(p[0])+'" cy="'+r1(p[1])+'" r="'+(j%2?1.6:2.3)+'"/>';});
 return open('붉은 실이 매듭 하나를 지나 '+d.name+'에 이어진 그림','<radialGradient id="thS" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="25"><stop offset="0" stop-color="'+c[0]+'"/><stop offset="1" stop-color="'+c[1]+'"/></radialGradient>',c[1])+
  '<g class="lh-line th-sky"><path d="M'+pts.map(function(p){return r1(p[0])+' '+r1(p[1]);}).join('L')+'" fill="none" stroke="'+c[1]+'" stroke-width=".7" opacity=".6"/><g fill="'+c[0]+'" stroke="none">'+dots+'</g></g>'+
  '<path class="lh-stem th-red" pathLength="1" d="M100 220C100 206 '+X(118)+' 196 '+X(108)+' 182S'+X(84)+' 168 100 150"/>'+
  '<path class="lh-stem th-red is-far" pathLength="1" d="M100 142C'+X(116)+' 126 '+X(146)+' 126 '+X(144)+' 108S'+X(116)+' 98 '+X(126)+' 114S'+X(100)+' 122 '+X(80)+' 106S'+X(62)+' 78 '+X(52)+' 90S'+X(76)+' 106 '+X(88)+' 86S100 66 100 44"/>'+
  '<g class="th-knot" transform="translate(100 146)">'+knot+'<circle class="lh-p" style="--d:.3s" r="7"/></g>'+
  '<g transform="translate(100 40)"><path class="lh-p" style="--d:.55s" d="'+star(n,25,8)+'" fill="url(#thS)" stroke="#fff" stroke-width=".7"/></g></svg>';
}
var ART={wealth:scale,career:map,marriage:thread};
G.TOPIC_HERO_ART=ART;
if(typeof module!=='undefined'&&module.exports)module.exports=ART;
})(typeof globalThis!=='undefined'?globalThis:window);
