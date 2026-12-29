const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(
  path.join(__dirname, '..', 'index.html'), 'utf8'
).replace(/\r\n?/g, '\n');

function section(from, to, offset = 0) {
  const a = html.indexOf(from, offset);
  assert.ok(a >= 0, '시작 구간 확인 ' + from);
  const b = html.indexOf(to, a + from.length);
  assert.ok(b > a, '종료 구간 확인 ' + to);
  return html.slice(a, b);
}

function eventTarget() {
  const handlers = Object.create(null);
  return {
    addEventListener(type, fn, capture) {
      if (!handlers[type]) handlers[type] = [];
      handlers[type].push({
        fn,
        capture: capture === true || Boolean(capture && capture.capture)
      });
    },
    fire(type, extra = {}) {
      const event = { target: this, ...extra };
      const list = handlers[type] || [];
      for (const capture of [true, false]) {
        for (const item of list) {
          if (item.capture === capture) item.fn.call(this, event);
        }
      }
      return event;
    },
    count(type) {
      return (handlers[type] || []).length;
    }
  };
}

function browser() {
  const events = [];
  const timers = [];
  const STATE = { mySaju: null };
  const document = Object.assign(eventTarget(), {
    querySelector() { return null; }
  });
  const context = vm.createContext({
    document,
    STATE,
    setTimeout(fn) {
      timers.push(fn);
      return timers.length;
    },
    trackStep(step, content) {
      events.push([step, content]);
    }
  });
  const source = section(
    'function trackContentName()',
    '/* 휴대폰 "뒤로 가기"'
  );
  vm.runInContext(source, context, { filename: 'index-funnel.js' });

  function flush() {
    while (timers.length) timers.shift()();
  }

  function click(...selectors) {
    const target = {
      closest(selector) {
        return selector.split(',').some(s => selectors.includes(s.trim()))
          ? this : null;
      }
    };
    document.fire('click', { target });
  }

  function input(field, extra) {
    document.fire('input', { target: field, ...extra });
  }

  function submit() {
    document.fire('submit', { target: { id: 'saju-form' } });
  }

  return { events, context, STATE, document, click, input, submit, flush };
}

function homeField(id, container = '#birth-flow') {
  return {
    id,
    name: '',
    value: '',
    closest(selector) {
      return selector.split(',').includes(container) ? this : null;
    },
    matches(selector) {
      return selector === 'input';
    },
    getAttribute() {
      return '';
    }
  };
}

function landing() {
  const b = browser();
  const fields = Object.create(null);
  const form = eventTarget();

  function q(k) {
    if (!fields[k]) {
      fields[k] = Object.assign(eventTarget(), {
        value: '',
        checked: false,
        focus() {}
      });
    }
    return fields[k];
  }

  const root = {
    querySelector(selector) {
      assert.equal(selector, '.ci-form');
      return form;
    }
  };

  Object.assign(b.context, {
    q, root, info: { slug: 'love' }, syncBands() {}
  });

  // 들여쓰기와 줄바꿈에 의존하지 않고 실제 초기화문과 입력 처리기를 실행한다.
  const intro = html.indexOf('function showContentIntro(');
  assert.ok(intro >= 0, '광고 화면 함수');
  const source = html.slice(intro);
  const init = source.match(
    /\bvar\s+st\s*=\s*\{\s*gender\s*:\s*''\s*,\s*lunar\s*:\s*false\s*\}\s*,\s*startBirth\s*=\s*funnelBirthStartOnce\s*\(\s*\)\s*;/
  );
  assert.ok(init, '광고 화면의 실제 입력 시작 초기화문');
  const opts = source.indexOf('function opts(', init.index);
  assert.ok(opts > init.index, '광고 화면 입력값 처리 함수');
  const start = source.indexOf('function refresh(', opts);
  assert.ok(start > opts, '광고 화면 입력 갱신 함수');
  const paste = source.indexOf("q('yy').addEventListener('paste'", start);
  assert.ok(paste > start, '광고 화면 붙여넣기 처리기');
  const pasteEnd = source.indexOf('});', paste);
  assert.ok(pasteEnd > paste, '붙여넣기 처리기 종료');
  const inputSource = source.slice(start, pasteEnd + 3);

  vm.runInContext(init[0] + '\n' + inputSource, b.context, {
    filename: 'index-landing-input.js'
  });

  assert.ok(form.count('submit') >= 1, '광고 제출 관찰 등록');
  for (const key of ['yy', 'mm', 'dd']) {
    assert.ok(q(key).count('input') >= 1, key + ' 입력 처리 등록');
  }
  assert.ok(q('yy').count('paste') >= 1, '붙여넣기 처리 등록');
  return { ...b, form, q };
}

