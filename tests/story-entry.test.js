const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const html = read('index.html');
const css = read('assets/ui/entry.css');
const ys = read('assets/yeonseo/yeonseo.js');
const jt = read('assets/siwoo/siwoo.js');
const engine = html.slice(html.indexOf('var StoryEntry=(function(){'), html.indexOf('function nyEntryConfig('));
const configs = html.slice(html.indexOf('function nyEntryConfig('), html.indexOf('function openNewYearViewer('));
const nyViewer = html.slice(html.indexOf('function openNewYearViewer('), html.indexOf('/* 이안의 비밀'));
const ianViewer = html.slice(html.indexOf('function openIanViewer('), html.indexOf('function openReportViewer('));
const ysEntry = ys.slice(ys.indexOf('function fxEntry('), ys.indexOf('function ymdKr('));
const jtEntry = jt.slice(jt.indexOf('function entryStart('), jt.indexOf('async function showFree('));
const jtFree = jt.slice(jt.indexOf('async function showFree('), jt.indexOf('function showPay('));
const PAY = /startReportUnlock|price_krw|legal\.html|data-ny-buy|data-ian-buy|ys-open-paid|jt-open|결제|원에|\.paid\b|paid\./;

test('entry plays only when motion is allowed, once per session per content', () => {
  const wanted = engine.slice(engine.indexOf('function wanted('), engine.indexOf('function faceCss('));
  assert.match(wanted, /prefers-reduced-motion: reduce/);
  assert.match(wanted, /sessionStorage\.getItem\(key\)/);
  assert.match(engine, /sessionStorage\.setItem\(cfg\.key,'1'\)/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{\.se\{display:none\}/);
  assert.match(html, /<link rel="stylesheet" href="\/assets\/ui\/entry\.css\?v=\d+">/);
  const keys = [/key:'ny-entry'/, /key:'se-ian'/].map(k => assert.match(configs, k));
  assert.ok(keys.length === 2);
  assert.match(ysEntry, /SE\.wanted\('se-yeonseo'\)/);
  assert.match(jtEntry, /SE\.wanted\('se-siwoo'\)/);
});

test('entry has a 44px skip button, and Escape ends only the scene', () => {
  assert.match(engine, /<button type="button" class="se-skip">건너뛰기<\/button>/);
  assert.match(css, /\.se-skip\{[^}]*min-height:44px/);
  assert.match(css, /\.se-skip:focus-visible\{outline/);
  // Esc is caught before the reader/overlay handlers (capture phase) and stops there
  assert.match(engine, /if\(e\.key==='Escape'\)\{e\.preventDefault\(\);e\.stopPropagation\(\);current\.end\(\);\}/);
  // Tab stays on the skip button while the scene plays; the whole listener is capture-phase
  assert.match(engine, /else if\(e\.key==='Tab'\)\{e\.preventDefault\(\);e\.stopPropagation\(\);current\.focus\(\);\}\},true\)/);
  // a detached stage (sheet closed mid-scene) drops its timers and resize listener
  assert.match(engine, /if\(!wrap\.isConnected\)\{drop\(\);return;\}/);
  // turning on reduced motion mid-scene ends it
  assert.match(engine, /function onRm\(e\)\{if\(e\.matches\)finish\(\);\}/);
  assert.match(html, /if\(e\.key==='Escape'\)\{e\.preventDefault\(\);closeReportSheet\(\);return;\}/);
});

test('the character changes face before the bubble text starts', () => {
  const say = engine.slice(engine.indexOf('function say('), engine.indexOf('function scene1('));
  assert.ok(say.indexOf("f.setAttribute('style'") < say.indexOf('later(function tick'), 'face swaps before typing');
  assert.match(engine, /say\(cfg\.lines\[0\],0,350\)/);
  assert.match(engine, /say\(cfg\.lines\[1\],1,380\)/);
  assert.match(configs, /faces:\[\{src:'\/assets\/daon\/f-smile\.webp(?:\?v=\d+)?'\},\{src:'\/assets\/daon\/f-wink\.webp(?:\?v=\d+)?'\}\]/);
  for (const block of [configs.slice(configs.indexOf('function ianEntryConfig(')), ysEntry, jtEntry]) assert.match(block, /faces:\[\{src:[^\]]+\},\{src:[^\]]+\}\]/);
});

test('each body is filled after the scene ends, and load errors end the scene', () => {
  assert.match(engine, /function finish\(\)\{[^]*if\(show\)try\{show\(\);\}catch/);
  assert.match(nyViewer, /entry=StoryEntry\.wanted\('ny-entry'\)\?StoryEntry\.start\(/);
  assert.match(nyViewer, /if\(entry\)entry\.ready\(data\.free\.year,show\);else show\(\);/);
  assert.match(nyViewer, /if\(entry\)entry\.end\(\);/);
  assert.match(ianViewer, /entry=!justPaid&&StoryEntry\.wanted\('se-ian'\)/);
  assert.match(ianViewer, /if\(entry\)entry\.ready\(data\.free,show\);else show\(\);/);
  assert.match(ianViewer, /if\(entry\)entry\.end\(\);/);
  assert.match(ys, /await fxEntry\(P\);[^\n]*\n\s*scene\('hero','result'\);\n\s*showResult\(P, D\);/);
  assert.match(jtFree, /if\(fx\) fx\.end\(\); box\.innerHTML='<p class="jt-err">/);
  assert.match(jtFree, /if \(data\.paid\)\{ if\(fx\) fx\.end\(\); render\(data\); return; \}/);
  assert.match(jtFree, /if \(fx\) await new Promise\(function\(res\)\{ fx\.ready\(data\.free,res\); \}\);/);
});

test('entry scenes never carry payment, price or legal text, and use only free results', () => {
  for (const block of [engine, configs, ysEntry, jtEntry]) assert.doesNotMatch(block, PAY);
  assert.match(configs, /year\.keyword/);
  assert.match(configs, /year\.title/);
  assert.match(configs, /c2\.basis/);
  assert.match(ysEntry, /LINE_TEXT\[p\.line\]/);
  assert.match(jtEntry, /f\.firstLine/);
});

test('text from results goes in as text, not HTML', () => {
  const scene3 = engine.slice(engine.indexOf('function scene3('), engine.indexOf('function finish('));
  assert.match(scene3, /kw\.textContent=v\.kw/);
  assert.match(scene3, /q\('\.se-title'\)\.textContent=v\.title/);
  assert.match(scene3, /createTextNode\(t\)/);
  assert.doesNotMatch(scene3, /innerHTML/);
  assert.match(engine, /el\.textContent=text\.slice/);
});
