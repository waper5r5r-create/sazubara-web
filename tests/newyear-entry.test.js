const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'assets', 'ui', 'newyear.css'), 'utf8');
const block = html.slice(html.indexOf('function nyEntryStart('), html.indexOf('function openNewYearViewer('));
const viewer = html.slice(html.indexOf('function openNewYearViewer('), html.indexOf('/* 이안의 비밀'));

test('new-year entry plays only when motion is allowed, once per session', () => {
  const wanted = html.slice(html.indexOf('function nyEntryWanted('), html.indexOf('function nyEntryStart('));
  assert.match(wanted, /prefers-reduced-motion: reduce/);
  assert.match(wanted, /sessionStorage\.getItem\('ny-entry'\)/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{\.nye\{display:none\}/);
});

test('entry has a skip button, and Escape ends the scene before closing the reader', () => {
  assert.match(block, /<button type="button" class="nye-skip">건너뛰기<\/button>/);
  assert.match(html, /if\(e\.key==='Escape'\)\{e\.preventDefault\(\);if\(NY_ENTRY&&NY_ENTRY\.active\(\)\)\{NY_ENTRY\.end\(\);return;\}closeReportSheet\(\);return;\}/);
});

test('Daon changes face before the bubble text starts (smile, then wink)', () => {
  const say = block.slice(block.indexOf('function say('), block.indexOf('function scene1('));
  assert.ok(say.indexOf('f.src=') < say.indexOf('later(function tick'), 'face swaps before typing');
  assert.match(block, /'f-smile',350\)/);
  assert.match(block, /'f-wink',380\)/);
  assert.ok(block.indexOf("'f-smile'") < block.indexOf("'f-wink'"));
});

test('reader body is filled after the scene ends, and errors end the scene', () => {
  assert.match(viewer, /entry=nyEntryWanted\(\)\?nyEntryStart\(/);
  assert.match(viewer, /if\(entry\)entry\.ready\(data\.free\.year,show\);else show\(\);/);
  assert.match(viewer, /if\(entry\)entry\.end\(\);/);
  assert.match(block, /function finish\(\)\{[^]*if\(show\)show\(\);/);
});

test('entry leaves the payment card alone and shows only free year text', () => {
  assert.doesNotMatch(block, /data-ny-buy|startReportUnlock|price_krw|legal\.html/);
  assert.match(block, /year\.keyword/);
  assert.match(block, /year\.title/);
  assert.doesNotMatch(block, /paid\./);
});
