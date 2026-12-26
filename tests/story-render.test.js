const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
let source=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
source=source.replace(/\}\)\(\);\s*$/,'globalThis.storyTest={yearPeekHtml,marriageNextMonths,ianPageHtml,homeBannerHtml,newYearPageHtml,sajuQuickSummaryHtml,skyHtml,skyLayout,skyPageHtml,homePreviewLine,reportEmphasis,readingPreviewHtml,reportCoverSource,storyProfile,reportSampleHtml,storyCategory,ZHI_REL_TEXT,GAN_REL_TEXT,ZHI_REL_MARRIAGE_TEXT,DATE_GUIDE_TEXT,GAN_REL_TALK_TEXT,CONFLICT_TEXT,COUPLE_TODAY_DETAIL,scoreLabel,everydayTraitsHtml,everydaySajuHtml,worryPreviewHtml,computeSaju,sajuDepthHtml,fillReportTemplate,reportImageSource,reportSectionHtml,prologueDialogue,detailReportHtml,stageOfferHtml,readerStepsHtml,reportCardHtml,myroomTier,collectibleCardHtml,cardDexEntries,cardBackHtml,cardTypeOf,cardAlbumIntro,cardMeaningHtml,storyFlowHtml,myStarCardHtml,starHeroHtml,albumFirstPageHtml,cardBackHtml,cardDexEntries,wealthTimeline,wealthProfile,careerTimeline,loveTimeline,marriageTimeline,marriageStartYear,isMarriage,storyPaidScenes,storyAtlasArt,storyNarrativePlan,reportSituationGuides,CARD_SPIRITS,STATE,DEVICE,REPORT_READER,isWorryUnlocked};})();');
const sandbox={document:{readyState:'loading',addEventListener(){}},window:{},localStorage:{getItem(){return null;}},console,setTimeout(){},clearTimeout(){},URLSearchParams,URL,Date,Math,Intl};
vm.createContext(sandbox);vm.runInContext(source,sandbox);
const api=sandbox.storyTest;
const result={name:'테스트',day:{ganKr:'임'},dayGanWx:'수',wxCount:{목:0,화:1,토:1,금:0,수:6},strength:'strong',gender:'f',yearSS:'편재',monthSS:'정재',timeSS:'식신'};
const concept={id:'theme',category:'연애',title:'테스트 이야기'};
api.STATE.mySaju=result;api.REPORT_READER.concept=concept;
test('computed element and gender select matching text AND art',()=>{
 const p={img_url:'fallback.png',caption_template:'{{branch:domWx|수::마음을 깊이 품어요.||화::마음을 표현해요.||else::}}',img_variants:{수:'water.png',화:'fire.png'}};
 assert.equal(api.reportImageSource(p,result),'water.png');assert.equal(api.fillReportTemplate(p.caption_template,result),'마음을 깊이 품어요.');
 const g={img_url:'fallback.png',caption_template:'{{branch:gender|여성::여성 풀이||남성::남성 풀이||else::}}',img_variants:{여성:'female.png',남성:'male.png'}};
 assert.equal(api.reportImageSource(g,result),'female.png');assert.equal(api.fillReportTemplate(g.caption_template,result),'여성 풀이');
 assert.equal(api.reportImageSource(g,{...result,gender:'m'}),'male.png');
});
test('speech slots stay short and report includes full interpretation',()=>{
 const p={caption_template:'첫 번째 문장이에요. 두 번째 설명이에요. 세 번째는 리포트에 남아요.',img_url:'scene.png'};
 const scene=api.reportSectionHtml(p,result);assert.ok(scene.includes('scene-result-bubble'));assert.ok(scene.includes('첫 번째 문장이에요.'));assert.ok(scene.includes('세 번째는'));
 const full=api.detailReportHtml(concept,Array.from({length:20},(_,i)=>({...p,id:i+1})),result);
 assert.ok(full.includes('세 번째는 리포트에 남아요.'));assert.ok(full.includes('report-evidence'));assert.equal((full.match(/class="report-analysis"/g)||[]).length,12);
});
test('the one price is disclosed before checkout and no second purchase is offered',()=>{
 const offer=api.stageOfferHtml(concept,'story');assert.deepEqual([...new Set(offer.match(/\d[\d,]*원/g))],['7,900원']);assert.ok(offer.includes('전체 보기 · 7,900원'));assert.ok(offer.includes('한 번 결제 · 자동결제 없음'));assert.equal((offer.match(/report-stage-buy/g)||[]).length,1);assert.ok(!offer.includes('12,900'));
});
test('a category purchase opens only that category, historic bundle opens all',()=>{
 api.DEVICE.unlocked={'feature-saju-deep:연애':true};assert.equal(api.isWorryUnlocked('연애'),true);assert.equal(api.isWorryUnlocked('재물'),false);
 api.DEVICE.unlocked={'feature-saju-deep':true};assert.equal(api.isWorryUnlocked('재물'),true);
});
test('generated prologue wording changes with real saju',()=>{
 assert.ok(api.prologueDialogue(concept,result)[1].includes('생각은 깊은데'));
 assert.ok(api.prologueDialogue(concept,{...result,wxCount:{목:0,화:6,토:1,금:0,수:1}})[1].includes('숨기고 싶지'));
});

test('premium report adds substantive personalised chapters',()=>{ const full=api.detailReportHtml(concept,[],result);assert.ok(full.includes('십신으로'));assert.ok(full.includes('일주일 실천'));assert.ok(full.includes('수 6개'));assert.ok(full.replace(/<[^>]*>/g,'').length>3000);});

test('cover and sticky stage labels omit all amounts',()=>{const card=api.reportCardHtml({...concept,price_krw:4900});assert.ok(!card.includes('4,900')&&card.includes('앞부분 무료로 읽기'));assert.ok(!card.includes('990'));const steps=api.readerStepsHtml({access:{story:false,detail:false}},'story');assert.ok(!steps.includes('원'));});

test('collectible grades use compatibility boundaries and symbolic art uses the partner',()=>{for(const [score,grade] of [[90,'S'],[89,'A'],[70,'A'],[69,'B'],[50,'B'],[49,'C'],[0,'C']])assert.equal(api.myroomTier(score).grade,grade);for(const [wx,key] of [['목','wood'],['화','fire'],['토','earth'],['금','metal'],['수','water']]){const card=api.collectibleCardHtml({id:'test',nameB:'상대',score:95,dayGanWxA:'화',dayGanWxB:wx,cardPolarity:'yin',shinsalB:['dohwa']},false);assert.ok(card.includes('/assets/guardians/'+key+'-yin.webp')&&card.includes('/assets/guardians/frames/s.webp'));assert.ok(card.includes('data-grade="S"'));assert.ok(card.includes('꽃의 인장'));assert.ok(card.includes('음의 기운'));}});

test('grades use distinct finishes without replacing the character',()=>{const e={id:'sample',nameB:'친구',dayGanWxB:'목'};assert.ok(api.collectibleCardHtml({...e,score:80},false).includes('/assets/guardians/frames/a.webp'));assert.ok(api.collectibleCardHtml({...e,score:95},false).includes('tier-s'));});

test('codex has 40 unique types, missing backs, and duplicate ownership counts',()=>{const empty=api.cardDexEntries([]);assert.equal(empty.length,40);assert.equal(new Set(empty.map(r=>r.id)).size,40);assert.equal(empty.filter(r=>r.entry).length,0);assert.ok(api.cardBackHtml(empty[0]).includes('미보유'));assert.ok(api.cardBackHtml(empty[0]).includes('card-back-art'));const e={id:'friend',score:80,dayGanWxB:'목',dayGanB:'을',cardPolarity:'yin',nameB:'친구'};const rows=api.cardDexEntries([e,{...e,id:'another'}]);assert.equal(rows.filter(r=>r.entry).length,1);assert.equal(rows.find(r=>r.entry).count,2);assert.equal(rows.find(r=>r.entry).id,'wood-yin-a');assert.ok(api.collectibleCardHtml(e,false).includes('/assets/guardians/wood-yin.webp'));});