test('수정한 코드가 들어 있는 인라인 스크립트 전체가 문법 검사를 통과한다', () => {
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
  let funnel = false;
  let intro = false;
  for (const [, attrs, source] of scripts) {
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const hasFunnel = source.includes('function funnelBirthStartOnce(');
    const hasIntro = source.includes('function showContentIntro(');
    if (!hasFunnel && !hasIntro) continue;
    new vm.Script(source, { filename: 'index-inline.js' });
    funnel = funnel || hasFunnel;
    intro = intro || hasIntro;
  }
  assert.equal(funnel, true);
  assert.equal(intro, true);
});

test('통계 코드와 광고 입력 처리 코드가 실제로 파싱되고 등록된다', () => {
  const b = browser();
  const p = landing();
  assert.equal(typeof b.context.trackContentName, 'function');
  assert.equal(typeof b.context.funnelBirthStartOnce, 'function');
  assert.equal(typeof p.context.refresh, 'function');
  assert.ok(b.document.count('input') >= 1);
  assert.ok(b.document.count('submit') >= 1);
  assert.ok(b.document.count('click') >= 1);
  assert.deepEqual(b.events, []);
  assert.deepEqual(p.events, []);
});

test('홈 열기·빈칸·삭제·이름·설정 변경을 제외하고 첫 생년월일 숫자만 센다', () => {
  const b = browser();
  b.click('[data-open-birth]');
  b.click('[data-open-birth]');
  const field = homeField('year');
  b.input(field, { data: '' });
  b.input(field, { data: '가' });
  b.input(field, { data: '1', isComposing: true });
  field.value = '19';
  b.input(field, { data: null, inputType: 'deleteContentBackward' });
  b.input(homeField('name'), { data: '1' });
  b.input(homeField('hour'), { data: '1' });
  b.input(homeField('city'), { data: '1' });
  b.input(homeField('year', '#other-form'), { data: '1' });
  assert.deepEqual(b.events, []);
  b.input(field, { data: '1', inputType: 'insertText' });
  b.input(field, { data: '9', inputType: 'insertText' });
  b.input(homeField('month'), { data: '2' });
  b.input(homeField('day'), { data: '3' });
  assert.deepEqual(b.events, [['birth_start', undefined]]);
});

test('홈의 연·월·일 어느 칸에서 시작해도 붙여넣기를 한 번만 센다', () => {
  for (const id of ['year', 'month', 'day']) {
    const b = browser();
    const field = homeField(id, '#saju-form');
    field.value = id === 'year' ? '1999' : '12';
    b.input(field, { data: null, inputType: 'insertFromPaste' });
    b.input(field, { data: null, inputType: 'insertFromPaste' });
    assert.deepEqual(b.events, [['birth_start', undefined]]);
  }
});

test('홈 생년월일의 data-bf 속성으로도 첫 숫자만 센다', () => {
  for (const key of ['yy', 'mm', 'dd', 'year', 'month', 'day']) {
    const b = browser();
    const field = homeField('');
    field.getAttribute = name => name === 'data-bf' ? key : '';
    b.input(field, { data: '1', inputType: 'insertText' });
    b.input(field, { data: '2', inputType: 'insertText' });
    assert.deepEqual(b.events, [['birth_start', undefined]]);
  }
});

