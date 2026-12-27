// C / C++ 看代码 & 排错刷题台 · 主逻辑引擎
(function () {
  'use strict';

  const STORAGE_KEY = 'cpp_drill_state_v1';
  const AI_KEY = 'cpp_drill_ai_v1';
  const BANK_KEY = 'cpp_drill_extra_bank_v1';
  const THEME_KEY = 'cpp_drill_theme_v1';
  const FONT_KEY = 'cpp_drill_code_size_v1';

  const CAT_LABELS = {
    all: '全部混刷',
    c_basic: 'C 基础与流程',
    pointer: '指针与函数指针',
    array_struct: '数组与结构体',
    sort_multifile: '排序与多文件',
    c_file_mem: 'C 文件与内存',
    cpp_ref: 'C++ 引用与基础',
    cpp_oop: '类与对象',
    cpp_poly: '继承与多态',
    cpp_template: '模板与泛型',
    cpp_io_exc: '文件流与异常',
    cpp_stl: '常用 STL',
    vs_bug: 'VS 找 Bug 专练'
  };

  const CAT_SHORT = {
    all: '全部',
    c_basic: 'C基础',
    pointer: '指针',
    array_struct: '数组结构体',
    sort_multifile: '排序多文件',
    c_file_mem: 'C文件内存',
    cpp_ref: 'C++引用',
    cpp_oop: '类与对象',
    cpp_poly: '继承多态',
    cpp_template: '模板泛型',
    cpp_io_exc: '文件异常',
    cpp_stl: '常用STL',
    vs_bug: 'VS找Bug'
  };

  const CPP_ONLY_CATS = new Set(['cpp_ref', 'cpp_oop', 'cpp_poly', 'cpp_template', 'cpp_io_exc', 'cpp_stl']);
  const C_PRIMARY_CATS = new Set(['c_basic', 'pointer', 'array_struct', 'sort_multifile', 'c_file_mem']);

  function getQuestionLang(q) {
    if (!q) return 'cpp';
    if (q.lang === 'c' || q.lang === 'cpp') return q.lang;
    if (CPP_ONLY_CATS.has(q.cat)) return 'cpp';
    const fn = String(q.filename || '').toLowerCase();
    const code = String(q.code || '');
    if (fn.endsWith('.cpp') || fn.endsWith('.hpp') || /#include\s*<(?:iostream|vector|string|map|set|queue|stack|algorithm|sstream|fstream|memory|array|functional|stdexcept)>|\bstd::|\bclass\s+\w+|\btemplate\s*</.test(code)) {
      return 'cpp';
    }
    if (fn.endsWith('.c') || C_PRIMARY_CATS.has(q.cat)) return 'c';
    return 'cpp';
  }

  // ==================== 状态管理 ====================
  const defaultState = {
    total: 0,
    right: 0,
    streak: 0,
    byCat: {},
    solvedIds: [],
    wrongIds: [],
    favIds: [],
    notes: {},
    syncLastTime: '尚未同步',
    remoteUrl: './remote_bank_sample.json'
  };

  let state = loadJson(STORAGE_KEY, defaultState);
  let extraBank = loadJson(BANK_KEY, []);
  let aiConfig = loadJson(AI_KEY, {
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    model: 'gemini-3.8-flash',
    apiKey: ''
  });

  // 合并全部内置题库（含 C 完整专区 + C++ 完整专区 + 50 道 VS 找 Bug）
  const builtinBank = []
    .concat(window.CPP_QUESTIONS_C_CORE || [])
    .concat(window.CPP_QUESTIONS_EXTRA_C || [])
    .concat(window.CPP_QUESTIONS_C_LANG_FULL || [])
    .concat(window.CPP_QUESTIONS_MODERN || [])
    .concat(window.CPP_QUESTIONS_VS_BUGS || [])
    .concat(window.CPP_QUESTIONS_EXTRA_CPP || [])
    .concat(window.CPP_QUESTIONS_CPP_LANG_FULL || []);

  // 运行时 UI 状态
  const ui = {
    view: 'practice',
    lang: 'all',
    cat: 'all',
    qtype: 'all',
    diff: 'all',
    mode: 'choice',
    useDynamic: true,
    preferUnseen: true,
    mobileFiltersOpen: false,
    codeFontSize: 13.5,
    drillQueue: null,
    currentQ: null,
    displayOpts: [],
    displayAnswer: 0,
    answered: false,
    lastAnswerRight: false,
    pickedBugLine: null,
    symptomVisible: true,
    recentIds: [],
    history: [],
    historyPos: -1,
    aiAbortCtrl: null,
    reviewListType: 'wrong',
    reviewCat: 'all',
    cheatTag: 'all',
    cheatQuery: '',
    exam: null
  };

  // ==================== 工具函数 ====================
  function $(id) { return document.getElementById(id); }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return JSON.parse(JSON.stringify(fallback));
      return Object.assign(JSON.parse(JSON.stringify(fallback)), JSON.parse(raw));
    } catch {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function saveState(opts) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (e) { alert('进度保存失败，请导出备份并检查浏览器空间'); throw e; }
    if (!(opts && opts.skipSync) && window.SuiteCloudSync) {
      window.SuiteCloudSync.notifyLocalChange();
    }
  }

  function saveExtraBank(opts) {
    try { localStorage.setItem(BANK_KEY, JSON.stringify(extraBank)); }
    catch (e) { alert('进度保存失败，请导出备份并检查浏览器空间'); throw e; }
    if (!(opts && opts.skipSync) && window.SuiteCloudSync) {
      window.SuiteCloudSync.notifyLocalChange();
    }
  }

  function saveAiConfig() {
    try { localStorage.setItem(AI_KEY, JSON.stringify(aiConfig)); } catch {}
  }

  function safeGetStorage(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch {
      return fallback;
    }
  }

  function formatStepHtml(raw) {
    // 仅保留 <code> / <strong> 标签，其余裸尖括号（如 vector<int>、a < b）全部安全转义，避免被浏览器吞掉
    const placeholders = [];
    const protectedStr = String(raw || '').replace(/<\/?(?:code|strong)>/gi, m => {
      const idx = placeholders.push(m.toLowerCase()) - 1;
      return `\u0001TAG${idx}\u0002`;
    });
    const escaped = protectedStr
      .replace(/&(?!lt;|gt;|amp;|quot;|#\d+;)/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return escaped.replace(/\u0001TAG(\d+)\u0002/g, (_, i) => placeholders[Number(i)]);
  }

  function escHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getAllQuestions() {
    return builtinBank.concat(extraBank);
  }

  function findQuestionById(id) {
    return getAllQuestions().find(q => q.id === id) || null;
  }

  function upsertDynamicToExtra(q) {
    if (!q || !q.dynamic) return;
    if (!extraBank.some(item => item.id === q.id)) {
      extraBank.unshift(Object.assign({}, q, { savedFromDynamic: true }));
      saveExtraBank();
      updateMetaCounts();
    }
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ==================== 纯内置 C/C++ 语法高亮（零外部 CDN 依赖） ====================
  const CPP_KEYWORDS = new Set([
    'alignas', 'alignof', 'auto', 'break', 'case', 'catch', 'class', 'const', 'constexpr',
    'const_cast', 'continue', 'default', 'delete', 'do', 'dynamic_cast', 'else', 'enum',
    'explicit', 'extern', 'false', 'final', 'for', 'friend', 'goto', 'if', 'inline', 'mutable',
    'namespace', 'new', 'noexcept', 'nullptr', 'operator', 'override', 'private', 'protected',
    'public', 'reinterpret_cast', 'return', 'sizeof', 'static', 'static_cast', 'struct',
    'switch', 'template', 'this', 'throw', 'true', 'try', 'typedef', 'typename', 'union',
    'using', 'virtual', 'while'
  ]);

  const CPP_TYPES = new Set([
    'void', 'bool', 'char', 'short', 'int', 'long', 'float', 'double', 'signed', 'unsigned',
    'size_t', 'ptrdiff_t', 'string', 'vector', 'map', 'unordered_map', 'set', 'unordered_set',
    'multiset', 'pair', 'stack', 'queue', 'priority_queue', 'deque', 'list', 'array',
    'cout', 'cin', 'cerr', 'endl', 'std', 'FILE', 'NULL', 'EOF', 'SEEK_END', 'SEEK_SET',
    'ifstream', 'ofstream', 'fstream', 'stringstream', 'istringstream', 'ostringstream',
    'ios', 'exception', 'runtime_error', 'out_of_range', 'invalid_argument', 'function',
    'unique_ptr', 'shared_ptr', 'ostream', 'istream'
  ]);

  const TOKEN_RE = /(\/\/.*$|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|^\s*#\s*[a-zA-Z_]+(?:\s*<[^>]+>)?|\b0x[0-9a-fA-F]+[uUlL]*\b|\b\d+(?:\.\d+)?[uUlLfF]*\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/gm;

  function highlightCppLine(rawLine) {
    if (!rawLine) return ' ';
    let out = '';
    let lastIndex = 0;
    TOKEN_RE.lastIndex = 0;
    let m;
    while ((m = TOKEN_RE.exec(rawLine)) !== null) {
      if (m.index > lastIndex) {
        out += escHtml(rawLine.slice(lastIndex, m.index));
      }
      const tok = m[0];
      const trimmed = tok.trimStart();
      if (trimmed.startsWith('//') || trimmed.startsWith('/*')) {
        out += `<span class="tok-cmt">${escHtml(tok)}</span>`;
      } else if (trimmed.startsWith('#')) {
        out += `<span class="tok-prep">${escHtml(tok)}</span>`;
      } else if (tok.startsWith('"') || tok.startsWith("'")) {
        out += `<span class="tok-str">${escHtml(tok)}</span>`;
      } else if (/^\d/.test(tok)) {
        out += `<span class="tok-num">${escHtml(tok)}</span>`;
      } else if (CPP_KEYWORDS.has(tok)) {
        out += `<span class="tok-kw">${escHtml(tok)}</span>`;
      } else if (CPP_TYPES.has(tok)) {
        out += `<span class="tok-type">${escHtml(tok)}</span>`;
      } else {
        const nextChar = rawLine[m.index + tok.length];
        if (nextChar === '(') {
          out += `<span class="tok-fn">${escHtml(tok)}</span>`;
        } else {
          out += escHtml(tok);
        }
      }
      lastIndex = m.index + tok.length;
    }
    if (lastIndex < rawLine.length) {
      out += escHtml(rawLine.slice(lastIndex));
    }
    return out;
  }

  function renderCodeBlock(container, code, opts) {
    const { interactiveBug = false, pickedLine = null, revealBugLines = null, onPickLine = null } = opts || {};
    const lines = String(code || '').replace(/\r\n/g, '\n').split('\n');
    const bugSet = new Set(revealBugLines || []);
    container.innerHTML = '';

    lines.forEach((rawLine, idx) => {
      const lineNo = idx + 1;
      const row = document.createElement('div');
      row.className = 'code-line';
      row.dataset.line = String(lineNo);

      if (interactiveBug && !revealBugLines) {
        row.classList.add('clickable');
      }

      let tagHtml = '';
      if (revealBugLines) {
        if (bugSet.has(lineNo) && pickedLine === lineNo) {
          row.classList.add('bug-hit');
          tagHtml = '<span class="line-tag tag-hit">命中 Bug 行</span>';
        } else if (bugSet.has(lineNo)) {
          row.classList.add('bug-reveal');
          tagHtml = '<span class="line-tag tag-bug">BUG 行</span>';
        } else if (pickedLine === lineNo) {
          row.classList.add('picked');
          tagHtml = '<span class="line-tag tag-pick">你点了这行</span>';
        }
      } else if (pickedLine === lineNo) {
        row.classList.add('picked');
        tagHtml = '<span class="line-tag tag-pick">已标 Bug</span>';
      }

      row.innerHTML = `<span class="line-no">${lineNo}</span><span class="line-code">${highlightCppLine(rawLine)}</span>${tagHtml}`;

      if (interactiveBug && !revealBugLines && typeof onPickLine === 'function') {
        row.addEventListener('click', () => onPickLine(lineNo));
      }
      container.appendChild(row);
    });
  }

  // ==================== 导航与主题 ====================
  function switchView(viewName) {
    ui.view = viewName;
    document.querySelectorAll('.view-panel').forEach(el => {
      el.classList.toggle('active', el.id === `view-${viewName}`);
    });
    document.querySelectorAll('.main-tab, .m-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    if (viewName === 'review') renderReviewList();
    if (viewName === 'cheatsheet') renderCheatsheet();
    if (viewName === 'sync') updateSyncPanel();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $('btnThemeToggle').textContent = theme === 'dark' ? '浅色' : '深色';
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
  }

  function updateNetworkBadge() {
    const el = $('netStatus');
    if (navigator.onLine) {
      el.textContent = '在线 / 离线可用';
      el.classList.remove('offline');
    } else {
      el.textContent = '离线模式';
      el.classList.add('offline');
    }
  }

  // ==================== 统计与薄弱点诊断 ====================
  function updateStatsUI() {
    $('statTotal').textContent = state.total;
    $('statRate').textContent = state.total ? `${Math.round((state.right / state.total) * 100)}%` : '--';
    $('statStreak').textContent = state.streak;
    updateMetaCounts();

    const wrongCount = state.wrongIds.length;
    $('wrongBadge').textContent = wrongCount;
    const mobBadge = $('wrongBadgeMobile');
    mobBadge.textContent = wrongCount;
    mobBadge.classList.toggle('hidden', wrongCount === 0);

    $('revWrongNum').textContent = wrongCount;
    $('revFavNum').textContent = state.favIds.length;
    const customCnt = extraBank.filter(q => q.custom || q.aiGenerated || q.online).length;
    if ($('revCustomNum')) $('revCustomNum').textContent = customCnt;

    updateWeakDiagnosis();
  }

  function updateMetaCounts() {
    const all = getAllQuestions();
    const langScoped = all.filter(q => ui.lang === 'all' || getQuestionLang(q) === ui.lang);
    const cTotal = all.filter(q => getQuestionLang(q) === 'c').length;
    const cppTotal = all.filter(q => getQuestionLang(q) === 'cpp').length;

    $('statBankSize').textContent = `${langScoped.length}+∞`;
    $('bankMetaInfo').textContent = `C ${cTotal} 题 · C++ ${cppTotal} 题 + 动态出题 · 离线可用`;

    // 更新顶部语言切换按钮上的实时题数
    document.querySelectorAll('#langGroup .lang-btn').forEach(btn => {
      const l = btn.dataset.lang;
      if (l === 'all') btn.textContent = `全部 (${all.length})`;
      else if (l === 'c') btn.textContent = `C 语言 (${cTotal})`;
      else if (l === 'cpp') btn.textContent = `C++ (${cppTotal})`;
    });

    // 更新每个专题胶囊的可见性（按当前语言专区过滤）和已刷进度
    const solvedSet = new Set(state.solvedIds || []);
    const countsByCat = { all: { done: 0, total: 0 } };
    langScoped.forEach(q => {
      if (!countsByCat[q.cat]) countsByCat[q.cat] = { done: 0, total: 0 };
      countsByCat[q.cat].total += 1;
      countsByCat.all.total += 1;
      if (solvedSet.has(q.id)) {
        countsByCat[q.cat].done += 1;
        countsByCat.all.done += 1;
      }
    });

    document.querySelectorAll('#unitPills .unit-pill').forEach(btn => {
      const cat = btn.dataset.cat;
      const langCat = btn.dataset.langCat || 'both';
      const visible = (cat === 'all') || (ui.lang === 'all') || (langCat === 'both') || (langCat === ui.lang);
      btn.classList.toggle('hidden', !visible);

      const info = countsByCat[cat] || { done: 0, total: 0 };
      let shortName = CAT_SHORT[cat] || cat;
      if (cat === 'all') shortName = ui.lang === 'c' ? '全部C' : (ui.lang === 'cpp' ? '全部C++' : '全部');
      if (cat === 'vs_bug') shortName = ui.lang === 'c' ? 'C找Bug' : (ui.lang === 'cpp' ? 'C++找Bug' : 'VS找Bug');
      btn.textContent = `${shortName} ${info.done}/${info.total}`;
    });

    updateMobileFilterSummary();
  }

  function updateMobileFilterSummary() {
    const el = $('mobileFilterSummary');
    if (!el) return;
    const tLabel = ui.qtype === 'all' ? '全题型' : (ui.qtype === 'bug' ? '只看Bug' : '猜输出');
    const dLabel = ui.diff === 'all' ? '全难度' : ui.diff;
    const uLabel = ui.preferUnseen ? '优先未刷' : '随机混刷';
    const weak = getWeakestCategory();
    const weakHint = weak ? ` · 弱项:${CAT_SHORT[weak.cat] || weak.cat}` : '';
    el.textContent = `筛选与诊断 · ${tLabel}/${dLabel}/${uLabel}${weakHint}`;
  }

  function applyCodeFontSize(px) {
    const clamped = Math.max(11, Math.min(17, Math.round(px * 2) / 2));
    ui.codeFontSize = clamped;
    document.documentElement.style.setProperty('--code-font-size', `${clamped}px`);
    try { localStorage.setItem(FONT_KEY, String(clamped)); } catch {}
  }

  // 错题/自录题一键连刷队列
  function updateQueueBanner() {
    const banner = $('queueBanner');
    if (!banner) return;
    if (!ui.drillQueue) {
      banner.classList.add('hidden');
      return;
    }
    banner.classList.remove('hidden');
    const q = ui.drillQueue;
    $('queueProgressText').textContent = `${q.label} · 第 ${q.idx + 1} / ${q.ids.length} 题`;
    const canRemoveWrong = q.sourceType === 'wrong' && ui.answered && ui.lastAnswerRight && ui.currentQ && state.wrongIds.includes(ui.currentQ.id);
    $('btnQueueRemoveWrong').classList.toggle('hidden', !canRemoveWrong);
  }

  function exitDrillQueue() {
    ui.drillQueue = null;
    updateQueueBanner();
  }

  function startDrillQueueFromReview(batch) {
    const items = Array.isArray(batch) ? batch : getCurrentReviewItems();
    if (!items.length) {
      alert('当前列表为空，还没有可连刷的题目！');
      return;
    }
    const labelMap = { wrong: '错题清零连刷', fav: '收藏夹连刷', custom: '自录题连刷' };
    ui.drillQueue = {
      sourceType: Array.isArray(batch) ? 'wrong' : ui.reviewListType,
      label: Array.isArray(batch) ? '到期错题' : labelMap[ui.reviewListType] || '专题连刷',
      ids: items.map(q => q.id),
      idx: 0
    };
    switchView('practice');
    loadQuestion(items[0]);
    updateQueueBanner();
  }

  function getWeakestCategory() {
    let worstCat = null;
    let worstRate = 1.01;
    let worstTotal = 0;

    Object.entries(state.byCat || {}).forEach(([cat, info]) => {
      if (!info || info.total < 1) return;
      const rate = info.right / info.total;
      if (rate < worstRate || (rate === worstRate && info.total > worstTotal)) {
        worstRate = rate;
        worstCat = cat;
        worstTotal = info.total;
      }
    });

    if (!worstCat && state.wrongIds.length) {
      const q = findQuestionById(state.wrongIds[0]);
      if (q) return { cat: q.cat, rate: 0, total: 1 };
    }
    return worstCat ? { cat: worstCat, rate: worstRate, total: worstTotal } : null;
  }

  function updateWeakDiagnosis() {
    const weak = getWeakestCategory();
    const el = $('weakSummaryText');
    if (!weak) {
      el.textContent = '刷几道题后，这里会自动标出你最容易翻车的知识点并一键定向强化。';
      return;
    }
    const pct = Math.round(weak.rate * 100);
    const label = CAT_LABELS[weak.cat] || weak.cat;
    el.textContent = `当前最需巩固：【${label}】（已刷 ${weak.total} 题，正确率 ${pct}%）。建议点右侧按钮定向攻克。`;
  }

  // ==================== 选题与刷题渲染 ====================
  function getFilteredPool() {
    return getAllQuestions().filter(q => {
      if (ui.lang !== 'all' && getQuestionLang(q) !== ui.lang) return false;
      if (ui.cat !== 'all' && q.cat !== ui.cat) return false;
      if (ui.qtype !== 'all' && q.type !== ui.qtype) return false;
      if (ui.diff !== 'all' && q.diff !== ui.diff) return false;
      return true;
    });
  }

  function pickNextQuestion(forceQuestion) {
    if (forceQuestion) {
      exitDrillQueue();
      loadQuestion(forceQuestion);
      return;
    }

    // 如果处于错题/收藏/自录题一键连刷模式，按队列顺序推进
    if (ui.drillQueue) {
      ui.drillQueue.idx += 1;
      while (ui.drillQueue.idx < ui.drillQueue.ids.length) {
        const nextQ = findQuestionById(ui.drillQueue.ids[ui.drillQueue.idx]);
        if (nextQ) {
          loadQuestion(nextQ);
          updateQueueBanner();
          return;
        }
        ui.drillQueue.idx += 1;
      }
      const doneLabel = ui.drillQueue.label;
      exitDrillQueue();
      alert(`🎉 ${doneLabel} 全部刷完啦！已自动切回自由刷题模式。`);
    }

    const pool = getFilteredPool();
    const solvedSet = new Set(state.solvedIds || []);
    const unseen = ui.preferUnseen ? pool.filter(q => !solvedSet.has(q.id)) : [];

    // 开启随机新参数，且当前筛选允许看代码猜输出题时，穿插生成动态新参数题
    const canDynamic = ui.useDynamic && ui.qtype !== 'bug' && ui.cat !== 'vs_bug' && window.CPP_DYNAMIC_GEN;
    const dynProb = unseen.length > 0 ? 0.18 : 0.30;
    if (canDynamic && (pool.length === 0 || Math.random() < dynProb)) {
      const dyn = window.CPP_DYNAMIC_GEN.generate(ui.cat, ui.lang);
      if (dyn && (ui.diff === 'all' || dyn.diff === ui.diff)) {
        loadQuestion(dyn);
        return;
      }
    }

    if (!pool.length) {
      $('qPrompt').textContent = '当前筛选条件下暂无题目，可以切回“全部”或“全题型”试试。';
      $('codeBody').innerHTML = '';
      $('optionsArea').innerHTML = '';
      return;
    }

    // 优先抽取未刷过的题，未刷完之前不重复；刷完一轮后避开近期 25 题
    let candidates;
    if (unseen.length > 0) {
      candidates = unseen;
    } else {
      const fresh = pool.filter(q => !ui.recentIds.includes(q.id));
      candidates = fresh.length ? fresh : pool;
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    ui.recentIds.push(chosen.id);
    if (ui.recentIds.length > Math.min(25, Math.floor(pool.length * 0.7))) {
      ui.recentIds.shift();
    }
    loadQuestion(chosen);
  }

  function pickSameCategoryQuestion() {
    const cur = ui.currentQ;
    if (!cur) { pickNextQuestion(); return; }
    exitDrillQueue();
    const targetCat = cur.cat;
    const targetLang = getQuestionLang(cur);
    const all = getAllQuestions().filter(q =>
      q.cat === targetCat &&
      q.id !== cur.id &&
      (targetCat !== 'vs_bug' || ui.lang === 'all' || getQuestionLang(q) === targetLang)
    );
    const solvedSet = new Set(state.solvedIds || []);
    const unseen = ui.preferUnseen ? all.filter(q => !solvedSet.has(q.id)) : [];
    const canDyn = ui.useDynamic && targetCat !== 'vs_bug' && window.CPP_DYNAMIC_GEN;
    if (canDyn && (all.length === 0 || (unseen.length === 0 && Math.random() < 0.35))) {
      const dyn = window.CPP_DYNAMIC_GEN.generate(targetCat, targetLang);
      if (dyn) { loadQuestion(dyn); return; }
    }
    const candidates = unseen.length ? unseen : all;
    if (!candidates.length) { pickNextQuestion(); return; }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    loadQuestion(chosen);
  }

  function goPrevQuestion() {
    if (ui.historyPos <= 0) return;
    ui.historyPos -= 1;
    loadQuestion(ui.history[ui.historyPos], { fromHistory: true });
    updateQueueBanner();
  }

  function goNextOrHistory() {
    if (ui.historyPos >= 0 && ui.historyPos < ui.history.length - 1) {
      ui.historyPos += 1;
      loadQuestion(ui.history[ui.historyPos], { fromHistory: true });
      updateQueueBanner();
      return;
    }
    pickNextQuestion();
  }
  function validChoice(q) {
    if (!Array.isArray(q?.options) || q.options.length < 2 || q.options.length > 4) return false;
    const opts = q.options.map(t => String(t ?? '').trim());
    if (!opts.every(Boolean) || new Set(opts).size !== opts.length ||
        !Number.isInteger(q.answer) || !opts[q.answer]) return false;
    const match = opts.indexOf(String(q.answerText ?? '').trim());
    return match < 0 || match === q.answer;
  }

  function prepareDisplayOptions(q) {
    if (!validChoice(q)) {
      ui.displayOpts = [];
      ui.displayAnswer = -1;
      return;
    }
    const rawOpts = q.options;
    if (q.noShuffle) {
      ui.displayOpts = rawOpts.slice();
      ui.displayAnswer = q.answer;
      return;
    }
    const indexed = rawOpts.map((text, idx) => ({ text, isRight: idx === q.answer }));
    const shuffled = shuffleArray(indexed);
    ui.displayOpts = shuffled.map(item => item.text);
    ui.displayAnswer = shuffled.findIndex(item => item.isRight);
  }

  function loadQuestion(q, opts) {
    if (ui.aiAbortCtrl) {
      try { ui.aiAbortCtrl.abort(); } catch {}
      ui.aiAbortCtrl = null;
      if ($('btnAiCancel')) $('btnAiCancel').classList.add('hidden');
    }
    const fromHistory = opts && opts.fromHistory;
    if (!fromHistory && q) {
      if (ui.historyPos < ui.history.length - 1) {
        ui.history = ui.history.slice(0, ui.historyPos + 1);
      }
      if (!ui.history.length || ui.history[ui.history.length - 1].id !== q.id) {
        ui.history.push(q);
        if (ui.history.length > 50) ui.history.shift();
      }
      ui.historyPos = ui.history.length - 1;
    }
    if ($('btnPrev')) $('btnPrev').disabled = ui.historyPos <= 0;

    ui.currentQ = q;
    ui.answered = false;
    ui.graded = false;
    ui.lastAnswerRight = false;
    ui.pickedBugLine = null;
    ui.symptomVisible = true;
    prepareDisplayOptions(q);

    // 标签
    const qLang = getQuestionLang(q);
    const langTag = $('qLangTag');
    if (langTag) {
      langTag.textContent = qLang === 'c' ? 'C' : 'C++';
      langTag.className = `badge ${qLang === 'c' ? 'badge-lang-c' : 'badge-lang-cpp'}`;
    }
    $('qCatTag').textContent = CAT_LABELS[q.cat] || q.cat;
    $('qSubTag').textContent = q.sub || '综合考点';
    $('qDiffTag').textContent = q.diff || '基础';
    $('qBugTag').classList.toggle('hidden', q.type !== 'bug');
    $('qDynTag').classList.toggle('hidden', !q.dynamic);
    $('qOnlineTag').classList.toggle('hidden', !(q.custom || q.online));

    // 题干
    $('qPrompt').textContent = q.prompt;

    // VS 报错线索
    const hasSymptom = q.type === 'bug' && q.vsSymptom;
    $('vsSymptomBar').classList.toggle('hidden', !hasSymptom);
    if (hasSymptom) {
      $('vsSymptomText').textContent = q.vsSymptom;
      $('vsSymptomText').classList.remove('hidden');
      $('btnToggleSymptom').textContent = '收起线索';
    }

    // 代码块
    $('codeFilename').textContent = q.filename || 'main.cpp';
    $('codeModeTip').textContent = q.type === 'bug'
      ? '👆 点击疑似出错的代码行进行标记'
      : '只读代码 · 手机可左右滑动';
    renderCurrentCode();

    // Bug 选行反馈条
    const pickBar = $('bugPickBar');
    pickBar.classList.toggle('hidden', q.type !== 'bug');
    pickBar.classList.remove('picked-ok');
    $('bugPickStatus').textContent = '👆 第一步：先在上面代码里点出有 Bug 的那一行，再选下面的错误原因与改法';
    $('btnClearPickedLine').classList.add('hidden');

    // 提示 & 解析重置（针对 VS 找 Bug 题自动生成精准区间排查提示，不剧透具体答案）
    $('hintBox').classList.add('hidden');
    let hintText = q.hint;
    if (!hintText && q.type === 'bug') {
      const totalLines = String(q.code || '').replace(/\r\n/g, '\n').split('\n').length;
      if (Array.isArray(q.bugLines) && q.bugLines.length) {
        const minL = Math.max(1, Math.min(...q.bugLines) - 1);
        const maxL = Math.min(totalLines, Math.max(...q.bugLines) + 1);
        hintText = `结合上方 Visual Studio 报错线索，重点排查第 ${minL}～${maxL} 行附近的代码逻辑、内存或编译/链接规则。`;
      } else {
        hintText = '结合上方 Visual Studio 报错线索，逐行检查语法、内存访问和链接声明。';
      }
    }
    $('hintContent').textContent = hintText || '尝试从上到下在草稿板上写出每个变量的值变化。';
    $('solutionBox').classList.add('hidden');
    $('selfJudge').classList.add('hidden');
    $('selfInput').value = '';
    $('aiReplyBox').classList.add('hidden');
    $('aiReplyBox').textContent = '';

    // 个人笔记
    $('noteInput').value = state.notes[q.id] || '';

    // 收藏/错题按钮状态
    syncQuestionActionButtons();

    // 选项或手算区
    renderAnswerInputArea();
  }

  function renderCurrentCode() {
    const q = ui.currentQ;
    if (!q) return;
    renderCodeBlock($('codeBody'), q.code, {
      interactiveBug: q.type === 'bug',
      pickedLine: ui.pickedBugLine,
      revealBugLines: ui.answered && q.type === 'bug' ? (q.bugLines || []) : null,
      onPickLine: (lineNo) => {
        if (ui.answered) return;
        ui.pickedBugLine = (ui.pickedBugLine === lineNo) ? null : lineNo;
        renderCurrentCode();
        const bar = $('bugPickBar');
        if (ui.pickedBugLine) {
          bar.classList.add('picked-ok');
          $('bugPickStatus').textContent = `已标定第 ${ui.pickedBugLine} 行！现在选择下方对应的错误原因与改法：`;
          $('btnClearPickedLine').classList.remove('hidden');
        } else {
          bar.classList.remove('picked-ok');
          $('bugPickStatus').textContent = '👆 第一步：先在上面代码里点出有 Bug 的那一行，再选下面的错误原因与改法';
          $('btnClearPickedLine').classList.add('hidden');
        }
      }
    });
  }

  function renderAnswerInputArea() {
    const q = ui.currentQ;
    if (!q) return;
    const isSelf = ui.mode === 'self' || q.type === 'card' || !ui.displayOpts || ui.displayOpts.length < 2;
    $('optionsArea').classList.toggle('hidden', isSelf);
    $('selfArea').classList.toggle('hidden', !isSelf);

    if (!isSelf) {
      const wrap = $('optionsArea');
      wrap.innerHTML = '';
      const keys = ['A', 'B', 'C', 'D'];
      const isMono = q.type === 'output' && ui.displayOpts.every(o => o.length <= 24);
      ui.displayOpts.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.dataset.idx = String(idx);
        btn.innerHTML = `<span class="option-key">${keys[idx] || idx + 1}</span><span class="option-text ${isMono ? 'mono-opt' : ''}">${escHtml(optText)}</span>`;
        btn.addEventListener('click', () => handleChoiceSelect(idx));
        wrap.appendChild(btn);
      });
    }
  }

  function syncQuestionActionButtons() {
    const q = ui.currentQ;
    if (!q) return;
    const isWrong = state.wrongIds.includes(q.id);
    const isFav = state.favIds.includes(q.id);
    $('btnToggleWrong').textContent = isWrong ? '✓ 已在错题本' : '+ 错题本';
    $('btnToggleWrong').classList.toggle('active', isWrong);
    $('btnFav').textContent = isFav ? '★ 已收藏' : '☆ 收藏';
    $('btnFav').classList.toggle('active', isFav);
  }

  function dueIds() {
    const plans = state.reviews || {};
    const due = id => plans[id]?.due || 0;
    return state.wrongIds.filter(id => due(id) <= Date.now() && findQuestionById(id))
      .sort((a, b) => due(a) - due(b));
  }

  function updateDueCount() {
    const btn = $('btnDue');
    if (!btn) return;
    const count = dueIds().length;
    btn.textContent = '复习到期错题（' + count + '）';
    btn.disabled = !count;
  }

  function planReview(id, correct) {
    const plans = state.reviews ||= {};
    const gaps = [10, 1440, 4320, 10080, 21600, 43200];
    const level = correct ? Math.min((plans[id]?.level || 0) + 1, gaps.length - 1) : 0;
    const at = Date.now();
    plans[id] = { level, at, due: at + gaps[level] * 60000 };
  }

  function recordResult(q, isCorrect) {
    state.streakAt = Date.now();
    if (!isCorrect || state.wrongIds.includes(q.id)) planReview(q.id, isCorrect);
    ui.lastAnswerRight = !!isCorrect;
    state.total += 1;
    if (!Array.isArray(state.solvedIds)) state.solvedIds = [];
    if (!q.dynamic && !state.solvedIds.includes(q.id)) {
      state.solvedIds.push(q.id);
    }
    if (isCorrect) {
      state.right += 1;
      state.streak += 1;
    } else {
      state.streak = 0;
      upsertDynamicToExtra(q);
      if (!state.wrongIds.includes(q.id)) {
        state.wrongIds.unshift(q.id);
      }
    }
    if (!state.byCat[q.cat]) state.byCat[q.cat] = { right: 0, total: 0 };
    state.byCat[q.cat].total += 1;
    if (isCorrect) state.byCat[q.cat].right += 1;
    saveState();
    updateStatsUI();
    syncQuestionActionButtons();
    updateQueueBanner();
  }

  function handleChoiceSelect(selectedIdx) {
    if (ui.answered || !ui.currentQ) return;
    ui.answered = true;
    const q = ui.currentQ;
    ui.graded = true;
    const isCorrect = selectedIdx === ui.displayAnswer;

    // 选项上色
    document.querySelectorAll('#optionsArea .option-btn').forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === ui.displayAnswer) btn.classList.add('correct');
      else if (idx === selectedIdx) btn.classList.add('wrong');
    });

    // 刷新代码行（展示真实 Bug 行）
    if (q.type === 'bug') {
      renderCurrentCode();
    }

    let bannerText = isCorrect ? '✓ 回答正确！' : '✕ 这题翻车了（已自动加入错题本）';
    if (q.type === 'bug' && q.bugLines && q.bugLines.length) {
      const hitLine = ui.pickedBugLine && q.bugLines.includes(ui.pickedBugLine);
      if (isCorrect && hitLine) {
        bannerText = `🎯 回答正确 + 精准揪出第 ${ui.pickedBugLine} 行 Bug！`;
      } else if (isCorrect && ui.pickedBugLine && !hitLine) {
        bannerText = `✓ 原因选对了！注意核心 Bug 在第 ${q.bugLines.join('、')} 行（已标红）`;
      } else if (!isCorrect && hitLine) {
        bannerText = `✕ 行号找对了（第 ${ui.pickedBugLine} 行），但原因选错了（已入错题本）`;
      } else if (!isCorrect) {
        bannerText = `✕ 翻车了！核心 Bug 在第 ${q.bugLines.join('、')} 行（已入错题本）`;
      }
    }

    recordResult(q, isCorrect);
    showSolutionPanel(q, isCorrect ? 'ok' : 'bad', bannerText, false);
  }

  function showSolutionPanel(q, bannerType, bannerText, showSelfJudge) {
    const banner = $('resultBanner');
    banner.className = `result-banner ${bannerType}`;
    banner.textContent = bannerText;

    $('stdAnswerLabel').textContent = q.type === 'bug' ? 'Bug 定位与结论' : '正确运行输出 / 结论';
    $('answerCode').textContent = q.answerText || ui.displayOpts[ui.displayAnswer] || '';

    // 修复对比 Diff
    const diffBox = $('fixDiffBox');
    if (q.fixDiff && (q.fixDiff.before || q.fixDiff.after)) {
      diffBox.classList.remove('hidden');
      const beforeLines = String(q.fixDiff.before || '').split('\n').map(l => `<div class="diff-row diff-del">- ${escHtml(l)}</div>`).join('');
      const afterLines = String(q.fixDiff.after || '').split('\n').map(l => `<div class="diff-row diff-add">+ ${escHtml(l)}</div>`).join('');
      $('fixDiffContent').innerHTML = beforeLines + afterLines;
    } else {
      diffBox.classList.add('hidden');
    }

    // 内存与变量追踪表
    const traceBox = $('traceBox');
    if (Array.isArray(q.trace) && q.trace.length) {
      traceBox.classList.remove('hidden');
      const rows = q.trace.map(t => `<tr><td><code>${escHtml(t.step)}</code></td><td>${escHtml(t.state)}</td></tr>`).join('');
      $('traceTableWrap').innerHTML = `<table class="trace-table"><thead><tr><th>执行步骤</th><th>内存 / 变量状态</th></tr></thead><tbody>${rows}</tbody></table>`;
    } else {
      traceBox.classList.add('hidden');
    }

    // 分步拆解（自动保护 <int> 等尖括号不被 HTML 吞掉）
    const stepsEl = $('stepsList');
    const steps = Array.isArray(q.steps) && q.steps.length ? q.steps : ['结合上方代码和标准答案核对每一步状态变化。'];
    stepsEl.innerHTML = steps.map(s => `<li>${formatStepHtml(s)}</li>`).join('');

    $('pitfallText').textContent = q.pitfall || '写完代码记得用 VS 单步调试（F10/F11）观察变量值。';
    $('selfJudge').classList.toggle('hidden', !showSelfJudge);
    if ($('btnSameCatNext')) {
      $('btnSameCatNext').textContent = `🎯 再来一道【${CAT_LABELS[q.cat] || q.cat}】`;
    }
    $('solutionBox').classList.remove('hidden');
    updateQueueBanner();
    try {
      banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch {}
  }

  // ==================== 指针草稿板（Retina + 触控 + 撤销 + 格子） ====================
  const scratch = {
    canvas: null,
    ctx: null,
    drawing: false,
    tool: 'pen',
    color: '#1e293b',
    history: [],
    initialized: false
  };

  function initScratchpad() {
    scratch.canvas = $('scratchCanvas');
    scratch.ctx = scratch.canvas.getContext('2d');
    const c = scratch.canvas;

    function resizeCanvas(preserve) {
      const wrap = c.parentElement;
      if (!wrap || wrap.clientWidth === 0) return;
      const prevData = preserve && scratch.initialized ? c.toDataURL() : null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.floor(wrap.clientWidth * dpr);
      c.height = Math.floor(wrap.clientHeight * dpr);
      scratch.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scratch.ctx.lineCap = 'round';
      scratch.ctx.lineJoin = 'round';
      scratch.initialized = true;
      if (prevData) {
        const img = new Image();
        img.onload = () => scratch.ctx.drawImage(img, 0, 0, wrap.clientWidth, wrap.clientHeight);
        img.src = prevData;
      }
    }

    function getPos(e) {
      const rect = c.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function pushHistory() {
      try {
        scratch.history.push(c.toDataURL());
        if (scratch.history.length > 20) scratch.history.shift();
      } catch {}
    }

    c.addEventListener('pointerdown', e => {
      if (!scratch.initialized) resizeCanvas(false);
      pushHistory();
      scratch.drawing = true;
      c.setPointerCapture(e.pointerId);
      const p = getPos(e);
      scratch.ctx.beginPath();
      scratch.ctx.moveTo(p.x, p.y);
      if (scratch.tool === 'eraser') {
        scratch.ctx.globalCompositeOperation = 'destination-out';
        scratch.ctx.lineWidth = 18;
      } else {
        scratch.ctx.globalCompositeOperation = 'source-over';
        scratch.ctx.strokeStyle = scratch.color;
        scratch.ctx.lineWidth = 2.4;
      }
    });

    c.addEventListener('pointermove', e => {
      if (!scratch.drawing) return;
      const p = getPos(e);
      scratch.ctx.lineTo(p.x, p.y);
      scratch.ctx.stroke();
    });

    function endDraw() {
      if (!scratch.drawing) return;
      scratch.drawing = false;
      scratch.ctx.closePath();
      scratch.ctx.globalCompositeOperation = 'source-over';
    }
    c.addEventListener('pointerup', endDraw);
    c.addEventListener('pointercancel', endDraw);

    window.addEventListener('resize', () => {
      if (!$('scratchCard').classList.contains('hidden')) resizeCanvas(true);
    });

    scratch.resize = () => resizeCanvas(true);
    scratch.clear = () => {
      pushHistory();
      scratch.ctx.save();
      scratch.ctx.setTransform(1, 0, 0, 1, 0, 0);
      scratch.ctx.clearRect(0, 0, c.width, c.height);
      scratch.ctx.restore();
    };
    scratch.undo = () => {
      if (!scratch.history.length) return;
      const prev = scratch.history.pop();
      const wrap = c.parentElement;
      const img = new Image();
      img.onload = () => {
        scratch.ctx.save();
        scratch.ctx.setTransform(1, 0, 0, 1, 0, 0);
        scratch.ctx.clearRect(0, 0, c.width, c.height);
        scratch.ctx.restore();
        scratch.ctx.drawImage(img, 0, 0, wrap.clientWidth, wrap.clientHeight);
      };
      img.src = prev;
    };
  }

  // ==================== 限时模考 ====================
  function startExam() {
    const cat = $('examCategory').value;
    const count = parseInt($('examCount').value, 10) || 10;
    const minutes = count <= 5 ? 8 : (count <= 10 ? 15 : 25);

    let pool = getAllQuestions().filter(q => {
      if (!validChoice(q)) return false;
      if (cat === 'all') return true;
      if (cat === 'lang_c') return getQuestionLang(q) === 'c';
      if (cat === 'lang_cpp') return getQuestionLang(q) === 'cpp';
      return q.cat === cat;
    });
    pool = shuffleArray(pool);

    const chosen = [];
    for (let i = 0; i < count; i++) {
      if (i < pool.length) {
        chosen.push(pool[i]);
      } else if (window.CPP_DYNAMIC_GEN && cat !== 'vs_bug') {
        const dCat = (cat === 'lang_c' || cat === 'lang_cpp') ? 'all' : cat;
        const dLang = cat === 'lang_c' ? 'c' : (cat === 'lang_cpp' ? 'cpp' : 'all');
        const dyn = window.CPP_DYNAMIC_GEN.generate(dCat, dLang);
        if (dyn) chosen.push(dyn);
      }
    }

    if (!chosen.length) {
      alert('当前范围没有足够题目！');
      return;
    }

    const items = chosen.map(q => {
      const indexed = (q.options || []).map((t, idx) => ({ t, ok: idx === q.answer }));
      const arranged = q.noShuffle ? indexed : shuffleArray(indexed);
      return {
        q,
        opts: arranged.map(x => x.t),
        ans: arranged.findIndex(x => x.ok),
        picked: null
      };
    });

    if (ui.exam && ui.exam.timerId) clearInterval(ui.exam.timerId);
    ui.exam = {
      items,
      index: 0,
      remainSec: minutes * 60,
      timerId: null
    };

    $('examSetupCard').classList.add('hidden');
    $('examResultCard').classList.add('hidden');
    $('examRunningCard').classList.remove('hidden');

    renderExamQuestion();
    updateExamTimerText();
    ui.exam.timerId = setInterval(() => {
      ui.exam.remainSec -= 1;
      updateExamTimerText();
      if (ui.exam.remainSec <= 0) submitExam();
    }, 1000);
  }

  function updateExamTimerText() {
    const s = Math.max(0, ui.exam.remainSec);
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    $('examTimer').textContent = `${mm}:${ss}`;
  }

  function renderExamQuestion() {
    const ex = ui.exam;
    const item = ex.items[ex.index];
    const q = item.q;

    $('examProgressText').textContent = `第 ${ex.index + 1} / ${ex.items.length} 题 · ${CAT_LABELS[q.cat] || q.cat}`;
    $('examPrompt').textContent = q.prompt;
    $('examFilename').textContent = q.filename || 'main.cpp';
    $('examCodeTip').textContent = q.type === 'bug' ? 'VS 找 Bug 题' : '看代码猜输出';

    const symBar = $('examSymptomBar');
    if (q.type === 'bug' && q.vsSymptom) {
      symBar.classList.remove('hidden');
      $('examSymptomText').textContent = q.vsSymptom;
    } else {
      symBar.classList.add('hidden');
    }

    renderCodeBlock($('examCodeBody'), q.code, { interactiveBug: false });

    const optBox = $('examOptions');
    optBox.innerHTML = '';
    const keys = ['A', 'B', 'C', 'D'];
    item.opts.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      if (item.picked === idx) {
        btn.style.borderColor = 'var(--primary)';
        btn.style.background = 'var(--primary-soft)';
      }
      btn.innerHTML = `<span class="option-key">${keys[idx]}</span><span class="option-text">${escHtml(optText)}</span>`;
      btn.addEventListener('click', () => {
        item.picked = idx;
        renderExamQuestion();
      });
      optBox.appendChild(btn);
    });

    const dots = $('examDots');
    dots.innerHTML = '';
    ex.items.forEach((it, idx) => {
      const d = document.createElement('button');
      d.className = 'exam-dot';
      if (idx === ex.index) d.classList.add('current');
      else if (it.picked !== null) d.classList.add('done');
      d.textContent = String(idx + 1);
      d.addEventListener('click', () => {
        ex.index = idx;
        renderExamQuestion();
      });
      dots.appendChild(d);
    });

    $('btnExamPrev').disabled = ex.index === 0;
    $('btnExamNext').textContent = ex.index === ex.items.length - 1 ? '交卷评分' : '下一题';
  }

  function submitExam() {
    if (!ui.exam) return;
    if (ui.exam.timerId) clearInterval(ui.exam.timerId);
    const items = ui.exam.items;
    ui.exam = null;
    let rightCnt = 0;

    const breakdownHtml = items.map((it, idx) => {
      const ok = it.picked === it.ans;
      if (ok) rightCnt += 1;
      recordResult(it.q, ok);
      const userChoice = it.picked === null ? '未作答' : it.opts[it.picked];
      const rightChoice = it.opts[it.ans];
      return `<div class="breakdown-item">
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <strong>第 ${idx + 1} 题 · ${escHtml(it.q.sub || CAT_LABELS[it.q.cat])}</strong>
          <span class="badge ${ok ? 'badge-primary' : 'badge-bug'}">${ok ? '✓ 正确' : '✕ 错误（已收错题本）'}</span>
        </div>
        <div style="font-size:13.5px;margin-bottom:4px;">你的选择：${escHtml(userChoice)}</div>
        ${ok ? '' : `<div style="font-size:13.5px;color:var(--success);margin-bottom:4px;">正确答案：${escHtml(rightChoice)}</div>`}
        <div style="font-size:12.5px;color:var(--muted);">避坑：${escHtml(it.q.pitfall || '')}</div>
      </div>`;
    }).join('');

    const score = Math.round((rightCnt / items.length) * 100);
    $('examScoreNum').textContent = String(score);
    $('examScoreTitle').textContent = score >= 85 ? '稳扎稳打，状态很棒！' : (score >= 60 ? '基础过关，把错题顺手清掉！' : '错题已收进错题本，针对薄弱点刷两轮就起来了！');
    $('examScoreSub').textContent = `共 ${items.length} 题，答对 ${rightCnt} 题，答错 ${items.length - rightCnt} 题。`;
    $('examBreakdown').innerHTML = breakdownHtml;

    $('examRunningCard').classList.add('hidden');
    $('examResultCard').classList.remove('hidden');
  }

  // ==================== 错题、收藏与我的自录题 ====================
  function matchReviewFilter(q) {
    if (!q) return false;
    if (ui.reviewCat === 'all') return true;
    if (ui.reviewCat === 'lang_c') return getQuestionLang(q) === 'c';
    if (ui.reviewCat === 'lang_cpp') return getQuestionLang(q) === 'cpp';
    return q.cat === ui.reviewCat;
  }

  function getCurrentReviewItems() {
    if (ui.reviewListType === 'custom') {
      return extraBank.filter(q => (q.custom || q.aiGenerated || q.online) && matchReviewFilter(q));
    }
    const ids = ui.reviewListType === 'wrong' ? state.wrongIds : state.favIds;
    return ids
      .map(id => findQuestionById(id))
      .filter(matchReviewFilter);
  }

  function renderReviewList() {
    updateDueCount();
    const listEl = $('reviewList');
    const items = getCurrentReviewItems();

    if (!items.length) {
      const emptyMsg = ui.reviewListType === 'wrong'
        ? '目前没有错题记录，去刷题区练几道吧！'
        : (ui.reviewListType === 'fav'
          ? '还没有收藏题目，刷到经典好题可点“☆ 收藏”。'
          : '还没有自己录入或批量导入的题目，点顶部「+ 录新题」随时实时添加！');
      listEl.innerHTML = `<div class="card" style="padding:24px;grid-column:1/-1;text-align:center;color:var(--muted);">${emptyMsg}</div>`;
      return;
    }

    listEl.innerHTML = '';
    items.forEach(q => {
      const card = document.createElement('div');
      card.className = 'card review-item';
      const note = state.notes[q.id] ? `<div style="font-size:12.5px;color:var(--primary);">笔记：${escHtml(state.notes[q.id])}</div>` : '';
      const delLabel = ui.reviewListType === 'custom' ? '删除自录题' : '移出列表';
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;align-items:center;">
          <span class="badge badge-primary">${escHtml(CAT_LABELS[q.cat] || q.cat)}</span>
          <span class="badge ${q.type === 'bug' ? 'badge-bug' : 'badge-soft'}">${q.type === 'bug' ? 'VS 找 Bug' : escHtml(q.sub || '看代码')}</span>
        </div>
        <div style="font-weight:600;font-size:14px;">${escHtml(q.prompt)}</div>
        <pre class="review-code-preview">${escHtml(q.code)}</pre>
        <div style="font-size:13px;"><strong>答案：</strong>${escHtml(q.answerText || (q.options && q.options[q.answer]) || '')}</div>
        ${note}
        <div class="btn-row">
          <button class="btn btn-primary" data-act="drill">立即重刷</button>
          <button class="btn btn-ghost" data-act="remove">${delLabel}</button>
        </div>
      `;
      card.querySelector('[data-act="drill"]').addEventListener('click', () => {
        switchView('practice');
        pickNextQuestion(q);
      });
      card.querySelector('[data-act="remove"]').addEventListener('click', () => {
        if (ui.reviewListType === 'custom') {
          if (!confirm('确定彻底删除这道自录/导入题吗？')) return;
          extraBank = extraBank.filter(x => x.id !== q.id);
          saveExtraBank();
        } else {
          const arr = ui.reviewListType === 'wrong' ? state.wrongIds : state.favIds;
          const pos = arr.indexOf(q.id);
          if (pos >= 0) arr.splice(pos, 1);
          saveState();
        }
        updateStatsUI();
        renderReviewList();
      });
      listEl.appendChild(card);
    });
  }

  function exportReviewMarkdown() {
    let items = [];
    if (ui.reviewListType === 'custom') {
      items = extraBank.filter(q => q.custom || q.aiGenerated || q.online);
    } else {
      const ids = ui.reviewListType === 'wrong' ? state.wrongIds : state.favIds;
      items = ids.map(findQuestionById).filter(Boolean);
    }
    if (!items.length) {
      alert('当前列表为空，无可导出内容。');
      return;
    }
    const title = ui.reviewListType === 'wrong' ? 'C与CPP错题复习讲义' : (ui.reviewListType === 'fav' ? 'C与CPP收藏好题集' : 'C与CPP我的自录题集');
    const lines = [`# ${title}`, '', `导出时间：${new Date().toLocaleString()}`, `共 ${items.length} 题`, ''];
    items.forEach((q, idx) => {
      lines.push(`## ${idx + 1}. [${CAT_LABELS[q.cat] || q.cat}] ${q.sub || ''}`);
      lines.push(q.prompt);
      lines.push('');
      lines.push('```cpp');
      lines.push(q.code);
      lines.push('```');
      if (q.type === 'bug' && q.bugLines) {
        lines.push(`- **Bug 行号**：第 ${q.bugLines.join('、')} 行`);
      }
      lines.push(`- **标准答案**：${q.answerText || (q.options && q.options[q.answer]) || ''}`);
      if (q.fixDiff) {
        lines.push('- **修复前后对比**：');
        lines.push('```diff');
        String(q.fixDiff.before || '').split('\n').forEach(l => lines.push(`- ${l}`));
        String(q.fixDiff.after || '').split('\n').forEach(l => lines.push(`+ ${l}`));
        lines.push('```');
      }
      lines.push(`- **VS 避坑**：${q.pitfall || ''}`);
      if (state.notes[q.id]) lines.push(`- **个人笔记**：${state.notes[q.id]}`);
      lines.push('');
    });

    downloadText(`${title}_${Date.now()}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
  }

  function downloadText(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // ==================== 口袋速查手册 ====================
  function renderCheatsheet() {
    const grid = $('cheatGrid');
    const q = ui.cheatQuery.trim().toLowerCase();
    const list = (window.CPP_CHEATSHEET || []).filter(sec => {
      if (ui.cheatTag !== 'all' && sec.tag !== ui.cheatTag) return false;
      if (!q) return true;
      const hay = (sec.title + ' ' + sec.items.map(i => `${i.title} ${i.desc} ${i.code}`).join(' ')).toLowerCase();
      return hay.includes(q);
    });

    if (!list.length) {
      grid.innerHTML = '<div class="card" style="padding:22px;color:var(--muted);">没有搜到匹配的速查条目，换个关键词试试（比如 LNK2005、vector、const）。</div>';
      return;
    }

    grid.innerHTML = '';
    list.forEach(sec => {
      const card = document.createElement('div');
      card.className = 'card cheat-card';
      const filteredItems = !q
        ? sec.items
        : sec.items.filter(i => `${sec.title} ${i.title} ${i.desc} ${i.code}`.toLowerCase().includes(q));
      const itemsToShow = filteredItems.length ? filteredItems : sec.items;

      let html = `<div class="cheat-card-head"><h3>${escHtml(sec.title)}</h3><span class="badge badge-primary">${escHtml(sec.badge || '速查')}</span></div>`;
      itemsToShow.forEach((it, idx) => {
        html += `<div class="cheat-item">
          <div class="cheat-item-title">
            <span>${escHtml(it.title)}</span>
            <button class="action-chip" data-copy-idx="${idx}" type="button">复制</button>
          </div>
          <div class="cheat-item-desc">${escHtml(it.desc)}</div>
          <pre class="cheat-code">${escHtml(it.code)}</pre>
        </div>`;
      });
      card.innerHTML = html;
      card.querySelectorAll('[data-copy-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = itemsToShow[parseInt(btn.dataset.copyIdx, 10)];
          copyToClipboard(item.code, btn);
        });
      });
      grid.appendChild(card);
    });
  }

  function copyToClipboard(text, btn) {
    const done = () => {
      const orig = btn.textContent;
      btn.textContent = '已复制 ✓';
      setTimeout(() => { btn.textContent = orig; }, 1200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch {}
    ta.remove();
    cb();
  }

  // ==================== 联网同步 & AI 接口 ====================
  function updateSyncPanel() {
    $('syncBuiltinCount').textContent = `${builtinBank.length} 题`;
    $('syncTotal').textContent = `${getAllQuestions().length} 题`;
    $('syncLastTime').textContent = state.syncLastTime || '尚未同步';
    $('remoteBankUrl').value = state.remoteUrl || './remote_bank_sample.json';
    $('aiBaseUrl').value = aiConfig.baseUrl || '';
    $('aiModel').value = aiConfig.model || '';
    $('aiApiKey').value = aiConfig.apiKey || '';
  }

  async function pullRemoteBank() {
    const url = $('remoteBankUrl').value.trim() || './remote_bank_sample.json';
    state.remoteUrl = url;
    saveState();
    $('syncLog').textContent = '正在拉取题库...';
    try {
      const resp = await fetch(url, { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      const arr = Array.isArray(data) ? data : (data.questions || []);
      let added = 0;
      const existIds = new Set(getAllQuestions().map(q => q.id));
      arr.forEach(item => {
        if (item && item.id && item.code && validChoice(item) && !existIds.has(item.id)) {
          extraBank.unshift(Object.assign({ online: true }, item));
          existIds.add(item.id);
          added++;
        }
      });
      saveExtraBank();
      state.syncLastTime = new Date().toLocaleString();
      saveState();
      updateStatsUI();
      updateSyncPanel();
      $('syncLog').textContent = `同步完成！新增 ${added} 题（已自动跳过重复题）。`;
    } catch (err) {
      $('syncLog').textContent = `同步失败：${err.message}（若直接双击 file:// 打开，请用启动脚本或部署到网页后拉取）。`;
    }
  }

  // 带超时和可手动取消的 fetch，彻底解决“问 AI 一直加载卡死”
  async function fetchWithTimeout(url, options, timeoutMs, externalSignal) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort('TIMEOUT'), timeoutMs);
    const onExtAbort = () => ctrl.abort('USER_CANCEL');
    if (externalSignal) {
      if (externalSignal.aborted) { clearTimeout(timer); ctrl.abort('USER_CANCEL'); }
      else externalSignal.addEventListener('abort', onExtAbort, { once: true });
    }
    try {
      return await fetch(url, Object.assign({}, options || {}, { signal: ctrl.signal }));
    } catch (err) {
      if (ctrl.signal.aborted) {
        if (ctrl.signal.reason === 'USER_CANCEL') {
          const e = new Error('已取消本次 AI 请求。');
          e.cancelled = true;
          throw e;
        }
        throw new Error(`请求超时（超过 ${Math.round(timeoutMs / 1000)} 秒未响应），请检查网络或代理节点后重试。`);
      }
      throw err;
    } finally {
      clearTimeout(timer);
      if (externalSignal) externalSignal.removeEventListener('abort', onExtAbort);
    }
  }

  // 把 AI 返回的 Markdown / 代码块 / 残留 LaTeX 美化成干净 HTML，彻底消除“乱码感”
  function renderAiReplyHtml(rawText) {
    let text = String(rawText || '').replace(/\r\n/g, '\n').trim();
    if (!text) return '<p>AI 未返回内容，请重试。</p>';

    // 先抽取围栏代码块 ```...```
    const codeBlocks = [];
    text = text.replace(/```[a-zA-Z0-9_+#-]*\n([\s\S]*?)```/g, (_, code) => {
      const idx = codeBlocks.push(code.replace(/\n$/, '')) - 1;
      return `\n@@CODEBLOCK_${idx}@@\n`;
    });

    function formatInline(str) {
      // 去掉常见 LaTeX 符号（如 $2^{32}-1$、\times、\le、\ge、\neq）防止出现乱码
      let s = str
        .replace(/\$\$([^$]+)\$\$/g, '$1')
        .replace(/\$([^$\n]{1,80})\$/g, '$1')
        .replace(/\\times/g, '×')
        .replace(/\\div/g, '÷')
        .replace(/\\le(?:q)?\b/g, '≤')
        .replace(/\\ge(?:q)?\b/g, '≥')
        .replace(/\\ne(?:q)?\b/g, '≠')
        .replace(/\\rightarrow|\\to\b/g, '→')
        .replace(/\^\{([^}]+)\}/g, '^$1');

      // 保护行内 `code`
      const inlineCodes = [];
      s = s.replace(/`([^`\n]+)`/g, (_, c) => {
        const idx = inlineCodes.push(c) - 1;
        return `\u0001IC${idx}\u0002`;
      });

      s = escHtml(s);
      s = s.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
      s = s.replace(/\*([^*\n]+?)\*/g, '<em>$1</em>');
      s = s.replace(/\u0001IC(\d+)\u0002/g, (_, i) => `<code>${escHtml(inlineCodes[Number(i)])}</code>`);
      return s;
    }

    const lines = text.split('\n');
    const htmlParts = [];
    let inUl = false;
    let inOl = false;

    function closeLists() {
      if (inUl) { htmlParts.push('</ul>'); inUl = false; }
      if (inOl) { htmlParts.push('</ol>'); inOl = false; }
    }

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) {
        closeLists();
        return;
      }
      const cbMatch = trimmed.match(/^@@CODEBLOCK_(\d+)@@$/);
      if (cbMatch) {
        closeLists();
        const rawCode = codeBlocks[Number(cbMatch[1])] || '';
        const highlighted = rawCode.split('\n').map(l => highlightCppLine(l)).join('\n');
        htmlParts.push(`<pre class="ai-code-block">${highlighted}</pre>`);
        return;
      }
      const hMatch = trimmed.match(/^#{1,6}\s+(.+)$/);
      if (hMatch) {
        closeLists();
        htmlParts.push(`<h4>${formatInline(hMatch[1])}</h4>`);
        return;
      }
      const ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
      if (ulMatch) {
        if (inOl) { htmlParts.push('</ol>'); inOl = false; }
        if (!inUl) { htmlParts.push('<ul>'); inUl = true; }
        htmlParts.push(`<li>${formatInline(ulMatch[1])}</li>`);
        return;
      }
      const olMatch = trimmed.match(/^\d+[.)、]\s+(.+)$/);
      if (olMatch) {
        if (inUl) { htmlParts.push('</ul>'); inUl = false; }
        if (!inOl) { htmlParts.push('<ol>'); inOl = true; }
        htmlParts.push(`<li>${formatInline(olMatch[1])}</li>`);
        return;
      }
      closeLists();
      htmlParts.push(`<p>${formatInline(trimmed)}</p>`);
    });
    closeLists();
    return htmlParts.join('');
  }

  // 按版本号与免费层可用优先级排序候选 Gemini 文本模型
  function rankGeminiModel(name) {
    const n = String(name || '').toLowerCase();
    let score = 0;
    if (n.includes('flash-lite')) score += 400;
    else if (n.includes('flash')) score += 380;
    else if (n.includes('hydrogen') || n.includes('helium')) score += 350;
    else if (n.includes('pro')) score += 150;
    else score += 100;

    if (!/preview|exp|latest|thinking/.test(n)) score += 60;
    if (/exp|latest/.test(n)) score -= 50;

    const ver = n.match(/gemini-(\d+)(?:\.(\d+))?/);
    if (ver) score += Number(ver[1]) * 10 + Number(ver[2] || 0);
    return score;
  }

  async function listGeminiCandidates(apiKey, signal) {
    const resp = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
      {},
      12000,
      signal
    );
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '');
      throw new Error(`无法获取模型列表 (HTTP ${resp.status})：${txt.slice(0, 100)}`);
    }
    const data = await resp.json();
    const list = (data.models || [])
      .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map(m => (m.name || '').replace(/^models\//, ''))
      .filter(name =>
        name.startsWith('gemini-') &&
        !/image|tts|audio|embedding|aqa|vision|robotics|computer-use|deep-research|veo|imagen|nano|gemma/i.test(name)
      );
    return Array.from(new Set(list)).sort((a, b) => rankGeminiModel(b) - rankGeminiModel(a));
  }

  async function invokeGeminiNative(apiKey, model, systemPrompt, userPrompt, isProbe = false, signal = null) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body = {
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: { temperature: 0.4 }
    };
    if (systemPrompt) body.systemInstruction = { parts: [{ text: systemPrompt }] };

    const resp = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }, isProbe ? 10000 : 28000, signal);

    if (!resp.ok) {
      const raw = await resp.text().catch(() => '');
      const err = new Error(`Gemini HTTP ${resp.status}`);
      err.status = resp.status;
      err.raw = raw;
      throw err;
    }
    const data = await resp.json();
    if (isProbe) {
      if (Array.isArray(data.candidates) && data.candidates.length > 0) return 'OK';
      throw new Error('探测响应异常');
    }
    // 过滤掉思考型模型的 thought:true 内部推理片段，只取正式回答文本
    const parts = data.candidates?.[0]?.content?.parts || [];
    const answerParts = parts.filter(p => !p.thought && typeof p.text === 'string');
    const text = (answerParts.length ? answerParts : parts).map(p => p.text || '').join('');
    if (!text) throw new Error('模型返回内容为空');
    return text;
  }

  async function findWorkingGeminiModel(apiKey, preferredModel, onProgress, skipModel = null, signal = null) {
    const candidates = await listGeminiCandidates(apiKey, signal);
    if (!candidates.length) {
      throw new Error('该 API Key 下未查到可用的 Gemini 文本模型。');
    }
    const ordered = [];
    if (preferredModel && preferredModel !== skipModel && candidates.includes(preferredModel)) {
      ordered.push(preferredModel);
    }
    candidates.forEach(c => {
      if (c !== skipModel && !ordered.includes(c)) ordered.push(c);
    });

    const tested = [];
    const maxTry = Math.min(ordered.length, 6);
    for (let i = 0; i < maxTry; i++) {
      const m = ordered[i];
      if (onProgress) onProgress(`正在实测 (${i + 1}/${maxTry})：${m} ...`);
      try {
        await invokeGeminiNative(apiKey, m, '', 'Reply OK', true, signal);
        return { model: m, tested };
      } catch (e) {
        if (e.cancelled) throw e;
        tested.push(`${m}(${e.status || '超时'})`);
        if (e.status === 400 || e.status === 401 || e.status === 403) {
          throw new Error(`API Key 或地区权限被拒绝 (HTTP ${e.status})，请检查密钥是否正确以及代理节点是否在美国/日本/新加坡。`);
        }
      }
    }
    throw new Error(
      `已实测 ${maxTry} 个 Gemini 模型均不可用（${tested.join('、')}）。\n` +
      `常见原因：当前账号免费配额受限（429 limit:0）或代理节点地区受限，可切到美/日/新节点后再点「自动检测可用模型」。`
    );
  }

  async function callAI(systemPrompt, userPrompt, opts = {}) {
    const { onStatus = null, signal = null } = opts;
    const apiKey = (aiConfig.apiKey || '').trim();
    const base = (aiConfig.baseUrl || 'https://generativelanguage.googleapis.com/v1beta').trim().replace(/\/+$/, '');
    let model = (aiConfig.model || 'gemini-3.8-flash').trim();

    if (!apiKey) {
      throw new Error('请先到「设置 / 题库与AI」页面填写 API Key 并保存。');
    }

    // Google Gemini 原生接口：遇 404/429/503 自动重试并实测切换可用模型
    if (base.includes('generativelanguage.googleapis.com')) {
      try {
        return await invokeGeminiNative(apiKey, model, systemPrompt, userPrompt, false, signal);
      } catch (e) {
        if (e.cancelled) throw e;
        if (e.status === 503 || e.status === 500 || e.status === 502 || e.status === 504) {
          if (onStatus) onStatus('Google 服务器高峰拥挤（503），1 秒后自动重试...');
          await new Promise(r => setTimeout(r, 1000));
          try {
            return await invokeGeminiNative(apiKey, model, systemPrompt, userPrompt, false, signal);
          } catch (_) {
            if (onStatus) onStatus('原模型仍拥挤，正在自动切换备用模型...');
            try {
              const { model: backup } = await findWorkingGeminiModel(apiKey, null, onStatus, model, signal);
              aiConfig.model = backup;
              saveAiConfig();
              if ($('aiModel')) $('aiModel').value = backup;
              return await invokeGeminiNative(apiKey, backup, systemPrompt, userPrompt, false, signal);
            } catch (e2) {
              if (e2.cancelled) throw e2;
              throw new Error('Google 服务器当前访问高峰拥挤（HTTP 503），请等 5 秒后再试。');
            }
          }
        }
        if (e.status === 404 || e.status === 429) {
          if (onStatus) onStatus(`当前模型 ${model} 返回 ${e.status}，正在自动检测可用模型...`);
          const { model: working } = await findWorkingGeminiModel(apiKey, null, onStatus, model, signal);
          model = working;
          aiConfig.model = working;
          saveAiConfig();
          if ($('aiModel')) $('aiModel').value = working;
          if (onStatus) onStatus(`已切换至 ${working}，正在生成回答...`);
          return await invokeGeminiNative(apiKey, working, systemPrompt, userPrompt, false, signal);
        }
        throw new Error(`Gemini 调用失败 (HTTP ${e.status || '网络/超时'})：${(e.raw || e.message || '').slice(0, 120)}`);
      }
    }

    // OpenAI 兼容接口（DeepSeek / 通义千问 / 自定义）
    if (!model) throw new Error('请填写模型名称（如 deepseek-chat 或 qwen-plus）。');
    const endpoint = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
    const resp = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.4
      })
    }, 28000, signal);
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '');
      throw new Error(`API HTTP ${resp.status}：${txt.slice(0, 120)}`);
    }
    const data = await resp.json();
    return data?.choices?.[0]?.message?.content || 'AI 未返回内容';
  }

  async function askAiAboutCurrent(customQuestion) {
    const q = ui.currentQ;
    if (!q) return;
    if (ui.aiAbortCtrl) {
      try { ui.aiAbortCtrl.abort(); } catch {}
    }
    const ctrl = new AbortController();
    ui.aiAbortCtrl = ctrl;

    const box = $('aiReplyBox');
    const btnAsk = $('btnAiAsk');
    const btnExp = $('btnAiExplain');
    const btnCancel = $('btnAiCancel');
    box.classList.remove('hidden');
    box.innerHTML = '<p style="color:var(--muted);">AI 正在结合 Visual Studio 视角帮你拆解这题（最长 28 秒自动超时保护）...</p>';
    btnAsk.disabled = true;
    btnExp.disabled = true;
    if (btnCancel) btnCancel.classList.remove('hidden');

    try {
      const sys = '你是大一软件工程学生的 C/C++ 助教。请用简洁易懂的简体中文分条回答，结合 Visual Studio 与内存原理讲人话。注意：不要输出 LaTeX 数学公式（如 $2^{32}-1$ 请直接写 2^32 - 1），不要堆砌多余符号。';
      const usr = `题目：${q.prompt}\n代码：\n\`\`\`cpp\n${q.code}\n\`\`\`\n标准答案：${q.answerText || ''}\n学生问题：${customQuestion || '请用通俗大白话逐行讲清这道题的内存变化和最容易踩的坑。'}`;
      const reply = await callAI(sys, usr, {
        signal: ctrl.signal,
        onStatus: msg => {
          box.innerHTML = `<p style="color:var(--muted);">${escHtml(msg)}</p>`;
        }
      });
      box.innerHTML = renderAiReplyHtml(reply);
    } catch (err) {
      box.innerHTML = `<p style="color:var(--danger);">${escHtml(err.cancelled ? err.message : '无法调用 AI：' + err.message)}</p>`;
    } finally {
      if (ui.aiAbortCtrl === ctrl) ui.aiAbortCtrl = null;
      btnAsk.disabled = false;
      btnExp.disabled = false;
      if (btnCancel) btnCancel.classList.add('hidden');
    }
  }

  // 根据屏幕当前题「举一反三」生成 1 道同考点新变式题（未配 AI Key 或断网时自动本地变式兜底）
  async function generateVariantForCurrent(triggerBtn) {
    const cur = ui.currentQ;
    if (!cur) return;
    const cat = cur.cat;
    const qLang = getQuestionLang(cur);
    const qType = cur.type === 'bug' ? 'bug' : 'output';
    const hasAiKey = !!(aiConfig.apiKey && aiConfig.apiKey.trim());

    // 没配 AI Key 或处于断网状态：直接走本地同考点动态/未刷变式兜底
    if (!hasAiKey || !navigator.onLine) {
      if (window.CPP_DYNAMIC_GEN && qType !== 'bug') {
        const dyn = window.CPP_DYNAMIC_GEN.generate(cat, qLang);
        if (dyn) {
          dyn.sub = `举一反三 · ${dyn.sub}`;
          loadQuestion(dyn);
          return;
        }
      }
      pickSameCategoryQuestion();
      return;
    }

    const oldLabel = triggerBtn ? triggerBtn.textContent : '';
    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.textContent = '✨ 正在出举一反三变式题...';
    }
    try {
      const sys = '你是严谨的 C/C++ 出题老师，严格只输出一个纯 JSON 对象（不是数组），不要输出 Markdown 代码块标记或多余解释。所有 C/C++ 代码必须在 Visual Studio x64 下编译通过且输出 100% 确定无未定义行为（除非 type 为 bug）。steps 不要写 LaTeX 公式。';
      const usr = `请严格参考下面这道当前题目，出一道【同考点、但变量名/数值/场景全新】的举一反三变式题（语言保持 ${qLang === 'c' ? 'C 语言' : 'C++'}，题型保持 ${qType}）：
原题考点：${cur.sub || CAT_LABELS[cat]}
原题题干：${cur.prompt}
原题代码：
${cur.code}

请只返回单个 JSON 对象，字段：
{"lang":"${qLang}","cat":"${cat}","type":"${qType}","diff":"${cur.diff || '基础'}","sub":"举一反三：短考点","filename":"variant.${qLang === 'c' ? 'c' : 'cpp'}","prompt":"新题干","code":"带\\n的全新完整代码","bugLines":${qType === 'bug' ? '[4]' : 'null'},"vsSymptom":${qType === 'bug' ? '"VS报错现象"' : 'null'},"options":["选项A","选项B","选项C","选项D"],"answer":0,"answerText":"标准答案","hint":"不剧透提示","steps":["第1步...","第2步..."],"pitfall":"一句VS避坑提醒"}`;

      const raw = await callAI(sys, usr);
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
      let parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) parsed = parsed[0];
      if (!parsed || !parsed.code || !validChoice(parsed)) {
        throw new Error('AI 返回的变式题格式不完整');
      }
      const qObj = Object.assign({
        id: `var_${Date.now()}`,
        lang: qLang,
        cat,
        type: qType,
        diff: cur.diff || '基础',
        online: true,
        aiGenerated: true
      }, parsed);
      if (!qObj.id || findQuestionById(qObj.id)) qObj.id = 'var_' + Date.now();
      if (qType === 'bug' && !Array.isArray(qObj.bugLines)) delete qObj.bugLines;
      extraBank.unshift(qObj);
      saveExtraBank();
      updateStatsUI();
      exitDrillQueue();
      loadQuestion(qObj);
    } catch (err) {
      // 出错时友好提示并可选本地同考点变式兜底
      const useLocal = confirm(`AI 举一反三失败（${err.message}）。\n\n是否立刻切一道本地同专题的题继续巩固？`);
      if (useLocal) pickSameCategoryQuestion();
    } finally {
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.textContent = oldLabel;
      }
    }
  }

  async function generateAiQuestions(count, targetCatHint, customTopic, forceType) {
    const cat = targetCatHint || (ui.cat === 'all' ? 'pointer' : ui.cat);
    const qType = forceType || (cat === 'vs_bug' ? 'bug' : 'output');
    const label = CAT_LABELS[cat] || cat;
    const topicPart = customTopic ? `，用户指定要求：${customTopic}` : '';
    const sys = '你是 C/C++ 出题专家，严格只输出纯 JSON 数组，不要输出 Markdown 代码块标记或多余解释。';
    const usr = `请围绕【${label}】生成 ${count} 道适合大一软件工程学生（Visual Studio 环境）的 C/C++ 刷题题目${topicPart}，确保输出100%确定无未定义行为（除非明确是 vs_bug 题）。JSON 数组每项字段：id(字符串), cat("${cat}"), type("${qType}"), diff("基础"或"提高"), sub(短考点), filename("ai_q.cpp"), prompt(题干), code(代码字符串), bugLines(若是bug题填1-indexed行号数组如[5]), vsSymptom(若是bug题填报错现象), options(4个选项数组), answer(0-3整数), answerText(标准答案摘要), steps(2-3条字符串数组), pitfall(一句VS避坑提醒)。`;
    const raw = await callAI(sys, usr);
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
    const arr = JSON.parse(cleaned);
    if (!Array.isArray(arr) || !arr.length) throw new Error('AI 返回格式不是有效题目数组');
    const added = [];
    arr.forEach((item, idx) => {
      if (item && item.code && item.prompt && validChoice(item)) {
        const qObj = Object.assign({
          id: `ai_${Date.now()}_${idx}`,
          cat,
          type: item.type === 'bug' ? 'bug' : 'output',
          diff: item.diff || '基础',
          online: true,
          aiGenerated: true
        }, item);
        if (!qObj.id || findQuestionById(qObj.id)) qObj.id = 'ai_' + Date.now() + '_' + idx;
        extraBank.unshift(qObj);
        added.push(qObj);
      }
    });
    saveExtraBank();
    updateStatsUI();
    return added;
  }

  // ==================== 三合一实时加题工作台 ====================
  function openAddModal(defaultTab) {
    $('addQModal').classList.remove('hidden');
    switchAddModalTab(defaultTab || 'single');
    toggleAddBugFields();
  }

  function closeAddModal() {
    $('addQModal').classList.add('hidden');
  }

  function switchAddModalTab(tabName) {
    document.querySelectorAll('#addModalTabs .seg-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.addtab === tabName);
    });
    ['single', 'batch', 'ai'].forEach(name => {
      const pane = $(`addPane-${name}`);
      if (pane) pane.classList.toggle('hidden', name !== tabName);
    });
  }

  function renderAddBugLinePreview() {
    const box = $('newQCodePreview');
    if (!box) return;
    const code = $('newQCode').value.replace(/\r\n/g, '\n');
    const pickedSet = new Set(
      $('newQBugLine').value.split(/[,，\s]+/).map(s => parseInt(s, 10)).filter(n => n > 0)
    );
    if (!code.trim()) {
      box.innerHTML = '<div style="padding:10px 14px;color:#94a3b8;font-size:12.5px;">先在上方粘贴 C/C++ 代码，这里会自动显示行号，点一下即可标记 Bug 行</div>';
      return;
    }
    const lines = code.split('\n');
    box.innerHTML = '';
    lines.forEach((rawLine, idx) => {
      const lineNo = idx + 1;
      const row = document.createElement('div');
      row.className = 'code-line clickable' + (pickedSet.has(lineNo) ? ' bug-reveal' : '');
      const tag = pickedSet.has(lineNo) ? '<span class="line-tag tag-bug">BUG 行</span>' : '';
      row.innerHTML = `<span class="line-no">${lineNo}</span><span class="line-code">${highlightCppLine(rawLine)}</span>${tag}`;
      row.addEventListener('click', () => {
        if (pickedSet.has(lineNo)) pickedSet.delete(lineNo);
        else pickedSet.add(lineNo);
        const sorted = Array.from(pickedSet).sort((a, b) => a - b);
        $('newQBugLine').value = sorted.join(',');
        renderAddBugLinePreview();
      });
      box.appendChild(row);
    });
  }

  function toggleAddBugFields() {
    const val = $('newQType').value;
    const isBug = val === 'bug';
    const isCard = val === 'card';
    $('newQBugFields').classList.toggle('hidden', !isBug);
    if ($('newQOptsSection')) $('newQOptsSection').classList.toggle('hidden', isCard);
    if ($('newQAnsLabel')) {
      $('newQAnsLabel').textContent = isCard
        ? '标准输出 / 正确答案 / 结论（必填）'
        : '标准输出 / 结论摘要（留空则自动使用正确选项）';
    }
    if (isBug) renderAddBugLinePreview();
  }

  function importBatchJsonText(rawText) {
    const cleaned = String(rawText || '').trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
    if (!cleaned) {
      $('batchAddLog').textContent = '请先粘贴 JSON 内容，或点上方「填入 2 题示例」。';
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (err) {
      $('batchAddLog').textContent = `JSON 格式有误：${err.message}`;
      return;
    }
    const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.questions) ? parsed.questions : [parsed]);
    const validCats = new Set(['c_basic', 'pointer', 'array_struct', 'sort_multifile', 'c_file_mem', 'cpp_ref', 'cpp_oop', 'cpp_poly', 'cpp_template', 'cpp_io_exc', 'cpp_stl', 'vs_bug']);
    const existIds = new Set(getAllQuestions().map(q => q.id));
    const added = [];
    let skipped = 0;

    arr.forEach((item, idx) => {
      const isCard = item && item.type === 'card';
      const hasOpts = validChoice(item);
      if (!item || !item.prompt || !item.code || (!isCard && !hasOpts) || (isCard && !item.answerText)) {
        skipped++;
        return;
      }
      const id = item.id && !existIds.has(item.id) ? String(item.id) : `batch_${Date.now()}_${idx}`;
      const cat = validCats.has(item.cat) ? item.cat : 'pointer';
      const opts = isCard ? [] : item.options.map(String);
      const ansIdx = opts.length ? Math.max(0, Math.min(parseInt(item.answer, 10) || 0, opts.length - 1)) : 0;
      const qObj = {
        id,
        cat,
        type: isCard ? 'card' : (item.type === 'bug' ? 'bug' : 'output'),
        diff: item.diff === '提高' ? '提高' : '基础',
        sub: item.sub || (isCard ? '批量自测卡' : '批量导入题'),
        filename: item.filename || 'main.cpp',
        prompt: String(item.prompt),
        code: String(item.code).replace(/\r\n/g, '\n'),
        bugLines: Array.isArray(item.bugLines) ? item.bugLines.map(Number).filter(n => n > 0) : undefined,
        vsSymptom: item.vsSymptom || undefined,
        fixDiff: item.fixDiff || undefined,
        trace: Array.isArray(item.trace) ? item.trace : undefined,
        options: opts,
        answer: ansIdx,
        answerText: item.answerText || (opts[ansIdx] || ''),
        hint: item.hint || '',
        steps: Array.isArray(item.steps) && item.steps.length ? item.steps : ['对照代码与答案核对执行过程。'],
        pitfall: item.pitfall || '批量录入题，做错可自动进错题本。',
        custom: true
      };
      extraBank.unshift(qObj);
      existIds.add(id);
      added.push(qObj);
    });

    if (!added.length) {
      $('batchAddLog').textContent = `未导入任何有效题目（跳过 ${skipped} 项），请检查每题是否包含 prompt、code、options、answer。`;
      return;
    }

    saveExtraBank();
    updateStatsUI();
    $('batchAddLog').textContent = `成功实时入库 ${added.length} 题${skipped ? `（跳过 ${skipped} 项不完整数据）` : ''}！即将切到第一道新题...`;
    $('batchJsonInput').value = '';
    setTimeout(() => {
      closeAddModal();
      switchView('practice');
      pickNextQuestion(added[0]);
    }, 500);
  }

  function submitNewQuestion() {
    const type = $('newQType').value;
    const prompt = $('newQPrompt').value.trim();
    const code = $('newQCode').value.replace(/\r\n/g, '\n').trim();
    const ansText = $('newQAnsText').value.trim();
    const fields = [0, 1, 2, 3].map(i => $('newQOpt' + i).value.trim());
    const selected = Number($('newQCorrect').value);
    const opts = type === 'card' ? [] : fields.filter(Boolean);
    const ansIdx = fields.slice(0, selected).filter(Boolean).length;
    if (type !== 'card' && (!fields[selected] || !validChoice({ options: opts, answer: ansIdx, answerText: ansText }))) {
      return alert('请填写至少两个不同选项，并确保所选答案非空且与标准答案一致。');
    }

    if (type === 'card') {
      if (!prompt || !code || !ansText) {
        alert('懒人自测卡请填写：题干说明、C/C++ 代码，以及标准答案/结论。');
        return;
      }
    } else if (!prompt || !code || opts.length < 2) {
      alert('请至少填写：题干说明、C/C++ 代码，以及至少 2 个选项（如果不想编选项，可切换题型为「懒人自测卡」）。');
      return;
    }

    const bugLines = type === 'bug'
      ? $('newQBugLine').value.split(/[,，\s]+/).map(s => parseInt(s, 10)).filter(n => n > 0)
      : undefined;
    const stepsRaw = $('newQSteps').value.trim();
    const steps = stepsRaw ? stepsRaw.split('\n').map(s => escHtml(s.trim())).filter(Boolean) : ['对照代码与标准答案核对每一步状态。'];

    const qObj = {
      id: `custom_${Date.now()}`,
      cat: $('newQCat').value,
      type,
      diff: $('newQDiff').value,
      sub: $('newQSub').value.trim() || (type === 'card' ? 'PTA 自测卡' : '自定义录入题'),
      filename: $('newQFile').value.trim() || 'main.cpp',
      prompt,
      code,
      bugLines: bugLines && bugLines.length ? bugLines : undefined,
      vsSymptom: type === 'bug' ? ($('newQSymptom').value.trim() || 'Visual Studio 编译或运行异常') : undefined,
      options: opts,
      answer: type === 'card' ? 0 : ansIdx,
      answerText: ansText || (opts[ansIdx] || ''),
      steps,
      pitfall: $('newQPitfall').value.trim() || '已收录为个人错题，考前多翻看。',
      custom: true
    };

    extraBank.unshift(qObj);
    saveExtraBank();
    updateStatsUI();
    closeAddModal();

    // 清空表单便于下次录入
    ['newQSub', 'newQPrompt', 'newQCode', 'newQBugLine', 'newQSymptom', 'newQOpt0', 'newQOpt1', 'newQOpt2', 'newQOpt3', 'newQAnsText', 'newQSteps', 'newQPitfall'].forEach(id => { $(id).value = ''; });
    switchView('practice');
    pickNextQuestion(qObj);
  }

  // ==================== 跨设备文本口令同步（UTF-8 Base64） ====================
  function encodeSyncPayload(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return 'CPP_SYNC_V2:' + btoa(bin);
  }

  function decodeSyncPayload(code) {
    const trimmed = String(code || '').trim();
    if (!trimmed.startsWith('CPP_SYNC_V2:')) {
      throw new Error('同步文本格式不对，应以 CPP_SYNC_V2: 开头');
    }
    const bin = atob(trimmed.slice('CPP_SYNC_V2:'.length).replace(/\s+/g, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  }

  // ==================== 事件绑定 ====================
  function bindEvents() {
    setInterval(() => { if (ui.view === 'review') updateDueCount(); }, 30000);
    if ($('btnDue')) $('btnDue').onclick = () => {
      const ids = dueIds();
      if (!ids.length) return updateDueCount();
      startDrillQueueFromReview(ids.map(findQuestionById));
    };
    // 顶部 & 手机底部导航
    document.querySelectorAll('.main-tab, .m-tab').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // 深色模式
    $('btnThemeToggle').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    });

    // 草稿板开关（支持手机悬浮抽屉收起）
    function setScratchOpen(open) {
      const panel = $('scratchCard');
      panel.classList.toggle('hidden', !open);
      $('btnScratchToggle').classList.toggle('active', open);
      document.body.classList.toggle('scratch-open', open);
      if (open && scratch.resize) {
        setTimeout(() => scratch.resize(), 40);
      }
    }
    $('btnScratchToggle').addEventListener('click', () => {
      setScratchOpen($('scratchCard').classList.contains('hidden'));
    });
    if ($('btnCloseScratch')) {
      $('btnCloseScratch').addEventListener('click', () => setScratchOpen(false));
    }

    // 手机端筛选与诊断折叠开关
    if ($('btnMobileFilters')) {
      $('btnMobileFilters').addEventListener('click', () => {
        ui.mobileFiltersOpen = !ui.mobileFiltersOpen;
        document.querySelectorAll('.mobile-collapsible').forEach(el => {
          el.classList.toggle('mobile-collapsed', !ui.mobileFiltersOpen);
        });
        $('mobileFilterArrow').textContent = ui.mobileFiltersOpen ? '收起 ▴' : '展开 ▾';
      });
    }

    // 代码框字号调节 A- / A+
    if ($('btnFontDec')) $('btnFontDec').addEventListener('click', () => applyCodeFontSize(ui.codeFontSize - 1));
    if ($('btnFontInc')) $('btnFontInc').addEventListener('click', () => applyCodeFontSize(ui.codeFontSize + 1));

    // 连刷队列控制
    if ($('btnDrillQueue')) $('btnDrillQueue').addEventListener('click', startDrillQueueFromReview);
    if ($('btnExitQueue')) $('btnExitQueue').addEventListener('click', exitDrillQueue);
    if ($('btnQueueRemoveWrong')) {
      $('btnQueueRemoveWrong').addEventListener('click', () => {
        if (!ui.currentQ) return;
        const pos = state.wrongIds.indexOf(ui.currentQ.id);
        if (pos >= 0) state.wrongIds.splice(pos, 1);
        saveState();
        updateStatsUI();
        syncQuestionActionButtons();
        pickNextQuestion();
      });
    }

    // 草稿板工具
    document.querySelectorAll('.color-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        scratch.color = dot.dataset.color;
        scratch.tool = 'pen';
        document.querySelectorAll('.color-dot').forEach(d => d.classList.toggle('active', d === dot));
        document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('active', b.dataset.tool === 'pen'));
      });
    });
    document.querySelectorAll('[data-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        scratch.tool = btn.dataset.tool;
        document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('active', b === btn));
      });
    });
    $('btnToggleGrid').addEventListener('click', () => {
      const wrap = $('scratchCanvas').parentElement;
      const on = wrap.classList.toggle('show-grid');
      $('btnToggleGrid').classList.toggle('active', on);
    });
    $('btnUndoCanvas').addEventListener('click', () => scratch.undo && scratch.undo());
    $('btnClearCanvas').addEventListener('click', () => scratch.clear && scratch.clear());

    // 语言专区顶层切换：全部 / C 语言专区 / C++ 专区
    if ($('langGroup')) {
      $('langGroup').addEventListener('click', e => {
        const btn = e.target.closest('.lang-btn');
        if (!btn) return;
        exitDrillQueue();
        ui.lang = btn.dataset.lang;
        ui.cat = 'all';
        document.querySelectorAll('#langGroup .lang-btn').forEach(b => b.classList.toggle('active', b === btn));
        document.querySelectorAll('#unitPills .unit-pill').forEach(b => b.classList.toggle('active', b.dataset.cat === 'all'));
        updateMetaCounts();
        pickNextQuestion();
      });
    }

    // 专题 / 题型 / 难度 / 模式筛选
    $('unitPills').addEventListener('click', e => {
      const btn = e.target.closest('.unit-pill');
      if (!btn) return;
      exitDrillQueue();
      ui.cat = btn.dataset.cat;
      document.querySelectorAll('.unit-pill').forEach(b => b.classList.toggle('active', b === btn));
      updateMobileFilterSummary();
      pickNextQuestion();
    });

    $('typeGroup').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      exitDrillQueue();
      ui.qtype = btn.dataset.qtype;
      $('typeGroup').querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      updateMobileFilterSummary();
      pickNextQuestion();
    });

    $('diffGroup').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      exitDrillQueue();
      ui.diff = btn.dataset.diff;
      $('diffGroup').querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      updateMobileFilterSummary();
      pickNextQuestion();
    });

    $('modeGroup').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      ui.mode = btn.dataset.mode;
      $('modeGroup').querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      if (ui.currentQ && !ui.answered) renderAnswerInputArea();
    });

    if ($('chkPreferUnseen')) {
      $('chkPreferUnseen').addEventListener('change', e => {
        ui.preferUnseen = e.target.checked;
        updateMobileFilterSummary();
      });
    }

    $('chkDynamic').addEventListener('change', e => {
      ui.useDynamic = e.target.checked;
    });

    // 题目卡片交互
    $('btnToggleSymptom').addEventListener('click', () => {
      ui.symptomVisible = !ui.symptomVisible;
      $('vsSymptomText').classList.toggle('hidden', !ui.symptomVisible);
      $('btnToggleSymptom').textContent = ui.symptomVisible ? '收起线索' : '展开 VS 报错线索';
    });

    $('btnClearPickedLine').addEventListener('click', () => {
      ui.pickedBugLine = null;
      renderCurrentCode();
      $('bugPickBar').classList.remove('picked-ok');
      $('bugPickStatus').textContent = '👆 第一步：先在上面代码里点出有 Bug 的那一行，再选下面的错误原因与改法';
      $('btnClearPickedLine').classList.add('hidden');
    });

    $('btnCopyCode').addEventListener('click', () => {
      if (ui.currentQ) copyToClipboard(ui.currentQ.code, $('btnCopyCode'));
    });

    $('btnHint').addEventListener('click', () => {
      $('hintBox').classList.toggle('hidden');
    });

    $('btnToggleWrong').addEventListener('click', () => {
      const q = ui.currentQ;
      if (!q) return;
      upsertDynamicToExtra(q);
      const pos = state.wrongIds.indexOf(q.id);
      if (pos >= 0) state.wrongIds.splice(pos, 1);
      else state.wrongIds.unshift(q.id);
      saveState();
      updateStatsUI();
      syncQuestionActionButtons();
    });

    $('btnFav').addEventListener('click', () => {
      const q = ui.currentQ;
      if (!q) return;
      upsertDynamicToExtra(q);
      const pos = state.favIds.indexOf(q.id);
      if (pos >= 0) state.favIds.splice(pos, 1);
      else state.favIds.unshift(q.id);
      saveState();
      updateStatsUI();
      syncQuestionActionButtons();
    });

    // 手算模式（防重复点击重复计分）
    $('btnRevealAnswer').addEventListener('click', () => {
      if (!ui.currentQ || ui.answered) return;
      ui.answered = true;
      $('selfArea').classList.add('hidden');
      if (ui.currentQ.type === 'bug') renderCurrentCode();
      showSolutionPanel(ui.currentQ, 'neutral', '核对下方标准输出与内存图解，然后点下面按钮自评：', true);
    });

    $('btnMarkRight').addEventListener('click', () => {
      if (!ui.currentQ || ui.graded) return;
      ui.graded = true;
      recordResult(ui.currentQ, true);
      $('selfJudge').classList.add('hidden');
      $('resultBanner').className = 'result-banner ok';
      $('resultBanner').textContent = '✓ 已记为掌握！';
    });

    $('btnMarkWrong').addEventListener('click', () => {
      if (!ui.currentQ || ui.graded) return;
      ui.graded = true;
      recordResult(ui.currentQ, false);
      $('selfJudge').classList.add('hidden');
      $('resultBanner').className = 'result-banner bad';
      $('resultBanner').textContent = '✕ 已收入错题本，考前重点复习！';
    });

    // 笔记与 AI
    $('btnSaveNote').addEventListener('click', () => {
      if (!ui.currentQ) return;
      upsertDynamicToExtra(ui.currentQ);
      (state.noteTimes ||= {})[ui.currentQ.id] = Date.now();
      state.notes[ui.currentQ.id] = $('noteInput').value.trim();
      saveState();
      const btn = $('btnSaveNote');
      btn.textContent = '已保存 ✓';
      setTimeout(() => { btn.textContent = '存笔记'; }, 1000);
    });

    $('btnAiExplain').addEventListener('click', () => askAiAboutCurrent(''));
    $('btnAiAsk').addEventListener('click', () => {
      const txt = $('aiAskInput').value.trim();
      askAiAboutCurrent(txt || '请通俗解释本题最关键的一步');
    });
    if ($('btnAiCancel')) {
      $('btnAiCancel').addEventListener('click', () => {
        if (ui.aiAbortCtrl) {
          try { ui.aiAbortCtrl.abort(); } catch {}
        }
      });
    }
    if ($('btnAiVariant')) {
      $('btnAiVariant').addEventListener('click', () => generateVariantForCurrent($('btnAiVariant')));
    }
    if ($('btnSolutionVariant')) {
      $('btnSolutionVariant').addEventListener('click', () => generateVariantForCurrent($('btnSolutionVariant')));
    }

    $('btnAiNew').addEventListener('click', async () => {
      const btn = $('btnAiNew');
      const old = btn.textContent;
      btn.textContent = 'AI 出题中...';
      btn.disabled = true;
      try {
        const added = await generateAiQuestions(1, ui.cat === 'all' ? undefined : ui.cat);
        if (added.length) pickNextQuestion(added[0]);
      } catch (err) {
        alert(`AI 出题失败：${err.message}`);
      } finally {
        btn.textContent = old;
        btn.disabled = false;
      }
    });

    $('btnPracticeWeak').addEventListener('click', () => {
      const weak = getWeakestCategory();
      if (!weak) {
        alert('先刷几道题，系统就能自动识别你的薄弱知识点啦！');
        return;
      }
      ui.lang = 'all';
      ui.cat = weak.cat;
      document.querySelectorAll('#langGroup .lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === 'all'));
      updateMetaCounts();
      document.querySelectorAll('.unit-pill').forEach(b => b.classList.toggle('active', b.dataset.cat === weak.cat));
      pickNextQuestion();
    });

    $('btnAiWeakAdd').addEventListener('click', async () => {
      const weak = getWeakestCategory();
      const targetCat = weak ? weak.cat : 'pointer';
      const btn = $('btnAiWeakAdd');
      const old = btn.textContent;
      btn.textContent = '生成中...';
      btn.disabled = true;
      try {
        const added = await generateAiQuestions(2, targetCat);
        if (added.length) {
          alert(`已针对【${CAT_LABELS[targetCat]}】新增 ${added.length} 题！`);
          pickNextQuestion(added[0]);
        }
      } catch (err) {
        alert(`AI 按错题出题失败：${err.message}`);
      } finally {
        btn.textContent = old;
        btn.disabled = false;
      }
    });

    if ($('btnPrev')) $('btnPrev').addEventListener('click', goPrevQuestion);
    if ($('btnSameCatNext')) $('btnSameCatNext').addEventListener('click', pickSameCategoryQuestion);
    $('btnSkip').addEventListener('click', () => pickNextQuestion());
    $('btnNext').addEventListener('click', goNextOrHistory);

    // 键盘快捷键
    document.addEventListener('keydown', e => {
      if (ui.view !== 'practice') return;
      if (!$('addQModal').classList.contains('hidden')) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      if (['1', '2', '3', '4'].includes(e.key) && ui.mode === 'choice' && !ui.answered && ui.currentQ && ui.currentQ.type !== 'card' && ui.displayOpts.length >= 2) {
        handleChoiceSelect(parseInt(e.key, 10) - 1);
      } else if (e.key.toLowerCase() === 'h') {
        $('hintBox').classList.toggle('hidden');
      } else if (e.key === 'ArrowLeft') {
        goPrevQuestion();
      } else if (e.key === 'Enter') {
        goNextOrHistory();
      }
    });

    // 模考
    $('btnStartExam').addEventListener('click', startExam);
    $('btnSubmitExam').addEventListener('click', () => {
      if (confirm('确定提前交卷并评分吗？')) submitExam();
    });
    $('btnExamPrev').addEventListener('click', () => {
      if (ui.exam && ui.exam.index > 0) { ui.exam.index--; renderExamQuestion(); }
    });
    $('btnExamNext').addEventListener('click', () => {
      if (!ui.exam) return;
      if (ui.exam.index < ui.exam.items.length - 1) { ui.exam.index++; renderExamQuestion(); }
      else submitExam();
    });
    $('btnRestartExam').addEventListener('click', () => {
      $('examResultCard').classList.add('hidden');
      $('examSetupCard').classList.remove('hidden');
    });

    // 错题收藏
    $('reviewTabGroup').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      ui.reviewListType = btn.dataset.list;
      $('reviewTabGroup').querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderReviewList();
    });
    $('reviewCatFilter').addEventListener('change', e => {
      ui.reviewCat = e.target.value;
      renderReviewList();
    });
    $('btnExportMd').addEventListener('click', exportReviewMarkdown);
    $('btnClearList').addEventListener('click', () => {
      const label = ui.reviewListType === 'wrong' ? '错题本' : (ui.reviewListType === 'fav' ? '收藏夹' : '我的自录题');
      if (!confirm(`确定清空当前${label}吗？`)) return;
      if (ui.reviewListType === 'wrong') state.wrongIds = [];
      else if (ui.reviewListType === 'fav') state.favIds = [];
      else {
        extraBank = extraBank.filter(q => !(q.custom || q.aiGenerated || q.online));
        saveExtraBank();
      }
      saveState();
      updateStatsUI();
      renderReviewList();
    });
    $('btnReviewAiDrill').addEventListener('click', () => $('btnAiWeakAdd').click());

    // 速查手册
    $('cheatSearchInput').addEventListener('input', e => {
      ui.cheatQuery = e.target.value;
      renderCheatsheet();
    });
    $('cheatQuickTags').addEventListener('click', e => {
      const btn = e.target.closest('.action-chip');
      if (!btn) return;
      ui.cheatTag = btn.dataset.tag;
      $('cheatQuickTags').querySelectorAll('.action-chip').forEach(b => b.classList.toggle('active', b === btn));
      renderCheatsheet();
    });

    // 同步与 AI 设置
    $('btnPullBank').addEventListener('click', pullRemoteBank);
    $('btnAiBatchBank').addEventListener('click', async () => {
      $('syncLog').textContent = 'AI 正在批量生成 3 道新题...';
      try {
        const added = await generateAiQuestions(3, 'pointer');
        $('syncLog').textContent = `已成功生成并入库 ${added.length} 题！`;
        updateSyncPanel();
      } catch (err) {
        $('syncLog').textContent = `生成失败：${err.message}`;
      }
    });
    $('btnClearAiBank').addEventListener('click', () => {
      const before = extraBank.length;
      extraBank = extraBank.filter(q => !q.aiGenerated);
      saveExtraBank();
      updateStatsUI();
      updateSyncPanel();
      $('syncLog').textContent = `已清理 ${before - extraBank.length} 道 AI 生成题，保留内置题库与自定义题。`;
    });

    $('aiPresetRow').addEventListener('click', e => {
      const btn = e.target.closest('[data-preset]');
      if (!btn) return;
      const p = btn.dataset.preset;
      if (p === 'gemini') {
        $('aiBaseUrl').value = 'https://generativelanguage.googleapis.com/v1beta';
        $('aiModel').value = 'gemini-3.8-flash';
      } else if (p === 'deepseek') {
        $('aiBaseUrl').value = 'https://api.deepseek.com/v1';
        $('aiModel').value = 'deepseek-chat';
      } else if (p === 'qwen') {
        $('aiBaseUrl').value = 'https://dashscope.aliyuncs.com/compatible-mode/v1';
        $('aiModel').value = 'qwen-plus';
      }
    });

    $('btnSaveAi').addEventListener('click', () => {
      aiConfig = {
        baseUrl: $('aiBaseUrl').value.trim(),
        model: $('aiModel').value.trim(),
        apiKey: $('aiApiKey').value.trim()
      };
      saveAiConfig();
      $('aiTestLog').textContent = 'AI 配置已保存到本机浏览器（不上传任何服务器）。';
    });

    if ($('btnDetectModel')) {
      $('btnDetectModel').addEventListener('click', async () => {
        const apiKey = $('aiApiKey').value.trim();
        const baseUrl = $('aiBaseUrl').value.trim() || 'https://generativelanguage.googleapis.com/v1beta';
        const preferred = $('aiModel').value.trim();
        if (!apiKey) {
          $('aiTestLog').textContent = '请先粘贴你的 API Key 再点检测。';
          return;
        }
        const btn = $('btnDetectModel');
        btn.disabled = true;
        $('aiTestLog').textContent = '正在拉取模型列表并逐个实测可用性...';
        try {
          if (baseUrl.includes('generativelanguage.googleapis.com')) {
            const { model: working } = await findWorkingGeminiModel(apiKey, preferred, msg => {
              $('aiTestLog').textContent = msg;
            });
            $('aiBaseUrl').value = 'https://generativelanguage.googleapis.com/v1beta';
            $('aiModel').value = working;
            aiConfig = { baseUrl: 'https://generativelanguage.googleapis.com/v1beta', model: working, apiKey };
            saveAiConfig();
            $('aiTestLog').textContent = `实测通过（200 OK）！已自动锁定并保存可用模型：${working}`;
          } else {
            // OpenAI 兼容接口连通性实测
            const testModel = preferred || (baseUrl.includes('deepseek') ? 'deepseek-chat' : 'qwen-plus');
            aiConfig = { baseUrl, model: testModel, apiKey };
            const reply = await callAI('', '请只回复 OK');
            $('aiModel').value = testModel;
            saveAiConfig();
            $('aiTestLog').textContent = `实测连通成功（${testModel}）：${String(reply).slice(0, 40)}`;
          }
        } catch (err) {
          $('aiTestLog').textContent = err.message;
        } finally {
          btn.disabled = false;
        }
      });
    }

    $('btnClearAi').addEventListener('click', () => {
      aiConfig = { baseUrl: '', model: '', apiKey: '' };
      saveAiConfig();
      updateSyncPanel();
      $('aiTestLog').textContent = '已清空 AI 配置。';
    });

    // 跨设备文本口令同步
    if ($('btnCopySyncCode')) {
      $('btnCopySyncCode').addEventListener('click', () => {
        try {
          const token = encodeSyncPayload({ version: 2, exportedAt: new Date().toISOString(), state, extraBank });
          copyToClipboard(token, $('btnCopySyncCode'));
          $('syncCodeLog').textContent = `已复制同步文本（共 ${token.length} 字符）！发到微信文件传输助手，在另一台设备粘贴恢复即可。`;
        } catch (err) {
          $('syncCodeLog').textContent = `生成同步文本失败：${err.message}`;
        }
      });
    }
    if ($('btnRestoreSyncCode')) {
      $('btnRestoreSyncCode').addEventListener('click', () => {
        try {
          const data = decodeSyncPayload($('syncCodeInput').value);
          if (data.state) state = Object.assign({}, defaultState, data.state);
          if (Array.isArray(data.extraBank)) extraBank = data.extraBank;
          saveState();
          saveExtraBank();
          updateStatsUI();
          updateSyncPanel();
          $('syncCodeInput').value = '';
          $('syncCodeLog').textContent = `恢复成功！当前共 ${getAllQuestions().length} 题、错题 ${state.wrongIds.length} 题、已刷 ${(state.solvedIds || []).length} 题。`;
        } catch (err) {
          $('syncCodeLog').textContent = `恢复失败：${err.message}`;
        }
      });
    }

    // 数据备份导出/导入
    $('btnExportJson').addEventListener('click', () => {
      const payload = { version: 2, exportedAt: new Date().toISOString(), state, extraBank };
      downloadText(`cpp_drill_backup_${Date.now()}.json`, JSON.stringify(payload, null, 2), 'application/json');
    });
    $('inputImportJson').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (data.state) state = Object.assign({}, defaultState, data.state);
          if (Array.isArray(data.extraBank)) extraBank = data.extraBank;
          saveState();
          saveExtraBank();
          updateStatsUI();
          updateSyncPanel();
          alert('数据导入成功！');
        } catch (err) {
          alert(`导入失败：${err.message}`);
        }
      };
      reader.readAsText(file);
    });
    $('btnResetStats').addEventListener('click', () => {
      if (!confirm('只重置做题统计与专题进度（保留错题本、收藏和自定义题），确定吗？')) return;
      state.streakAt = Date.now(); state.total = 0; state.right = 0; state.streak = 0; state.byCat = {}; state.solvedIds = [];
      saveState();
      updateStatsUI();
    });

    // 三合一实时加题弹窗
    $('btnAddQuestion').addEventListener('click', () => openAddModal('single'));
    $('btnCloseAddQ').addEventListener('click', closeAddModal);
    $('btnCancelAddQ').addEventListener('click', closeAddModal);
    $('btnCancelBatch').addEventListener('click', closeAddModal);
    $('btnCancelAiModal').addEventListener('click', closeAddModal);
    $('addModalTabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-addtab]');
      if (!btn) return;
      switchAddModalTab(btn.dataset.addtab);
    });
    $('newQType').addEventListener('change', toggleAddBugFields);
    $('newQCode').addEventListener('input', () => {
      if ($('newQType').value === 'bug') renderAddBugLinePreview();
    });
    $('newQBugLine').addEventListener('input', () => {
      if ($('newQType').value === 'bug') renderAddBugLinePreview();
    });
    $('btnSubmitAddQ').addEventListener('click', submitNewQuestion);

    // 批量 JSON 实时加题
    $('btnFillBatchSample').addEventListener('click', () => {
      const sample = [
        {
          cat: 'pointer',
          type: 'output',
          diff: '基础',
          sub: 'PTA 自录示例：指针交换',
          filename: 'pta_ptr.c',
          prompt: '下面代码中 *p 和 *q 交换值后，输出什么？',
          code: '#include <stdio.h>\nint main() {\n    int a = 3, b = 7;\n    int *p = &a, *q = &b;\n    int t = *p; *p = *q; *q = t;\n    printf("%d %d", a, b);\n    return 0;\n}',
          options: ['7 3', '3 7', '7 7', '3 3'],
          answer: 0,
          answerText: '7 3',
          steps: ['通过解引用直接互换了 a 和 b 内存中的值。'],
          pitfall: '解引用 *p = *q 改的是原变量的值，不是改指针指向。'
        },
        {
          cat: 'vs_bug',
          type: 'bug',
          diff: '基础',
          sub: 'PTA 自录示例：数组越界',
          filename: 'pta_oob.c',
          prompt: '点出下面循环越界的那一行！',
          vsSymptom: 'Run-Time Check Failure #2 - Stack corrupted',
          code: '#include <stdio.h>\nint main() {\n    int a[3];\n    for (int i = 0; i <= 3; i++) a[i] = i;\n    return 0;\n}',
          bugLines: [4],
          options: ['第 4 行 i <= 3 越界写了 a[3]，应改为 i < 3', '第 3 行数组太小', '第 4 行不能给 a[0] 赋 0', '第 5 行缺少 printf'],
          answer: 0,
          answerText: 'Bug 在第 4 行：i <= 3 越界访问 a[3]',
          fixDiff: { before: 'for (int i = 0; i <= 3; i++) a[i] = i;', after: 'for (int i = 0; i < 3; i++) a[i] = i;' },
          steps: ['长为 3 的数组最大合法下标是 2，i <= 3 会写入 a[3] 踩坏栈。'],
          pitfall: '写循环永远记牢 0 <= i < n！'
        }
      ];
      $('batchJsonInput').value = JSON.stringify(sample, null, 2);
      $('batchAddLog').textContent = '已填入 2 道示例题，点击右下角按钮即可一键入库！';
    });

    $('btnCopyAiPrompt').addEventListener('click', () => {
      const promptTpl = `请帮我出 5 道大一软件工程 C/C++（Visual Studio 环境）刷题题目，主题是【把这里换成你想练的知识点，比如：C 文件读写 / 指针数组 / C++ 继承多态 / 模板 / STL vector / VS 找 Bug】，严格只输出纯 JSON 数组（不要其它文字），每道题字段如下：
[{"lang":"c或cpp","cat":"c_basic|pointer|array_struct|sort_multifile|c_file_mem|cpp_ref|cpp_oop|cpp_poly|cpp_template|cpp_io_exc|cpp_stl|vs_bug","type":"output或bug或card","diff":"基础或提高","sub":"短考点","filename":"demo.cpp","prompt":"题干","code":"带\\n的完整代码","bugLines":[4],"vsSymptom":"若为bug题写VS报错现象","options":["正确项","干扰1","干扰2","干扰3"],"answer":0,"answerText":"标准答案","steps":["第1步...","第2步..."],"pitfall":"一句VS避坑提醒"}]`;
      copyToClipboard(promptTpl, $('btnCopyAiPrompt'));
      $('batchAddLog').textContent = '提示词已复制！发给任意 AI 生成 JSON 后粘回这里即可秒导入。';
    });

    $('inputBatchJsonFile').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        $('batchJsonInput').value = reader.result || '';
        $('batchAddLog').textContent = `已载入文件 ${file.name}，点右下角「校验并批量实时入库」即可！`;
      };
      reader.readAsText(file);
    });

    $('btnSubmitBatch').addEventListener('click', () => {
      importBatchJsonText($('batchJsonInput').value);
    });

    // AI 一句话实时出题弹窗
    $('btnRunAiGenModal').addEventListener('click', async () => {
      const cat = $('aiGenCat').value;
      const qType = $('aiGenType').value;
      const count = parseInt($('aiGenCount').value, 10) || 3;
      const topic = $('aiGenTopic').value.trim();
      const btn = $('btnRunAiGenModal');
      const log = $('aiGenModalLog');
      btn.disabled = true;
      btn.textContent = '正在实时出题...';
      log.textContent = `正在让 AI 围绕【${CAT_LABELS[cat]}】生成 ${count} 道新题...`;
      try {
        const added = await generateAiQuestions(count, cat, topic, qType);
        if (added.length) {
          log.textContent = `已实时生成并入库 ${added.length} 题！正在切到新题...`;
          setTimeout(() => {
            closeAddModal();
            switchView('practice');
            pickNextQuestion(added[0]);
          }, 450);
        }
      } catch (err) {
        log.textContent = `生成失败：${err.message}（若暂未配 API Key，也可切到「批量粘贴 / 导入」点复制 AI 提示词零门槛导入！）`;
      } finally {
        btn.disabled = false;
        btn.textContent = '立即生成并开刷';
      }
    });

    $('addQModal').addEventListener('click', e => {
      if (e.target === $('addQModal')) closeAddModal();
    });

    window.addEventListener('online', updateNetworkBadge);
    window.addEventListener('offline', updateNetworkBadge);
  }

  // ==================== 启动初始化 ====================
  function init() {
    const savedTheme = safeGetStorage(THEME_KEY, 'light');
    applyTheme(savedTheme);
    const savedFont = parseFloat(safeGetStorage(FONT_KEY, ''));
    applyCodeFontSize(Number.isFinite(savedFont) ? savedFont : (window.innerWidth <= 768 ? 12.5 : 13.5));

    // 手机端默认收起次要筛选与薄弱诊断，首屏直接展示完整代码与选项
    document.querySelectorAll('.mobile-collapsible').forEach(el => {
      el.classList.add('mobile-collapsed');
    });

    updateNetworkBadge();
    initScratchpad();
    bindEvents();
    updateStatsUI();
    renderCheatsheet();
    pickNextQuestion();

    if (window.SuiteCloudSync) {
      window.SuiteCloudSync.register({
        appId: 'cpp',
        appName: 'C/C++ 看代码 · 排错台',
        fileName: 'cpp-drill-sync.json',
        exportPayload(meta, H) {
          const catC = {};
          Object.keys(state.byCat || {}).forEach(c => {
            const inf = state.byCat[c] || { right: 0, total: 0 };
            catC[c + '_t'] = H.prepareLocalCounter(meta, 'cat_' + c + '_t', inf.total);
            catC[c + '_r'] = H.prepareLocalCounter(meta, 'cat_' + c + '_r', inf.right);
          });
          return {
            total: state.total,
            right: state.right,
            streak: state.streak,
            streakAt: state.streakAt || 0,
            reviews: state.reviews || {},
            _cntTotal: H.prepareLocalCounter(meta, 'total', state.total),
            _cntRight: H.prepareLocalCounter(meta, 'right', state.right),
            byCat: state.byCat || {},
            _catCounters: catC,
            solvedIds: state.solvedIds || [],
            wrongIds: state.wrongIds || [],
            _trWrong: H.prepareLocalListTrack(meta, 'wrong', state.wrongIds || [], x => x),
            favIds: state.favIds || [],
            _trFav: H.prepareLocalListTrack(meta, 'fav', state.favIds || [], x => x),
            notes: state.notes || {},
            noteTimes: state.noteTimes || {},
            extraBank: extraBank || []
          };
        },
        importAndMerge(remote, meta, H) {
          if (!remote || typeof remote !== 'object') return;
          state.total = H.mergeCounter(meta, 'total', state.total, remote._cntTotal, remote.total);
          state.right = Math.min(state.total, H.mergeCounter(meta, 'right', state.right, remote._cntRight, remote.right));
          if ((remote.streakAt || 0) > (state.streakAt || 0) ||
              (!remote.streakAt && !state.streakAt && !state.streak && remote.streak)) {
            state.streak = remote.streak || 0;
            state.streakAt = remote.streakAt || 0;
          }
          const plans = state.reviews ||= {};
          for (const [id, plan] of Object.entries(remote.reviews || {})) {
            if (plan?.at > (plans[id]?.at || 0)) plans[id] = plan;
          }
          const allCats = new Set(Object.keys(state.byCat || {}).concat(Object.keys(remote.byCat || {})));
          allCats.forEach(c => {
            const loc = (state.byCat && state.byCat[c]) || { right: 0, total: 0 };
            const rem = (remote.byCat && remote.byCat[c]) || { right: 0, total: 0 };
            const rc = remote._catCounters || {};
            const t = H.mergeCounter(meta, 'cat_' + c + '_t', loc.total, rc[c + '_t'], rem.total);
            const r = Math.min(t, H.mergeCounter(meta, 'cat_' + c + '_r', loc.right, rc[c + '_r'], rem.right));
            if (!state.byCat) state.byCat = {};
            state.byCat[c] = { right: r, total: t };
          });
          state.solvedIds = Array.from(new Set((state.solvedIds || []).concat(remote.solvedIds || [])));
          state.wrongIds = H.mergeTrackedList(meta, 'wrong', state.wrongIds || [], remote.wrongIds || [], remote._trWrong, x => x);
          state.favIds = H.mergeTrackedList(meta, 'fav', state.favIds || [], remote.favIds || [], remote._trFav, x => x);
          state.noteTimes ||= {};
          for (const [id, text] of Object.entries(remote.notes || {})) {
            const at = remote.noteTimes?.[id] || 0;
            if (!Object.hasOwn(state.notes, id) || at > (state.noteTimes[id] || 0)) {
              if (ui.currentQ?.id === id && $('noteInput').value === (state.notes[id] || '')) {
                $('noteInput').value = text;
              }
              state.notes[id] = text;
              state.noteTimes[id] = at;
            }
          }
          if (Array.isArray(remote.extraBank)) {
            const seen = new Set(extraBank.map(q => q && q.id));
            remote.extraBank.forEach(q => {
              if (q && q.id && !seen.has(q.id)) {
                extraBank.push(q);
                seen.add(q.id);
              }
            });
          }
          saveState({ skipSync: true });
          saveExtraBank({ skipSync: true });
          updateStatsUI();
          if (ui.view === 'review') renderReviewList();
          if (typeof syncQuestionActionButtons === 'function') syncQuestionActionButtons();
        }
      });
    }

    // 仅在 HTTP(S) 下注册 PWA Service Worker（单文件版或 file:// 不报错）
    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
