const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('app.js', 'utf8').replaceAll('\r\n', '\n');

// 从应用脚本提取具名函数，浏览器接口由测试桩提供。
function functions(names, context) {
  for (const name of names.split(' ')) {
    const start = source.indexOf('  function ' + name + '(');
    assert.notEqual(start, -1, name);
    const end = source.indexOf('\n  }', start);
    vm.runInNewContext(source.slice(start, end + 4), context);
  }
  return context;
}

test('缓存升级保留其他科目', async () => {
  const events = {}, removed = [];
  const code = fs.readFileSync('sw.js', 'utf8');
  const name = code.match(/CACHE_NAME = '([^']+)'/)[1];
  const old = name.replace(/\d+$/, '0');
  vm.runInNewContext(code, {
    self: { addEventListener: (key, fn) => events[key] = fn, clients: { claim() {} } },
    caches: { keys: async () => [name, old, 'other-pwa-v3'], delete: key => removed.push(key) }
  });
  let done;
  events.activate({ waitUntil: p => done = p });
  await done;
  assert.deepEqual(removed, [old]);
});

test('断网、存档不可读和公开存档均不写入，恢复后只更新本科目', async () => {
  const window = { addEventListener() {} };
  const storage = new Map();
  const writes = [];
  let status = 404, isPublic = false;
  const navigator = { onLine: false };
  const ctx = {
    window, navigator, setInterval() {}, clearTimeout() {},
    localStorage: { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) },
    document: { readyState: 'loading', getElementById: () => null, addEventListener() {} },
    async fetch(url, opts) {
      if (opts.method) writes.push(JSON.parse(opts.body));
      return { status, ok: status === 200, json: async () => ({ id: 'existing', public: isPublic, files: {} }) };
    }
  };
  vm.runInNewContext(fs.readFileSync('cloud_sync.js', 'utf8'), ctx);
  const api = window.SuiteCloudSync;
  const key = 'curry_suite_gh_sync_v1';
  const auth = JSON.stringify({ token: 'mock-only', gistId: 'existing', autoSync: false });
  storage.set(key, auth);
  api.register({ appId: 'test', fileName: 'subject.json', exportPayload: () => ({ total: 7 }) });
  await api.syncSaved();
  navigator.onLine = true;
  await api.syncSaved();
  status = 200;
  isPublic = true;
  await api.syncSaved();
  assert.equal(storage.get(key), auth);
  assert.equal(writes.length, 0);
  isPublic = false;
  await api.syncSaved();
  assert.equal(writes.length, 1);
  assert.deepEqual(Object.keys(writes[0].files), ['subject.json']);
  assert.equal(JSON.parse(writes[0].files['subject.json'].content).total, 7);
  assert.ok(!JSON.stringify(writes).includes('mock-only'));
  assert.equal(storage.get(key), auth);
});
const window = {};
for (const file of fs.readdirSync('.').filter(f => /^(questions.*|dynamic_gen)\.js$/.test(f))) {
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), { window });
}

test('内置题与一万道动态题的选项和答案', () => {
  const bank = window.DS_QUESTIONS;
  const questions = bank ? bank.STATIC_QUESTIONS : Object.values(window).filter(Array.isArray).flat();
  assert.ok(questions.length >= (bank ? 85 : 320));
  assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
  for (let i = 0; i < 10000; i++) {
    questions.push(bank ? bank.generateDynamicQuestion('all') : window.CPP_DYNAMIC_GEN.generate('all', 'all'));
  }
  for (const q of questions) {
    const options = q.options.map(t => String(t).trim());
    assert.ok(Number.isInteger(q.answer) && options[q.answer], q.id);
    assert.ok(options.every(t => t && !t.includes('NaN')), q.id);
    assert.equal(new Set(options).size, options.length, q.id);
  }
});

test('跳过 B 后仍选中 C，拒绝空白答案和重复项', () => {
  const fields = { newQType: 'output', newQAnsText: '', newQOpt0: '10', newQOpt1: '', newQOpt2: '20', newQOpt3: '30', newQCorrect: '2' };
  const ctx = functions('validChoice submitNewQuestion', {
    $: id => ({ value: fields[id] ?? 'example' }), extraBank: [], escHtml: s => s,
    saveExtraBank() {}, updateStatsUI() {}, closeAddModal() {}, switchView() {}, pickNextQuestion() {}, alert() {}
  });
  ctx.submitNewQuestion();
  const q = ctx.extraBank[0];
  assert.equal(q.options[q.answer], '20');
  fields.newQCorrect = '1';
  ctx.submitNewQuestion();
  assert.equal(ctx.extraBank.length, 1);
  assert.ok(!ctx.validChoice({ options: ['1', '1'], answer: 0 }));
  assert.ok(!ctx.validChoice({ options: ['1', '2'], answer: 2 }));
  assert.ok(!ctx.validChoice({ options: ['1', '2'], answer: 1, answerText: '1' }));
});