test('광고 화면의 설정 변경·삭제·문자 입력을 제외하고 첫 숫자만 센다', () => {
  for (const key of ['yy', 'mm', 'dd']) {
    const b = landing();
    b.context.refresh();
    b.context.refresh();
    b.q('yy').fire('input', { data: '' });
    b.q('mm').value = '가';
    b.q('mm').fire('input', { data: '가' });
    b.q('dd').value = '1';
    b.q('dd').fire('input', {
      data: null, inputType: 'deleteContentBackward'
    });
    b.q('yy').fire('input', { data: '1', isComposing: true });
    assert.deepEqual(b.events, []);
    b.q(key).value = '2';
    b.q(key).fire('input', { data: '2', inputType: 'insertText' });
    b.q('yy').value = '1999';
    b.q('yy').fire('input', { data: '9' });
    b.context.refresh();
    assert.deepEqual(b.events, [['birth_start', 'love']]);
  }
});

test('광고 화면의 날짜 전체 붙여넣기는 실제로 세 칸을 채우고 한 번만 센다', () => {
  const b = landing();
  let prevented = 0;
  const paste = {
    clipboardData: { getData() { return '1999-12-31'; } },
    preventDefault() { prevented++; }
  };
  b.q('yy').fire('paste', paste);
  b.q('yy').fire('paste', paste);
  assert.equal(prevented, 2);
  assert.equal(b.q('yy').value, '1999');
  assert.equal(b.q('mm').value, '12');
  assert.equal(b.q('dd').value, '31');
  assert.deepEqual(b.events, [['birth_start', 'love']]);
});

test('광고 화면에서 숫자 없는 붙여넣기는 입력 시작이 아니다', () => {
  const b = landing();
  b.q('yy').fire('paste', {
    clipboardData: { getData() { return '생년월일'; } },
    preventDefault() { assert.fail('숫자 없는 붙여넣기는 가로채지 않는다'); }
  });
  assert.deepEqual(b.events, []);
});

test('광고 화면의 일반 붙여넣기도 연·월·일마다 첫 입력으로 인정한다', () => {
  for (const key of ['yy', 'mm', 'dd']) {
    const b = landing();
    b.q(key).value = key === 'yy' ? '1999' : '12';
    b.q(key).fire('input', { data: null, inputType: 'insertFromPaste' });
    b.q(key).fire('input', { data: null, inputType: 'insertFromPaste' });
    assert.deepEqual(b.events, [['birth_start', 'love']]);
  }
});

test('홈 완료 클릭·검증 실패·기존 결과 유지에는 완료 기록이 없다', () => {
  const b = browser();
  b.STATE.mySaju = { previous: true };
  b.click('#birth-flow [data-bf="go"]');
  assert.deepEqual(b.events, []);
  b.flush();
  assert.deepEqual(b.events, []);
  b.submit();
  b.flush();
  assert.deepEqual(b.events, []);
  b.submit();
  b.STATE.mySaju = null;
  b.flush();
  assert.deepEqual(b.events, []);
});

test('홈 제출 처리에서 새 결과가 만들어진 뒤에만 완료를 한 번 센다', () => {
  const b = browser();
  b.STATE.mySaju = { previous: true };
  b.click('#birth-flow [data-bf="go"]');
  b.submit();
  b.submit();
  assert.deepEqual(b.events, []);
  b.STATE.mySaju = { calculated: true };
  assert.deepEqual(b.events, []);
  b.flush();
  assert.deepEqual(b.events, [['birth_done', undefined]]);
  b.submit();
  b.flush();
  assert.deepEqual(b.events, [['birth_done', undefined]]);
});

