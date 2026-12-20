// 시안: 홈 첫 화면 배경 캐릭터 그림 — 문구 3줄은 그대로, 그림만 바뀌고 초대 링크 화면에는 넣지 않는다
const test=require('node:test');const assert=require('node:assert');const fs=require('fs');const path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'..','assets','ui','design-system.css'),'utf8');
test('홈 히어로 캐릭터: 세 후보 그림 파일이 있고 CSS가 가리킨다',()=>{
  for(const k of ['daon','ian','haerang']){
    const m=new RegExp('data-hero-art="'+k+'"\\]\\{--hero-char:url\\(([^)]+)\\)').exec(css);
    assert.ok(m,k);assert.ok(fs.existsSync(path.join(__dirname,'..',m[1])),m[1]);
  }
});
test('홈 히어로 캐릭터: 초대 링크 화면에는 넣지 않고, 기본은 다온',()=>{
  assert.match(html,/var art=inv\?'':heroArt\(\);/);
  assert.match(html,/var v=m\?m\[1\]:'daon';/);
});
