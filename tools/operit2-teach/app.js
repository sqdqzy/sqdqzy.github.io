/* ============================================================
 * Operit2 手机版 · 模拟 App（仅 UI 逻辑）
 * 版式按真机截图复刻：
 * 主界面 / 左侧抽屉 / 设置 / 模型与 AI / 创建供应商 / Shizuku / 初始引导
 * 所有数据为演示，不会调用真实模型或系统能力。
 * ============================================================ */

const App = (() => {
  const STORE_KEY = 'operit2-teach-state-v1';

  /* ---------- 图标（24 网格线性图标） ---------- */
  const svg = (body, w) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="${w || 1.9}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

  const I = {
    menu: svg('<path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17" stroke-width="2.1"/>'),
    panel: svg('<rect x="3" y="4.5" width="18" height="15" rx="2.6"/><path d="M9.2 4.5v15"/>'),
    ring: '<svg class="ic" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="7" stroke="currentColor" stroke-width="2.6"/></svg>',
    chevD: svg('<path d="M6.5 9.5 12 15l5.5-5.5"/>', 2),
    chevU: svg('<path d="M6.5 14.5 12 9l5.5 5.5"/>', 2),
    chevR: svg('<path d="M9 5.5 15.5 12 9 18.5"/>', 2),
    arrowL: svg('<path d="M19 12H5m0 0 6-6m-6 6 6 6"/>', 2),
    arrowR: svg('<path d="M5 12h14m0 0-6-6m6 6-6 6"/>', 2),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m16.2 16.2 4 4"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>', 2),
    folder: svg('<path d="M3 7.5A2 2 0 0 1 5 5.5h4l2 2h8a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>'),
    dots: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
    drag: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="7" r="1.5"/><circle cx="15" cy="7" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="17" r="1.5"/><circle cx="15" cy="17" r="1.5"/></svg>',
    sliders: svg('<path d="M4 8h4.5M14 8h6M4 16h9M18.5 16H20"/><circle cx="11.2" cy="8" r="2.4"/><circle cx="15.4" cy="16" r="2.4"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="10" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'),
    send: svg('<path d="M12 19V5m0 0-5.5 5.5M12 5l5.5 5.5"/>', 2),
    expand: svg('<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>'),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M18.4 5.6l-1.5 1.5M7.1 16.9l-1.5 1.5"/>'),
    moon: svg('<path d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6 8.6 8.6 0 1 0 20.4 14.6Z"/>'),
    gear: svg('<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-2.87 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.87-1.2l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 3 15H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 10 4.6V4a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.87 1.2l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 21 11h.1a2 2 0 1 1 0 4H21a1.7 1.7 0 0 0-1.6 1Z"/>'),
    spark: svg('<path d="M12 3.5v17M3.5 12h17M5.9 5.9l12.2 12.2M18.1 5.9 5.9 18.1" stroke-width="2.1"/>'),
    monitor: svg('<rect x="2.5" y="4" width="19" height="13" rx="2.2"/><path d="M8.5 20.5h7M12 17v3.5"/>'),
    bot: svg('<rect x="4" y="7" width="16" height="12" rx="4"/><circle cx="9.5" cy="13" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.5" cy="13" r="1.3" fill="currentColor" stroke="none"/><path d="M12 4v3"/>'),
    chip: svg('<rect x="6.5" y="6.5" width="11" height="11" rx="2.4"/><path d="M10 3v3M14 3v3M10 18v3M14 18v3M3 10h3M3 14h3M18 10h3M18 14h3"/>'),
    pulse: svg('<path d="M3 12h3.5l2-5 3 10 2.5-5H21"/>'),
    wrench: svg('<path d="M14.7 6.3a3.7 3.7 0 0 0 4.9 4.9l-8.6 8.6a2.6 2.6 0 0 1-3.7-3.7Z"/><path d="M6 4.2a5.2 5.2 0 0 0 3.6 8.8"/>'),
    palette: svg('<path d="M12 3a9 9 0 1 0 0 18c1.6 0 2-1 2-1.8 0-1.6 1.2-2.2 3-2.2 2.5 0 4-1.3 4-3.8C21 7.2 17 3 12 3Z"/><circle cx="8" cy="9.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="12" cy="7.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="15.8" cy="10" r="1.1" fill="currentColor" stroke="none"/>'),
    database: svg('<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>'),
    info: svg('<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.5"/><circle cx="12" cy="8" r="1.1" fill="currentColor" stroke="none"/>'),
    keyboard: svg('<rect x="2.5" y="6" width="19" height="12" rx="2.4"/><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M8 14h8"/>'),
    package: svg('<path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5Z"/><path d="M4 8.5 12 13l8-4.5M12 13v7"/>'),
    bell: svg('<path d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 4 1.5 5.5 1.5 5.5H5s1.5-1.5 1.5-5.5Z"/><path d="M10 18.5a2.2 2.2 0 0 0 4 0"/>'),
    shield: svg('<path d="M12 3.2 19 6v6c0 4.6-3 7.6-7 9-4-1.4-7-4.4-7-9V6Z"/>'),
    terminal: svg('<rect x="3" y="4.5" width="18" height="15" rx="2.6"/><path d="m7.5 10 2.5 2.5L7.5 15M13 15h4"/>'),
    grid: svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>'),
    help: svg('<circle cx="12" cy="12" r="8.6"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9"/><circle cx="12" cy="16.6" r="1.1" fill="currentColor" stroke="none"/>'),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7.5" stroke-width="2.4"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>', 2),
    refresh: svg('<path d="M20 11.5A8 8 0 0 0 6.3 6.3L4 8.5M4 5v3.5h3.5"/><path d="M4 12.5a8 8 0 0 0 13.7 5.2L20 15.5M20 19v-3.5h-3.5"/>'),
    crop: svg('<path d="M6 3v12.5A2.5 2.5 0 0 0 8.5 18H21"/><path d="M3 6h12.5A2.5 2.5 0 0 1 18 8.5V21"/>'),
    image: svg('<rect x="3" y="5" width="18" height="14" rx="2.4"/><circle cx="8.6" cy="10.4" r="1.5"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>'),
    camera: svg('<circle cx="12" cy="12.5" r="3.6"/><path d="M4 8.6h3l1.5-2h7L17 8.6h3v10.8H4Z"/>'),
    layers: svg('<path d="m12 3.5 8 4.2-8 4.2-8-4.2Z"/><path d="m4 12.2 8 4.2 8-4.2"/>'),
    terminal2: svg('<path d="M4 6.5h16v11H4z" stroke-width="1.6"/><path d="m8 11 2 2-2 2M12.5 15H16"/>'),
    globe: svg('<circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.4c2.4 2.4 3.6 5.3 3.6 8.6s-1.2 6.2-3.6 8.6c-2.4-2.4-3.6-5.3-3.6-8.6S9.6 5.8 12 3.4Z"/>'),
    home: svg('<path d="M4 10.6 12 4l8 6.6V19a1.4 1.4 0 0 1-1.4 1.4H5.4A1.4 1.4 0 0 1 4 19Z"/><path d="M9.6 20.4v-5.6h4.8v5.6"/>'),
    monitorPanel: svg('<rect x="2.5" y="4" width="19" height="13" rx="2.2"/><path d="M8.5 20.5h7M12 17v3.5"/>'),
  };

  /* ---------- 数据 ---------- */
  const OB_PROVIDERS = [
    { id: 'deepseek', name: 'DeepSeek', endpoint: 'https://api.deepseek.com/v1/chat/completions', models: ['DeepSeek V4 Flash', 'DeepSeek V4'] },
    { id: 'zhipu', name: '智谱 GLM', endpoint: 'https://open.bigmodel.cn/api/paas/v4/', models: ['Glm 4.7', 'Glm 4.7 Flash'] },
    { id: 'openai', name: 'OpenAI', endpoint: 'https://api.openai.com/v1/chat/completions', models: ['gpt-4.1', 'gpt-4.1-mini'] },
    { id: 'anthropic', name: 'Anthropic', endpoint: 'https://api.anthropic.com/v1/messages', models: ['claude-sonnet-4-5'] },
  ];

  const CATALOG = [
    { id: 'openai', name: 'OpenAI', glyph: '◎', endpoint: 'https://api.openai.com/v1/chat/completions', models: ['gpt-4.1', 'gpt-4.1-mini', 'o4-mini'] },
    { id: 'xai', name: 'xAI', glyph: 'X', endpoint: 'https://api.x.ai/v1/chat/completions', models: ['grok-4', 'grok-4-mini'] },
    { id: 'openai-res', name: 'OpenAI Res…', glyph: '◎', endpoint: 'https://api.openai.com/v1/responses', models: ['gpt-5', 'gpt-5-mini'] },
    { id: 'anthropic', name: 'Anthropic', glyph: 'A', endpoint: 'https://api.anthropic.com/v1/messages', models: ['claude-sonnet-4-5', 'claude-opus-4-1'] },
    { id: 'google', name: 'Google Ge…', glyph: 'G', endpoint: 'https://generativelanguage.googleapis.com/v1beta', models: ['gemini-2.5-pro', 'gemini-2.5-flash'] },
    { id: 'qianfan', name: '百度千帆', glyph: '千', endpoint: 'https://qianfan.baidubce.com/v2/chat/completions', models: ['ernie-4.5', 'ernie-speed'] },
    { id: 'qwen', name: '通义千问', glyph: '通', endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1', models: ['qwen3-max', 'qwen3-coder'] },
    { id: 'xfyun', name: '讯飞', glyph: '讯', endpoint: 'https://spark-api-open.xf-yun.com/v1', models: ['spark-4.0'] },
    { id: 'zhipu', name: '智谱 GLM', glyph: '智', endpoint: 'https://open.bigmodel.cn/api/paas/v4/', models: ['Glm 4.7', 'Glm 4.7 Flash'], dot: true },
    { id: 'kimi', name: 'Kimi', glyph: 'K', endpoint: 'https://api.moonshot.cn/v1/chat/completions', models: ['kimi-k2', 'kimi-k2-turbo'] },
  ];

  const defaultProviders = () => ([
    {
      id: 'zhipu', name: '智谱 GLM', glyph: '智',
      endpoint: 'https://open.bigmodel.cn/api/paas/v4/',
      key: '', models: ['Glm 4.7', 'Glm 4.7 Flash'], enabled: true,
    },
  ]);

  const defaultSessions = () => ([
    { id: 's1', title: 'New Chat', time: '刚刚', messages: [] },
    {
      id: 's2', title: '整理今天的待办', time: '昨天',
      messages: [
        { role: 'user', text: '帮我把今天的待办整理一下' },
        { role: 'assistant', text: '好的，先按优先级排一下：\n1. 上午把方案初稿发给同事\n2. 下午三点和小林对一下接口\n3. 晚上整理今天的会议记录\n需要我把它们拆成具体步骤吗？' },
      ],
    },
    {
      id: 's3', title: '周末旅行计划', time: '周三',
      messages: [
        { role: 'user', text: '周末想去附近走走，有什么推荐？' },
        { role: 'assistant', text: '可以按「两小时车程内」来挑：\n· 山里徒步，人少、当天往返\n· 古镇住一晚，第二天慢一点回来\n你想偏自然一点，还是偏城市一点？' },
      ],
    },
  ]);

  const defaults = () => ({
    onboarded: false,
    theme: 'system',
    tools: {
      browser: false,
      browserMode: '内置浏览器',
      uiAuto: false,
      uiAutoInstalled: false,
      uiAutoChannel: 'Shizuku',
    },
    market: { installed: [], tab: '推荐' },
    spaces: [],
    ext: { tab: '扩展', enabled: {}, aiMode: 'read' },
    artifacts: { terminal: [], browser: [], device: [] },
    artActive: null,
    cards: [
      {
        id: 'c1', glyph: '🦊', name: '小林',
        persona: '你是小林，说话简短、先给结论再给步骤。遇到不确定的事先反问一句，不要编造。',
        greeting: '今天想先处理哪件事？',
      },
    ],
    charId: 'c1',
    providers: defaultProviders(),
    defaultProviderId: 'zhipu',
    defaultModel: 'Glm 4.7 Flash',
    sessions: defaultSessions(),
    activeChat: 's1',
    ob: {
      mode: null,
      permissions: {},
      pendingPerm: null,
      providerPick: 'deepseek',
      fetchedModels: [],
      defaultModelPick: '',
      key: '',
      scope: 'fetched',
      fetching: false,
      backupDir: '',
      shizukuRunning: true,
    },
    addDraft: {
      presetId: '', name: '', endpoint: '', glyph: '',
      key: '', fetched: [], pick: '', fetching: false,
    },
  });

  let state = loadState();
  let stack = [];
  let leaveHooks = [];
  let replyTimer = null;
  let drawerOpen = false;
  const ui = { ctx: false, plus: false, ctrl: false, modelSheet: false };
  const listeners = new Map();

  /* ---------- 持久化 ---------- */
  function loadState() {
    const base = defaults();
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      return Object.assign(base, saved, {
        ob: Object.assign(base.ob, saved.ob || {}),
        tools: Object.assign(base.tools, saved.tools || {}),
        market: Object.assign(base.market, saved.market || {}),
        addDraft: base.addDraft,
      });
    } catch (e) { return base; }
  }

  function saveState() {
    const { onboarded, theme, providers, defaultProviderId, defaultModel, sessions, tools, market, cards, spaces } = state;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        onboarded, theme, providers, defaultProviderId, defaultModel, sessions, tools, market, cards, spaces,
      }));
    } catch (e) { /* 忽略 */ }
  }

  /* ---------- 事件 ---------- */
  function on(event, cb) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(cb);
    return () => listeners.get(event).delete(cb);
  }
  function emit(event) {
    const set = listeners.get(event);
    if (set) [...set].forEach((cb) => cb());
  }
  function once(event, cb) {
    const off = on(event, () => { off(); cb(); });
    return off;
  }

  /* ---------- 工具 ---------- */
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
  }

  function providerById(id) { return state.providers.find((p) => p.id === id) || null; }
  function defaultProvider() { return providerById(state.defaultProviderId) || state.providers[0]; }

  /* ---------- 主题（深色 / 浅色 / 跟随系统） ---------- */
  const THEME_ORDER = ['system', 'light', 'dark'];
  const THEME_LABEL = { system: '跟随系统', light: '浅色', dark: '深色' };
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function resolvedTheme() {
    if (state.theme === 'light' || state.theme === 'dark') return state.theme;
    return darkQuery.matches ? 'dark' : 'light';
  }
  function applyTheme() {
    document.documentElement.dataset.theme = resolvedTheme();
  }
  function cycleTheme() {
    const i = THEME_ORDER.indexOf(state.theme || 'system');
    state.theme = THEME_ORDER[(i + 1) % THEME_ORDER.length];
    saveState();
    applyTheme();
    render(false);
    toast(`主题：${THEME_LABEL[state.theme]}（当前${resolvedTheme() === 'light' ? '浅色' : '深色'}）`);
  }

  /** Operit 标志：蓝色圆底 + 小动物头像（近似真机 logo） */
  function logo(size) {
    return `<span class="logo" style="width:${size}px;height:${size}px">
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="24" fill="#2f7ad8"/>
        <ellipse cx="24" cy="27.5" rx="12" ry="10.5" fill="#f3f6fc"/>
        <path d="M12.5 18.5c.6-4.4 5.4-7.5 11.5-7.5s10.9 3.1 11.5 7.5" stroke="#f3f6fc" stroke-width="3.4" stroke-linecap="round"/>
        <circle cx="19.6" cy="25.4" r="2.1" fill="#1b3a63"/>
        <circle cx="28.4" cy="25.4" r="2.1" fill="#1b3a63"/>
        <path d="M24 29.4c1.7 0 2.9.9 2.9 2 0 1.2-1.2 2-2.9 2s-2.9-.8-2.9-2c0-1.1 1.2-2 2.9-2Z" fill="#1b3a63" opacity=".9"/>
        <path d="M35 31.5c2.6 1.2 4 3.8 3.4 6.4" stroke="#f3f6fc" stroke-width="3" stroke-linecap="round"/>
      </svg>
    </span>`;
  }

  /* ---------- 初始引导：页码 + 外框 ---------- */
  const OB_META = {
    'ob/agreement': { label: '用户协议', n: 2, t: 4 },
    'ob/backup': { label: '存储位置', n: 3, t: 4 },
    'ob/mode': { label: '启动方式', n: 4, t: 4 },
    'ob/permission': { label: '系统授权', n: 5, t: 7 },
    'ob/backupdir': { label: '每日聊天备份', n: 6, t: 7 },
    'ob/model': { label: '模型配置', n: 7, t: 7 },
  };

  function obChrome(key, bodyHtml, primaryHtml) {
    const meta = OB_META[key] || { label: '', n: 1, t: 1 };
    const first = key === 'ob/agreement';
    return `
      <div class="page ob-page">
        <div class="ob-top">
          ${logo(30)}
          <span class="ob-brand">Operit</span>
          <button class="ob-skip" data-action="ob-skip">跳过</button>
        </div>
        <div class="ob-body">${bodyHtml}</div>
        <div class="ob-bottom">
          <button class="ob-back" data-action="ob-back" ${first ? 'disabled' : ''}>${I.arrowL}</button>
          <div class="ob-pill">
            <span class="lbl">
              <b>${meta.label}</b>
              <span class="track"><i style="width:${Math.round((meta.n / meta.t) * 100)}%"></i></span>
            </span>
            <span class="num">${meta.n}/${meta.t}</span>
          </div>
          ${primaryHtml || ''}
        </div>
      </div>`;
  }

  const obHead = (icon, chip, title, desc, extra) => `
    <div class="ob-chip"><span>${icon}</span>${chip}</div>
    <h1 class="ob-h1">${title}</h1>
    <p class="ob-desc">${desc}</p>
    ${extra || ''}`;

  /* ---------- 视图 ---------- */
  const views = {};

  /* 0 · 欢迎 */
  views['ob/intro'] = () => ({
    html: `
      <div class="page ob-page">
        <div class="ob-intro">
          ${logo(92)}
          <h2>Operit</h2>
          <p class="tagline">让日常任务，从这里变得简单</p>
          <div class="foot">
            <button class="btn-lav" id="ob-start" data-action="ob-start">开始 <span>→</span></button>
          </div>
        </div>
      </div>`,
  });

  /* 1 · 用户协议 */
  views['ob/agreement'] = () => ({
    html: obChrome('ob/agreement', `
      ${obHead(I.info, '用户协议', '用户协议与隐私政策',
        '请阅读本协议。确认同意后，才能继续完成设备设置。',
        '<div class="ob-version">版本：2026-07-15</div>')}
      <div class="doc-box">
        <h4>人话版协议（非法律版本）</h4>
        <p>和你一样，我们看到一长串用户协议的时候也会感觉头大，所以我们把中文严谨版协议压缩成这份相对来说更便于理解的版本。</p>
        <p class="strong">若这份“人话版协议”与中文严谨版不一致，以中文严谨版为准。</p>
        <p>Operit 2 是在您的设备上运行的开源客户端。我们不运营模型推理服务、不托管聊天记录，也不向您提供共享 API Key。您配置云模型、语音、搜索、绘图、MCP 或其他网络功能时，数据会直接发送给相应服务商，并受其条款和隐私政策约束；本地模型在设备内推理。</p>
        <p>应用可能使用文件、终端、自动化、系统授权、Root、ADB 和扩展等能力。请在授权前确认这些能力的用途与影响，并自行承担相应风险。</p>
        <p>聊天记录默认保存在本机。卸载应用会一并删除这些数据，除非你提前备份。</p>
        <p>AI 生成的内容可能不准确。涉及支付、删除数据、系统设置变更等操作前，请自行确认。</p>
      </div>`,
      `<button class="btn-lav" id="ob-agree" data-action="ob-agree">同意 ✓</button>`),
  });

  /* 2 · 存储位置 */
  views['ob/backup'] = () => {
    const dir = '/data/user/0/app.operit.fi…';
    return {
      html: obChrome('ob/backup', `
        ${obHead(I.folder, '存储位置', '确认本地存储位置',
          '运行时数据和工作区数据相互独立，可以直接输入路径或分别选择目录。')}
        <div class="mfield" style="margin-top:22px">
          <span class="mlabel">运行时目录</span>
          <input id="ob-runtime-dir" value="${dir}">
          <button class="mfield-act" data-action="toast" data-msg="已打开目录选择（演示）">${I.folder}</button>
        </div>
        <div class="mfield">
          <span class="mlabel">工作区目录</span>
          <input id="ob-workspace-dir" value="${dir}">
          <button class="mfield-act" data-action="toast" data-msg="已打开目录选择（演示）">${I.folder}</button>
        </div>
        <p class="ob-note">这两个目录会分别保存运行时状态和用户工作区，确认后由本机 Host 直接挂载。</p>`,
        `<button class="btn-lav" id="ob-backup-next" data-action="ob-backup-next">确认 →</button>`),
    };
  };

  /* 3 · 启动方式 */
  views['ob/mode'] = () => {
    const mode = state.ob.mode;
    const card = (id, icon, title, desc) => `
      <button class="mcard ${mode === id ? 'on' : ''}" id="ob-mode-${id}" data-action="ob-mode" data-mode="${id}">
        <span class="mci">${icon}</span>
        <span class="mct"><b>${title}</b><small>${desc}</small></span>
        <span class="mcr"></span>
      </button>`;
    return {
      html: obChrome('ob/mode', `
        ${obHead(I.sliders, '启动方式', '选择上手方式',
          '可以配置新环境、导入 Operit1 数据、加入已有设备空间，或从以前的备份恢复聊天记录。')}
        <div style="height:18px"></div>
        ${card('quickStart', I.spark, '快速开始', '配置模型供应商，直接完成基础设置')}
        ${card('operit1Import', I.layers, '从 Operit1 导入', '导入旧版配置和数据')}
        ${card('deviceSpace', I.monitor, '加入已有设备空间', '扫描附近设备空间，加入后直接同步模型和数据')}
        ${card('chatRestore', I.refresh, '从以前的备份恢复', '找回重装前或卸载前保存在外部目录的聊天记录')}`,
        `<button class="btn-lav" id="ob-mode-next" data-action="ob-mode-next" ${mode ? '' : 'disabled'}>继续 →</button>`),
    };
  };

  /* 4 · 系统授权 */
  const PERMISSIONS = [
    { id: 'notification', icon: 'bell', title: '通知', desc: 'Host 需要通知授权来显示前台服务、任务进度和工具执行结果。', ask: '是否允许“Operit2”发送通知？' },
    { id: 'location', icon: 'globe', title: '位置信息', desc: '用于附近设备发现、基于位置的搜索与天气等能力。', ask: '是否允许“Operit2”获取此设备的位置信息？' },
    { id: 'bluetooth', icon: 'ring', title: '蓝牙连接', desc: 'Host 需要蓝牙扫描与连接授权来发现和连接设备。', ask: '是否允许“Operit2”获取附近设备信息？' },
    { id: 'overlay', icon: 'panel', title: '悬浮入口', desc: 'Host 需要系统悬浮窗授权来在其他应用中显示入口。' },
    { id: 'battery', icon: 'pulse', title: '持续任务', desc: '用于后台同步、协作和长任务。「已授权」表示已忽略 Android 电池优化。' },
    { id: 'shizuku', icon: 'shield', title: '内置 Shizuku', desc: '可选。已随 Operit 内置，通过 Root 或无线调试激活即可使用，无需另外安装 Shizuku。' },
  ];

  views['ob/permission'] = () => {
    const perms = state.ob.permissions;
    const pending = state.ob.pendingPerm;
    const perm = PERMISSIONS.find((p) => p.id === pending);
    return {
      html: obChrome('ob/permission', `
        ${obHead(I.shield, '系统授权', '授权必要权限',
          '这些权限用于 Host 与系统能力，未授权的功能将不可用；也可以稍后在「设置 → 工具与权限」补上。')}
        <div style="height:16px"></div>
        ${PERMISSIONS.map((p) => {
          const ok = !!perms[p.id];
          return `
            <div class="pcard ${ok ? 'granted' : ''}">
              <span class="pci">${ok ? I.check : ''}</span>
              <div class="ptx">
                <b>${p.title}</b>
                <p>${p.desc}</p>
              </div>
              ${ok
                ? '<span class="pca">已授权</span>'
                : `<button class="pca" id="ob-perm-${p.id}" data-action="ob-perm" data-perm="${p.id}">去授权</button>`}
            </div>`;
        }).join('')}`,
        `<button class="btn-lav" id="ob-perm-next" data-action="ob-perm-next">继续 →</button>`)
        + (perm ? `
        <div class="pd-dim"></div>
        <div class="pd">
          <div class="pdi">${I[perm.id === 'notification' ? 'bell' : perm.id === 'bluetooth' ? 'layers' : 'globe']}</div>
          <b>${perm.ask}</b>
          <p>${perm.desc}</p>
          <div class="pd-actions">
            <button data-action="perm-deny">禁止</button>
            <button data-action="perm-allow">始终允许</button>
          </div>
        </div>` : ''),
    };
  };

  /* 5 · 每日聊天备份 */
  views['ob/backupdir'] = () => {
    const dir = state.ob.backupDir;
    return {
      html: obChrome('ob/backupdir', `
        <div class="ob-plain">
          <h1 class="ob-h1">选择你的备份目录</h1>
          <p class="ob-desc">每天自动备份聊天记录、消息版本、收藏和用量统计等数据库内容，保留最近 10 份。不包含模型配置、附件原文件、工作区或独立插件数据。</p>
          <p class="ob-desc">请选择应用外的文件夹，确保卸载后备份仍保留。iPhone 和 iPad 请在 iCloud Drive 或其他外部文件提供者中选择目录。</p>
          <p class="ob-desc">${dir
            ? `当前备份目录：<b>${esc(dir)}</b>`
            : '尚未设置备份目录，或原目录已不存在、无法访问。请选择目录以开启每日聊天备份。'}</p>
          <div class="ob-row">
            <button class="btn-lav sm" id="ob-backupdir-pick" data-action="ob-backupdir-pick">${I.folder} 选择备份目录</button>
            <button class="btn-text" id="ob-backupdir-later" data-action="ob-backupdir-next">稍后设置</button>
          </div>
        </div>`,
        `<button class="btn-lav" id="ob-backupdir-next" data-action="ob-backupdir-next" ${dir ? '' : 'disabled'}>继续 →</button>`),
    };
  };

  /* 6 · 模型配置 */
  views['ob/model'] = () => {
    const ob = state.ob;
    const provider = OB_PROVIDERS.find((p) => p.id === ob.providerPick) || OB_PROVIDERS[0];
    const models = ob.fetchedModels.length ? ob.fetchedModels : [];
    return {
      html: obChrome('ob/model', `
        ${obHead(I.spark, '模型配置', '完成模型配置', '选择模型供应商，填写 API Key，拉取并设置默认模型。')}
        <div style="height:20px"></div>
        <div class="mfield focus">
          <span class="mlabel">模型供应商</span>
          <select id="ob-provider" data-action="ob-provider">
            ${OB_PROVIDERS.map((p) => `<option value="${p.id}" ${p.id === provider.id ? 'selected' : ''}>${p.name}</option>`).join('')}
          </select>
          <span class="mchev">${I.chevD}</span>
        </div>
        <div class="mfield filled">
          <span class="mlabel">服务地址</span>
          <input id="ob-endpoint" value="${esc(provider.endpoint)}">
          <span class="mchev">${I.chevD}</span>
        </div>
        <div class="mfield filled">
          <span class="mlabel">API Key</span>
          <input id="ob-key" placeholder="API Key" value="${esc(ob.key)}">
        </div>
        <button class="btn-olive" id="ob-model-fetch" data-action="ob-model-fetch" ${ob.fetching ? 'disabled' : ''}>
          ${I.refresh}<span>${ob.fetching ? '正在拉取模型…' : '拉取可用模型'}</span>
        </button>

        ${models.length ? `
          <div class="seg full" style="margin-top:20px">
            <button class="${ob.scope === 'fetched' ? 'on' : ''}" data-action="ob-scope" data-scope="fetched">仅拉取到的</button>
            <button class="${ob.scope === 'history' ? 'on' : ''}" data-action="ob-scope" data-scope="history">包含历史</button>
          </div>
          <div class="mfield focus" style="margin-top:14px">
            <span class="mlabel">默认模型</span>
            <select id="ob-model-pick" data-action="ob-model-pick">
              <option value="">请选择</option>
              ${models.map((m) => `<option value="${esc(m)}" ${m === ob.defaultModelPick ? 'selected' : ''}>${esc(m)}</option>`).join('')}
            </select>
            <span class="mchev">${I.chevD}</span>
          </div>` : ''}`,
        `<button class="btn-lav" id="ob-model-done" data-action="ob-model-done" ${ob.defaultModelPick ? '' : 'disabled'}>继续 →</button>`),
    };
  };

  /* ---------- 主界面：聊天页 ---------- */
  const SPARK = `${I.spark}`;

  function ctxPanelHtml() {
    return `
      <div class="pop ctx-pop">
        <div class="pp-head">
          <b>上下文占用</b>
          <div class="seg"><span class="on">分段</span><span>仪表</span></div>
          <button class="pp-icon" data-action="toast" data-msg="已刷新占用（演示）">${I.refresh}</button>
          <span class="pp-chip">压缩</span>
        </div>
        <div class="ctx-line">
          <div class="ctx-main"><b>0</b><span>/ 172k（最大 203k）</span></div>
          <div class="ctx-side">入 0 · 出 0<br><span>缓存命中 —</span></div>
        </div>
        <div class="ctx-bar"><i></i></div>
        <div class="ctx-chips">
          <span><i class="d"></i>窗口 0</span>
          <span><i class="d"></i>输入 0</span>
          <span><i class="d"></i>输出 0</span>
          <span class="muted">剩余 172k</span>
        </div>
        <div class="pp-div"></div>
        <div class="pp-head">
          <b>节点与路由</b>
          <span class="badge-green">● 1/1</span>
          <span class="pp-muted">名/态</span>
          <button class="pp-icon" data-action="toast" data-msg="添加节点（演示）">${I.plus}</button>
        </div>
        <div class="node-row">
          <span class="node-dot">${I.ring}</span>
          <span class="node-name">android-ANN-AN00</span>
          <span class="chip-run">运行</span>
        </div>
      </div>`;
  }

  function plusMenuHtml() {
    return `
      <div class="pop plus-pop">
        <div class="pop-label">输入</div>
        <div class="plus-grid">
          <button class="plus-cell" data-action="toast" data-msg="选择文件（演示）">
            <span class="pc-ico">${I.terminal2}</span><span>文件</span>
          </button>
          <button class="plus-cell" data-action="toast" data-msg="选择照片（演示）">
            <span class="pc-ico">${I.image}</span><span>照片</span>
          </button>
          <button class="plus-cell" data-action="toast" data-msg="调用相机（演示）">
            <span class="pc-ico">${I.camera}</span><span>拍照</span>
          </button>
        </div>
        <div class="pop-label">上下文与能力</div>
        <button class="pop-row" data-action="toast" data-msg="技能与工具包（演示）">
          <span class="pr-ico">${I.spark}</span>
          <span class="pr-tx"><b>技能与工具包</b><small>Package · Skill · MCP</small></span>
          <span class="pr-a">${I.chevR}</span>
        </button>
        <button class="pop-row" data-action="toast" data-msg="设备实时感知（演示）">
          <span class="pr-ico">${I.pulse}</span>
          <span class="pr-tx"><b>设备实时感知</b><small>屏幕内容 · 当前通知 · 当前…</small></span>
          <span class="pr-badge">3</span>
        </button>
      </div>`;
  }

  function ctrlMenuHtml() {
    return `
      <div class="pop ctrl-pop">
        <div class="seg full">
          <button class="on" data-action="ctrl-tab" data-tab="ctrl">控制</button>
          <button data-action="toast" data-msg="插件 0/2（演示）">插件 <span class="seg-num">0/2</span></button>
        </div>
        <div class="ctrl-head"><span>工具</span><span class="pp-muted">仅限当前工作区读写</span></div>
        <div class="seg full tools">
          <button>禁用</button>
          <button data-action="toast" data-msg="已切换为只读（演示）">只读</button>
          <button class="on" data-action="toast" data-msg="已切换为读写（演示）">读写</button>
          <button data-action="toast" data-msg="已切换为完整（演示）">完整</button>
        </div>
        <div class="ctrl-head" style="margin-top:16px"><span>行为</span></div>
        <div class="pop-row static">
          <span class="pr-ico">${I.pulse}</span>
          <span class="pr-tx"><b>流式输出</b><small>逐字实时输出响应</small></span>
          <span class="toggle"><i></i></span>
        </div>
      </div>`;
  }

  function modelSheetHtml() {
    const dp = defaultProvider();
    return `
      <div class="pop model-pop">
        <div class="ms-row">
          <span class="ms-k">${I.spark} 思考程度：</span>
          <span class="ms-v">enabled</span>
          <span class="toggle"><i></i></span>
        </div>
        <div class="ms-row">
          <span class="ms-k">模型 <b>${esc(state.defaultModel || '未选择')}</b>
            <span class="pp-muted">· ${esc(dp ? dp.name : '未配置')}</span></span>
          <button class="pp-chip" data-action="model-config">配置管理</button>
        </div>
        <div class="ms-prov">
          <span class="ms-prov-ico">${I.spark}</span>
          <span>${esc(dp ? dp.name : '未配置')}</span>
          <span class="ms-cnt">${(dp && dp.models.length) || 0} ${I.chevD}</span>
        </div>
      </div>`;
  }

  function drawerHtml() {
    if (!drawerOpen) return '';
    return `
      <div class="drawer-dim" data-action="drawer-close"></div>
      <aside class="drawer">
        <div class="dr-head">
          <b>Operit</b>
          <span class="dr-chip">工作区</span>
        </div>
        <div class="dr-newrow">
          <button class="dr-new" id="drawer-new-chat" data-action="drawer-new">${I.plus} 新建对话</button>
          <button class="dr-search" id="dr-search" data-action="toast" data-msg="搜索会话（演示）">${I.search}</button>
        </div>
        <div class="dr-scroll">
          <div class="dr-ghead" data-action="toast" data-msg="未关联项目（演示）">
            <span>未关联项目</span>
            <span class="gr">${I.dots}${I.chevU}</span>
          </div>
          <div class="dr-ghead sub">
            <span class="gi">${I.folder} 未分组</span>
            <span class="gr">${I.dots}${I.chevU}</span>
          </div>
          ${state.sessions.map((s) => `
            <div class="dr-item ${s.id === state.activeChat ? 'on' : ''}" data-action="drawer-chat" data-id="${s.id}">
              <span class="drag">${I.drag}</span>
              <span class="t">${esc(s.title)}</span>
              <span class="more">${I.dots}</span>
            </div>`).join('')}
          <div class="dr-kit" id="dr-kit" data-action="toast" data-msg="编程套装（演示）">
            <span class="gi">${I.terminal} 编程套装</span>
            <span class="dot"></span>
          </div>
        </div>
        <div class="dr-foot">
          <button class="dr-pill" id="dr-pack" data-action="toast" data-msg="包管理（演示）">${I.package} 包管理</button>
          <button class="dr-pill" id="drawer-settings" data-action="drawer-settings">${I.gear} 设置</button>
          <button class="dr-pill icon" id="drawer-theme" data-action="theme-toggle" title="主题：${THEME_LABEL[state.theme || 'system']}">${resolvedTheme() === 'light' ? I.moon : I.sun}</button>
        </div>
      </aside>`;
  }

  function chatHtml() {
    const s = state.sessions.find((x) => x.id === state.activeChat) || state.sessions[0];
    return `
      <div class="page main-page">
        <div class="topbar">
          <button class="tb-icon" id="nav-menu" data-action="drawer-open" title="会话与设置">${I.menu}</button>
          <div class="ttl">${esc(s.title)}</div>
          <button class="ctx-pill" id="ctx-pill" data-action="ctx-toggle">
            <span class="pill-ring">${I.ring}</span>
            <span>0%</span><span class="sep">·</span><span>本机</span>
            ${I.chevD}
          </button>
          <button class="tb-icon" id="nav-workbench" data-action="wb-toggle" title="工作区侧边栏">${I.panel}</button>
        </div>

        ${ui.ctx ? ctxPanelHtml() : ''}

        ${s.messages.length ? `
          <div class="chat-scroll" id="chat-list">
            ${s.messages.map((m) => `
              <div class="msg ${m.role === 'user' ? 'user' : 'bot'}">
                ${m.role === 'user' ? '' : `<div class="mav">${logo(24)}</div>`}
                <div class="bubble">${esc(m.text)}</div>
              </div>`).join('')}
          </div>` : `
          <div class="chat-empty">
            <div class="hero">有什么可以帮你？<span class="caret"></span></div>
            <div class="hero-sub">新对话已就绪，随时开始</div>
          </div>`}

        <div class="composer">
          <div class="cmp-input">
            <textarea id="chat-input" rows="1" placeholder="向 Operit 提问"></textarea>
            <button class="cmp-icon" data-action="toast" data-msg="展开输入区（演示）">${I.expand}</button>
          </div>
          <div class="cmp-row">
            <button class="model-chip" id="model-chip" data-action="model-sheet-toggle">
              ${I.spark}<span>${esc(state.defaultModel || '选择模型')}</span>${I.chevD}
            </button>
            <div class="cmp-actions">
              <button class="cmp-icon" data-action="ctrl-toggle" title="控制与插件">${I.sliders}</button>
              <button class="cmp-icon" id="cmp-plus" data-action="plus-toggle" title="附件与能力">${ui.plus ? I.close : I.plus}</button>
              <button class="mic" id="chat-send" data-action="chat-send" title="发送">${I.mic}</button>
            </div>
          </div>
        </div>

        ${ui.plus ? plusMenuHtml() : ''}
        ${ui.ctrl ? ctrlMenuHtml() : ''}
        ${ui.modelSheet ? modelSheetHtml() : ''}
        ${drawerHtml()}
      </div>`;
  }

  views['main'] = () => ({
    html: chatHtml(),
    mounted: () => {
      const list = $('#chat-list');
      if (list) list.scrollTop = list.scrollHeight;
      const input = $('#chat-input');
      if (input) {
        const grow = () => {
          input.style.height = 'auto';
          const h = input.scrollHeight + 2;
          input.style.height = Math.min(h, 110) + 'px';
          input.style.overflowY = h > 110 ? 'auto' : 'hidden';
        };
        grow();
        input.addEventListener('input', grow);
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); }
        });
      }
    },
  });
  views['chat'] = views['main'];

  /* ---------- 右侧边栏：工作区（工件标签页） ---------- */
  const ART_LABEL = { terminal: '手动终端', browser: 'about:blank', device: '主屏幕' };

  function activeArtifact() {
    const a = state.artActive;
    if (!a) return null;
    const item = (state.artifacts[a.type] || []).find((x) => x.id === a.id);
    return item ? Object.assign({ type: a.type }, item) : null;
  }

  const artTerminalHtml = () => `
    <div class="term">
      <div class="term-body">
        <p>cd '/data/user/0/app.operit/files/runtime/identities/identity-1797791220073-0560760e/data/chat_outputs/2026-12-21_03-00-22-242'</p>
        <p>localhost:/data/user/0/app.operit/files/runtime/identities/identity-1797791220073-0560760e/data/chat_outputs/2026-12-21_03-00-22-242# <i class="term-caret"></i></p>
      </div>
      <div class="term-keys">
        ${['ESC', '/', '—', 'HOME', '↑', 'END', 'PGUP', '⇧', 'CTRL', 'ALT', '←', '↓', '→', 'PGDN']
          .map((k, i) => `<button class="term-key ${i > 6 ? 'dim' : ''}" data-action="wb-key">${k}</button>`).join('')}
      </div>
    </div>`;

  const artBrowserHtml = () => `
    <div class="br">
      <div class="br-bar">
        <button class="br-ico" data-action="toast" data-msg="后退（演示）">${I.arrowL}</button>
        <button class="br-ico" data-action="toast" data-msg="前进（演示）">${I.arrowR}</button>
        <button class="br-ico" data-action="toast" data-msg="刷新（演示）">${I.refresh}</button>
        <div class="br-url">${I.globe}<span>about:blank</span></div>
        <button class="br-ico" data-action="toast" data-msg="收藏（演示）">${I.star || I.plus}</button>
        <button class="br-ico" data-action="toast" data-msg="新建标签页（演示）">${I.plus}</button>
        <button class="br-ico" data-action="toast" data-msg="更多（演示）">${I.dots}</button>
      </div>
      <div class="br-page">about:blank</div>
    </div>`;

  const artDeviceHtml = () => `
    <div class="dev">
      <div class="dev-err">
        <b>INTERNAL_ERROR:</b>
        <p>PlatformException(OWNER_SYSTEM_OPERATION_ERROR, ui_automation failed: java.lang.IllegalStateException: Remote device capture requires Android 11 or later; null, null)</p>
        <p class="dev-loc">Rust error location: /operit/core/crates/runtime/application/src/services/RuntimeDeviceSurfaceService.rs:459:5</p>
        <button class="dev-retry" id="wb-retry" data-action="wb-retry">重试</button>
      </div>
      <div class="dev-bar">
        <button class="dev-act" data-action="toast" data-msg="接管设备（演示）">${I.ring} 接管</button>
        <button class="dev-act off" data-action="toast" data-msg="先接管再输入">${I.keyboard} 输入</button>
        <button class="dev-act off" data-action="toast" data-msg="先接管再发快捷键">${I.terminal2} 快捷键</button>
        <button class="br-ico" data-action="toast" data-msg="更多（演示）">${I.dots}</button>
      </div>
    </div>`;

  views['workbench'] = () => {
    const art = activeArtifact();
    const term = state.artifacts.terminal;
    const brw = state.artifacts.browser;
    const dev = state.artifacts.device;
    const listRow = (type, a) => `
      <div class="wb-item" id="wb-${type}-${a.id}">
        <div>
          <b>${esc(a.title)}</b>
          <small>${esc(a.sub)}</small>
        </div>
        <button class="wb-x" data-action="wb-close-one" data-type="${type}" data-id="${a.id}" title="关闭">${I.close}</button>
      </div>`;
    return {
      html: `
        <div class="page wb-page">
          <div class="wb-head">
            <button class="wb-home" id="wb-home" data-action="wb-home">${I.home} 主页</button>
            ${art ? `<button class="wb-tab" id="wb-tab-active" data-action="wb-close">${art.type === 'browser' ? I.globe : art.type === 'device' ? I.monitor : I.terminal2} ${esc(art.title)} <span class="wb-x2">${I.close}</span></button>` : ''}
            <button class="tb-icon ${art ? 'on' : ''}" id="wb-toggle" data-action="wb-toggle" title="工作区">${I.panel}</button>
          </div>
          ${art ? (art.type === 'terminal' ? artTerminalHtml()
            : art.type === 'browser' ? artBrowserHtml() : artDeviceHtml()) : `
          <div class="list-scroll">
            <h2 class="wb-h">工作区（可选）</h2>
            <p class="wb-desc">可直接生成文档、图片和小脚本。创建工作区后会同时准备共享工作区和非共享工作区；开发项目请使用非共享工作区。</p>
            <div class="wb-acts">
              <button class="btn-lav sm" id="wb-create" data-action="wb-create">${I.plus} 创建工作区</button>
              <button class="wb-pick" id="wb-pick" data-action="wb-pick">${I.folder} 选择现有工作区</button>
            </div>

            ${(state.spaces || []).map((s) => `
              <div class="wb-row" id="wb-space-${s.id}">${I.folder}<span>${esc(s.name)}</span></div>`).join('')}

            <div class="wb-row">
              ${I.folder}<span>对话产出</span>
              <small>/operitapp/outputs/2026-12-21_03-00-22-242</small>
            </div>

            <div class="wb-sec">
              <span>${I.terminal} 终端工件</span>
              <span class="wb-plus">
                <button class="wb-add" id="wb-add-terminal" data-action="wb-add" data-type="terminal" title="新建终端">${I.plus}</button>
                ${I.chevD}
              </span>
            </div>
            ${term.length ? term.map((a) => listRow('terminal', a)).join('') : '<p class="wb-empty">暂无运行中的终端会话</p>'}

            <div class="wb-sec">
              <span>${I.globe} 浏览器工件</span>
              <span class="wb-plus">
                <button class="wb-add" id="wb-add-browser" data-action="wb-add" data-type="browser" title="打开浏览器页面">${I.plus}</button>
                ${I.chevD}
              </span>
            </div>
            ${brw.length ? brw.map((a) => listRow('browser', a)).join('') : '<p class="wb-empty">暂无打开的浏览器页面</p>'}

            <div class="wb-sec">
              <span>${I.panel} 设备界面工件</span>
              <span class="wb-plus">
                <button class="wb-add" id="wb-add-device" data-action="wb-add" data-type="device" title="打开设备界面">${I.plus}</button>
                ${I.chevD}
              </span>
            </div>
            ${dev.length ? dev.map((a) => listRow('device', a)).join('') : '<p class="wb-empty">暂无打开的界面</p>'}
          </div>`}
        </div>`,
    };
  };

  /* ---------- 设置 ---------- */
  const headBack = (title) => `
    <div class="list-head">
      <button class="tb-icon" data-action="back">${I.arrowL}</button>
      <h1>${title}</h1>
    </div>`;

  const srow = (o) => `
    <button class="srow" ${o.id ? `id="${o.id}"` : ''} ${o.action ? `data-action="${o.action}"` : o.page ? `data-action="nav" data-page="${o.page}"` : `data-action="toast" data-msg="${o.msg || '演示'}"`}>
      <span class="si">${o.icon}</span>
      <span class="st"><b>${o.title}</b><small>${o.desc}</small></span>
      ${o.arrow ? `<span class="sa">${I.chevR}</span>` : ''}
    </button>`;

  views['settings'] = () => ({
    html: `
      <div class="page">
        <div class="list-head">
          <button class="tb-icon" data-action="back" title="返回对话">${I.menu}</button>
          <h1>设置</h1>
        </div>
        <div class="list-scroll">
          <div class="card" style="margin-bottom:4px">
            ${srow({ id: 'nav-settings-storage', page: 'settings/storage', icon: I.monitor, title: '设备空间', desc: '连接、同步、协同' })}
          </div>

          <div class="group-label">AI 与创作</div>
          <div class="card">
            ${srow({ id: 'nav-settings-model', page: 'settings/model', icon: I.bot, title: '模型与 AI', desc: '模型、Key、上下文' })}
            ${srow({ id: 'nav-settings-character', page: 'settings/character', icon: I.bot, title: '角色卡', desc: '人设、开场白、示例对话' })}
            ${srow({ id: 'nav-settings-local', page: 'settings/local-model', icon: I.chip, title: '本地模型', desc: 'LLM、下载、STT / TTS' })}
            ${srow({ id: 'nav-settings-token', page: 'settings/token', icon: I.pulse, title: 'Token 用量报告', desc: '模型用量、缓存与费用' })}
          </div>

          <div class="group-label">工作与自动化</div>
          <div class="card">
            ${srow({ id: 'nav-settings-tools', page: 'settings/tools', icon: I.wrench, title: '工具与权限', desc: 'AI 能力、系统授权、扩展' })}
            ${srow({ id: 'nav-settings-workspace', page: 'settings/workspace', icon: I.terminal, title: '工作区与浏览器', desc: '文件、终端、浏览器' })}
          </div>

          <div class="group-label">显示与交互</div>
          <div class="card">
            ${srow({ id: 'nav-settings-behavior', page: 'settings/behavior', icon: I.sliders, title: '全局行为设置', desc: '应用语言、聊天布局与输入交互' })}
            ${srow({ id: 'nav-settings-appearance', page: 'settings/appearance', icon: I.palette, title: '外观与交互', desc: '主题、气泡与交互' })}
          </div>

          <div class="group-label">数据与系统</div>
          <div class="card">
            ${srow({ id: 'nav-settings-data', page: 'settings/data', icon: I.database, title: '数据与备份', desc: '本地备份、导入与导出' })}
            ${srow({ id: 'settings-about', page: 'settings/about', icon: I.info, title: '关于 Operit', desc: '版本、源码、开源许可' })}
          </div>
        </div>
      </div>`,
  });

  views['settings/tools'] = () => ({
    html: `
      <div class="page">
        ${headBack('工具与权限')}
        <div class="list-scroll">
          <div class="group-label">系统授权</div>
          <div class="card">
            ${srow({ id: 'nav-tools-aimode', page: 'settings/tools/ai-mode', icon: I.shield, title: 'AI 能力模式', desc: '禁用 / 只读 / 读写 / 完整权限；沙盒建议保持开启' })}
            ${srow({ id: 'nav-settings-shizuku', page: 'settings/shizuku', icon: I.shield, title: '内置 Shizuku', desc: '已内置于 Operit，无需单独安装；通过 Root 或无线调试激活' })}
            ${srow({ id: 'nav-tools-uiauto', page: 'settings/tools/ui-auto', icon: I.chip, title: 'UI 自动化（手机控制）', desc: '可选，默认关闭；开启后 AI 才能点屏、滑动、读界面' })}
            ${srow({ icon: I.bell, title: '通知', desc: '显示前台服务、任务进度与工具执行结果', msg: '通知（演示）' })}
            ${srow({ icon: I.pulse, title: '持续任务', desc: '后台同步、协作与长任务，需要忽略电池优化', msg: '持续任务（演示）' })}
          </div>
          <div class="group-label">扩展</div>
          <div class="card">
            ${srow({ id: 'nav-tools-ext', page: 'settings/tools/ext', icon: I.package, title: '扩展管理', desc: '扩展 21 · 市场；插件与脚本包开关、依赖状态' })}
            ${srow({ id: 'nav-tools-market', page: 'settings/tools/market', icon: I.grid, title: '插件市场', desc: 'MCP、技能包、工具包与自动化脚本' })}
            ${srow({ id: 'nav-tools-browser', page: 'settings/tools/browser', icon: I.globe, title: '浏览器自动化', desc: '默认关闭；让 AI 打开网页、点按钮、抓取内容' })}
            ${srow({ icon: I.terminal, title: '终端与命令', desc: '在对话中执行命令、读写工作区文件', msg: '终端与命令（演示）' })}
          </div>
        </div>
      </div>`,
  });

  /* ---------- 扩展管理（扩展 / 市场） ---------- */
  const EXT_PLUGINS = [
    { id: 'zombie', name: '僵尸插件', ver: 'v0.0.3', on: false, badge: '仅本机', desc: '演示用的空插件，用来验证插件加载链路。' },
    { id: 'target', name: '目标模式', ver: 'v0.1.2', on: false, badge: '设备空间', desc: '给任务设定目标与验收条件，按目标逐步推进。' },
    { id: 'devkit', name: '编程套装', ver: 'v0.4.0', on: true, badge: '设备空间', desc: '代码编辑、构建与运行环境的一站式工具包。' },
    { id: 'rolecard', name: '角色卡', ver: 'v0.2.1', on: false, badge: '依赖异常', warn: true, desc: '角色卡编辑与运行，依赖模型能力配置。' },
    { id: 'plan', name: '计划模式', ver: 'v0.1.0', on: true, badge: '设备空间', desc: '先出计划再执行，含子包「计划模式工具」1 个。' },
    { id: 'admin', name: '超级管理员', ver: 'v0.0.9', on: false, badge: '仅本机', desc: '系统级操作入口，高风险，默认关闭。' },
  ];
  const EXT_SCRIPTS = [
    { id: 'ai-chat', name: 'AI 相互对话', on: false, desc: '让两个模型互相对话，用于压测与自检。' },
    { id: 'browser-op', name: 'Browser 自动化操作', on: false, desc: '打开网页、点按钮、抓取内容，需浏览器自动化开启。' },
    { id: 'crossref', name: 'Crossref 学术文献查询', on: false, desc: '按 DOI / 关键词检索文献元数据。' },
    { id: 'platform-editor', name: 'Operit 平台编辑器', on: true, desc: '页面与工件的可视化编辑。' },
    { id: 'file-plus', name: '增强文件工具', on: true, desc: '批量重命名、按内容检索、压缩解压。' },
    { id: 'timer', name: '时间', on: true, desc: '定时与延迟触发，供自动化编排使用。' },
  ];

  views['settings/tools/ext'] = () => {
    const tab = state.ext.tab || '扩展';
    const enabled = state.ext.enabled || {};
    const isOn = (id, def) => (enabled[id] === undefined ? def : !!enabled[id]);
    const item = (p, isScript) => `
      <div class="ext-item ${p.warn ? 'warn' : ''}" id="ext-${p.id}">
        <div class="ext-ico">${isScript ? I.terminal2 : I.package}</div>
        <div class="ext-tx">
          <b>${p.name}</b>
          <small>${isScript ? '脚本包' : `${p.ver} · ${p.badge}`}${p.warn ? ' · 依赖异常' : ''}</small>
          <em>${p.desc}</em>
        </div>
        <button class="toggle ${isOn(p.id, p.on) ? 'on' : ''}" id="ext-sw-${p.id}" data-action="ext-toggle" data-id="${p.id}"><i></i></button>
      </div>`;
    return {
      html: `
        <div class="page">
          ${headBack('工具与权限')}
          <div class="list-scroll">
            <div class="ext-tabs">
              <button class="mchip ${tab === '扩展' ? 'on' : ''}" id="ext-tab-ext" data-action="ext-tab" data-tab="扩展">扩展 21</button>
              <button class="mchip ${tab === '市场' ? 'on' : ''}" id="ext-tab-market" data-action="ext-tab" data-tab="市场">市场</button>
              <button class="pp-icon" data-action="toast" data-msg="搜索扩展（演示）">${I.search}</button>
              <button class="pp-icon" data-action="toast" data-msg="检查更新 / 环境变量 / 重新加载目录">${I.dots}</button>
            </div>
            ${tab === '市场' ? `
              <p class="ext-hint">市场里是未安装的插件与脚本包，安装后会出现在「扩展」列表里。</p>
              ${EXT_PLUGINS.slice(0, 3).map((p) => `
                <div class="ext-item">
                  <div class="ext-ico">${I.grid}</div>
                  <div class="ext-tx"><b>${p.name}</b><small>来源：社区</small><em>${p.desc}</em></div>
                  <button class="ext-get" data-action="toast" data-msg="安装 ${p.name}（演示）">安装</button>
                </div>`).join('')}` : `
              <div class="group-label">插件</div>
              ${EXT_PLUGINS.map((p) => item(p, false)).join('')}
              <div class="group-label">脚本包 7</div>
              ${EXT_SCRIPTS.map((p) => item(p, true)).join('')}
              <p class="ext-hint">开关即时生效；标「依赖异常」的插件要先在模型与 AI 里补齐依赖，否则打开也会失败。</p>`}
          </div>
        </div>`,
    };
  };

  /* ---------- AI 能力模式 ---------- */
  const AI_MODES = [
    { id: 'off', name: '禁用', desc: 'AI 不能执行任何能力，只回答问题', risk: '最安全' },
    { id: 'read', name: '只读', desc: '可以读文件、看界面，不能改任何东西', risk: '低' },
    { id: 'rw', name: '读写', desc: '可以写文件、执行命令、点按界面', risk: '中' },
    { id: 'full', name: '完整权限', desc: '包含系统设置修改、应用安装等高风险操作', risk: '高' },
  ];

  views['settings/tools/ai-mode'] = () => {
    const cur = state.ext.aiMode || 'read';
    return {
      html: `
        <div class="page">
          ${headBack('工具与权限')}
          <div class="list-scroll">
            <p class="ext-hint">AI 能力模式决定 AI 在你这台设备上能做什么。改动立刻生效，不需要重启。</p>
            ${AI_MODES.map((m) => `
              <button class="mode-opt ${cur === m.id ? 'on' : ''}" id="aimode-${m.id}" data-action="ai-mode" data-mode="${m.id}">
                <span class="mo-radio"><i></i></span>
                <span class="mo-tx"><b>${m.name}</b><small>${m.desc}</small></span>
                <span class="mo-risk ${m.id === 'full' ? 'hi' : ''}">${m.risk}</span>
              </button>`).join('')}
            <div class="card" style="margin-top:12px">
              ${srow({ id: 'aimode-sandbox', icon: I.shield, title: '沙盒保持开启', desc: '推荐；关闭后命令直接跑在本机环境', msg: '沙盒说明（演示）' })}
              ${srow({ id: 'aimode-advanced', icon: I.wrench, title: '高级设置', desc: 'Android 版本选择、兼容模式', msg: '高级设置（演示）' })}
            </div>
            <p class="ext-hint">选「完整权限」前想清楚：它能替你点确认、装应用、改系统设置。</p>
          </div>
        </div>`,
    };
  };

  /* ---------- 设备空间 ---------- */
  views['settings/storage'] = () => ({
    html: `
      <div class="page">
        ${headBack('设备空间')}
        <div class="list-scroll">
          <div class="card">
            ${srow({ id: 'space-connect', icon: I.plus, title: '连接设备空间', desc: '同一账号下的设备可互相发现', msg: '连接设备空间（演示）' })}
          </div>
          <div class="group-label">已发现</div>
          <div class="card">
            ${srow({ id: 'space-local', icon: I.monitor, title: 'android-AGR-W09HN', desc: '本机 · Android 10 · 在线', msg: '本机设备（演示）' })}
          </div>
          <div class="group-label">同步</div>
          <div class="card">
            ${srow({ id: 'space-sync-model', icon: I.bot, title: '模型与供应商', desc: '已启用 · 各设备共用同一套 Key', msg: '同步模型（演示）' })}
            ${srow({ id: 'space-sync-ext', icon: I.package, title: '插件与脚本包', desc: '已启用 · 启用状态同步到所有设备', msg: '同步扩展（演示）' })}
            ${srow({ id: 'space-sync-chat', icon: I.terminal, title: '会话历史', desc: '未启用 · 开启后会话在设备间可见', msg: '同步会话（演示）' })}
          </div>
          <p class="ext-hint">设备空间的启用状态在这里统一设置，改动会同步到该空间内的所有设备。</p>
        </div>
      </div>`,
  });

  /* ---------- 本地模型 ---------- */
  views['settings/local-model'] = () => ({
    html: `
      <div class="page">
        ${headBack('本地模型')}
        <div class="list-scroll">
          <div class="card">
            ${srow({ id: 'lm-llm', icon: I.chip, title: '本地 LLM', desc: '未下载 · 可选 Qwen / Llama 量化版', msg: '本地 LLM（演示）' })}
            ${srow({ id: 'lm-stt', icon: I.mic, title: '语音识别（STT）', desc: '未下载 · 离线听写', msg: 'STT（演示）' })}
            ${srow({ id: 'lm-tts', icon: I.bell, title: '语音合成（TTS）', desc: '未下载 · 离线朗读', msg: 'TTS（演示）' })}
          </div>
          <div class="group-label">运行</div>
          <div class="card">
            ${srow({ id: 'lm-device', icon: I.monitor, title: '运行设备', desc: '本机（Android 10 · 未检测到可用加速）', msg: '运行设备（演示）' })}
            ${srow({ id: 'lm-cache', icon: I.database, title: '模型缓存', desc: '0 B / 可用 42 GB', msg: '模型缓存（演示）' })}
          </div>
          <p class="ext-hint">本地模型不联网、不花 Token，但吃内存与电量；中低端机建议只下 STT/TTS。</p>
        </div>
      </div>`,
  });

  /* ---------- Token 用量报告 ---------- */
  views['settings/token'] = () => ({
    html: `
      <div class="page">
        ${headBack('Token 用量报告')}
        <div class="list-scroll">
          <div class="card token-card">
            <div class="tok-row">
              <div><b>12.4k</b><small>今日输入</small></div>
              <div><b>3.1k</b><small>今日输出</small></div>
              <div><b>68%</b><small>缓存命中</small></div>
            </div>
            <div class="tok-bar"><i style="width:24%"></i></div>
            <p class="tok-foot">本月累计 128k · 约 $0.42（按当前供应商价目估算）</p>
          </div>
          <div class="group-label">按模型</div>
          <div class="card">
            ${srow({ id: 'tok-zhipu', icon: I.bot, title: 'Glm 4.7 Flash', desc: '输入 9.8k · 输出 2.6k · 占 78%', msg: 'Glm 4.7 Flash 明细（演示）' })}
            ${srow({ id: 'tok-deepseek', icon: I.bot, title: 'DeepSeek V4 Flash', desc: '输入 2.6k · 输出 0.5k · 占 22%', msg: 'DeepSeek 明细（演示）' })}
          </div>
          <p class="ext-hint">缓存命中越高越省钱；上下文快满时换模型或新建会话，比一路续聊更划算。</p>
        </div>
      </div>`,
  });

  /* ---------- 工作区与浏览器 ---------- */
  views['settings/workspace'] = () => ({
    html: `
      <div class="page">
        ${headBack('工作区与浏览器')}
        <div class="list-scroll">
          <div class="group-label">工作区</div>
          <div class="card">
            ${srow({ id: 'ws-root', icon: I.folder, title: '工作区根目录', desc: '/operitapp', msg: '工作区根目录（演示）' })}
            ${srow({ id: 'ws-output', icon: I.folder, title: '对话产出目录', desc: '/operitapp/outputs', msg: '产出目录（演示）' })}
            ${srow({ id: 'ws-terminal', icon: I.terminal, title: '默认终端', desc: 'Android PRoot Linux Bash', msg: '默认终端（演示）' })}
          </div>
          <div class="group-label">浏览器</div>
          <div class="card">
            ${srow({ id: 'ws-browser-engine', icon: I.globe, title: '浏览器内核', desc: '内置 WebView（可切外部 Chrome）', msg: '浏览器内核（演示）' })}
            ${srow({ id: 'ws-browser-home', icon: I.home, title: '主页', desc: 'about:blank', msg: '主页（演示）' })}
            ${srow({ id: 'ws-browser-safe', icon: I.shield, title: '拦截危险操作', desc: '已开启 · 提交表单与下载前确认', msg: '安全（演示）' })}
          </div>
        </div>
      </div>`,
  });

  /* ---------- 全局行为设置 ---------- */
  views['settings/behavior'] = () => ({
    html: `
      <div class="page">
        ${headBack('全局行为设置')}
        <div class="list-scroll">
          <div class="group-label">应用</div>
          <div class="card">
            ${srow({ id: 'bh-lang', icon: I.globe, title: '应用语言', desc: '跟随系统（简体中文）', msg: '应用语言（演示）' })}
            ${srow({ id: 'bh-layout', icon: I.grid, title: '聊天布局', desc: '标准 · 气泡宽度自适应', msg: '聊天布局（演示）' })}
          </div>
          <div class="group-label">输入与交互</div>
          <div class="card">
            ${srow({ id: 'bh-send', icon: I.send, title: '发送方式', desc: '回车发送，换行用 Shift + 回车', msg: '发送方式（演示）' })}
            ${srow({ id: 'bh-haptic', icon: I.pulse, title: '触感反馈', desc: '已开启', msg: '触感反馈（演示）' })}
            ${srow({ id: 'bh-stream', icon: I.terminal2, title: '逐字输出', desc: '已开启 · 关闭后等整段返回再显示', msg: '逐字输出（演示）' })}
          </div>
          <p class="ext-hint">这些设置只影响界面与输入习惯，不改变模型行为。</p>
        </div>
      </div>`,
  });

  /* ---------- 数据与备份 ---------- */
  views['settings/data'] = () => ({
    html: `
      <div class="page">
        ${headBack('数据与备份')}
        <div class="list-scroll">
          <div class="card token-card">
            <div class="tok-row">
              <div><b>86 MB</b><small>会话与配置</small></div>
              <div><b>12 MB</b><small>工作区文件</small></div>
              <div><b>1.4 GB</b><small>模型缓存</small></div>
            </div>
            <p class="tok-foot">备份包含会话、供应商与设置；工作区文件默认不打包。</p>
          </div>
          <div class="group-label">备份</div>
          <div class="card">
            ${srow({ id: 'data-backup', icon: I.database, title: '立即备份', desc: '导出到备份目录，可加密', msg: '立即备份（演示）' })}
            ${srow({ id: 'data-restore', icon: I.refresh, title: '从备份恢复', desc: '选择备份文件，覆盖当前数据', msg: '恢复（演示）' })}
            ${srow({ id: 'data-export', icon: I.package, title: '导出会话', desc: 'Markdown / JSON', msg: '导出会话（演示）' })}
          </div>
          <div class="group-label">清理</div>
          <div class="card">
            ${srow({ id: 'data-clear-cache', icon: I.crop, title: '清理缓存', desc: '图片与临时产物，不影响会话', msg: '清理缓存（演示）' })}
            ${srow({ id: 'data-clear-all', icon: I.close, title: '清空全部数据', desc: '会退出登录并删除本地数据', msg: '清空全部数据（危险操作，演示）' })}
          </div>
          <p class="ext-hint">换设备前先做一次备份：新机装好后在初始引导里选「从备份恢复」。</p>
        </div>
      </div>`,
  });

  /* ---------- 插件市场 ---------- */
  const MARKET_PLUGINS = [
    { id: 'mcp-files', name: '文件系统 MCP', author: '官方', tab: '官方', desc: '把工作区目录挂成 MCP 工具，AI 可直接读写文件、列目录。', size: '820 KB' },
    { id: 'browser-ext', name: '浏览器自动化扩展', author: '官方', tab: '官方', desc: '补充步骤录制、选择器推荐与网页截图能力。', size: '1.3 MB' },
    { id: 'skill-apk', name: 'APK 构建技能包', author: '社区 · devlin', tab: '社区', desc: '内置 Gradle 模板与打包脚本，一句话产出可安装 APK。', size: '4.2 MB' },
    { id: 'skill-web', name: 'Web 前端技能包', author: '社区 · frontend', tab: '社区', desc: 'HTML / CSS / JS 脚手架，自带本地预览与截图验收。', size: '2.1 MB' },
    { id: 'skill-card', name: '角色卡模板包', author: '社区 · roleplay', tab: '社区', desc: '常用人设结构、开场白与示例对话模板。', size: '260 KB' },
  ];

  views['settings/tools/market'] = () => {
    const tab = state.market.tab || '推荐';
    const installed = state.market.installed;
    const list = MARKET_PLUGINS.filter((p) => (tab === '推荐'
      ? true
      : tab === '已安装' ? installed.indexOf(p.id) >= 0 : p.tab === tab));
    const tabBtn = (id) => `<button class="mchip ${tab === id ? 'on' : ''}" id="market-tab-${id}" data-action="market-tab" data-tab="${id}">${id}</button>`;
    return {
      html: `
        <div class="page">
          ${headBack('插件市场')}
          <div class="list-scroll">
            <div class="search-box" style="margin:2px 2px 10px">
              ${I.search}
              <input id="market-search" placeholder="搜索插件、技能包、MCP">
            </div>
            <div class="mchips">${['推荐', '官方', '社区', '已安装'].map(tabBtn).join('')}</div>
            ${list.map((p) => {
              const on = installed.indexOf(p.id) >= 0;
              return `
              <div class="prov-card" id="market-item-${p.id}">
                <span class="prov-ico big">${esc(p.name.slice(0, 1))}</span>
                <div class="prov-tx">
                  <b>${esc(p.name)}</b>
                  <small>${esc(p.author)} · ${p.size}</small>
                  <small class="mkt-desc">${esc(p.desc)}</small>
                </div>
                ${on
                  ? '<span class="badge-def">已安装</span>'
                  : `<button class="btn-text" id="market-install-${p.id}" data-action="market-install" data-id="${p.id}">安装</button>`}
              </div>`;
            }).join('')}
            <button class="srow" id="market-sources" data-action="toast" data-msg="来源管理（演示）：官方源 / 社区源 / 本地 zip / GitHub 仓库">
              <span class="si">${I.layers}</span>
              <span class="st"><b>来源管理</b><small>官方源、社区源、本地 zip 或 GitHub 仓库</small></span>
              <span class="sa">${I.chevR}</span>
            </button>
            <p class="hint-line">插件能调用文件、终端与网络能力，安装前先看它申请什么权限；不认识的来源不要装。</p>
          </div>
        </div>`,
    };
  };

  /* ---------- 浏览器自动化 ---------- */
  views['settings/tools/browser'] = () => {
    const t = state.tools;
    const modes = ['内置浏览器', '外部 Chrome', '系统 WebView'];
    return {
      html: `
        <div class="page">
          ${headBack('浏览器自动化')}
          <div class="list-scroll">
            <div class="card">
              <button class="srow" id="browser-toggle" data-action="browser-toggle">
                <span class="si">${I.globe}</span>
                <span class="st"><b>启用浏览器自动化</b><small>${t.browser ? '已开启，AI 可以打开网页并操作页面' : '默认关闭，AI 无法操作浏览器'}</small></span>
                <span class="toggle ${t.browser ? 'on' : 'off'}"><i></i></span>
              </button>
            </div>
            <div class="group-label">运行方式</div>
            <div class="seg full" id="browser-mode">
              ${modes.map((m, i) => `<button class="${t.browserMode === m ? 'on' : ''}" id="browser-mode-${i}" data-action="browser-mode" data-mode="${m}">${m}</button>`).join('')}
            </div>
            <div class="group-label">一次自动化任务的步骤</div>
            <div class="notice" id="browser-steps">
              <span>${I.spark}</span>
              <span>打开地址 → 等元素出现 → 点击或填表 → 截图 / 抓文本 → 结果回到对话。目标要写得可执行：「点登录按钮」「等 #result 出现」，别写「帮我看看」。</span>
            </div>
            <div class="notice" id="browser-perm">
              <span>${I.shield}</span>
              <span>外部 Chrome 模式需要悬浮窗或切前台权限；内置浏览器不需要系统权限，但只能访问公开页面。</span>
            </div>
            <p class="hint-line">默认关闭是有意的：网页操作会真的点按钮、提交表单。先用只读任务（查资料、截图）验证，再放开写操作。</p>
          </div>
        </div>`,
    };
  };

  /* ---------- UI 自动化（手机控制） ---------- */
  views['settings/tools/ui-auto'] = () => {
    const t = state.tools;
    const chans = ['Shizuku', '无障碍', 'Root'];
    return {
      html: `
        <div class="page">
          ${headBack('UI 自动化')}
          <div class="list-scroll">
            <div class="card">
              <button class="srow" id="uiauto-toggle" data-action="uiauto-toggle">
                <span class="si">${I.chip}</span>
                <span class="st"><b>允许 AI 控制这台手机</b><small>${t.uiAuto ? '已开启：可点击、滑动、读取界面' : '默认关闭：手机控制能力全部禁用'}</small></span>
                <span class="toggle ${t.uiAuto ? 'on' : 'off'}"><i></i></span>
              </button>
              <button class="srow" id="uiauto-install" data-action="uiauto-install">
                <span class="si">${I.package}</span>
                <span class="st"><b>UI 自动化配套包</b><small>${t.uiAutoInstalled ? '已安装 · 1.8 MB' : '未安装 · 点按安装（会跳系统安装器）'}</small></span>
                <span class="sa">${t.uiAutoInstalled ? I.check : I.chevR}</span>
              </button>
            </div>
            <div class="group-label">控制通道</div>
            <div class="seg full" id="uiauto-channel">
              ${chans.map((c, i) => `<button class="${t.uiAutoChannel === c ? 'on' : ''}" id="uiauto-channel-${i}" data-action="uiauto-channel" data-mode="${c}">${c}</button>`).join('')}
            </div>
            <p class="ob-note" style="margin:8px 4px 0">Android 11 及以上推荐 Shizuku，不需要无障碍；没有 Shizuku 时用无障碍，但要自己到系统设置里启用服务。</p>
            <div class="group-label">开启后可用的能力</div>
            <div class="card">
              ${['读取当前界面的控件树', '点击、长按、滑动与输入文字', '截屏与页面文字识别', '按包名启动或停止应用'].map((x) => `
                <div class="srow static"><span class="si">${I.check}</span><span class="st"><b>${x}</b></span></div>`).join('')}
            </div>
            <div class="notice uiauto-risk">
              <span>${I.shield}</span>
              <span>风险：UI 自动化能代你点确认、付款、删数据。只在明确任务里开启，用完就关；不确定的界面先让 AI 只读不点。</span>
            </div>
            <button class="add-prov" id="uiauto-test" data-action="uiauto-test">${I.pulse} 试运行：读取当前界面</button>
          </div>
        </div>`,
    };
  };

  /* ---------- 外观与交互（自定义主题） ---------- */
  views['settings/appearance'] = () => {
    const pick = resolvedTheme();
    const cardBtn = (id, label) => `
      <button class="theme-card ${pick === id ? 'on' : ''}" id="theme-card-${id}" data-action="theme-pick" data-pick="${id}">
        <span class="theme-thumb ${id}"></span>${label}
      </button>`;
    return {
      html: `
        <div class="page">
          ${headBack('外观与交互')}
          <div class="list-scroll">
            <div class="th-preview">
              <span class="th-tag">使用中</span>
              <div class="th-bot"><i></i><i></i></div>
              <div class="th-user"><i></i></div>
              <button class="th-live" data-action="toast" data-msg="实时预览（演示）">${I.spark} 实时预览</button>
            </div>
            <div class="th-name"><b>Default theme</b><span>极简光标</span></div>
            <p class="hint-line" style="margin:2px 4px 14px">点主题卡切换；上方明暗只改当前主题，编辑后自动保存。</p>
            <div class="theme-grid">
              ${cardBtn('system', '跟随系统')}${cardBtn('light', '浅色')}${cardBtn('dark', '深色')}
            </div>
            <div class="theme-act">
              <button class="theme-edit" id="appearance-edit" data-action="theme-edit">${I.sliders} 编辑</button>
              <button class="theme-more" data-action="toast" data-msg="更多主题操作（演示）">${I.dots}</button>
            </div>
            <div class="group-label" style="display:flex;align-items:center;gap:8px">我的主题<span class="th-count">1</span></div>
            <button class="theme-new" id="theme-new" data-action="theme-new">
              <span class="th-plus">${I.plus}</span>
              <b>新建主题</b>
              <small>从当前配色复制一份，再逐项改颜色</small>
            </button>
          </div>
        </div>`,
    };
  };

  /* ---------- 角色卡 ---------- */
  views['settings/character'] = () => {
    const id = state.charId;
    const editing = state.cards.find((c) => c.id === id) || state.cards[0] || { glyph: '🙂', name: '', persona: '', greeting: '' };
    return {
      html: `
        <div class="page">
          ${headBack('角色卡')}
          <div class="list-scroll">
            <div class="group-label">我的角色卡</div>
            ${state.cards.map((c) => `
              <div class="prov-card" id="card-item-${c.id}" data-action="card-open" data-id="${c.id}">
                <span class="prov-ico big">${esc(c.glyph || '🙂')}</span>
                <div class="prov-tx">
                  <b>${esc(c.name || '未命名')}</b>
                  <small>${esc((c.persona || '').slice(0, 22))}…</small>
                </div>
                ${c.id === id ? '<span class="badge-def">编辑中</span>' : `<span class="sa">${I.chevR}</span>`}
              </div>`).join('')}
            <button class="add-prov" id="card-new" data-action="card-new">${I.plus} 新建角色卡</button>

            <div class="group-label">编辑：${esc(editing.name || '新建角色卡')}</div>
            <div class="form-box">
              <label>名称</label>
              <input id="card-edit-name" value="${esc(editing.name)}" placeholder="例如 小林">
            </div>
            <div class="form-box">
              <label>头像（填一个 emoji）</label>
              <input id="card-edit-glyph" value="${esc(editing.glyph || '')}" placeholder="🦊">
            </div>
            <div class="form-box">
              <label>人设 / 系统提示</label>
              <textarea id="card-edit-persona" rows="4" placeholder="它是谁、语气如何、边界与禁忌">${esc(editing.persona)}</textarea>
            </div>
            <div class="form-box">
              <label>开场白</label>
              <textarea id="card-edit-greeting" rows="2" placeholder="新会话里的第一句话">${esc(editing.greeting)}</textarea>
            </div>
            <div class="sheet-foot" style="justify-content:flex-start">
              <button class="btn-lav sm" id="card-save" data-action="card-save">保存</button>
              <button class="btn-text" id="card-export" data-action="card-export">导出 JSON</button>
              <button class="btn-text" id="card-import" data-action="card-import">导入</button>
            </div>
            <p class="hint-line">角色卡只影响说话风格与开场白，不会绕过模型本身的安全限制；人设写得越具体，跑偏越少。</p>
          </div>
        </div>`,
    };
  };

  /* ---------- 模型错误码速查 ---------- */
  const MODEL_ERRORS = [
    { id: '401', name: '401 Unauthorized', why: 'API Key 缺失、失效或填错（多了空格/引号）', fix: '回到供应商重填 Key，别带 Bearer 前缀' },
    { id: '403', name: '403 Forbidden', why: 'Key 没有这个模型的权限，或账户欠费/被限', fix: '在供应商后台查权限与余额，换模型或充值' },
    { id: '404', name: '404 Not Found', why: '服务地址或模型名写错，常见是漏了 /v1 或拼错模型', fix: '核对地址后缀与模型列表里的准确名字' },
    { id: '429', name: '429 Too Many Requests', why: '触发限流、并发过高或额度用尽', fix: '降并发、等额度重置，或临时换供应商' },
    { id: '5xx', name: '5xx 服务端错误', why: '供应商自身故障或网关超时', fix: '稍后重试；连续失败就切备用供应商' },
    { id: 'timeout', name: '连接超时', why: '网络不通、代理错误、域名被拦', fix: '换网络/代理，或改用可直连的接口地址' },
    { id: 'context', name: 'context_length_exceeded', why: '上下文超过模型上限（长文档、长对话最常见）', fix: '清空旧消息、拆任务、调低上下文预算' },
    { id: 'json', name: '返回不是 JSON', why: '地址指到了网页或错误页，而不是 API', fix: '确认地址以 /chat/completions 之类结尾' },
  ];

  views['settings/errors'] = () => ({
    html: `
      <div class="page">
        ${headBack('错误码速查')}
        <div class="list-scroll">
          <p class="hint-line" style="margin:2px 4px 14px">模型报错先看状态码：401/403 是身份与权限，404 是地址或模型名，429 是限流，5xx 与超时是链路问题。</p>
          ${MODEL_ERRORS.map((e) => `
            <div class="err-card" id="err-${e.id}">
              <div class="err-head">
                <span class="err-code">${esc(e.name.split(' ')[0])}</span>
                <b>${esc(e.name)}</b>
              </div>
              <p><span class="err-k">原因</span>${esc(e.why)}</p>
              <p><span class="err-k">处理</span>${esc(e.fix)}</p>
            </div>`).join('')}
        </div>
      </div>`,
  });

  /* ---------- Shizuku ---------- */
  views['settings/shizuku'] = () => {
    const running = !!state.ob.shizukuRunning;
    const card = (o) => `
      <div class="sz-card ${o.plain ? 'plain' : ''}">
        <span class="sz-ico">${o.icon}</span>
        <div class="sz-txt">
          <b>${o.title}</b>
          ${o.desc ? `<p>${o.desc}</p>` : ''}
          ${o.body || ''}
        </div>
      </div>`;
    return {
      html: `
        <div class="page">
          <div class="sz-head">
            <h1>内置 Shizuku</h1>
            <button class="tb-icon" data-action="toast" data-msg="内置 Shizuku 设置（演示）">${I.gear}</button>
            <button class="tb-icon" data-action="toast" data-msg="更多（演示）">${I.dots}</button>
          </div>
          <div class="sz-scroll">
            <div class="sz-status">
              <span class="sz-ico small">${I.check}</span>
              <div class="sz-txt">
                <b>${running ? '内置 Shizuku 正在运行' : '内置 Shizuku 未运行'}</b>
                <p>${running ? '版本 13.5，adb · 已内置于 Operit，无需单独安装 Shizuku' : '已内置于 Operit；点按下方「启动」通过无线调试激活'}</p>
              </div>
            </div>

            <div class="sz-card">
              <span class="sz-ico">${I.gear}</span>
              <div class="sz-txt">
                <b>已授权 8 个应用</b>
                <p>点按以管理授权的应用</p>
              </div>
            </div>

            <div class="sz-card">
              <span class="sz-ico">${I.terminal}</span>
              <div class="sz-txt">
                <b>在终端应用中使用 Shizuku</b>
                <p>在您喜欢的终端应用中通过 Shizuku 运行命令</p>
              </div>
            </div>

            ${card({
              icon: I.shield, plain: true,
              title: '通过无线调试启动',
              desc: '在 Android 11 或更高版本上，您可以直接从您的设备启用无线调试并启动 Shizuku，无需连接到计算机。',
              body: `
                <p class="sz-link">请先查看分步骤指南。</p>
                <div class="sz-pills">
                  <button class="sz-pill" id="sz-guide" data-action="shizuku-guide">${I.globe} 分步骤指南</button>
                  <button class="sz-pill" id="sz-pair" data-action="shizuku-pair">${I.ring} 配对</button>
                  <button class="sz-pill" id="shizuku-start" data-action="shizuku-start">${I.send} ${running ? '已启动' : '启动'}</button>
                </div>`,
            })}

            ${card({
              icon: I.bot, plain: true,
              title: '通过连接电脑启动（使用 adb）',
              desc: '对于没有 root 的设备需要借助 adb 来启动 Shizuku（需要连接电脑）。这个过程每次设备重新启动后需要重新进行。',
              body: `<div class="sz-pills">
                  <button class="sz-pill" data-action="toast" data-msg="查看指令（演示）">${I.terminal} 查看指令</button>
                </div>`,
            })}

            ${card({
              icon: I.grid, plain: true,
              title: '启动（针对已 root 设备）',
              desc: '另外，Shizuku 可以在开机时自动启动。如果没有，请检查您的系统或是第三方工具是否限制了 Shizuku。',
              body: `
                <p class="sz-link">您可以参考 Don't kill my app!</p>
                <p class="sz-note">如果您正在使用 Magisk，可以尝试 Sui。对于 root 用户，它将最终取代 Shizuku。注意，已有的应用需要一点点修改来使用 Sui。</p>
                <div class="sz-pills">
                  <button class="sz-pill" data-action="shizuku-start">${I.send} ${running ? '已启动' : '启动'}</button>
                </div>`,
            })}

            <div class="sz-card">
              <span class="sz-ico">${I.help}</span>
              <div class="sz-txt">
                <b>了解 Shizuku</b>
                <p>了解如何使用 Shizuku 开发</p>
              </div>
            </div>
          </div>
        </div>`,
    };
  };

  views['settings/about'] = () => ({
    html: `
      <div class="page">
        ${headBack('关于 Operit')}
        <div class="list-scroll">
          <div class="about-head">
            ${logo(52)}
            <div>
              <b>Operit</b>
              <small>版本 2.0.0 · 教学演示版</small>
            </div>
          </div>

          <div class="group-label">教学</div>
          <div class="card">
            ${srow({ id: 'replay-onboarding', action: 'replay-onboarding', icon: I.refresh, title: '关于初始引导的教学', desc: '重新回到初始引导界面，从头再走一遍' })}
          </div>

          <div class="group-label">项目</div>
          <div class="card">
            ${srow({ icon: I.bot, title: '开发者 AAswordman', desc: 'Operit2 作者', msg: '开发者 AAswordman' })}
            ${srow({ icon: I.globe, title: '官方网站', desc: 'web.operit.app', msg: '官方网站：web.operit.app' })}
            ${srow({ icon: I.terminal, title: '项目源码', desc: 'github.com/AAswordman/Operit2', msg: '项目源码：github.com/AAswordman/Operit2' })}
            ${srow({ icon: I.shield, title: '开源许可证', desc: 'AGPL-3.0', msg: '开源许可证：AGPL-3.0' })}
          </div>

          <p class="about-foot">© 2025 - 2026 Operit. 保留所有权利。</p>
        </div>
      </div>`,
  });

  /* ---------- 模型与 AI ---------- */
  views['settings/model'] = () => {
    const dp = defaultProvider();
    return {
      html: `
        <div class="page">
          ${headBack('模型与 AI')}
          <div class="list-scroll">
            <button class="assign-card" id="model-assign" data-action="nav" data-page="settings/model/assign">
              <span class="si">${I.grid}</span>
              <span class="st"><b>功能模型分配</b><small>0/10 跟随主模型</small></span>
              <span class="sa">${I.chevR}</span>
            </button>

            <div class="group-label">排错</div>
            <div class="card">
              ${srow({ id: 'nav-model-errors', page: 'settings/errors', icon: I.help, title: '错误码速查', desc: '401 / 403 / 404 / 429 / 超时 分别怎么办' })}
            </div>

            <div class="group-label">模型供应商</div>
            ${state.providers.map((p) => `
              <div class="prov-card">
                <span class="prov-ico big">${esc(p.glyph || p.name.slice(0, 1))}</span>
                <div class="prov-tx">
                  <b>${esc(p.name)}</b>
                  <small>${esc(p.endpoint)}</small>
                  <small>${p.models.length} 个模型 · ${esc(p.models[0] || '')}</small>
                </div>
                ${p.id === state.defaultProviderId
                  ? '<span class="badge-def">默认</span>'
                  : `<button class="btn-text" data-action="model-default" data-id="${p.id}">设为默认</button>`}
              </div>`).join('')}

            <button class="add-prov" id="model-add" data-action="nav" data-page="settings/model/add">
              ${I.plus} 添加供应商
            </button>

            <p class="hint-line">
              当前聊天模型：${esc(dp ? dp.name : '未配置')} · ${esc(state.defaultModel || '未选择')}。
              初始引导只会配置一个默认模型，需要更多模型时在这里继续添加供应商。
            </p>
          </div>
        </div>`,
    };
  };

  /* ---------- 创建供应商（选择） ---------- */
  views['settings/model/add'] = () => ({
    html: `
      <div class="page sheet-page">
        <div class="behind-head">
          <button class="tb-icon" data-action="back">${I.arrowL}</button>
          <h1>模型与 AI</h1>
        </div>
        <div class="sheet-dim" data-action="back"></div>
        <div class="sheet">
          <h2>创建供应商</h2>
          <div class="search-box">
            ${I.search}
            <input id="prov-search" placeholder="搜索供应商">
          </div>
          <div class="sheet-body">
            <div class="sheet-label">订阅</div>
            <button class="prov-row" data-action="add-preset" data-id="openai">
              <span class="prov-ico">◎</span><span class="prov-name">OpenAI Co…</span>
            </button>

            <div class="sheet-label">来自插件</div>
            <p class="sheet-hint">安装并启用提供 AI 供应商的插件后，供应商会显示在这里。</p>

            <div class="sheet-label">供应商</div>
            <div class="prov-grid">
              ${CATALOG.map((p) => `
                <button class="prov-cell" data-action="add-preset" data-id="${p.id}">
                  <span class="prov-ico">${esc(p.glyph)}</span>
                  <span class="prov-name">${esc(p.name)}</span>
                  ${p.dot ? '<i class="dot-green"></i>' : ''}
                </button>`).join('')}
            </div>
          </div>
          <div class="sheet-foot">
            <button class="sheet-cancel" data-action="back">取消</button>
          </div>
        </div>
      </div>`,
  });

  /* ---------- 创建供应商（表单） ---------- */
  views['settings/model/edit'] = () => {
    // 直接跳到表单时给一个默认模板，避免空白
    const d = state.addDraft.name ? state.addDraft : {
      presetId: 'openai', name: 'OpenAI', glyph: '◎',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      key: '', fetched: [], pick: '', fetching: false,
    };
    return {
      html: `
        <div class="page sheet-page">
          <div class="behind-head">
            <button class="tb-icon" data-action="back">${I.arrowL}</button>
            <h1>模型与 AI</h1>
          </div>
          <div class="sheet-dim" data-action="back"></div>
          <div class="sheet tall">
            <div class="sheet-title">
              <button class="tb-icon" data-action="back">${I.arrowL}</button>
              <h2>创建供应商</h2>
            </div>
            <div class="sheet-body">
              <div class="form-box">
                <label>档案名称</label>
                <input id="add-name" value="${esc(d.name)}">
              </div>
              <div class="form-box">
                <label>供应商类型</label>
                <div class="form-select">
                  <span class="prov-ico tiny">${esc(d.glyph || '◎')}</span>
                  <span>${esc(d.name)}</span>
                  <span class="mchev">${I.chevU}${I.chevD}</span>
                </div>
              </div>
              <div class="form-box">
                <label>API 地址</label>
                <input id="add-endpoint" value="${esc(d.endpoint)}">
              </div>

              <div class="sec-row"><span>账号</span><button data-action="toast" data-msg="添加账号（演示）">${I.plus}</button></div>
              <div class="form-box">
                <label>API Key</label>
                <input id="add-key" placeholder="粘贴你的 API Key" value="${esc(d.key)}">
              </div>

              <div class="sec-row"><span>高级设置</span><button data-action="toast" data-msg="高级设置已展开">${I.chevU}</button></div>
              <div class="form-box">
                <label>自定义 Headers</label>
                <div class="hdr-box">{}</div>
              </div>
              <div class="form-2">
                <div class="form-box">
                  <label>每分钟请求数</label>
                  <input id="add-rpm" value="0">
                </div>
                <div class="form-box">
                  <label>最大并发请求</label>
                  <input id="add-conc" value="1">
                </div>
              </div>

              <button class="btn-olive" id="model-fetch" data-action="model-fetch" ${d.fetching ? 'disabled' : ''}>
                ${I.refresh}<span>${d.fetching ? '正在拉取模型…' : '拉取可用模型'}</span>
              </button>

              ${d.fetched.length ? `
                <div class="form-box" style="margin-top:16px">
                  <label>默认模型</label>
                  <select id="model-pick" data-action="model-pick">
                    <option value="">请选择模型</option>
                    ${d.fetched.map((m) => `<option value="${esc(m)}" ${m === d.pick ? 'selected' : ''}>${esc(m)}</option>`).join('')}
                  </select>
                  <span class="mchev">${I.chevD}</span>
                </div>` : ''}
            </div>
            <div class="sheet-foot">
              <button class="sheet-cancel" data-action="back">取消</button>
              <button class="btn-lav" id="model-save" data-action="model-save">保存</button>
            </div>
          </div>
        </div>`,
    };
  };

  /* ---------- 功能模型分配 ---------- */
  const ASSIGN_ROWS = [
    ['聊天', 'Zhipu GLM · Glm 4.7 Flash', false],
    ['对话标题', 'Zhipu GLM · Deepseek V4 Flash', false],
    ['总结', 'Zhipu GLM · Deepseek V4 Flash', false],
    ['记忆', 'Zhipu GLM · Deepseek V4 Flash', false],
    ['群聊发言规划', 'Zhipu GLM · Deepseek V4 Flash', false],
  ];
  const ASSIGN_MORE = [
    ['UI 控制', 'Zhipu GLM · Deepseek V4 Flash', false],
    ['翻译', 'Zhipu GLM · Deepseek V4 Flash', false],
    ['文本检索', 'Zhipu GLM · Deepseek V4 Flash', false],
    ['图片识别', 'Zhipu GLM · De…', true],
    ['音频识别', 'Zhipu GLM · De…', true],
    ['视频识别', 'Zhipu GLM · De…', true],
  ];

  views['settings/model/assign'] = () => {
    const row = ([name, sub, warn]) => `
      <button class="as-row" data-action="toast" data-msg="${esc(name)}的模型分配（演示）">
        <span class="as-tx">
          <b>${name}</b>
          <small>${I.spark} ${sub}${warn ? ' <em>⚠ 当前模型配置未开…</em>' : ''}</small>
        </span>
        <span class="sa">${I.chevR}</span>
      </button>`;
    return {
      html: `
        <div class="page">
          ${headBack('模型与 AI')}
          <div class="list-scroll">
            <div class="assign-panel">
              <div class="ap-head">
                <span class="si">${I.grid}</span>
                <b>功能模型分配</b>
                <span class="sa">${I.chevU}</span>
              </div>
              <div class="ap-sub">
                <span class="ap-chip">0/10 跟随主模型</span>
                <span class="ap-all">${I.ring} 全部跟随</span>
              </div>
              ${ASSIGN_ROWS.map(row).join('')}
              <div class="ap-more">
                <span>${I.chevU} 更多高级与多模态配置（6）</span>
                <span class="ap-badge">6 个独立配置</span>
              </div>
              ${ASSIGN_MORE.map(row).join('')}
            </div>
          </div>
        </div>`,
    };
  };

  /* ---------- 导航 ---------- */
  const ROUTES = {
    'main': ['main'],
    'chat': ['main'],
    'settings': ['main', 'settings'],
    'workbench': ['main', 'workbench'],
    'settings/tools': ['main', 'settings', 'settings/tools'],
    'settings/tools/market': ['main', 'settings', 'settings/tools', 'settings/tools/market'],
    'settings/tools/browser': ['main', 'settings', 'settings/tools', 'settings/tools/browser'],
    'settings/tools/ui-auto': ['main', 'settings', 'settings/tools', 'settings/tools/ui-auto'],
    'settings/appearance': ['main', 'settings', 'settings/appearance'],
    'settings/character': ['main', 'settings', 'settings/character'],
    'settings/errors': ['main', 'settings', 'settings/model', 'settings/errors'],
    'settings/model': ['main', 'settings', 'settings/model'],
    'settings/model/assign': ['main', 'settings', 'settings/model', 'settings/model/assign'],
    'settings/storage': ['main', 'settings', 'settings/storage'],
    'settings/local-model': ['main', 'settings', 'settings/local-model'],
    'settings/token': ['main', 'settings', 'settings/token'],
    'settings/workspace': ['main', 'settings', 'settings/workspace'],
    'settings/behavior': ['main', 'settings', 'settings/behavior'],
    'settings/data': ['main', 'settings', 'settings/data'],
    'settings/tools/ext': ['main', 'settings', 'settings/tools', 'settings/tools/ext'],
    'settings/tools/ai-mode': ['main', 'settings', 'settings/tools', 'settings/tools/ai-mode'],
    'settings/model/add': ['main', 'settings', 'settings/model', 'settings/model/add'],
    'settings/model/edit': ['main', 'settings', 'settings/model', 'settings/model/edit'],
    'settings/shizuku': ['main', 'settings', 'settings/tools', 'settings/shizuku'],
    'settings/about': ['main', 'settings', 'settings/about'],
    'ob/intro': ['ob/intro'],
    'ob/agreement': ['ob/intro', 'ob/agreement'],
    'ob/backup': ['ob/intro', 'ob/agreement', 'ob/backup'],
    'ob/mode': ['ob/intro', 'ob/agreement', 'ob/backup', 'ob/mode'],
    'ob/permission': ['ob/intro', 'ob/agreement', 'ob/backup', 'ob/mode', 'ob/permission'],
    'ob/backupdir': ['ob/intro', 'ob/agreement', 'ob/backup', 'ob/mode', 'ob/permission', 'ob/backupdir'],
    'ob/model': ['ob/intro', 'ob/agreement', 'ob/backup', 'ob/mode', 'ob/permission', 'ob/backupdir', 'ob/model'],
  };

  function pageKey() { return stack.length ? stack[stack.length - 1].page : 'main'; }

  let lastKey = null;

  function render(forward, opts) {
    opts = opts || {};
    const key = pageKey();
    const view = views[key] || views['main'];
    const body = $('#screen-body');

    // 记录滚动位置、输入内容与焦点，重绘后恢复，避免每次操作都像"刷新"
    const scrollSel = '.ob-body,.list-scroll,.chat-scroll,.sz-scroll,.sheet-body,.dr-scroll,.scroll';
    const scrolls = [...body.querySelectorAll(scrollSel)].map((el) => el.scrollTop);
    const values = {};
    body.querySelectorAll('input,textarea,select').forEach((el) => {
      if (el.id) values[el.id] = el.value;
    });
    const ae = document.activeElement;
    const focusId = ae && ae.id && body.contains(ae) ? ae.id : null;
    const caret = focusId && typeof ae.selectionStart === 'number'
      ? [ae.selectionStart, ae.selectionEnd]
      : null;

    leaveHooks.forEach((fn) => { try { fn(); } catch (e) {} });
    leaveHooks = [];
    const result = view();
    body.innerHTML = result.html;
    if (result.mounted) result.mounted();

    // 同一页面内的局部更新不播放入场动画
    if (key === lastKey) {
      const page = body.querySelector('.page');
      if (page) page.classList.add('no-anim');
    }
    lastKey = key;

    [...body.querySelectorAll(scrollSel)].forEach((el, i) => {
      if (scrolls[i] != null) el.scrollTop = scrolls[i];
    });

    Object.keys(values).forEach((id) => {
      if (opts.resetInputs && opts.resetInputs.indexOf(id) >= 0) return;
      const el = document.getElementById(id);
      if (!el) return;
      if (el.value !== values[id]) el.value = values[id];
    });

    if (focusId) {
      const el = document.getElementById(focusId);
      if (el && el.focus) {
        try {
          el.focus({ preventScroll: true });
          if (caret) el.setSelectionRange(caret[0], caret[1]);
        } catch (e) { /* 忽略 */ }
      }
    }

    emit('render');
    emit('render:' + key);
  }

  function push(page, param) { stack.push({ page, param }); render(true); }
  function back() { if (stack.length > 1) { stack.pop(); render(false); } }
  function reset(page, param) { stack = [{ page, param }]; render(false); }

  function navigateDirect(page) {
    const target = (ROUTES[page] || [page]).slice();
    let shared = 0;
    while (shared < stack.length && shared < target.length && stack[shared].page === target[shared]) shared += 1;
    stack = [].concat(stack.slice(0, shared)).concat(target.slice(shared).map((p) => ({ page: p })));
    drawerOpen = false;
    render(true);
  }

  /* ---------- 业务动作 ---------- */
  function completeOnboarding() {
    state.onboarded = true;
    saveState();
    drawerOpen = false;
    reset('main');
    toast('设置完成，已进入主界面');
  }

  function startOnboardingReplay() {
    state.onboarded = false;
    state.ob = defaults().ob;
    saveState();
    drawerOpen = false;
    reset('ob/intro');
  }

  function sendChat() {
    const input = $('#chat-input');
    const text = (input ? input.value : '').trim();
    if (!text) { toast('先输入一点内容'); return; }
    const s = state.sessions.find((x) => x.id === state.activeChat);
    if (!s) return;
    s.messages.push({ role: 'user', text });
    input.value = '';
    saveState();
    render(true);
    emit('chat:send');
    clearTimeout(replyTimer);
    replyTimer = setTimeout(() => {
      s.messages.push({ role: 'assistant', text: '（演示回复）这是界面模拟，不会真的调用模型。' });
      saveState();
      if (pageKey() === 'main') render(true);
    }, 700);
  }

  function handleAction(el, action) {
    switch (action) {
      /* ---- 初始引导 ---- */
      case 'ob-start':
        push('ob/agreement');
        emit('ob:start');
        break;
      case 'ob-agree':
        push('ob/backup');
        emit('ob:agree');
        break;
      case 'ob-back':
        if (stack.length > 1 && /^ob\//.test(pageKey())) { back(); emit('ob:back'); }
        break;
      case 'ob-skip':
        completeOnboarding();
        emit('ob:skip');
        break;
      case 'ob-backup-next':
        push('ob/mode');
        emit('ob:backup-next');
        break;
      case 'ob-mode':
        state.ob.mode = el.dataset.mode;
        render(true);
        emit('ob:mode');
        break;
      case 'ob-mode-next':
        push('ob/permission');
        emit('ob:mode-next');
        break;
      case 'ob-perm': {
        const id = el.dataset.perm;
        if (id === 'shizuku') {
          state.ob.permissions.shizuku = true;
          state.ob.shizukuRunning = true;
          render(true);
          toast('已通过无线调试激活内置服务');
          emit('ob:perm:shizuku');
          break;
        }
        const def = PERMISSIONS.find((p) => p.id === id);
        if (def && def.ask) { state.ob.pendingPerm = id; render(true); break; }
        state.ob.permissions[id] = true;
        render(true);
        emit('ob:perm:' + id);
        break;
      }
      case 'perm-allow': {
        const id = state.ob.pendingPerm;
        state.ob.pendingPerm = null;
        if (id) state.ob.permissions[id] = true;
        render(true);
        if (id) emit('ob:perm:' + id);
        break;
      }
      case 'perm-deny':
        state.ob.pendingPerm = null;
        render(true);
        break;
      case 'ob-perm-next':
        push('ob/backupdir');
        emit('ob:perm-next');
        break;
      case 'ob-backupdir-pick':
        state.ob.backupDir = '/storage/emulated/0/OperitBackups';
        render(true);
        toast('已选择备份目录（演示）');
        emit('ob:backupdir-pick');
        break;
      case 'ob-backupdir-next':
        push('ob/model');
        emit('ob:backupdir-next');
        break;
      case 'ob-provider':
        state.ob.providerPick = el.value;
        state.ob.fetchedModels = [];
        state.ob.defaultModelPick = '';
        // 服务地址属于模板内容，切换供应商时要让新值生效，而不是恢复旧输入
        render(true, { resetInputs: ['ob-endpoint'] });
        emit('ob:provider');
        break;
      case 'ob-scope':
        state.ob.scope = el.dataset.scope;
        render(true);
        break;
      case 'ob-model-fetch': {
        state.ob.key = (() => { const i = $('#ob-key'); return i ? i.value : state.ob.key; })();
        state.ob.fetching = true;
        render(true);
        emit('ob:model-fetch');
        setTimeout(() => {
          const p = OB_PROVIDERS.find((x) => x.id === state.ob.providerPick) || OB_PROVIDERS[0];
          state.ob.fetching = false;
          state.ob.fetchedModels = p.models.slice();
          render(true);
          emit('ob:models-fetched');
        }, 900);
        break;
      }
      case 'ob-model-pick':
        state.ob.defaultModelPick = el.value;
        render(true);
        emit('ob:model-pick');
        break;
      case 'ob-model-done': {
        const id = state.ob.providerPick || 'deepseek';
        const preset = OB_PROVIDERS.find((p) => p.id === id) || OB_PROVIDERS[0];
        const endpointEl = $('#ob-endpoint');
        const endpoint = (endpointEl ? endpointEl.value : '') || preset.endpoint;
        const existing = state.providers.find((p) => p.id === id);
        const provider = {
          id, name: preset.name, glyph: preset.name.slice(0, 1), endpoint,
          key: state.ob.key || '', models: preset.models.slice(), enabled: true,
        };
        if (existing) Object.assign(existing, provider);
        else state.providers.unshift(provider);
        state.defaultProviderId = id;
        state.defaultModel = state.ob.defaultModelPick || preset.models[0];
        completeOnboarding();
        emit('ob:model-done');
        break;
      }

      /* ---- 右侧边栏：工作区 ---- */
      case 'wb-toggle':
        if (pageKey() === 'workbench') { back(); } else { push('workbench'); emit('wb:open'); }
        break;
      case 'wb-home':
        back();
        emit('wb:home');
        break;
      case 'wb-create': {
        const n = (state.spaces || []).length + 1;
        state.spaces = state.spaces || [];
        state.spaces.push({ id: 'w' + Date.now(), name: `我的工作区 ${n} · 非共享` });
        saveState();
        render(true);
        emit('wb:create');
        toast('已创建工作区（演示）：共享 + 非共享目录');
        break;
      }
      case 'wb-pick':
        emit('wb:pick');
        toast('选择现有工作区（演示）：会挂载本地目录');
        break;
      case 'wb-add': {
        const type = el.dataset.type;
        const list = state.artifacts[type];
        const n = list.length + 1;
        const meta = {
          terminal: { title: `手动终端 ${n} · Android PRoot Linux Bash 终端`, sub: '本设备 · android' },
          browser: { title: 'about:blank', sub: 'android-AGR-W09HN · android · 本设备' },
          device: { title: '主屏幕', sub: 'android · 本设备' },
        }[type];
        const a = Object.assign({ id: type + Date.now() }, meta);
        list.push(a);
        state.artActive = { type, id: a.id };
        render(true);
        emit('wb:' + type);
        break;
      }
      case 'wb-close':
        state.artActive = null;
        render(true);
        emit('wb:artifact-close');
        break;
      case 'wb-close-one': {
        const type = el.dataset.type;
        state.artifacts[type] = state.artifacts[type].filter((x) => x.id !== el.dataset.id);
        if (state.artActive && state.artActive.id === el.dataset.id) state.artActive = null;
        render(true);
        emit('wb:artifact-close');
        break;
      }
      case 'wb-retry':
        emit('wb:retry');
        toast('仍失败：设备界面镜像需要 Android 11 及以上');
        break;
      case 'wb-key':
        toast('终端按键（演示）');
        break;

      /* ---- 主题 ---- */
      case 'theme-pick':
        state.theme = el.dataset.pick;
        saveState();
        applyTheme();
        render(false);
        emit('theme:set');
        toast(`主题：${THEME_LABEL[state.theme]}`);
        break;
      case 'theme-edit':
        emit('theme:edit');
        toast('已打开配色编辑：背景、卡片、主色、气泡（演示）');
        break;
      case 'theme-new':
        emit('theme:new');
        toast('已从当前配色复制一份新主题（演示）');
        break;

      /* ---- 插件市场 ---- */
      case 'market-tab':
        state.market.tab = el.dataset.tab;
        render(true);
        emit('market:tab');
        break;
      case 'market-install': {
        const pid = el.dataset.id;
        if (state.market.installed.indexOf(pid) < 0) state.market.installed.push(pid);
        saveState();
        render(true);
        emit('market:install');
        toast('插件已安装，可在扩展列表里查看与启用');
        break;
      }

      /* ---- 浏览器自动化 ---- */
      case 'browser-toggle':
        state.tools.browser = !state.tools.browser;
        saveState();
        render(true);
        emit('browser:toggle');
        toast(state.tools.browser ? '已开启浏览器自动化' : '已关闭浏览器自动化');
        break;
      case 'browser-mode':
        state.tools.browserMode = el.dataset.mode;
        saveState();
        render(true);
        emit('browser:mode');
        break;

      /* ---- UI 自动化（手机控制） ---- */
      case 'uiauto-toggle':
        state.tools.uiAuto = !state.tools.uiAuto;
        saveState();
        render(true);
        emit('uiauto:toggle');
        toast(state.tools.uiAuto ? '已开启手机控制，用完记得关' : '已关闭手机控制');
        break;
      case 'uiauto-install':
        state.tools.uiAutoInstalled = true;
        saveState();
        render(true);
        emit('uiauto:install');
        toast('已安装 UI 自动化配套包（演示）');
        break;
      case 'uiauto-channel':
        state.tools.uiAutoChannel = el.dataset.mode;
        saveState();
        render(true);
        emit('uiauto:channel');
        break;
      case 'uiauto-test':
        emit('uiauto:test');
        toast(state.tools.uiAuto
          ? '已读取当前界面：New Chat · 1 个输入框 · 抽屉入口'
          : '先打开「允许 AI 控制这台手机」再试');
        break;

      /* ---- 角色卡 ---- */
      case 'card-open':
        state.charId = el.dataset.id;
        render(true);
        emit('card:open');
        break;
      case 'card-new': {
        const cid = 'c' + Date.now();
        state.cards.push({ id: cid, glyph: '🙂', name: '', persona: '', greeting: '' });
        state.charId = cid;
        saveState();
        render(true);
        emit('card:new');
        toast('已新建一张空白角色卡');
        break;
      }
      case 'card-save': {
        const c = state.cards.find((x) => x.id === state.charId);
        if (!c) { toast('先新建一张角色卡'); break; }
        const read = (id) => { const n = document.getElementById(id); return n ? n.value.trim() : ''; };
        c.name = read('card-edit-name') || '未命名';
        c.glyph = read('card-edit-glyph') || '🙂';
        c.persona = read('card-edit-persona');
        c.greeting = read('card-edit-greeting');
        saveState();
        render(true);
        emit('card:save');
        toast('角色卡已保存');
        break;
      }
      case 'card-export':
        emit('card:export');
        toast('已导出角色卡 JSON（演示）');
        break;
      case 'card-import':
        emit('card:import');
        toast('已打开导入：支持 JSON 与 PNG 角色卡');
        break;

      /* ---- 抽屉与对话 ---- */
      case 'drawer-open':
        drawerOpen = true;
        ui.ctx = false; ui.plus = false; ui.ctrl = false; ui.modelSheet = false;
        render(true);
        emit('drawer:open');
        break;
      case 'drawer-close':
        drawerOpen = false;
        render(true);
        emit('drawer:close');
        break;
      case 'drawer-new': {
        const id = 's' + Date.now();
        state.sessions.unshift({ id, title: 'New Chat', time: '刚刚', messages: [] });
        state.activeChat = id;
        drawerOpen = false;
        saveState();
        render(true);
        emit('chat:new');
        break;
      }
      case 'drawer-chat':
        state.activeChat = el.dataset.id;
        drawerOpen = false;
        render(true);
        emit('chat:open');
        break;
      case 'theme-toggle':
        cycleTheme();
        break;
      case 'drawer-settings':
        drawerOpen = false;
        push('settings');
        emit('nav:settings');
        break;
      case 'chat-send':
        sendChat();
        break;

      /* ---- 主界面浮层 ---- */
      case 'ctx-toggle':
        ui.ctx = !ui.ctx;
        ui.plus = false; ui.ctrl = false; ui.modelSheet = false;
        render(true);
        if (ui.ctx) emit('ctx:open');
        break;
      case 'plus-toggle':
        ui.plus = !ui.plus;
        ui.ctx = false; ui.ctrl = false; ui.modelSheet = false;
        render(true);
        if (ui.plus) emit('plus:open');
        break;
      case 'ctrl-toggle':
        ui.ctrl = !ui.ctrl;
        ui.ctx = false; ui.plus = false; ui.modelSheet = false;
        render(true);
        break;
      case 'model-sheet-toggle':
        ui.modelSheet = !ui.modelSheet;
        ui.ctx = false; ui.plus = false; ui.ctrl = false;
        render(true);
        if (ui.modelSheet) emit('model:sheet');
        break;
      /* ---- 扩展管理与 AI 能力模式 ---- */
      case 'ext-tab':
        state.ext.tab = el.dataset.tab;
        render(true);
        emit('ext:tab');
        break;
      case 'ext-toggle': {
        const id = el.dataset.id;
        const all = EXT_PLUGINS.concat(EXT_SCRIPTS);
        const def = all.find((x) => x.id === id) || { on: false };
        const now = state.ext.enabled[id] === undefined ? !!def.on : !state.ext.enabled[id];
        state.ext.enabled[id] = now;
        render(true);
        emit('ext:toggle');
        break;
      }
      case 'ai-mode':
        state.ext.aiMode = el.dataset.mode;
        render(true);
        emit('ai-mode');
        break;
      case 'model-config':
        ui.modelSheet = false;
        push('settings/model');
        emit('nav:settings-model');
        break;

      /* ---- 导航 ---- */
      case 'nav': {
        const page = el.dataset.page;
        push(page);
        if (page === 'settings/model') emit('nav:settings-model');
        if (page === 'settings/tools') emit('nav:settings-tools');
        if (page === 'settings/shizuku') emit('nav:settings-shizuku');
        if (page === 'settings/about') emit('nav:about');
        if (page === 'settings/model/add') emit('nav:model-add');
        if (page === 'settings/model/assign') emit('nav:model-assign');
        if (page === 'settings/tools/ext') emit('nav:tools-ext');
        if (page === 'settings/tools/ai-mode') emit('nav:tools-aimode');
        if (page === 'settings/storage') emit('nav:settings-storage');
        if (page === 'settings/local-model') emit('nav:settings-local');
        if (page === 'settings/token') emit('nav:settings-token');
        if (page === 'settings/workspace') emit('nav:settings-workspace');
        if (page === 'settings/behavior') emit('nav:settings-behavior');
        if (page === 'settings/data') emit('nav:settings-data');
        break;
      }
      case 'back':
        back();
        emit('nav:back');
        break;

      /* ---- 供应商 ---- */
      case 'model-default':
        state.defaultProviderId = el.dataset.id;
        state.defaultModel = ((providerById(el.dataset.id) || {}).models || [])[0] || state.defaultModel;
        saveState();
        render(true);
        toast('已设为默认供应商');
        emit('model:default');
        break;
      case 'add-preset': {
        const p = CATALOG.find((x) => x.id === el.dataset.id) || CATALOG[0];
        state.addDraft.presetId = p.id;
        state.addDraft.name = p.name;
        state.addDraft.glyph = p.glyph;
        state.addDraft.endpoint = p.endpoint;
        state.addDraft.fetched = [];
        state.addDraft.pick = '';
        state.addDraft.key = '';
        push('settings/model/edit');
        emit('add:preset');
        break;
      }
      case 'model-fetch': {
        state.addDraft.name = (() => { const i = $('#add-name'); return i ? i.value : state.addDraft.name; })();
        state.addDraft.endpoint = (() => { const i = $('#add-endpoint'); return i ? i.value : state.addDraft.endpoint; })();
        state.addDraft.key = (() => { const i = $('#add-key'); return i ? i.value : ''; })();
        state.addDraft.fetching = true;
        render(true);
        emit('model:fetch');
        setTimeout(() => {
          const preset = CATALOG.find((p) => p.id === state.addDraft.presetId);
          state.addDraft.fetching = false;
          state.addDraft.fetched = (preset && preset.models.length) ? preset.models.slice() : ['custom-model-a', 'custom-model-b'];
          render(true);
          emit('model:fetched');
        }, 900);
        break;
      }
      case 'model-pick':
        state.addDraft.pick = el.value;
        render(true);
        emit('model:pick');
        break;
      case 'model-save': {
        const base = state.addDraft;
        const nameEl = $('#add-name');
        const endEl = $('#add-endpoint');
        const d = Object.assign({}, base, {
          name: (nameEl ? nameEl.value : '') || base.name || '自定义供应商',
          endpoint: (endEl ? endEl.value : '') || base.endpoint || '',
        });
        d.glyph = d.glyph || d.name.slice(0, 1);
        const id = (d.presetId || 'custom') + '-' + Date.now().toString(36);
        state.providers.push({
          id, name: d.name || '自定义供应商', glyph: d.glyph || '·', endpoint: d.endpoint, key: d.key,
          models: d.fetched.length ? d.fetched.slice() : [d.pick || 'demo-model'], enabled: true,
        });
        state.defaultProviderId = id;
        state.defaultModel = d.pick || d.fetched[0] || 'demo-model';
        saveState();
        state.addDraft = defaults().addDraft;
        navigateDirect('settings/model');
        toast('已添加供应商，并设为默认');
        emit('model:saved');
        break;
      }

      /* ---- Shizuku ---- */
      case 'shizuku-start':
        state.ob.shizukuRunning = true;
        render(true);
        toast('已通过无线调试激活内置服务');
        emit('shizuku:start');
        break;
      case 'shizuku-guide':
        emit('shizuku:guide');
        toast('分步骤指南：开发者选项 → 无线调试 → 配对 → 启动（演示）');
        break;
      case 'shizuku-pair':
        emit('shizuku:pair');
        toast('已打开无线调试配对（演示）');
        break;

      /* ---- 教学入口 ---- */
      case 'replay-onboarding':
        startOnboardingReplay();
        emit('replay:onboarding');
        break;

      case 'toast':
        toast(el.dataset.msg || '演示');
        break;
      default:
        break;
    }
  }

  /* ---------- 初始化 ---------- */
  function init() {
    // select 的 change 需要单独监听
    document.addEventListener('change', (e) => {
      const el = e.target.closest('select[data-action]');
      if (!el) return;
      if (el.dataset.action === 'ob-provider' || el.dataset.action === 'ob-model-pick' || el.dataset.action === 'model-pick') {
        handleAction(el, el.dataset.action);
      }
    });

    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-action]');
      if (!el) return;
      // 原生下拉在点击时只负责展开，不能被当成动作触发重绘，否则菜单会立刻关闭
      if (el.tagName === 'SELECT' || el.tagName === 'OPTION') return;
      handleAction(el, el.dataset.action);
    });

    applyTheme();
    if (darkQuery.addEventListener) {
      darkQuery.addEventListener('change', () => {
        if ((state.theme || 'system') !== 'system') return;
        applyTheme();
        render(false);
      });
    }

    stack = [{ page: state.onboarded ? 'main' : 'ob/intro' }];
    render(false);

    const wrap = $('#phone-wrap');
    const fit = () => {
      const stage = document.querySelector('.stage');
      const narrow = window.innerWidth <= 760;
      const padW = narrow ? 14 : 80;
      const padH = narrow ? 14 : 84;
      const availW = stage.clientWidth - padW;
      const availH = stage.clientHeight - padH;
      const s = Math.min(1, availW / 402, availH / 856);
      const phone = $('#phone');
      const base = () => {
        wrap.style.position = '';
        wrap.style.left = '';
        wrap.style.top = '';
        wrap.style.transformOrigin = 'center center';
        wrap.style.width = '402px';
        wrap.style.height = '856px';
        phone.style.position = 'relative';
        phone.style.top = '';
        phone.style.left = '';
      };
      if (narrow) {
        // 手机上用 zoom：会真正缩小布局尺寸，交给 flex 居中，最不容易偏
        base();
        wrap.style.transform = 'none';
        wrap.style.zoom = s;
        return;
      }
      base();
      wrap.style.zoom = '';
      wrap.style.transform = `scale(${s})`;
    };
    fit();
    window.addEventListener('resize', fit);
  }

  return {
    init, on, once, emit, toast, navigateDirect, reset, back, push,
    pageKey, render, saveState, startOnboardingReplay, completeOnboarding,
    routeOf: (page) => ROUTES[page] || [page],
    get state() { return state; },
    get stack() { return stack; },
    providerById, defaultProvider,
  };
})();

document.addEventListener('DOMContentLoaded', () => App.init());
