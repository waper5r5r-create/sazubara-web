// 홈 첫 화면 배경: 다온 그림 1장 — 문구 3줄은 그대로, 초대 링크 화면에는 넣지 않는다
const test=require('node:test');const assert=require('node:assert');const fs=require('fs');const path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'..','assets','ui','design-system.css'),'utf8');
test('홈 히어로: 다온 그림 파일이 있고 CSS가 가리킨다',()=>{
  const m=/data-hero-art="daon"\]\{--hero-char:url\(([^)]+)\)/.exec(css);
  assert.ok(m);assert.ok(fs.existsSync(path.join(__dirname,'..',m[1])),m[1]);
});
test('홈 히어로: 다온 고정, 초대 링크 화면은 제외, 후보 전환 기능 없음',()=>{
  assert.match(html,/var art=inv\?'':'daon';/);
  assert.doesNotMatch(html,/heroArt\(|HERO_ARTS/);
});