test('홈 완료 단추가 직접 결과를 만든 경우에도 결과 생성 후 한 번만 센다', () => {
  const b = browser();
  b.click('#birth-flow [data-bf="go"]');
  assert.deepEqual(b.events, []);
  b.STATE.mySaju = { calculated: true };
  b.flush();
  assert.deepEqual(b.events, [['birth_done', undefined]]);
  b.click('#birth-flow [data-bf="go"]');
  b.flush();
  assert.deepEqual(b.events, [['birth_done', undefined]]);
});

test('홈에서 검증에 실패하고 날짜를 고쳐도 시작은 한 번이고 성공 뒤 재입력은 새로 센다', () => {
  const b = browser();
  const field = homeField('year');
  b.input(field, { data: '1' });
  b.submit();
  b.flush();
  b.input(field, { data: '9' });
  assert.deepEqual(b.events, [['birth_start', undefined]]);
  b.submit();
  b.STATE.mySaju = { calculated: true };
  b.flush();
  b.input(field, { data: '2' });
  assert.deepEqual(b.events, [
    ['birth_start', undefined],
    ['birth_done', undefined],
    ['birth_start', undefined]
  ]);
});

test('광고 제출 실패에는 완료가 없고 새 결과를 만들면 상품별로 한 번 센다', () => {
  const b = landing();
  b.STATE.mySaju = { previous: true };
  b.form.fire('submit');
  b.flush();
  assert.deepEqual(b.events, []);
  b.form.addEventListener('submit', function() {
    b.STATE.mySaju = { calculated: true };
  });
  b.form.fire('submit');
  assert.deepEqual(b.events, []);
  b.flush();
  assert.deepEqual(b.events, [['birth_done', 'love']]);
});

test('광고 제출이 홈 제출까지 이어져도 같은 결과를 두 번 세지 않는다', () => {
  const b = landing();
  b.form.fire('submit');
  b.submit();
  b.STATE.mySaju = { calculated: true };
  b.flush();
  assert.deepEqual(b.events, [['birth_done', 'love']]);
});

test('다른 양식 제출은 사주 결과가 바뀌어도 완료로 세지 않는다', () => {
  const b = browser();
  b.document.fire('submit', { target: { id: 'compat-form' } });
  b.STATE.mySaju = { calculated: true };
  b.flush();
  assert.deepEqual(b.events, []);
});

test('결제칸 이동과 이직 연출은 결제 클릭에 포함하지 않는다', () => {
  const b = browser();
  b.click('.reader-cta button');
  b.click('.reader-cta button', '.report-stage-buy');
  b.click('figure.jt-open', '.jt-open');
  b.click('.jt-open');
  b.flush();
  assert.deepEqual(b.events, []);
});

test('하단 고정 단추는 기존 결제칸 이동 동작을 유지한다', () => {
  // 다른 화면의 bar 단추나 바깥 조건문의 닫는 괄호가 섞이지 않도록
  // reader-cta 생성 위치에서 실제 클릭 등록문 하나만 추출한다.
  const anchor = html.indexOf("bar.className='reader-cta'");
  assert.ok(anchor >= 0, '하단 고정 단추 생성 위치');
  const start = html.indexOf(
    "bar.querySelector('button').addEventListener('click'", anchor
  );
  const frame = html.indexOf(
    'requestAnimationFrame(function(){bar.classList.add', anchor
  );
  assert.ok(start > anchor && frame > start, '하단 고정 단추 클릭 등록 위치');
  const end = html.indexOf('});', start);
  assert.ok(end > start && end < frame, '스크롤 호출 종료 위치');
  const listenerEnd = html.indexOf('});', end + 3);
  assert.ok(listenerEnd > end && listenerEnd < frame, '클릭 처리기 종료 위치');
  const source = html.slice(start, listenerEnd + 3);

  const button = eventTarget();
  const calls = [];
  let visible = true;
  const gate = {
    scrollIntoView(options) {
      calls.push([options.behavior, options.block]);
    }
  };
  vm.runInNewContext(source, {
    bar: {
      querySelector(selector) {
        assert.equal(selector, 'button');
        return button;
      }
    },
    root: {
      querySelector(selector) {
        assert.equal(selector, '.reader-offer,.story-gate,#ny-offer,.ian-offer');
        return visible ? gate : null;
      }
    },
    trackStep() { assert.fail('이동 단추에서 구매를 기록하면 안 된다'); }
  }, { filename: 'index-reader-cta.js' });

  assert.equal(button.count('click'), 1);
  button.fire('click');
  assert.deepEqual(calls, [['smooth', 'start']]);
  visible = false;
  assert.doesNotThrow(() => button.fire('click'));
  assert.deepEqual(calls, [['smooth', 'start']]);
});