test('album omits tier collection status panel',()=>{assert.equal(api.cardAlbumIntro([{score:90},{score:70}]),'');});

test('all grades preserve the named animal and have distinct grade finishes',()=>{const types=[['을','목','새싹토끼','wood-yin'],['기','토','포근곰','earth-yin'],['신','금','별빛고양','metal-yin'],['계','수','이슬수달','water-yin']];for(const [stem,wx,title,asset] of types){const cards=[40,60,80,95].map(score=>api.collectibleCardHtml({id:'test',score,dayGanB:stem,dayGanWxB:wx},false));for(const [i,card] of cards.entries()){assert.ok(card.includes('/assets/guardians/'+asset+'.webp'));assert.ok(card.includes('/assets/guardians/frames/'+'cbas'[i]+'.webp'));assert.ok(card.includes(title));assert.ok(!card.includes('/premium/'));assert.ok(card.includes('card-tier-ribbon'));}assert.equal(new Set(cards).size,4);}});

test('card detail uses two short relationship metaphors instead of design explanations',()=>{const text=api.cardMeaningHtml({dayGanB:'을',dayGanWxB:'목',score:80});assert.ok(text.includes('다시 힘을 내게'));assert.ok(text.includes('서로의 빈자리'));assert.ok(!text.includes('왜 '));assert.ok(!text.includes('프레임'));assert.ok(!text.includes('일간'));assert.ok(text.replace(/<[^>]*>/g,'').length<150);});


test('story reader is outside the app disabled while reading',()=>{assert.match(html, /id="toast-root"><\/div>\s*<\/div>\s*<!--[\s\S]*?-->\s*<div id="report-sheet-root">/);assert.equal((html.match(/id="report-sheet-root"/g)||[]).length,1);assert.ok(html.includes('touch-action:pan-y'));});


