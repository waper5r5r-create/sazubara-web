/* PC(1024 이상) 오른쪽 바로가기 목차. 화면에 이미 있는 제목만 모아 만들고, 휴대폰에서는 아무것도 하지 않는다. */
(function(){
 var wide=window.matchMedia('(min-width:1024px)'),timer=0;
 var SAJU=[['.saju-hook-self','나는 이런 사람'],['.y27-line:not(.y27-pay)','2027년 키워드'],['.saju-hook-love','사랑할 때'],['.saju-hook-career','일할 때'],['.saju-hook-wealth','돈을 대할 때'],['.daeun-chapter','10년마다 바뀌는 흐름'],['.saju-sal','내 사주의 특별한 기운'],['.year-peek','앞으로 12개월'],['.technical-details','자세한 사주 정보']];
 var READ='.saju-hook-kicker,.free-chapter h2,.near-months,.love-q p,.ledger-q,.route-stop h3,.wolha-topic h3,.spouse-card h2,.prescription-card h3,.gumbi-receipt h3,.deep-sec h3,.ny-result h2,.ny-year h2,.ny-letter,.reader-offer h2,.ny-offer h2';
 function shown(e){return e.getClientRects().length&&!e.closest('.lock-peek,[aria-hidden="true"]');}
 function label(e){
  if(e.classList.contains('ny-letter')){var m=e.querySelector('small');return m?m.textContent:'';}
  if(e.classList.contains('near-months'))return '앞으로 12개월';
  if(e.closest('.reader-offer,.ny-offer'))return '전체 풀이 열기';
  if(e.closest('.ny-result'))return '2027년 한눈에';
  var c=e.cloneNode(true),no=c.querySelector('.deep-no');if(no)no.textContent=no.textContent+'. ';return c.textContent.trim();
 }
 function items(page){
  if(!page){var box=document.querySelector('#saju-result');return SAJU.map(function(x){var e=box.querySelector(x[0]);return e&&shown(e)?{el:e,text:x[1]}:null;}).filter(Boolean);}
  return Array.prototype.filter.call(page.querySelectorAll(READ),shown).map(function(e){return {el:e.classList.contains('ny-letter')?e:e.closest('.deep-sec,.reader-offer,.ny-offer')||e,text:label(e)};}).filter(function(x){return x.text;});
 }
 function build(host,page,title){
  var old=host.querySelector(':scope > .pc-toc'),list=items(page),key=list.map(function(x){return x.text;}).join('|');
  if(list.length<3){if(old)old.remove();return;}
  if(old&&old._key===key&&old._list.every(function(x){return x.el.isConnected;}))return;
  var nav=old||document.createElement('nav'),box=document.createElement('div'),p=document.createElement('p'),ul=document.createElement('ul');
  nav.className='pc-toc is-on';nav.setAttribute('aria-label',title);p.textContent=title;
  list.forEach(function(x){var li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=x.text;x.btn=b;li.appendChild(b);ul.appendChild(li);
   b.addEventListener('click',function(){var calm=window.matchMedia('(prefers-reduced-motion:reduce)').matches,sc=page||window,top=x.el.getBoundingClientRect().top+(page?page.scrollTop:window.scrollY)-96;sc.scrollTo({top:Math.max(0,top),behavior:calm?'auto':'smooth'});});});
  box.appendChild(p);box.appendChild(ul);nav.replaceChildren(box);nav._key=key;nav._list=list;
  if(!old){if(page)page.insertBefore(nav,page.querySelector('.report-page-topbar').nextSibling);else host.appendChild(nav);}
  if(page&&!page._pcToc){page._pcToc=1;page.addEventListener('scroll',mark,{passive:true});}
  mark();
 }
 function markOne(nav){
  if(!nav||!nav._list||!nav.getClientRects().length)return;var now=null;
  nav._list.forEach(function(x){if(x.el.getBoundingClientRect().top<=140)now=x;});
  nav._list.forEach(function(x){if(x===now){if(!x.btn.hasAttribute('aria-current')){x.btn.setAttribute('aria-current','true');var b=nav.firstChild,y=x.btn.offsetTop-b.offsetTop;if(b.scrollHeight>b.clientHeight&&(y<b.scrollTop||y+x.btn.offsetHeight>b.scrollTop+b.clientHeight))b.scrollTop=y-b.clientHeight/2;}}else x.btn.removeAttribute('aria-current');});
 }
 var wait=0;function mark(){if(wait)return;wait=requestAnimationFrame(function(){wait=0;Array.prototype.forEach.call(document.querySelectorAll('.pc-toc'),markOne);});}
 function run(){
  timer=0;if(!wide.matches)return;
  var side=document.querySelector('#saju-result .pc-side'),page=document.querySelector('#report-page-root:not(.ian-page)');
  if(side&&side.getClientRects().length)build(side,null,'이 화면 바로가기');
  if(page)build(page,page,'목차');
 }
 function later(){if(!timer)timer=setTimeout(run,120);}
 var ob=new MutationObserver(later);
 ['#saju-result','#report-sheet-root','#view-saju'].forEach(function(q){var e=document.querySelector(q);if(e)ob.observe(e,q==='#view-saju'?{attributes:true,attributeFilter:['hidden']}:{childList:true,subtree:true});});
 window.addEventListener('scroll',mark,{passive:true});wide.addEventListener('change',later);later();
})();