test('상품별 실제 구매 단추와 공통 구매 단추가 겹쳐도 클릭당 한 번 센다', () => {
  const b = browser();
  b.click('button.ys-open-paid', '.report-stage-buy');
  b.click('button.jt-open', '.report-stage-buy');
  b.click('button.fk-pay', '.report-stage-buy');
  b.click('.report-stage-buy');
  b.click('button.ys-open-paid');
  b.click('button.jt-open');
  b.click('button.fk-pay');
  assert.deepEqual(b.events, [
    ['buy_click', 'yeonseo'],
    ['buy_click', 'siwoo'],
    ['buy_click', 'fork'],
    ['buy_click', ''],
    ['buy_click', 'yeonseo'],
    ['buy_click', 'siwoo'],
    ['buy_click', 'fork']
  ]);
});

test('실제 상품 파일의 결제 단추와 이직 연출 요소를 구분한다', () => {
  const cases = [
    ['yeonseo', 'ys-open-paid'],
    ['siwoo', 'jt-open'],
    ['fork', 'fk-pay']
  ];
  for (const [slug, cls] of cases) {
    const source = fs.readFileSync(
      path.join(__dirname, '..', 'assets', slug, slug + '.js'), 'utf8'
    );
    const tags = [...source.matchAll(/<(button|figure)\b[^>]*\bclass="([^"]*)"[^>]*>/g)]
      .filter(m => m[2].split(/\s+/).includes(cls));
    assert.ok(tags.some(m => m[1] === 'button'), slug);
    if (slug === 'siwoo') {
      assert.ok(tags.some(m => m[1] === 'figure'));
    }
    for (const [, tag, classes] of tags) {
      const b = browser();
      const selectors = classes.split(/\s+/).flatMap(c => [
        '.' + c, tag + '.' + c
      ]);
      b.click(...selectors);
      assert.deepEqual(b.events, tag === 'button' ? [['buy_click', slug]] : []);
    }
  }
});

test('통계 저장 실패는 민감정보 없는 로그와 503을 남기고 성공은 200을 반환한다', async () => {
  const source = fs.readFileSync(
    path.join(__dirname, '..', 'api', '_stats.js'), 'utf8'
  );
  const logs = [];
  const writes = [];
  let fail = true;
  const mod = { exports: {} };
  vm.runInNewContext(source, {
    module: mod,
    console: {
      error(...args) { logs.push(args); }
    },
    require(id) {
      if (id === './_review-products') return {};
      assert.equal(id, './_supabase');
      return {
        readJsonBody: async req => req.body,
        sbFetch: async (url, options) => {
          writes.push({ url, options });
          if (fail) {
            throw new Error('private-device private-ref private-content private-person');
          }
        }
      };
    }
  }, { filename: '_stats.js' });

  async function post(step) {
    const headers = {};
    const res = {
      setHeader(k, v) { headers[k] = v; },
      status(n) { this.code = n; return this; },
      json(body) {
        return { code: this.code, body: JSON.parse(JSON.stringify(body)), headers };
      }
    };
    return mod.exports({
      method: 'POST',
      body: {
        step,
        deviceId: 'private-device',
        ref: 'private-ref',
        content: 'private-content'
      }
    }, res);
  }

  const failed = await post('birth_done');
  assert.equal(failed.code, 503);
  assert.deepEqual(failed.body, { ok: false });
  assert.equal(failed.headers['Cache-Control'], 'no-store');
  assert.deepEqual(logs, [['[stats] funnel_events insert failed']]);
  assert.doesNotMatch(JSON.stringify(logs), /private-|device_id|deviceId/);
  assert.equal(writes.length, 1);
  assert.equal(writes[0].url, '/funnel_events');
  assert.equal(writes[0].options.method, 'POST');
  assert.equal(JSON.parse(writes[0].options.body).step, 'birth_done');

  fail = false;
  const saved = await post('birth_start');
  assert.equal(saved.code, 200);
  assert.deepEqual(saved.body, { ok: true });
  assert.equal(writes.length, 2);
  const invalid = await post('invalid step');
  assert.equal(invalid.code, 400);
  assert.deepEqual(invalid.body, { ok: false });
  assert.equal(writes.length, 2);
  assert.equal(logs.length, 1);
});