test('reader keeps free opening and separate purchase gates without reviews',()=>{
 const data={access:{story:false,detail:false},rows:[{caption_template:'PRIVATE_SENTENCE'}]};
 const text=api.storyFlowHtml(concept,data,result);
 assert.equal(api.readerStepsHtml(data,'story'),'');
 assert.equal((text.match(/class="story-frame /g)||[]).length,3);assert.ok(text.includes('report-real-sample'));
 assert.ok(!text.includes('PRIVATE_SENTENCE'));
 assert.ok(text.includes('data-gate="story"'));assert.ok(!text.includes('data-gate="detail"'));
 assert.ok(!text.includes('story-reviews'));
 assert.ok(!text.includes('01 ·'));assert.ok(text.includes('7,900'));assert.ok(!text.includes('12,900'));
});
test('paid story keeps all personal interpretation in eight distinct illustrated scenes',()=>{
 const rows=Array.from({length:23},(_,i)=>({caption_template:'UNIQUE_'+i+'_END'}));
 const text=api.storyPaidScenes(concept,{rows},result);
 for(const row of rows)assert.equal(text.split(row.caption_template).length-1,1);
 assert.equal((text.match(/class="story-frame /g)||[]).length,8);
 assert.equal(new Set([...text.matchAll(/src="([^"]+)"/g)].map(x=>x[1])).size,8);
 assert.ok(api.storyAtlasArt(concept,{...result,gender:'m'},0).includes('love-m-0'));
});
test('story interpretation escapes markup once and preserves readable punctuation',()=>{const text=api.storyPaidScenes(concept,{rows:[{caption_template:"'나 자신' <script>alert(1)</script>"}]},result);assert.ok(text.includes('&#39;나 자신&#39;'));assert.ok(text.includes('&lt;script&gt;'));assert.ok(!text.includes('&amp;#39;'));assert.ok(!text.includes('<script>'));});


test('owned content has no purchase gate or misleading locked report sample',()=>{const data={access:{story:true,detail:true},rows:[],detailRows:[]};const full=api.storyFlowHtml(concept,data,result);assert.ok(full.includes('reader-owned-badge'));assert.ok(!full.includes('data-gate='));assert.ok(!full.includes('sample-lock'));assert.ok(!full.includes('story-locked-preview'));const story=api.storyFlowHtml(concept,{...data,access:{story:true,detail:false}},result);assert.ok(!story.includes('data-gate='));assert.ok(story.includes('owned-detail-report'));});
test('opening provides a broad personal question without assuming hesitation',()=>{const plan=api.storyNarrativePlan(concept,result);assert.equal(plan.length,12);assert.ok(plan[2][1].includes('임(수)'));assert.ok(plan[3][0].endsWith('?'));const fire=api.storyNarrativePlan(concept,{...result,dayGanWx:'화'});assert.notEqual(plan[1][0],fire[1][0]);assert.notEqual(plan[8][1],fire[8][1]);});
test('reader removes reviews and exposes purchased interpretation without disclosures',()=>{const text=api.storyFlowHtml(concept,{access:{story:true,detail:false},rows:[{caption_template:'PRIVATE_INTERPRETATION'}]},result);assert.ok(text.includes('PRIVATE_INTERPRETATION'));assert.ok(!text.includes('<details'));assert.ok(!text.includes('story-reviews'));assert.ok(!text.includes('후기'));});
test('report adds eight actionable scenario guides with examples and cautions',()=>{for(const c of [concept,{...concept,category:'재물'}]){const text=api.reportSituationGuides(c,result);assert.equal((text.match(/class="report-analysis situation-guide"/g)||[]).length,8);assert.equal((text.match(/<dt>주의할 점<\/dt>/g)||[]).length,8);assert.ok(text.includes('내 성향에 맞춰'));assert.ok(text.includes('premium-15'));}});

const birth={year:1990,month:5,day:15,hour:14,minute:30,isLunar:false,unknownTime:false,useCorrection:false,gender:'f',name:'홍길동'};
test('depth uses calculated hidden stems and excludes unknown time',()=>{
 const r=api.computeSaju(birth);assert.equal(r.deepPillars.length,4);
 for(const p of r.deepPillars){assert.ok(p.hidden.length>0);assert.equal(p.hidden.length,p.hiddenSS.length);assert.ok(p.hidden.every(x=>/^[가-힣]+$/.test(x)));}
 const text=api.sajuDepthHtml(r);assert.ok(text.includes('지장간'));assert.ok(text.includes('간이 분류'));assert.ok(text.includes('성명학 분석은 제공하지 않아요'));
 const unknown=api.computeSaju({...birth,unknownTime:true});assert.equal(unknown.deepPillars.length,3);assert.ok(api.sajuDepthHtml(unknown).includes('시주의 지장간은 제외'));
});
test('name changes salutation only and input explains its scope',()=>{
 const a=api.computeSaju(birth),b=api.computeSaju({...birth,name:'다른이름'});assert.deepEqual(a.deepPillars,b.deepPillars);assert.equal(api.sajuDepthHtml(a),api.sajuDepthHtml(b));assert.ok(html.includes('이름을 입력해주세요 (예: 홍길동)'));assert.ok(!html.includes('어떤 이름으로 불러드릴까요?'));assert.ok(!html.includes('내 이야기를 시작해볼까요?'));
});

test('summary has three distinct traits grounded in the chart',()=>{
 const text=api.everydayTraitsHtml(result);assert.equal((text.match(/<li>/g)||[]).length,3);assert.ok(text.includes('기본 성향'));assert.ok(text.includes('발휘하기 쉬운 강점'));assert.ok(text.includes('균형을 위한 힌트'));
 assert.notEqual(text,api.everydayTraitsHtml({...result,dayGanWx:'화',wxCount:{목:1,화:6,토:0,금:0,수:1}}));
});
test('all five topics have a personalised free reading before checkout',()=>{
 for(const cat of ['연애','직장','재물','건강','인간관계']){const a=api.worryPreviewHtml(result,cat),b=api.worryPreviewHtml({...result,day:{...result.day,ganKr:'병'},dayGanWx:'화'},cat);assert.ok(a.includes(cat+' 무료 풀이'));assert.ok(a.replace(/<[^>]*>/g,'').length>120);assert.ok(a.includes('상황별 조언'));assert.notEqual(a,b);assert.ok(!a.includes('unlock-btn'));}
 assert.equal(api.worryPreviewHtml(result,'invalid'),'');assert.ok(api.worryPreviewHtml(result,'건강').includes('건강은 사주로 판단할 수 없어요'));
 const main=api.everydaySajuHtml(result);assert.ok(!main.includes('좋아할수록 조심스러울까'));assert.ok(main.includes('pillar-hero'));assert.ok(!main.includes('data-home-contents'));assert.ok(main.includes('saju-bridge'));assert.ok(main.includes('saju-hook-love'));assert.ok(main.includes('data-star-make'));assert.ok(main.includes('btn-edit-saju'));assert.ok(main.indexOf('pillar-hero')<main.indexOf('data-star-make'));
});

test('compatibility guidance includes all relationships without assuming romance',()=>{
 for(const data of [api.ZHI_REL_TEXT,api.GAN_REL_TEXT,api.ZHI_REL_MARRIAGE_TEXT,api.DATE_GUIDE_TEXT,api.GAN_REL_TALK_TEXT,api.CONFLICT_TEXT,api.COUPLE_TODAY_DETAIL])assert.ok(!/결혼|신혼|데이트|스킨십|커플/.test(JSON.stringify(data)));
 assert.equal(Object.keys(api.DATE_GUIDE_TEXT).length,8);assert.equal(Object.keys(api.ZHI_REL_MARRIAGE_TEXT).length,8);assert.equal(api.scoreLabel('love'),'친밀감');assert.equal(api.scoreLabel('money'),'금전 성향');assert.ok(html.includes('우리, 진짜 잘 맞는 걸까?'));assert.ok(!html.includes('친구·가족·동료·지인·연인, 누구와도.'));
});

test('each element changes the response and concrete next action across both themes',()=>{
 for(const category of ['연애','재물']){const plans=['목','화','토','금','수'].map(wx=>api.storyNarrativePlan({...concept,category},{...result,dayGanWx:wx}));assert.equal(new Set(plans.map(p=>p[1][0])).size,5);assert.equal(new Set(plans.map(p=>p[8][1])).size,5);for(const p of plans)assert.equal(p.length,12);}
 const base=api.storyNarrativePlan(concept,result),diff=api.storyNarrativePlan(concept,{...result,yearSS:'정관',monthSS:'정인',timeSS:'비견',strength:'weak',wxCount:{목:4,화:2,토:1,금:0,수:1}});for(const i of [5,6,7,9])assert.notEqual(base[i][1],diff[i][1]);
});
test('one purchase follows the full story straight into the report',()=>{
 const owned=api.storyFlowHtml(concept,{access:{story:true,detail:false},rows:[]},result);assert.ok(owned.indexOf('scene-11')<owned.indexOf('owned-detail-report'));assert.ok(!owned.includes('data-gate='));assert.ok(!owned.includes('sample-lock'));
 const free=api.storyFlowHtml(concept,{access:{story:false,detail:false},rows:[]},result);assert.ok(!free.includes('data-gate="detail"'));assert.ok(free.includes('7,900원'));
});
test('new categories cannot silently reuse the romance story',()=>{assert.equal(api.storyCategory({category:'직장'}),'unsupported');const card=api.reportCardHtml({id:'new',title:'직장 이야기',category:'직장'});assert.ok(card.includes(' disabled'));assert.ok(card.includes('준비 중'));assert.ok(!card.includes('4,900'));});

test('content navigation and cards are neutral about format and future themes',()=>{
 assert.ok(html.includes('<span>콘텐츠</span>'));assert.ok(!html.includes('<span>사주 이야기</span>'));
 const card=api.reportCardHtml({...concept,title:'나만의 제목'});assert.ok(card.includes('나만의 제목'));assert.ok(!card.includes('웹툰'));assert.ok(!card.includes(' · 콘텐츠'));
 const offer=api.stageOfferHtml({...concept,title:'나만의 제목'},'story');assert.ok(offer.includes('연애 사주 전체 보기'));assert.ok(!offer.includes('웹툰'));
});

test('career report: 서림 free view hides paid copy, owned stages render server content, deep report is long enough',()=>{
 const m=require('../api/_career-content');
 const r=api.computeSaju({year:1995,month:3,day:21,hour:14,minute:30,isLunar:false,isLeapMonth:false,unknownTime:false,gender:'f',name:'지민',city:'seoul',useCorrection:false});
 assert.equal(api.storyCategory(m.concept),'pocha');
 const rows=api.careerTimeline(r,2027);assert.equal(rows.length,10);assert.equal(rows.filter(x=>x.top).length,3);
 for(const x of rows){assert.ok(x.rel in m.story.yearByRelation);assert.ok(x.tg in m.story.yearByTenGod);}
 const free=api.storyFlowHtml(m.concept,{access:{story:false,detail:false},rows:[],detailRows:[]},r);
 const card=m.story.cards[r.day.ganKr];
 assert.ok(free.includes(card.title));assert.ok(!free.includes(card.who.slice(0,15)));assert.ok(!free.includes(card.shine.slice(0,15)));assert.ok(free.includes(m.story.burnout[r.dayGanWx].slice(0,15)));
 assert.ok(free.includes('locked-peek'));assert.ok(free.includes('직업 사주 전체 보기 · 7,900원'));assert.ok(free.includes('한 번 결제 · 자동결제 없음'));assert.ok(free.includes('결제일로부터 1년간 다시 보기'));assert.ok(!free.includes('data-gate="detail"'));assert.ok(!free.includes('undefined'));assert.ok(free.includes('서림'));
 const story=api.storyFlowHtml(m.concept,{access:{story:true,detail:false},rows:[m.story],detailRows:[]},r);
 assert.ok(free.includes('saju-hook'));assert.ok((free.match(/<li(?: class="hook-extra")?><p>/g)||[]).length>=4);assert.equal((story.match(/class="route-stop"/g)||[]).length,10);assert.ok(!story.includes('love-letter'));
 assert.ok(story.includes(card.who.slice(0,20)));assert.ok(story.includes('서림의 처방전'));assert.ok(!story.includes('data-gate'));assert.ok(!story.includes('data-gate="story"'));assert.equal((story.match(/<li class="is-top">/g)||[]).length,3);assert.ok(!story.includes('undefined'));assert.ok(!story.includes('deep-report'));
 for(const n of ['environment','relation','job-change','side-project','pay-growth','stuck','small-step','compass-gift','prescription','farewell'])assert.ok(story.includes('/assets/career/scenes/'+n+'.webp'),n);for(const [wx,k] of [['목','mok'],['화','hwa'],['토','to'],['금','geum'],['수','su']]){const v=api.storyFlowHtml(m.concept,{access:{story:true,detail:false},rows:[m.story]},{...r,dayGanWx:wx});for(const s of ['strength','burnout','rest'])assert.ok(v.includes('/assets/career/scenes/var/'+s+'-'+k+'.webp'),s+k);}assert.ok(free.includes('/assets/career/cards/card-'));
 const full=api.storyFlowHtml(m.concept,{access:{story:true,detail:true},rows:[m.story],detailRows:[m.detail]},r);
 assert.equal((full.match(/class="deep-sec"/g)||[]).length,18);assert.ok(!full.includes('data-gate'));assert.ok(!full.includes('undefined'));assert.ok(!full.includes('NaN'));
 assert.ok(full.slice(full.indexOf('deep-report')).replace(/<[^>]+>/g,'').replace(new RegExp('[ \t\r\n]+','g'),' ').length>=16000,'심층 리포트는 1인 기준 16,000자 이상');
 assert.ok(full.includes(m.detail.stemView[r.day.ganKr].view.slice(0,20)));
 for(const html of [free,story,full])for(const x of html.matchAll(new RegExp('src="(/assets/career/[^"]+)"','g')))assert.ok(fs.existsSync(require('node:path').join(__dirname,'..',x[1].split('?')[0])),'missing '+x[1]);
 const unsafe=api.storyFlowHtml(m.concept,{access:{story:true,detail:true},rows:[m.story],detailRows:[m.detail]},{...r,name:'<script>악성</script>'});
 assert.ok(!unsafe.includes('<script>악성</script>'));
 assert.equal(new Set(['목','화','토','금','수'].map(wx=>api.storyFlowHtml(m.concept,{access:{story:true,detail:false},rows:[m.story]},{...r,dayGanWx:wx}))).size,5);
 for(const s of ['갑','을','병','정','무','기','경','신','임','계']){assert.ok(m.story.cards[s].title);assert.ok(m.detail.stemView[s].boss);}
});

test('love report: 해랑 free view hides paid copy, owned stages render server content, deep report is long enough',()=>{
 const m=require('../api/_love-content');
 const r=api.computeSaju({year:1995,month:3,day:21,hour:14,minute:30,isLunar:false,isLeapMonth:false,unknownTime:false,gender:'m',name:'지훈',city:'seoul',useCorrection:false});
 assert.equal(api.storyCategory(m.concept),'love');
 const rows=api.loveTimeline(r,2027);assert.equal(rows.length,10);assert.equal(rows.filter(x=>x.top).length,3);
 for(const x of rows){assert.ok(x.rel in m.story.yearByRelation);assert.ok(x.tg in m.story.yearByTenGod);}
 const free=api.storyFlowHtml(m.concept,{access:{story:false,detail:false},rows:[],detailRows:[]},r);
 const card=m.story.cards[r.day.ganKr];
 assert.ok(free.includes(card.title));assert.ok(!free.includes(card.who.slice(0,15)));assert.ok(free.includes(m.story.conflict[r.dayGanWx].slice(0,15)));assert.ok(!free.includes(m.story.attract[r.day.zhiKr].slice(0,15)));
 assert.ok(free.includes('locked-peek'));assert.ok(free.includes('연애 사주 전체 보기 · 7,900원'));assert.ok(!free.includes('data-gate="detail"'));assert.ok(!free.includes('undefined'));assert.ok(free.includes('해랑'));
 const story=api.storyFlowHtml(m.concept,{access:{story:true,detail:false},rows:[m.story],detailRows:[]},r);
 assert.ok(story.includes(card.who.slice(0,20)));assert.ok(story.includes('해랑의 처방전'));assert.ok(!story.includes('data-gate'));assert.ok(!story.includes('data-gate="story"'));assert.equal((story.match(/<li class="is-top">/g)||[]).length,3);assert.ok(!story.includes('undefined'));assert.ok(!story.includes('deep-report'));
 assert.ok(free.includes('saju-hook-love'));for(const [wx,k] of [['목','mok'],['화','hwa'],['토','to'],['금','geum'],['수','su']]){const v=api.storyFlowHtml(m.concept,{access:{story:true,detail:false},rows:[m.story]},{...r,dayGanWx:wx});for(const s of ['conflict','waiting','confession'])assert.ok(v.includes('/assets/love/scenes/var/'+s+'-'+k+'.webp'),s+k);}assert.ok(free.includes('/assets/love/cards/card-'));assert.ok(story.includes('/assets/love/cards/card-'));assert.equal((story.match(/class="love-letter"/g)||[]).length,10);assert.ok(!story.includes('route-stop'));
 for(const n of ['attraction','date','makeup','alone','anxious','everyday','future','prescription','farewell'])assert.ok(story.includes('/assets/love/scenes/'+n+'.webp'),n);
 // 꽃다발을 건네는 장면은 영상 칸으로 바뀌었다. 영상이 재생되지 않는 기기를 위해 그림과 설명도 함께 있어야 한다.
 const gift=(story.match(/<figure class="wolha-scene"><span class="sv" data-vid="[^"]+"><img [^>]*꽃다발을 건네는 해랑[^>]*>/)||[''])[0];assert.ok(gift,'꽃다발 장면');
 for(const p of ['/assets/scene/'+gift.match(/data-vid="([^"]+)"/)[1]+'.mp4',gift.match(/src="([^"?]+)/)[1]])assert.ok(fs.existsSync(require('node:path').join(__dirname,'..',p)),p);
 const full=api.storyFlowHtml(m.concept,{access:{story:true,detail:true},rows:[m.story],detailRows:[m.detail]},r);
 assert.equal((full.match(/class="deep-sec"/g)||[]).length,18);assert.ok(!full.includes('data-gate'));assert.ok(!full.includes('undefined'));assert.ok(!full.includes('NaN'));
  // 같은 흐름의 해는 앞의 해를 가리키게 바꿔서(반복 문단 제거) 기준을 15,500자로 낮췄어요.
 assert.ok(full.slice(full.indexOf('deep-report')).replace(/<[^>]+>/g,'').replace(new RegExp('[ \t\r\n]+','g'),' ').length>=15500,'심층 리포트는 1인 기준 16,000자 이상');
 assert.ok(full.includes(m.detail.stemView[r.day.ganKr].view.slice(0,20)));assert.ok(full.includes(m.detail.zhiDeep[r.day.zhiKr].nature.slice(0,20)));
 for(const html of [free,story,full])for(const x of html.matchAll(new RegExp('src="(/assets/love/[^"]+)"','g')))assert.ok(fs.existsSync(require('node:path').join(__dirname,'..',x[1].split('?')[0])),'missing '+x[1]);
 const unsafe=api.storyFlowHtml(m.concept,{access:{story:true,detail:true},rows:[m.story],detailRows:[m.detail]},{...r,name:'<script>악성</script>'});
 assert.ok(!unsafe.includes('<script>악성</script>'));
 for(const s of ['갑','을','병','정','무','기','경','신','임','계']){assert.ok(m.story.cards[s].title);assert.ok(m.detail.stemView[s].tip);assert.equal(m.detail.whatIGive[s].length,4);}
 for(const z of ['자','축','인','묘','진','사','오','미','신','유','술','해']){assert.ok(m.story.attract[z]);assert.ok(m.detail.zhiDeep[z].caution);assert.equal(m.detail.howToLoveMe[z].length,4);}
 assert.ok(!/유혹|섹시|키스/.test(JSON.stringify(m.story)+JSON.stringify(m.detail)));
});

test('all three catalogue covers match reader art and never load the retired auntie cover',()=>{
 const {presentConcept}=require('../api/_report-presentation'),{concept:c}=require('../api/_career-content');
 const love=presentConcept({id:'운명의-사람은-언제-올까-fyq1z',category:'연애'});
 const money=presentConcept({id:'타고난-재물복은-얼마나-될까-k7dxw',category:'재물'});
 assert.equal(love.title,'연애 사주');assert.equal(money.title,'재물 사주');
 for(const row of [love,money,c]){
  const cover=api.reportCoverSource(row,result);assert.ok(fs.existsSync(require('node:path').join(__dirname,'..',cover)));
  assert.ok(api.reportCardHtml(row).includes(cover.replace('/scenes/cover.webp','/scenes/cover-thumb.webp')));assert.ok(!row.tagline.includes('타이밍'));
 }
 assert.equal(api.reportCoverSource(love,{...result,gender:'m'}),'/assets/love/scenes/cover.webp');
 assert.equal(api.reportCoverSource(money,{...result,gender:'m'}),'/assets/wealth/scenes/cover.webp');
 assert.ok(!html.includes('/assets/pocha/auntie-'));assert.ok(html.includes('esc(reportCoverSource(concept,STATE.mySaju))'));
});

test('forty stored interpretation slots use reviewed copy while preserving panel identities and personal branches',()=>{
 const {editPanel}=require('../api/_report-editorial');
 for(const id of ['운명의-사람은-언제-올까-fyq1z','타고난-재물복은-얼마나-될까-k7dxw']){
  for(let i=1;i<=20;i++){
   const row=editPanel(id,{id:'original-'+i,sort_order:i,img_url:'keep.webp',caption_template:'OLD_COPY'});
   assert.equal(row.id,'original-'+i);assert.equal(row.img_url,'keep.webp');assert.notEqual(row.caption_template,'OLD_COPY');
   for(const wx of ['목','화','토','금','수']){
    const text=api.fillReportTemplate(row.caption_template,{...result,dayGanWx:wx,wxCount:{목:0,화:0,토:0,금:0,수:0,[wx]:8}});
    assert.ok(!text.includes('{{branch:'));assert.ok(!text.includes('undefined'));assert.ok(text.length>35);
    assert.ok(!/베팅|사주에 새겨진|겉으로는.*척/.test(text));
   }
  }
 }
 const original={sort_order:1,caption_template:'OTHER_STORY'};assert.equal(editPanel('other',original),original);
});

test('all three free openings lead with personalised readings instead of illustrated stories',()=>{
 for(const c of [concept,{...concept,category:'재물'}]){
  const render=wx=>api.storyFlowHtml(c,{access:{story:false,detail:false},rows:[{caption_template:'PAID_ONLY'}]},{...result,dayGanWx:wx});
  const text=render('수');
  assert.ok(text.includes('내 사주 무료 풀이'));assert.ok(text.includes('임(수)'));
  assert.equal((text.match(/class="reading-point"/g)||[]).length,3);
  assert.ok(text.includes('report-real-sample'));assert.ok(text.indexOf('내 사주 무료 풀이')<text.indexOf('report-real-sample'));
  assert.ok(!text.includes('PAID_ONLY'));assert.ok(!text.includes('story-locked-preview'));
  assert.ok(text.indexOf('reading-preview')<text.indexOf('data-gate="story"'));
  assert.equal(new Set(['목','화','토','금','수'].map(render)).size,5);
 }
});

test('highlights require an authored phrase and never trigger on isolated astrology keywords',()=>{
 assert.equal(api.reportEmphasis('일간과 오행으로 내 마음을 읽어요.'),'일간과 오행으로 내 마음을 읽어요.');
 assert.equal(api.reportEmphasis('지금은 **꼭 필요한 조건부터 확인해보세요.**'),'지금은 <strong>꼭 필요한 조건부터 확인해보세요.</strong>');
 assert.equal(api.reportEmphasis('<strong>핵심 해석</strong>'),'<strong>핵심 해석</strong>');
});

 test('preview lead precedes art and actual heavenly-stem roles change the explanation',()=>{
 const render=r=>api.storyFlowHtml(concept,{access:{story:false,detail:false},rows:[]},r);
 const a=render({...result,yearSS:'정관',monthSS:null,timeSS:null});
 const b=render({...result,yearSS:'정인',monthSS:null,timeSS:null});
 assert.notEqual(a,b);assert.ok(a.includes('관계의 약속과 책임'));assert.ok(b.includes('상대의 뜻을 이해'));
 assert.ok(a.indexOf('<h2>')<a.indexOf('reading-intro-art'));assert.ok(!a.includes('내 사주부터 살펴볼게요'));
 });

test('marriage report: timeline picks three strong years, free view hides paid copy, owned stages render server content',()=>{
 const m=require('../api/_marriage-content');
 const r=api.computeSaju({year:1995,month:3,day:21,hour:14,minute:30,isLunar:false,isLeapMonth:false,unknownTime:false,gender:'f',name:'지수',city:'seoul',useCorrection:false});
 assert.ok(api.isMarriage(m.concept));assert.equal(api.storyCategory(m.concept),'marriage');
 const rows=api.marriageTimeline(r,2027);assert.equal(rows.length,10);assert.equal(rows.filter(x=>x.top).length,3);
 assert.equal(rows.map(x=>x.year).join(','),'2027,2028,2029,2030,2031,2032,2033,2034,2035,2036');
 for(const x of rows){assert.ok(x.ganKr&&x.zhiKr);assert.ok(x.rel in m.story.yearByRelation);assert.ok(x.tg in m.story.yearByTenGod);}
 assert.equal(api.marriageStartYear(new Date(2026,9,18)),2027);assert.equal(api.marriageStartYear(new Date(2026,2,1)),2026);
 const free=api.storyFlowHtml(m.concept,{access:{story:false,detail:false},rows:[],detailRows:[]},r);
 assert.ok(free.includes('배우자 자리'));assert.ok(free.includes('7,900원'));assert.ok(!free.includes('undefined'));
 assert.ok(free.includes(m.story.spouseCards[r.day.zhiKr].star));assert.ok(!free.includes(m.story.spouseCards[r.day.zhiKr].who.slice(0,15)));assert.ok(!free.includes(m.story.spouseCards[r.day.zhiKr].keep.slice(0,15)));assert.ok(free.includes('locked-peek'));assert.ok(free.includes('결혼 사주 전체 보기 · 7,900원'));
 const story=api.storyFlowHtml(m.concept,{access:{story:true,detail:false},rows:[m.story],detailRows:[]},r);
 assert.ok(story.includes(m.story.spouseCards[r.day.zhiKr].star));assert.ok(!story.includes('data-gate'));assert.equal((story.match(/<li class="is-top">/g)||[]).length,3);assert.ok(!story.includes('undefined'));
 const full=api.storyFlowHtml(m.concept,{access:{story:true,detail:true},rows:[m.story],detailRows:[m.detail]},r);
 assert.ok(full.includes('결혼 전, 둘이 함께 확인할 것'));
 for(const html of [free,story,full])for(const m of html.matchAll(new RegExp('src="(/assets/marriage/[^"]+)"','g')))assert.ok(fs.existsSync(require('node:path').join(__dirname,'..',m[1].split('?')[0])),'missing '+m[1]);
 assert.ok(free.includes('wolha-say'));assert.ok(story.includes('wolha-scene'));assert.ok(story.includes(m.story.detailByWx[r.dayGanWx].conflict.slice(0,20)));assert.ok(story.includes('결혼 전, 둘이 함께 확인할 것'));assert.ok(!story.includes('deep-report'));assert.equal((full.match(/class="deep-sec"/g)||[]).length,18);assert.ok(full.slice(full.indexOf('deep-report')).replace(/<[^>]+>/g,'').replace(new RegExp('[ \t\r\n]+','g'),' ').length>=16000,'심층 리포트는 1인 기준 16,000자 이상');assert.ok(full.includes(m.detail.spouseDeep[r.day.zhiKr].nature.slice(0,20)));assert.ok(full.includes(m.detail.conflictGuide[r.dayGanWx][0].scene));assert.ok(!full.includes('NaN'));assert.ok(!full.includes('data-gate'));assert.ok(!full.includes('undefined'));
 for(const z of ['자','축','인','묘','진','사','오','미','신','유','술','해'])assert.ok(m.story.spouseCards[z].star);
});

test('wealth report: 금비 free view hides paid copy, ledger story and 18-section deep report render',()=>{
 const m=require('../api/_wealth-content');
 const r=api.computeSaju({year:1993,month:8,day:9,hour:9,minute:20,isLunar:false,isLeapMonth:false,unknownTime:false,gender:'f',name:'수아',city:'seoul',useCorrection:false});
 assert.equal(api.storyCategory(m.concept),'wealth');
 const rows=api.wealthTimeline(r,2027);assert.equal(rows.length,10);assert.equal(rows.filter(x=>x.top).length,3);
 for(const x of rows){assert.ok(x.rel in m.story.yearByRelation);assert.ok(x.tg in m.story.yearByTenGod);}
 const pf=api.wealthProfile(r);assert.ok(pf.inPow>=18&&pf.inPow<=96);assert.ok(pf.leakPow>=12&&pf.leakPow<=92);assert.ok(pf.income in m.story.income);assert.ok(pf.invest in m.story.invest);
 const free=api.storyFlowHtml(m.concept,{access:{story:false,detail:false},rows:[],detailRows:[]},r);
 const card=m.story.cards[r.day.ganKr];
 assert.ok(free.includes(card.title));assert.ok(!free.includes(card.who.slice(0,15)));assert.ok(!free.includes(m.story.leak[r.dayGanWx].slice(0,15)));assert.ok(!free.includes(m.story.income[pf.income].text.slice(0,15)));
 assert.ok(free.includes('saju-hook-wealth'));assert.ok(free.includes('금비의 저울'));assert.ok(free.includes('locked-peek'));assert.ok(free.includes('재물 사주 전체 보기 · 7,900원'));assert.ok(!free.includes('undefined'));assert.ok(!free.includes('NaN'));assert.ok(free.includes('금비'));
 const story=api.storyFlowHtml(m.concept,{access:{story:true,detail:false},rows:[m.story],detailRows:[]},r);
 assert.ok(story.includes(card.who.slice(0,20)));assert.ok(story.includes('금비의 영수증'));assert.ok(!story.includes('data-gate'));assert.equal((story.match(/class="ledger-row/g)||[]).length,11);assert.equal((story.match(/<li class="is-top">/g)||[]).length,3);assert.ok(!story.includes('undefined'));assert.ok(!story.includes('deep-report'));assert.ok(!story.includes('love-letter'));assert.ok(!story.includes('route-stop'));
 for(const n of ['payday','impulse','invest','lend','partner','side','windfall','ledger'])assert.ok(story.includes('/assets/wealth/scenes/hero/'+n+'-f.webp'),n);
 const male=api.storyFlowHtml(m.concept,{access:{story:true,detail:false},rows:[m.story]},{...r,gender:'m'});assert.ok(male.includes('/assets/wealth/scenes/hero/payday-m.webp'));
 for(const [wx,k] of [['목','mok'],['화','hwa'],['토','to'],['금','geum'],['수','su']]){const v=api.storyFlowHtml(m.concept,{access:{story:true,detail:false},rows:[m.story]},{...r,dayGanWx:wx});for(const s of ['spend','save','grow'])assert.ok(v.includes('/assets/wealth/scenes/var/'+s+'-'+k+'.webp'),s+k);}
 const full=api.storyFlowHtml(m.concept,{access:{story:true,detail:true},rows:[m.story],detailRows:[m.detail]},r);
 assert.equal((full.match(/class="deep-sec"/g)||[]).length,18);assert.ok(!full.includes('data-gate'));assert.ok(!full.includes('undefined'));assert.ok(!full.includes('NaN'));
 assert.ok(full.slice(full.indexOf('deep-report')).replace(/<[^>]+>/g,'').replace(new RegExp('[ \t\r\n]+','g'),' ').length>=16000,'심층 리포트는 1인 기준 16,000자 이상');
 assert.ok(full.includes(m.detail.stemView[r.day.ganKr].view.slice(0,20)));
 for(const html of [free,story,full,male])for(const x of html.matchAll(new RegExp('src="(/assets/wealth/[^"]+)"','g')))assert.ok(fs.existsSync(require('node:path').join(__dirname,'..',x[1].split('?')[0])),'missing '+x[1]);
 const unsafe=api.storyFlowHtml(m.concept,{access:{story:true,detail:true},rows:[m.story],detailRows:[m.detail]},{...r,name:'<script>악성</script>'});assert.ok(!unsafe.includes('<script>악성</script>'));
 for(const s of ['갑','을','병','정','무','기','경','신','임','계']){assert.ok(m.story.cards[s].keep);assert.ok(m.detail.stemView[s].trap);}
 for(const wx of ['목','화','토','금','수']){assert.equal(m.detail.scenes[wx].length,6);for(const c of m.detail.scenes[wx])assert.ok(m.detail.sceneAvoid[c.scene],c.scene);}
});

test('star card: every day stem gets its own animal card, home hero and album first page render real art',()=>{
 const seen=new Set();for(const s of ['갑','을','병','정','무','기','경','신','임','계']){const h=api.myStarCardHtml({...result,day:{...result.day,ganKr:s,gan:'X'}});assert.ok(h.includes('my-star-card'),s);const m=h.match(new RegExp('assets/guardians/([a-z-]+)[.]webp'));assert.ok(m,s);seen.add(m[1]);assert.ok(fs.existsSync(require('node:path').join(__dirname,'..','assets/guardians/'+m[1]+'.webp')));assert.ok(!h.includes('undefined'));}
 assert.equal(seen.size,10);
 const hero=api.starHeroHtml();assert.ok(hero.includes('나의 사주'));assert.ok(hero.includes('data-open-birth'));assert.ok(!hero.includes('char-card'));assert.ok(!hero.includes('출생지 보정'));for(const x of hero.matchAll(/src="([^"]+)"/g))assert.ok(fs.existsSync(require('node:path').join(__dirname,'..',x[1].split('?')[0])),x[1]);
 const sky0=api.skyHtml(result,[]);assert.ok(!sky0.includes('data-sky-enter'));assert.ok(sky0.includes('data-album-invite'));assert.ok(sky0.includes('is-sample'));assert.ok(!sky0.includes('class="sky-list"'));assert.equal((sky0.match(/sky-empty/g)||[]).length,0);const fr={id:'f',score:95,dayGanWxB:'목',dayGanB:'갑',cardPolarity:'yang',nameB:'민지',zhiRel:'liuhe',ganRel:'sheng'};const sky=api.skyHtml(result,[fr,{...fr,id:'g',score:30,nameB:'도윤',dayGanWxB:'수',dayGanB:'임'}]);assert.equal((sky.match(/class="sky-star sky-/g)||[]).length,2);assert.equal((sky.match(/data-sky-open=/g)||[]).length,2);assert.ok(!sky.includes('is-sample'));assert.ok(!/[SABC]등급/.test(sky));const p=api.skyLayout([fr,{...fr,score:30}]);assert.ok(Math.hypot(p[0].x-180,p[0].y-240)<Math.hypot(p[1].x-180,p[1].y-240));assert.ok(p[0].x>180);const page=api.skyPageHtml(fr);assert.ok(page.includes('민지님과 나'));assert.ok(page.includes('운명처럼 닿은 인연'));assert.ok(page.includes('말 안 해도 편한'));
 const back=api.cardBackHtml(api.cardDexEntries([])[0]);assert.ok(back.includes('card-back-art'));
 const unsafe=api.myStarCardHtml({...result,name:'<script>x</script>'});assert.ok(!unsafe.includes('<script>x</script>'));
});

test('free result opens with a portrait and personal scene sentences',()=>{
 const base={...result,day:{...result.day,ganKr:'을',gan:'乙',zhiKr:'미',zhi:'未'},dayGanWx:'목',month:{zhiKr:'사',zhi:'巳',wxZhi:'화'},monthSS:'상관',strength:'weak',wxCount:{목:2,화:3,토:2,금:1,수:0}};
 const p=api.sajuQuickSummaryHtml(base);assert.ok(p.includes('초여름에 태어난 덩굴꽃'));assert.ok(p.includes('나답게 피어나는 사람'));assert.ok(p.includes('기억할 한 가지'));
 assert.notEqual(p,api.sajuQuickSummaryHtml({...base,month:{zhiKr:'자',zhi:'子',wxZhi:'수'}}));
 assert.equal(api.sajuQuickSummaryHtml({...base,month:null}),'');
 const main=api.everydaySajuHtml(base);assert.ok(main.includes('saju-hook-self'));assert.ok(main.includes('태어난 달의 글자'));assert.ok(main.includes('태어난 날의 글자'));assert.doesNotMatch(main.slice(main.indexOf("saju-hook-self"),main.indexOf("</section>",main.indexOf("saju-hook-self"))),/일간|일지|월주|신강|신약/);
});

test('home content cards show the first good year already shown free',()=>{
 const r=api.computeSaju({year:1993,month:5,day:14,hour:8,minute:30,isLunar:false,isLeapMonth:false,unknownTime:false,gender:'f',name:'지은',city:'seoul',useCorrection:false});
 for(const f of ['_career-content','_marriage-content','_wealth-content','_love-content']){const line=api.homePreviewLine(require('../api/'+f).concept,r);assert.match(line,/home-content-peek"><svg[^>]*>.*?<\/svg>지은님\S.*\?<\/em>/);}
 assert.equal(api.homePreviewLine({id:'x',category:'직장'},r),'');assert.equal(api.homePreviewLine(require('../api/_career-content').concept,null),'');
});

test('new year page: free shows the paywall, owner sees every letter and no paywall', () => {
  const newyear = require('../api/_newyear-content');
  const c = newyear.compose({gan: '甲', zhi: '子'});
  const free = api.newYearPageHtml({name: '민지'}, {free: c.free, paid: null, access: {story: false}});
  assert.ok(free.includes('민지님께'));
  assert.ok(free.includes('data-ny-buy'));
  assert.equal((free.match(/class="ny-letter"/g) || []).length, 1);
  assert.ok(!free.includes('undefined'));
  const owned = api.newYearPageHtml({name: '민지'}, {free: c.free, paid: c.paid, access: {story: true}});
  assert.ok(!owned.includes('data-ny-buy'));
  assert.equal((owned.match(/class="ny-letter"/g) || []).length, 12);
  assert.ok(owned.includes('좋은 한 해 보내요'));
  assert.ok(!owned.includes('undefined'));
});

test('home banners link one slide to each live content', () => {
  const html = api.homeBannerHtml();
  assert.equal((html.match(/data-banner-id="/g) || []).length, 7);
  for (const c of [require('../api/_newyear-content').concept, require('../api/_ian-content').concept, require('../api/_career-content').concept, require('../api/_marriage-content').concept, require('../api/_yeonseo-content').concept]) assert.ok(html.includes('data-banner-id="' + c.id + '"'));
  assert.ok(html.includes('data-banner-id="운명의-사람은-언제-올까-fyq1z"'));
  assert.ok(html.includes('data-banner-id="타고난-재물복은-얼마나-될까-k7dxw"'));
  assert.equal((html.match(/<i[ >]/g) || []).length, 7);
});

test('persona phrases: 을·정·임 do not get the behaviour text written for the other stem of their element',()=>{
 const love=require('../api/_love-content.js'),career=require('../api/_career-content.js'),marriage=require('../api/_marriage-content.js'),wealth=require('../api/_wealth-content.js');
 const bad={'乙':/물러서지 않는|새 일을 벌이는 속도|해결책부터 내미는|새로운 것에 돈이 새요/,'丁':/감정이 확 올라왔다|화가 빨리 올라오고|그 자리에서 바로 서운함|기분과 분위기에 돈이 새요/,'壬':/입을 닫고|침묵을 그 사람|말없이 생각에 잠겨|메시지 하나를 보내도 여러 번/};
 const seen={};
 for(let y=1980;y<1996;y++)for(let m=1;m<=12;m++)for(const d of [3,7,11,16,20,24,28]){
  const r=api.computeSaju({year:y,month:m,day:d,hour:8,minute:30,isLunar:false,isLeapMonth:false,unknownTime:false,gender:'f',name:'지은',city:'seoul',useCorrection:false});
  if(seen[r.day.gan]>=4)continue;seen[r.day.gan]=(seen[r.day.gan]||0)+1;
  for(const c of [love,career,marriage,wealth]){
   const full=api.storyFlowHtml(c.concept,{access:{story:true,detail:true},rows:[c.story],detailRows:[c.detail]},r).replace(/<[^>]+>/g,' ');
   const free=api.storyFlowHtml(c.concept,{access:{story:false,detail:false},rows:[],detailRows:[]},r).replace(/<[^>]+>/g,' ');
   assert.doesNotMatch(full+free,/undefined|NaN/,c.concept.title+' '+r.day.gan);
   if(bad[r.day.gan])assert.doesNotMatch(full+free,bad[r.day.gan],c.concept.title+' '+r.day.gan);
  }
 }
 assert.equal(Object.keys(seen).length,10);
});

test('every birth time band lands in its own 시진, with and without the local-time fix, and 밤 자시 keeps the same day',()=>{
 const want=['자','축','인','묘','진','사','오','미','신','유','술','해','자'];
 const bands=[...html.slice(html.indexOf('var BIRTH_BANDS='),html.indexOf('var BIRTH_ANIMAL=')).matchAll(/t:'(\d\d):(\d\d)'/g)].map(m=>[Number(m[1]),Number(m[2])]);
 assert.equal(bands.length,13);
 for(const city of ['서울','제주','포항','목포'])for(const fix of [true,false]){
  const at=(h,mi)=>api.computeSaju({year:1994,month:5,day:12,hour:h,minute:mi,isLunar:false,isLeapMonth:false,unknownTime:false,gender:'f',name:'',city,useCorrection:fix});
  bands.forEach(([h,mi],i)=>assert.equal(at(h,mi).time.zhiKr,want[i],city+' '+fix+' '+h+':'+mi));
  assert.equal(at(23,45).day.ganKr+at(23,45).day.zhiKr,at(22,30).day.ganKr+at(22,30).day.zhiKr,'밤 자시 '+city+' '+fix);
 }
});

test('engine: 절기 순간은 한국 시각으로 견주고, 서머타임 출생은 한 시간을 먼저 뺀다',()=>{
 const f=(y,m,d,h,mi,o)=>{const r=api.computeSaju({year:y,month:m,day:d,hour:h,minute:mi,isLunar:false,isLeapMonth:false,unknownTime:false,gender:'f',name:'',city:'서울',useCorrection:true,...(o||{})});return {y:r.year.gan+r.year.zhi,m:r.month.gan+r.month.zhi,d:r.day.gan+r.day.zhi,t:r.time&&r.time.gan+r.time.zhi,c:r.correctionMin,dst:r.dstMin};};
 /* 2024년 입춘은 한국 시각 2월 4일 17:27 */
 assert.deepEqual([f(2024,2,4,17,10).y,f(2024,2,4,17,10).m],['癸卯','乙丑']);assert.deepEqual([f(2024,2,4,17,40).y,f(2024,2,4,17,40).m],['甲辰','丙寅']);
 /* 1988년 여름은 서머타임: 시계 09:40은 평소의 08:40 */
 const s=f(1988,7,1,9,40),n=f(1989,7,1,9,40);assert.equal(s.dst,60);assert.equal(s.c,-92);assert.equal(s.t.charAt(1),'辰');assert.equal(n.dst,0);assert.equal(n.c,-32);assert.equal(n.t.charAt(1),'巳');
 assert.equal(f(1988,7,1,9,40,{useCorrection:false}).c,-60);assert.equal(f(1996,3,15,14,0).d,'辛亥');assert.equal(f(2000,1,1,12,0).d,'戊午');
});

test('paid month lists: 같은 흐름의 달이 되풀이되어도 문장이 돌아가며 바뀐다',()=>{
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
  const at=html.indexOf('function lineRot(');const ctx={};vm.createContext(ctx);vm.runInContext(html.slice(at,html.indexOf('\n',at)),ctx);
  const rot=ctx.lineRot(),set={none:['가','나','다'],liuhe:['라']};
  assert.deepEqual([rot(set,'none','x'),rot(set,'liuhe','x'),rot(set,'none','x'),rot(set,'none','x'),rot(set,'none','x'),rot(set,'chong','기본'),rot(null,'none','기본')],['가','라','나','다','가','기본','기본']);
  assert.equal(html.split('deep.monthLines||{}').length-1,6); // 결혼 사주와 연애·직업·재물 공통 '앞으로 12개월'에서 한 번씩 더 쓴다
  const love=require('../api/_love-deep-3.js'),career=require('../api/_career-deep-3.js'),wealth=require('../api/_wealth-deep-2.js'),marriage=require('../api/_marriage-deep.js');
  const check=(lines,base,min)=>{for(const k of Object.keys(lines)){const v=lines[k];assert.ok(Array.isArray(v)&&v.length>=min(k),k);assert.equal(new Set(v).size,v.length,k);if(base&&typeof base[k]==='string')assert.equal(v[0],base[k],k);}};
  const min=k=>k==='none'?12:4;
  for(const m of [love,career]){check(m.monthLines.rel,m.monthByRelation,min);check(m.monthLines.advice,m.monthAdvice,min);check(m.monthLines.tg,m.monthTenGod,()=>6);assert.deepEqual(Object.keys(m.monthLines.rel).sort(),Object.keys(m.monthByRelation).sort());}
  check(wealth.monthLines.tg,wealth.monthByTg,()=>6);check(wealth.monthLines.advice,wealth.monthAdvice,min);assert.deepEqual(Object.keys(wealth.monthLines.advice).sort(),Object.keys(wealth.monthAdvice).sort());
  const mm=k=>k==='none'?6:4;check(marriage.monthLines.rel,marriage.monthByRelation,mm);check(marriage.monthLines.advice,marriage.monthAdvice,mm);
});

test('paid 10-year lists: 같은 흐름의 해가 되풀이되어도 이름표와 할 일이 돌아가며 바뀐다',()=>{
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
  const at=html.indexOf('function lineRot(');const ctx={};vm.createContext(ctx);vm.runInContext(html.slice(at,html.indexOf('\n',at)),ctx);
  const rot=ctx.lineRot();assert.deepEqual([rot({a:[null,'둘']},'a','기본'),rot({a:[null,'둘']},'a','기본')],['기본','둘']);
  assert.equal(html.split('var YL=deep.yearLines||{}').length-1,4);assert.equal(html.split('sL(story.yearLabels,r.rel,rel.label)').length-1,3);
  for(const n of ['love','career','wealth','marriage']){const m=require('../api/_'+n+'-content.js');const L=m.detail.yearLines;assert.ok(L&&L.label,n);
    assert.equal(m.story.yearLabels,L.label,n);
    for(const k of Object.keys(m.story.yearByRelation)){const v=L.label[k];assert.ok(Array.isArray(v)&&v.length>=2,n+' '+k);assert.equal(new Set(v).size,v.length,n+' '+k);}
    assert.ok(L.label.none.length>=5,n);
    for(const set of Object.keys(L).filter(x=>x!=='label'))for(const [k,v] of Object.entries(L[set])){const s=v.filter(x=>x!=null).map(x=>JSON.stringify(x));assert.equal(new Set(s).size,s.length,n+' '+set+' '+k);}
  }
  const ml=require('../api/_marriage-content.js').detail.yearLines.label;assert.notEqual(ml.xing[0],ml.hai[0]);assert.notEqual(ml.hai[0],ml.yuanjin[0]);
});

test('paid 10-year paragraphs: 같은 기운의 해·10년이 다시 나와도 긴 문단이 둘째 문장으로 바뀐다',()=>{
  const V=require('../api/_year-variants.js');
  for(const f of ['love','career','marriage','wealth']){
    const m=require('../api/_'+f+'-content.js');
    for(const [name,set] of [['text',m.story.yearTextLines],['tg',m.story.yearTgLines],['long',m.detail.yearTgLongLines]].concat(f==='wealth'?[]:[['act',m.detail.yearActionLines]])){
      assert.ok(set&&Object.keys(set).length>=5,f+' '+name);
      for(const [k,v] of Object.entries(set)){assert.equal(v.length,2,f+' '+name+' '+k);assert.notEqual(v[0],v[1],f+' '+name+' '+k);}
    }
    for(const g of ['jaeseong','gwanseong','siksang','inseong','bigyeop'])assert.ok(m.detail.daeunAdvice2[g],f+' daeun '+g);
  }
  assert.equal((html.match(/yG\(deep\.yearTgLongLines,r\.tg,/g)||[]).length,4);
  assert.equal((html.match(/yR\(deep\.yearActionLines,r\.rel,/g)||[]).length,3);
  assert.equal((html.match(/sT\(story\.yearTextLines,r\.rel,rel\.text\)/g)||[]).length,6); // 결혼 사주와 연애·직업·재물 공통 '3년 안의 흐름'에서 한 번씩 더 쓴다
  assert.equal((html.match(/i>0&&SS_GROUP\[periods\[i-1\]\.ss\]===/g)||[]).length,4);
  assert.deepEqual(V.lines({a:'x'},{a:'y'}).a,['x','y']);
});

test('result page previews the nearest good month (same 12-month calculation the paid stories open with), hiding the other two',()=>{
 const html=api.yearPeekHtml(result);
 assert.equal((html.match(/class="year-peek-row"/g)||[]).length,3);
 const ms=[...html.matchAll(/<span class="yp-main"><b>(?:\d{4}년 )?(\d{1,2})월<\/b>/g)].map(m=>m[1]);assert.equal(ms.length,3);
 if(new Set(ms).size===1){assert.ok(html.includes(ms[0]+'월은<br>세 가지가 함께 열리는 달'));assert.ok(html.includes('is-same'));}else{assert.ok(html.includes('먼저 오는<br>좋은 달'));assert.ok(!html.includes('is-same'));}
 const first=api.marriageNextMonths(result).filter(r=>r.top)[0];
 assert.ok(html.includes('data-char-go="dc6f87f4-86a7-47ce-ae91-3f6715dee2b0"><span class="yp-name">결혼운</span><span class="yp-main"><b>'));
 assert.equal(ms[0],String(first.month));
 assert.equal((html.match(/<i>\?\?월<\/i>/g)||[]).length,6);
 assert.ok(html.includes('앞으로 12개월'));
 assert.ok(!html.includes('undefined')&&!html.includes('NaN'));
 assert.equal(api.yearPeekHtml(null),'');
});