test('통계 전송 실패가 손님 화면의 다음 동작을 중단하지 않는다', () => {
  let attempts = 0;
  let continued = false;
  const context = vm.createContext({
    window: { va() { throw new Error('analytics unavailable'); } },
    navigator: {
      sendBeacon() {
        attempts++;
        throw new Error('offline');
      }
    },
    Blob: class {},
    trackRef() { return ''; }
  });
  vm.runInContext(
    section('function trackStep(', 'function trackContentName('),
    context
  );
  assert.doesNotThrow(() => {
    context.trackStep('buy_click', 'fork');
    continued = true;
  });
  assert.equal(attempts, 1);
  assert.equal(continued, true);
});

test('기존 통계 단계 이름만 사용하고 서버 정규식을 통과한다', () => {
  const allowed = new Set([
    'intro_start', 'home_character', 'result_content',
    'birth_start', 'birth_done', 'sticky_buy', 'buy_click',
    'y27_go', 'offer_view', 'landing_view', 'landing_submit'
  ]);
  const steps = [...html.matchAll(/trackStep\('([^']+)'/g)].map(m => m[1]);
  for (const step of steps) {
    assert.match(step, /^[a-z0-9_]{1,40}$/);
    assert.ok(allowed.has(step), step);
  }
  for (const step of ['birth_start', 'birth_done', 'buy_click']) {
    assert.ok(steps.includes(step), step);
  }
  assert.ok(!steps.includes('sticky_buy'));
});

function offerBrowser() {
  const b = browser();
  const watched = new Set();
  let intersect, mutate;
  let buttons = [];
  const screen = {
    querySelectorAll() { return buttons; }
  };
  b.document.documentElement = {};
  b.document.querySelectorAll = () => buttons;
  b.document.querySelector = selector =>
    selector === '.report-page-topbar-title' ? { textContent: '  오늘의 풀이  ' } : null;
  b.context.IntersectionObserver = class {
    constructor(fn) { intersect = fn; }
    observe(g) { watched.add(g); }
    unobserve(g) { watched.delete(g); }
  };
  b.context.MutationObserver = class {
    constructor(fn) { mutate = fn; }
    observe() {}
  };
  vm.runInContext(section(
    '/* 결제 단추가 있는 칸이 실제로 보일 때 화면마다 한 번 기록한다. */',
    "document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;"
  ), b.context);

  function render(gateSelector, buttonSelector, count = 1) {
    for (const button of buttons) button.gate.isConnected = false;
    buttons = [];
    const gates = [];
    for (let i = 0; i < count; i++) {
      const gate = {
        isConnected: true,
        closest(selector) { return selector === '#report-page-root' ? screen : null; },
        querySelector(selector) {
          return selector.split(',').includes(buttonSelector) && buttons.includes(button)
            ? button : null;
        }
      };
      const button = {
        gate,
        matches(selector) { return selector === buttonSelector; },
        closest(selector) {
          return selector.split(',').includes(gateSelector) ? gate : null;
        }
      };
      buttons.push(button);
      gates.push(gate);
    }
    mutate();
    return gates;
  }

  function show(gate, height = 10, visible = true) {
    intersect([{
      target: gate,
      isIntersecting: visible,
      intersectionRect: { height, width: 300 }
    }]);
  }
  return { ...b, watched, render, show, mutate };
}

test('offer_view는 아홉 상품의 결제 칸이 보일 때 화면마다 한 번만 기록한다', () => {
  const b = offerBrowser();
  const cases = [
    ['.reader-offer', '.report-stage-buy', '오늘의 풀이'],
    ['.reader-offer', '.report-stage-buy', '오늘의 풀이'],
    ['.reader-offer', '.report-stage-buy', '오늘의 풀이'],
    ['.story-gate', '.report-stage-buy', '오늘의 풀이'],
    ['.ian-offer', '.report-stage-buy', '오늘의 풀이'],
    ['#ny-offer', '.report-stage-buy', '오늘의 풀이'],
    ['.jt-pay', 'button.jt-open', 'siwoo'],
    ['.ys-pay', 'button.ys-open-paid', 'yeonseo'],
    ['.fk-pay-area', 'button.fk-pay', 'fork']
  ];
  const expected = [];
  for (const [gateSelector, buttonSelector, name] of cases) {
    const [gate] = b.render(gateSelector, buttonSelector);
    assert.ok(b.watched.has(gate), gateSelector);
    b.show(gate, 0, false);
    b.show(gate, 0);
    assert.deepEqual(b.events, expected);
    b.show(gate, 1);
    expected.push(['offer_view', name]);
    b.show(gate, 0, false);
    b.show(gate);
    b.mutate();
    b.show(gate);
    assert.deepEqual(b.events, expected);
  }
});

test('결제 칸이 여러 개여도 같은 화면에서는 한 번만 기록하고 다시 열면 새로 기록한다', () => {
  const b = offerBrowser();
  const [first, second] = b.render('.reader-offer', '.report-stage-buy', 2);
  b.show(second);
  b.show(first);
  assert.equal(b.events.length, 1);
  const [next] = b.render('.reader-offer', '.report-stage-buy');
  b.show(next);
  assert.equal(b.events.length, 2);
});

test('구매한 화면과 이미 닫힌 화면에서는 offer_view를 기록하지 않는다', () => {
  const b = offerBrowser();
  const [old] = b.render('.jt-pay', 'button.jt-open');
  b.render('.jt-pay', 'button.jt-open', 0);
  assert.equal(b.watched.size, 0);
  b.show(old);
  b.mutate();
  assert.deepEqual(b.events, []);
});

test('기존 읽기 화면의 스크롤과 결제 칸 관찰이 겹쳐도 한 번만 기록한다', () => {
  const b = offerBrowser();
  const [gate] = b.render('.reader-offer', '.report-stage-buy');
  b.context.watchOfferGate(gate);
  b.context.watchOfferGate(gate);
  assert.deepEqual(b.events, []);
  b.show(gate);
  b.context.watchOfferGate(gate);
  b.show(gate);
  assert.deepEqual(b.events, [['offer_view', '오늘의 풀이']]);
});

test('결제 단추가 없는 잠금 영역은 관찰하거나 기록하지 않는다', () => {
  const b = offerBrowser();
  const gate = {
    isConnected: true,
    querySelector() { return null; }
  };
  b.context.watchOfferGate(gate);
  assert.equal(b.watched.size, 0);
  b.show(gate);
  assert.deepEqual(b.events, []);
});

test('offer_view 기록 경로는 하나만 남긴다', () => {
  assert.equal((html.match(/trackStep\(\s*['"]offer_view['"]/g) || []).length, 1);
});
