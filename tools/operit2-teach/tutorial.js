/* ============================================================
 * 教学引擎
 * - 左侧目录点选教学 / 单步跳转
 * - 高亮框选目标控件（限制在手机屏幕内）
 * - 目标不在当前界面时，先自动导航到目标界面
 * - 需要用户操作的步骤会等待对应事件，用户点对了才前进
 * ============================================================ */

const Tutor = (() => {
  const DONE_KEY = 'operit2-tutorial-done-v1';

  /* ---------- 教学定义 ---------- */
  const TUTORIALS = [
    {
      id: 'onboarding',
      group: '初始引导',
      name: '初始引导全流程',
      desc: '欢迎 → 协议 → 存储位置 → 上手方式 → 授权 → 备份 → 模型 → 主界面',
      icon: '🚀',
      progress: true,
      steps: [
        {
          page: 'ob/intro', target: '#ob-start', waitFor: 'ob:start',
          title: '欢迎页',
          body: '这是初始引导的欢迎页：中间是 Operit 标志，底部是「开始」。点它进入设备设置。',
        },
        {
          page: 'ob/agreement', target: '#ob-agree', waitFor: 'ob:agree',
          title: '用户协议',
          body: '阅读「人话版协议」，确认理解后点右下角「同意 ✓」。右上角「跳过」会直接结束引导。',
        },
        {
          page: 'ob/backup', target: '#ob-backup-next', waitFor: 'ob:backup-next',
          title: '确认存储位置',
          body: '运行时目录保存运行时状态，工作区目录保存你的文件，两者相互独立。默认路径一般不用改，点底部「确认 →」。',
        },
        {
          page: 'ob/mode', target: '#ob-mode-quickStart', waitFor: 'ob:mode',
          title: '选择上手方式',
          body: '选「快速开始」：配置模型供应商，直接完成基础设置。其它三项分别是导入 Operit1、加入设备空间、从备份恢复聊天。',
        },
        {
          page: 'ob/mode', target: '#ob-mode-next', waitFor: 'ob:mode-next',
          title: '继续',
          body: '选中后右下角的「继续 →」会变为可用，点它进入系统授权。',
        },
        {
          page: 'ob/permission', target: '#ob-perm-shizuku', waitFor: 'ob:perm:shizuku',
          title: '系统授权（内置 Shizuku 可选）',
          body: '卡片列表里每一项都可以单独授权。内置 Shizuku 是随 Operit 自带的服务，无需另外安装，不授权也能继续。',
        },
        {
          page: 'ob/permission', target: '#ob-perm-next', waitFor: 'ob:perm-next',
          title: '按需授权后继续',
          body: '点「去授权」会弹出系统权限弹窗，选「始终允许」后卡片会变成蓝色已授权。一项都不授也能点「继续 →」。',
        },
        {
          page: 'ob/backupdir', target: '#ob-backupdir-later', waitFor: 'ob:backupdir-next',
          title: '每日聊天备份（可选）',
          body: '备份目录要放在应用之外，卸载后聊天记录才留得住；不想现在设置就点「稍后设置」，直接进模型配置。',
        },
        {
          page: 'ob/model', target: '#ob-provider',
          title: '模型供应商',
          body: '初始引导只会配置一个默认模型。先在下拉框里确认供应商，DeepSeek 是内置模板。',
        },
        {
          page: 'ob/model', target: '#ob-endpoint',
          title: '服务地址',
          body: '这里显示该供应商的接口地址，通常不需要改；换自建服务或代理时再编辑。',
        },
        {
          page: 'ob/model', target: '#ob-key',
          title: '填入 API Key',
          body: '粘贴你的 API Key。教学环境不会真的联网，随便填一段也能继续演示。',
        },
        {
          page: 'ob/model', target: '#ob-model-fetch', waitFor: 'ob:model-fetch',
          title: '拉取可用模型',
          body: '点「拉取可用模型」，会从供应商拿到模型列表（演示为示例数据）。拉取后可以选择「仅拉取到的 / 包含历史」。',
        },
        {
          page: 'ob/model', target: '#ob-model-pick', waitFor: 'ob:model-pick',
          title: '选择默认模型',
          body: '在「默认模型」下拉框里选一个，它会成为默认聊天模型。',
        },
        {
          page: 'ob/model', target: '#ob-model-done', waitFor: 'ob:model-done',
          title: '完成配置',
          body: '点右下角「继续 →」结束初始化。之后不会再自动回到初始引导。',
        },
        {
          page: 'main', target: '#nav-menu',
          title: '进入主界面',
          body: '初始化完成，进入聊天主界面。会话列表与设置都在左上角的抽屉里；想再走一遍引导，只能用左侧「关于初始引导的教学」。',
        },
      ],
    },

    {
      id: 'models',
      group: '模型配置',
      name: '配置更多模型',
      desc: '从当前界面出发，走到「设置 → 模型与 AI」添加供应商',
      icon: '◈',
      progress: true,
      steps: [
        {
          page: 'main', target: '#nav-menu', waitFor: 'drawer:open', skipIfOn: true,
          title: '打开抽屉',
          body: '不管你当前在哪一页，教学都会先带你回到主界面，再从左上的抽屉开始。',
        },
        {
          page: 'main', target: '#drawer-settings', waitFor: 'nav:settings', skipIfOn: true,
          title: '进入设置',
          body: '设置入口在抽屉底部。',
        },
        {
          page: 'settings', target: '#nav-settings-model', waitFor: 'nav:settings-model',
          title: '进入「模型与 AI」',
          body: '模型、Key、上下文都在这个分类下。',
        },
        {
          page: 'settings/model', target: '#model-add', waitFor: 'nav:model-add',
          title: '添加供应商',
          body: '初始引导只配了一个默认模型；要更多模型，就在这里继续添加供应商。',
        },
        {
          page: 'settings/model/add', target: '[data-action="add-preset"][data-id="openai"]', waitFor: 'add:preset',
          title: '选择供应商模板',
          body: '在「供应商」里选一个模板（例如 OpenAI），名称与接口地址会自动填好，也可以手动改。',
        },
        {
          page: 'settings/model/edit', target: '#model-fetch', waitFor: 'model:fetch',
          title: '填写 Key 并拉取模型',
          body: '先在 API Key 里填入密钥，再点「拉取可用模型」。',
        },
        {
          page: 'settings/model/edit', target: '#model-pick', waitFor: 'model:pick',
          title: '选择模型',
          body: '拉取完成后在「默认模型」下拉框里挑一个，它会作为这个供应商的默认模型。',
        },
        {
          page: 'settings/model/edit', target: '#model-save', waitFor: 'model:saved',
          title: '保存并设为默认',
          body: '保存后回到供应商列表，新加的供应商会替代原来的默认项。',
        },
      ],
    },

    {
      id: 'main-ui',
      group: '主界面与会话',
      name: '认识主界面与对话',
      desc: '会话列表、新建对话、输入与发送、工作区侧栏',
      icon: '💬',
      progress: true,
      steps: [
        {
          page: 'main', target: '#nav-menu', waitFor: 'drawer:open',
          title: '打开抽屉',
          body: '主界面就是聊天页。左上角这个按钮会拉出抽屉，会话列表和设置都在里面。',
        },
        {
          page: 'main', target: '#drawer-new-chat', waitFor: 'chat:new',
          title: '新建对话',
          body: '抽屉顶部是「新建对话」，点它开一个新会话。',
        },
        {
          page: 'main', target: '#chat-input', prefill: { selector: '#chat-input', value: '帮我总结一下今天的安排' },
          title: '输入框',
          body: '底部是输入区。已经帮你填了一句示例，可直接点发送。',
        },
        {
          page: 'main', target: '#chat-send', waitFor: 'chat:send',
          title: '发送消息',
          body: '点右侧的圆形发送按钮；演示环境只会回一条占位消息。',
        },
        {
          page: 'main', target: '#nav-workbench', waitFor: 'wb:open',
          title: '右侧边栏：工作区',
          body: '右上角这个按钮切出「工作区」侧栏：创建工作区、看对话产出，挂终端 / 浏览器 / 设备界面工件。',
        },
        {
          page: 'workbench', target: '#wb-home', waitFor: 'wb:home',
          title: '回到对话',
          body: '侧栏左上角「主页」回到聊天；再点右上角同一个按钮也能收起。',
        },
        {
          page: 'main', target: '#nav-menu', waitFor: 'drawer:open',
          title: '随时切换会话',
          body: '再打开抽屉，可以在会话之间切换，也可以回到设置。',
        },
        {
          page: 'main', target: '#drawer-settings', waitFor: 'nav:settings',
          title: '设置入口',
          body: '设置放在抽屉底部，避免和聊天操作混在一起。',
        },
      ],
    },

    {
      id: 'replay-onboarding',
      group: '初始引导',
      name: '关于初始引导的教学',
      desc: '重置进度，回到初始引导界面从头开始',
      icon: '🎬',
      progress: false,
      replay: true,
      steps: [
        {
          page: 'ob/intro', target: '#ob-start', waitFor: 'ob:start',
          title: '重新走一遍初始引导',
          body: '点击这一项会清空「已完成引导」的状态，并直接回到欢迎页。完成后引导会再次变成不可返回。',
        },
      ],
    },

    /* ==================== 入门 ==================== */
    {
      id: 'prompt',
      group: '入门',
      name: '提示词编写（插件 / APK / Web）',
      desc: '纯文本：五个基本块 + 三类开发模板 + 迭代纠错',
      icon: '✎',
      progress: true,
      steps: [
        {
          page: 'main',
          title: '提示词就五块',
          body: '做什么、在哪做、不能做什么、输出成什么、怎么验收。缺哪块，AI 就会自己猜——补全这五块，比堆礼貌用语有用得多。',
        },
        {
          page: 'main',
          title: '① 目标要可验收',
          body: '把「优化一下项目」换成「把 src/utils/date.ts 的 formatDate 加 timeZone 参数，并补 3 个单测」。文件、行为、结果都写清。',
        },
        {
          page: 'main',
          title: '② 上下文用 @ 挂文件',
          body: '要改的文件、参考实现、报错日志用 @ 挂进上下文，比贴在正文里更省 token；目录写相对路径，别写「那个文件」。',
        },
        {
          page: 'main',
          title: '③ 约束写清边界',
          body: '常用三句：只改 X 不动 Y、不要新增依赖、先不要提交 git。Operit 真能读写文件、执行命令，边界不写它就会照做。',
        },
        {
          page: 'main',
          title: '④ 输出格式写死',
          body: '要补丁就说「给 diff」；要方案就说「先三条要点再展开」；要代码就说「给完整文件而不是片段」。格式固定，回答才稳定。',
        },
        {
          page: 'main',
          title: '模板：插件开发',
          body: '「用 Operit 插件 SDK 做一个 <功能> 插件：入口放 <位置>，参数 <列表>，失败返回可读错误，参考 <示例插件目录>。先给文件清单，再逐个写文件，最后给安装与自测步骤。」',
        },
        {
          page: 'main',
          title: '模板：APK 开发',
          body: '「用 Kotlin + Compose 做 <功能> 的 APK，minSdk 26，只要一个 Activity。给出全部源码与 build.gradle，最后跑 gradle assembleDebug 并告诉我 APK 路径。」',
        },
        {
          page: 'main',
          title: '模板：Web 开发',
          body: '「做一个 <功能> 的单页 Web，纯 HTML/CSS/JS 不用框架；交互点写清：<列表>。给出 index.html 全文，本地起服务自测过再回复。」',
        },
        {
          page: 'main',
          title: '迭代：一次只改一件事',
          body: '回答不对别只说「不对」：指出文件与行号、期望结果、实际结果，再补一句「只改这一处」。一次改一件，出问题能回退。',
        },
      ],
    },

    {
      id: 'theme',
      group: '入门',
      name: '自定义主题',
      desc: '跟随系统 / 浅色 / 深色，编辑与新建主题',
      icon: '🎨',
      progress: true,
      steps: [
        {
          page: 'settings/appearance', target: '#theme-card-system', waitFor: 'theme:set',
          title: '跟随系统',
          body: '默认跟随系统：系统变深色它就变深色。点这张卡切回跟随模式，白天夜里自动换。',
        },
        {
          page: 'settings/appearance', target: '#theme-card-light', waitFor: 'theme:set',
          title: '浅色',
          body: '白底深字，强光下更清楚。只影响 App 内部，左边的教学面板和手机外壳保持深色。',
        },
        {
          page: 'settings/appearance', target: '#theme-card-dark', waitFor: 'theme:set',
          title: '深色',
          body: '近黑底，夜里看不刺眼。三张卡任选一张，选择会被记住，下次打开还是它。',
        },
        {
          page: 'settings/appearance', target: '#appearance-edit', waitFor: 'theme:edit',
          title: '编辑当前主题',
          body: '「编辑」里逐项改背景、卡片、主色、气泡与文字。同一主题的明暗是两套配色，要分别调。',
        },
        {
          page: 'settings/appearance', target: '#theme-new', waitFor: 'theme:new',
          title: '新建主题',
          body: '改坏了不怕：「新建主题」会从当前配色复制一份，原主题不动，随时能切回来。',
        },
      ],
    },

    {
      id: 'errors',
      group: '入门',
      name: '模型错误码解读',
      desc: '401 / 403 / 404 / 429 / 5xx / 超时 / 上下文超限',
      icon: '⚠',
      progress: true,
      steps: [
        {
          page: 'settings/errors', target: '#err-401',
          title: '401 / 403：身份问题',
          body: '401 是 Key 缺失或失效，重填时别带 Bearer 前缀、别带空格；403 是 Key 没这个模型的权限或账户欠费，去供应商后台看一眼。',
        },
        {
          page: 'settings/errors', target: '#err-404',
          title: '404：地址或模型名',
          body: '最常见是服务地址少了 /v1，或者模型名写成了别家的名字。以供应商文档里的准确名字为准。',
        },
        {
          page: 'settings/errors', target: '#err-429',
          title: '429：限流与额度',
          body: '短时间请求太多会限流：等一分钟或降并发；额度用尽也会返回 429，先去后台确认余额。',
        },
        {
          page: 'settings/errors', target: '#err-5xx',
          title: '5xx 与超时：链路问题',
          body: '5xx 是供应商自己故障，稍后重试或切备用供应商；超时多半是网络或代理，换可直连的接口地址更快。',
        },
        {
          page: 'settings/errors', target: '#err-context',
          title: '上下文超限',
          body: '长文档、长对话会超过模型上限：拆成多轮、清空旧消息，或调低上下文预算再试。',
        },
      ],
    },

    /* ==================== 进阶 ==================== */
    {
      id: 'market',
      group: '进阶',
      name: '插件市场',
      desc: '搜索、官方 / 社区、安装与来源管理',
      icon: '🧩',
      progress: true,
      steps: [
        {
          page: 'settings/tools/market', target: '#market-search',
          title: '先搜再装',
          body: '按关键词搜（MCP、技能包、APK），再看作者与体积。别直接装第一屏的东西。',
        },
        {
          page: 'settings/tools/market', target: '#market-tab-社区', waitFor: 'market:tab',
          title: '官方 / 社区分开看',
          body: '官方源经过审核；社区源能力更强但风险高。装之前读描述，看它申请了什么能力。',
        },
        {
          page: 'settings/tools/market', target: '#market-install-skill-web', waitFor: 'market:install',
          title: '安装一个插件',
          body: '点「安装」，按钮会变成「已安装」。插件装完不会自动跑，要你在对话里让它用才会执行。',
        },
        {
          page: 'settings/tools/market', target: '#market-sources',
          title: '来源管理',
          body: '官方源之外还能加社区源、本地 zip 或 GitHub 仓库。来源不明的插件能读写文件，别装。',
        },
        {
          page: 'settings/tools/market', target: '#market-tab-已安装', waitFor: 'market:tab',
          title: '查看已安装',
          body: '「已安装」里能找到刚装的插件，之后在扩展列表启用、禁用或卸载。',
        },
      ],
    },

    {
      id: 'shizuku',
      group: '进阶',
      name: '内置 Shizuku 教学',
      desc: '无线调试激活、配对、启动与给应用授权',
      icon: '🛡',
      progress: true,
      steps: [
        {
          page: 'settings/tools', target: '#nav-settings-shizuku', waitFor: 'nav:settings-shizuku',
          title: '入口',
          body: '工具与权限 → 内置 Shizuku。它随应用内置，不用去应用商店另外安装 Shizuku。',
        },
        {
          page: 'settings/shizuku', target: '#sz-guide', waitFor: 'shizuku:guide',
          title: '先看分步骤指南',
          body: '开发者选项 → 无线调试。Android 11 以上可以直接在手机上启动，不需要连电脑。',
        },
        {
          page: 'settings/shizuku', target: '#sz-pair', waitFor: 'shizuku:pair',
          title: '配对',
          body: '配对码每次都不同，配对成功 Shizuku 才有权限启动服务；重启手机后要重新激活，有 Root 才能开机自启。',
        },
        {
          page: 'settings/shizuku', target: '#shizuku-start', waitFor: 'shizuku:start',
          title: '启动',
          body: '点「启动」，状态变成正在运行就成功了。UI 自动化、冻结应用、改系统设置都走这条通道。',
        },
        {
          page: 'settings/shizuku', target: '.sz-card',
          title: '给应用授权',
          body: '只有被授权的应用能借用 Shizuku 的权限。装了新工具回这里授权，不用时随时停掉。',
        },
      ],
    },

    {
      id: 'browser',
      group: '进阶',
      name: '浏览器自动化',
      desc: '默认关闭 → 开启、运行方式、任务写法与权限',
      icon: '🌐',
      progress: true,
      steps: [
        {
          page: 'settings/tools/browser', target: '#browser-toggle', waitFor: 'browser:toggle',
          title: '默认是关的',
          body: '浏览器自动化默认关闭：AI 看不到也点不动网页。先点这个开关打开。',
        },
        {
          page: 'settings/tools/browser', target: '#browser-mode-1', waitFor: 'browser:mode',
          title: '选运行方式',
          body: '内置浏览器不需要系统权限，适合抓公开页面；外部 Chrome 能复用登录态，但要悬浮窗或切前台权限。',
        },
        {
          page: 'settings/tools/browser', target: '#browser-steps',
          title: '任务怎么写',
          body: '写成步骤：打开地址 → 等元素 → 点击或填表 → 截图 / 抓文本。目标要可执行，写「点登录按钮」而不是「帮我看看」。',
        },
        {
          page: 'settings/tools/browser', target: '#browser-perm',
          title: '权限与风险',
          body: '网页操作会真的提交表单。先用只读任务验证（查资料、截图），确认没跑偏再放开填写与提交。',
        },
      ],
    },

    /* ==================== 高级 ==================== */
    {
      id: 'rolecard',
      group: '高级',
      name: '角色卡制作',
      desc: '头像、人设、开场白、保存与导入导出',
      icon: '🎭',
      progress: true,
      steps: [
        {
          page: 'settings/character', target: '#card-new', waitFor: 'card:new',
          title: '新建角色卡',
          body: '一张角色卡 = 头像 + 名字 + 人设 + 开场白。点「新建角色卡」从空白开始。',
        },
        {
          page: 'settings/character', target: '#card-edit-name',
          title: '名字与头像',
          body: '名字会显示在会话里；头像填一个 emoji 就够，导出时会一起带上。',
        },
        {
          page: 'settings/character', target: '#card-edit-persona',
          title: '人设（最重要）',
          body: '三段就够：它是谁、怎么说话、绝不做什么。写「回答不超过三句，先给结论」，比写「你是一个助手」有用得多。',
        },
        {
          page: 'settings/character', target: '#card-edit-greeting',
          title: '开场白',
          body: '开场白是新会话的第一句。给它一个具体场景，比如「今天想先处理哪件事？」，比「你好」更容易接下去。',
        },
        {
          page: 'settings/character', target: '#card-save', waitFor: 'card:save',
          title: '保存',
          body: '保存后写进本地，换会话也不会丢；人设改坏了再改回来存一次就行。',
        },
        {
          page: 'settings/character', target: '#card-export', waitFor: 'card:export',
          title: '导出与导入',
          body: '导出 JSON（或带元数据的 PNG）就能分享；导入反过来，别人给的角色卡也能直接收进来。',
        },
      ],
    },

    {
      id: 'uiauto',
      group: '高级',
      name: '手机控制（UI 自动化包）',
      desc: '默认关闭；配套包、Shizuku / 无障碍通道与风险',
      icon: '📱',
      progress: true,
      steps: [
        {
          page: 'settings/tools/ui-auto', target: '#uiauto-toggle', waitFor: 'uiauto:toggle',
          title: '默认关闭',
          body: '手机控制默认关闭，AI 连当前界面都读不到。先打开总开关，任务做完记得关回去。',
        },
        {
          page: 'settings/tools/ui-auto', target: '#uiauto-install', waitFor: 'uiauto:install',
          title: '安装配套包',
          body: '点击、滑动、截图要靠一个配套 APK 执行，安装时会跳系统安装器；不装只能读控件树。',
        },
        {
          page: 'settings/tools/ui-auto', target: '#uiauto-channel-0', waitFor: 'uiauto:channel',
          title: '选控制通道',
          body: 'Android 11 以上优先 Shizuku，不需要无障碍；没有 Shizuku 才用无障碍，但要自己去系统设置里启用服务。',
        },
        {
          page: 'settings/tools/ui-auto', target: '.uiauto-risk',
          title: '风险提示',
          body: '它能代你点确认、付款、删数据。只在明确任务里开，结束就关；陌生界面先让它只读不点。',
        },
        {
          page: 'settings/tools/ui-auto', target: '#uiauto-test', waitFor: 'uiauto:test',
          title: '先试运行',
          body: '点「试运行：读取当前界面」，能读到控件树说明通道通了；读不到就回去检查 Shizuku 或无障碍。',
        },
        {
          page: 'workbench', target: '#wb-add-device', waitFor: 'wb:device',
          title: '设备界面要 Android 11+',
          body: '工作区里点「设备界面工件」的＋：Android 10 及以下直接报 OWNER_SYSTEM_OPERATION_ERROR（Remote device capture requires Android 11 or later），只能读控件树、不能看镜像。',
        },
      ],
    },

    /* ================= 设置与数据 ================= */
    {
      id: 'ext-manage',
      group: '设置与数据',
      name: '扩展管理（插件与脚本包）',
      desc: '扩展 21 / 市场；开关即时生效；依赖异常怎么读',
      icon: '🧱',
      progress: true,
      steps: [
        {
          page: 'settings/tools', target: '#nav-tools-ext', waitFor: 'nav:tools-ext',
          title: '进扩展管理',
          body: '「工具与权限」里的扩展管理，是真机上那个「扩展 21 / 市场」页；插件市场和它是两回事。',
        },
        {
          page: 'settings/tools/ext', target: '#ext-tab-ext', waitFor: 'ext:tab',
          title: '两个标签',
          body: '「扩展」列已安装，「市场」列可安装。真机上扩展页统计到 21 个插件与脚本包，数量会随版本变。',
        },
        {
          page: 'settings/tools/ext', target: '#ext-rolecard',
          title: '依赖异常',
          body: '角色卡这类插件标「依赖异常」时，开关点了也不会生效——先去模型与 AI 补齐依赖再回来。',
        },
        {
          page: 'settings/tools/ext', target: '#ext-plan', waitFor: 'ext:toggle',
          title: '开关即时生效',
          body: '点开关马上加载/卸载，不用重启。高风险插件（超级管理员）默认关着，别顺手打开。',
        },
        {
          page: 'settings/tools/ext', target: '#ext-browser-op',
          title: '插件与脚本包的区别',
          body: '插件提供界面与工具能力；脚本包是可直接编排的动作（如 Browser 自动化操作、时间触发），两者都在这里管。',
        },
      ],
    },
    {
      id: 'aimode',
      group: '设置与数据',
      name: 'AI 能力模式',
      desc: '禁用 / 只读 / 读写 / 完整权限，以及沙盒',
      icon: '🛡️',
      progress: true,
      steps: [
        {
          page: 'settings/tools', target: '#nav-tools-aimode', waitFor: 'nav:tools-aimode',
          title: '进 AI 能力模式',
          body: '「工具与权限」的第一项。它决定 AI 在这台设备上能做什么，比单条授权更粗、也更关键。',
        },
        {
          page: 'settings/tools/ai-mode', target: '#aimode-read', waitFor: 'ai-mode',
          title: '只读',
          body: '只读能看文件与界面、不能改。让它先读一遍再决定要不要给你写权限，是最稳的做法。',
        },
        {
          page: 'settings/tools/ai-mode', target: '#aimode-rw',
          title: '读写',
          body: '读写会放开写文件、执行命令、点按界面。日常干活用这档，但要盯着它别删东西。',
        },
        {
          page: 'settings/tools/ai-mode', target: '#aimode-full',
          title: '完整权限',
          body: '包含改系统设置、装应用这类高风险操作。只在你完全信任任务内容时开，做完立刻降回只读。',
        },
        {
          page: 'settings/tools/ai-mode', target: '#aimode-sandbox',
          title: '沙盒保持开启',
          body: '沙盒开着时命令跑在隔离环境；关掉就直接动本机。除非你在做系统级调试，否则别关。',
        },
      ],
    },
    {
      id: 'device-space',
      group: '设置与数据',
      name: '设备空间',
      desc: '连接、发现、模型与扩展的跨设备同步',
      icon: '🖧',
      progress: true,
      steps: [
        {
          page: 'settings', target: '#nav-settings-storage', waitFor: 'nav:settings-storage',
          title: '进设备空间',
          body: '设置页最上面一项。设备空间是多设备协同的载体，启用状态会同步到空间内所有设备。',
        },
        {
          page: 'settings/storage', target: '#space-connect',
          title: '先连接',
          body: '同一账号下的设备才能互相发现；没连接时下面只有一个「本机」条目。',
        },
        {
          page: 'settings/storage', target: '#space-sync-ext',
          title: '同步什么',
          body: '模型与供应商、插件启用状态默认同步；会话历史默认不同步，开了就是所有设备都能看到。',
        },
        {
          page: 'settings/storage', target: '#space-sync-chat',
          title: '会话同步要想清楚',
          body: '多设备共用一份会话列表方便，但隐私边界也一起放开了。公共设备上建议关掉。',
        },
      ],
    },
    {
      id: 'local-model',
      group: '设置与数据',
      name: '本地模型',
      desc: '本地 LLM、STT / TTS、运行设备与缓存',
      icon: '💾',
      progress: true,
      steps: [
        {
          page: 'settings', target: '#nav-settings-local', waitFor: 'nav:settings-local',
          title: '进本地模型',
          body: '本地模型不联网、不计 Token，代价是内存、电量和下载体积。',
        },
        {
          page: 'settings/local-model', target: '#lm-llm',
          title: '本地 LLM',
          body: '量化版才能跑在手机上；中低端机先别下大模型，容易卡在加载阶段。',
        },
        {
          page: 'settings/local-model', target: '#lm-stt',
          title: 'STT / TTS',
          body: '语音识别与合成体积小、收益直接：离线听写、离线朗读都不花 Token，建议先装这两个。',
        },
        {
          page: 'settings/local-model', target: '#lm-cache',
          title: '缓存与空间',
          body: '模型缓存在本机，删了要重下。空间不足时优先清缓存，别清工作区。',
        },
      ],
    },
    {
      id: 'token-report',
      group: '设置与数据',
      name: 'Token 用量报告',
      desc: '今日用量、缓存命中、按模型拆分与费用',
      icon: '📈',
      progress: true,
      steps: [
        {
          page: 'settings', target: '#nav-settings-token', waitFor: 'nav:settings-token',
          title: '进用量报告',
          body: '想知道钱花在哪，就看这里：输入、输出、缓存命中三件事。',
        },
        {
          page: 'settings/token', target: '.token-card',
          title: '先看缓存命中',
          body: '命中率越高越省。同样的对话反复续聊，命中率高；每次新建会话，命中率就掉。',
        },
        {
          page: 'settings/token', target: '#tok-zhipu',
          title: '按模型拆',
          body: '哪个模型吃掉了大部分 Token 一目了然。翻译、总结这类琐事换小模型，账单立刻下来。',
        },
        {
          page: 'settings/token', target: '#tok-deepseek',
          title: '费用估算',
          body: '费用是按当前供应商价目估的，换供应商或调价后数字会变，别当精确账单用。',
        },
      ],
    },
    {
      id: 'ws-browser-config',
      group: '设置与数据',
      name: '工作区与浏览器设置',
      desc: '根目录、产出目录、默认终端、浏览器内核与安全',
      icon: '🗄️',
      progress: true,
      steps: [
        {
          page: 'settings', target: '#nav-settings-workspace', waitFor: 'nav:settings-workspace',
          title: '进工作区与浏览器',
          body: '这里定的是「AI 干活时落在哪」：文件、终端、浏览器三件事的默认行为。',
        },
        {
          page: 'settings/workspace', target: '#ws-root',
          title: '根目录',
          body: '工作区根目录是 /operitapp，产出与临时文件都在它下面；换目录等于换一套文件环境。',
        },
        {
          page: 'settings/workspace', target: '#ws-terminal',
          title: '默认终端',
          body: '默认是 Android PRoot Linux Bash——就是工作区里点终端工件时打开的那个。',
        },
        {
          page: 'settings/workspace', target: '#ws-browser-engine',
          title: '浏览器内核',
          body: '内置 WebView 够快；需要登录态或扩展时切外部 Chrome。两者权限边界不同。',
        },
        {
          page: 'settings/workspace', target: '#ws-browser-safe',
          title: '拦截危险操作',
          body: '提交表单、下载文件前先确认。关掉它，AI 就可能在网页上替你点了「付款」。',
        },
      ],
    },
    {
      id: 'behavior',
      group: '设置与数据',
      name: '全局行为设置',
      desc: '应用语言、聊天布局、发送方式与逐字输出',
      icon: '🎛️',
      progress: true,
      steps: [
        {
          page: 'settings', target: '#nav-settings-behavior', waitFor: 'nav:settings-behavior',
          title: '进全局行为设置',
          body: '这些只影响界面与输入习惯，不改变模型怎么回答。',
        },
        {
          page: 'settings/behavior', target: '#bh-lang',
          title: '应用语言',
          body: '默认跟随系统。改成英文后，界面文案变化，但模型回复语言还要在提示词里约束。',
        },
        {
          page: 'settings/behavior', target: '#bh-layout',
          title: '聊天布局',
          body: '气泡宽度与排布方式；平板宽屏下换成更宽布局，长代码块才不会挤成一条。',
        },
        {
          page: 'settings/behavior', target: '#bh-send',
          title: '发送与换行',
          body: '回车发送、Shift + 回车换行。写长提示词时经常误发，就是没注意这一项。',
        },
      ],
    },
    {
      id: 'data-backup',
      group: '设置与数据',
      name: '数据与备份',
      desc: '备份、恢复、导出、清理与危险操作',
      icon: '💽',
      progress: true,
      steps: [
        {
          page: 'settings', target: '#nav-settings-data', waitFor: 'nav:settings-data',
          title: '进数据与备份',
          body: '换设备、刷机之前必来这一页，顺序永远是先备份再动数据。',
        },
        {
          page: 'settings/data', target: '.token-card',
          title: '先看占用',
          body: '会话与配置、工作区文件、模型缓存分开算。备份只打包前两项，模型缓存要重下。',
        },
        {
          page: 'settings/data', target: '#data-backup',
          title: '立即备份',
          body: '导出到备份目录，可以加密。备份文件建议复制到设备外部，本机备份救不了刷机。',
        },
        {
          page: 'settings/data', target: '#data-restore',
          title: '恢复',
          body: '新机装好后在初始引导里选「从备份恢复」，或在设置里手动选文件；恢复会覆盖当前数据。',
        },
        {
          page: 'settings/data', target: '#data-clear-all',
          title: '危险操作',
          body: '清空全部数据会退出登录并删除本地数据，且不可撤销。点之前确认备份真的存在。',
        },
      ],
    },

    /* ================= 日常操作 ================= */
    {
      id: 'assign',
      group: '日常操作',
      name: '功能模型分配',
      desc: '0/10 跟随主模型；给翻译、视觉、嵌入单独指定模型',
      icon: '🧩',
      progress: true,
      steps: [
        {
          page: 'settings/model', target: '#model-assign', waitFor: 'nav:model-assign',
          title: '进分配页',
          body: '在「模型与 AI」里点「功能模型分配」：它决定每个功能各自用哪个模型，而不是全局只有一个。',
        },
        {
          page: 'settings/model/assign', target: '.ap-chip',
          title: '0/10 跟随主模型',
          body: '这个数字是「已单独指定」的项数。0 表示全部跟随主模型——改主模型时这些功能一起换。',
        },
        {
          page: 'settings/model/assign', target: '.as-row',
          title: '按功能单独指定',
          body: '每行是一个能力入口：对话、标题生成、图片理解、嵌入等。点行可选具体模型；没配好会标注「当前模型配置未开」。',
        },
        {
          page: 'settings/model/assign', target: '.ap-more',
          title: '更多多模态配置',
          body: '折叠区里还有 6 个独立配置。视觉、语音这类通常要单独挑多模态模型，别默认跟随。',
        },
      ],
    },
    {
      id: 'ctx',
      group: '日常操作',
      name: '上下文占用面板',
      desc: '顶栏「0% · 本机」：用量、分段、节点与路由',
      icon: '📊',
      progress: true,
      steps: [
        {
          page: 'main', target: '#ctx-pill', waitFor: 'ctx:open',
          title: '顶栏的百分比',
          body: '这个「0% · 本机」是上下文占用，不是网络或电量。点开看明细。',
        },
        {
          page: 'main', target: '.ctx-pop .ctx-line',
          title: '已用多少',
          body: '上行是已用 token 与上限（这里 0 / 172k，最大 203k），右侧是输入、输出和缓存命中。',
        },
        {
          page: 'main', target: '.ctx-chips',
          title: '分段构成',
          body: '窗口、输入、输出各占多少，剩余 172k 是还能塞的量。快满时旧内容会被压缩。',
        },
        {
          page: 'main', target: '.node-row',
          title: '节点与路由',
          body: '下面这台 android-ANN-AN00 是执行节点，状态「运行」说明工具跑在这台设备上；多设备时会列出全部节点。',
        },
      ],
    },
    {
      id: 'model-select',
      group: '日常操作',
      name: '会话里换模型',
      desc: '输入区左下模型按钮：思考程度、供应商、配置管理',
      icon: '🔄',
      progress: true,
      steps: [
        {
          page: 'main', target: '#model-chip', waitFor: 'model:sheet',
          title: '输入区左下',
          body: '这里显示当前模型。会话中途换模型时，已聊的上下文会一起带过去。',
        },
        {
          page: 'main', target: '.model-pop .ms-row',
          title: '思考程度与配置管理',
          body: '第一行是思考程度（enabled），第二行显示模型与供应商；右边「配置管理」直接跳到模型页。',
        },
        {
          page: 'main', target: '.ms-prov',
          title: '选供应商下的模型',
          body: '点这行展开供应商，再选模型。列表为空或名字不对，通常是该供应商的模型列表没拉取成功。',
        },
      ],
    },
    {
      id: 'plus',
      group: '日常操作',
      name: '附件与能力菜单',
      desc: '输入区 +：文件、照片、拍照、技能与工具包',
      icon: '➕',
      progress: true,
      steps: [
        {
          page: 'main', target: '#cmp-plus', waitFor: 'plus:open',
          title: '输入区的 +',
          body: '附件和额外能力都在这个 + 里，不是发送按钮（发送是右边的话筒）。',
        },
        {
          page: 'main', target: '.plus-pop .plus-grid',
          title: '三个输入源',
          body: '文件给路径，适合代码和长文档；照片给图；拍照直接调相机。三种都会进当前会话上下文。',
        },
        {
          page: 'main', target: '.plus-pop .pop-row',
          title: '技能与工具包',
          body: '下面是 Package · Skill · MCP：装了插件和脚本包，对应能力才会出现在这里。',
        },
      ],
    },
    {
      id: 'drawer-extra',
      group: '日常操作',
      name: '抽屉里的其他入口',
      desc: '搜索、未关联项目/未分组、编程套装、包管理',
      icon: '🗂️',
      progress: true,
      steps: [
        {
          page: 'main', target: '#nav-menu', waitFor: 'drawer:open',
          title: '打开抽屉',
          body: '会话与设置都在抽屉里。除了「新建对话」和「设置」，中间还有几个入口。',
        },
        {
          page: 'main', target: '#dr-search',
          title: '搜索会话',
          body: '会话多了靠搜索找，标题里的关键词就能命中。',
        },
        {
          page: 'main', target: '.dr-ghead',
          title: '未关联项目 / 未分组',
          body: '这里按项目和分组归拢会话：还没归档的会话会落在这里。',
        },
        {
          page: 'main', target: '#dr-kit',
          title: '编程套装',
          body: '一键装开发相关的插件与工具包。做插件、APK、Web 开发前先装它。',
        },
        {
          page: 'main', target: '#dr-pack',
          title: '包管理',
          body: '管已安装的插件、脚本包与技能：升级、卸载、看依赖都在这。',
        },
      ],
    },
    {
      id: 'space',
      group: '日常操作',
      name: '工作区与工件实操',
      desc: '对话产出目录、创建工作区、挂工件、关工件',
      icon: '🧰',
      progress: true,
      steps: [
        {
          page: 'main', target: '#nav-workbench', waitFor: 'wb:open',
          title: '打开工作区',
          body: '右上角切出右侧工作区侧栏，它和聊天是并行的两栏。',
        },
        {
          page: 'workbench', target: '.wb-row small',
          title: '对话产出目录',
          body: '每次对话生成的文档、脚本、图片都落在这个目录，路径可以写进指令里直接引用。',
        },
        {
          page: 'workbench', target: '#wb-create', waitFor: 'wb:create',
          title: '创建工作区',
          body: '建工作区会同时准备共享与非共享目录。跑开发项目用非共享，避免会话之间互相污染。',
        },
        {
          page: 'workbench', target: '#wb-add-browser', waitFor: 'wb:browser',
          title: '挂工件',
          body: '＋ 能开终端、浏览器、设备界面三类工件；它们与对话并行，不占聊天窗口。',
        },
        {
          page: 'workbench', target: '#wb-tab-active', waitFor: 'wb:artifact-close',
          title: '关掉工件',
          body: '标签上的 ✕ 才是关闭（进程和页面一起结束）；只点「主页」是切回聊天，工件还在。',
        },
      ],
    },
    {
      id: 'about',
      group: '日常操作',
      name: '关于 Operit',
      desc: '版本、作者、官网、源码、许可证、重看引导',
      icon: 'ℹ️',
      progress: true,
      steps: [
        {
          page: 'main', target: '#nav-menu', waitFor: 'drawer:open',
          title: '打开抽屉',
          body: '设置入口在抽屉底部。',
        },
        {
          page: 'main', target: '#drawer-settings', waitFor: 'nav:settings',
          title: '进设置',
          body: '点底部的「设置」。',
        },
        {
          page: 'settings', target: '#settings-about', waitFor: 'nav:about',
          title: '关于 Operit',
          body: '设置列表最下面一项：版本号、作者、官网、源码、许可证都在这里。',
        },
        {
          page: 'settings/about', target: '.about-head',
          title: '版本信息',
          body: '版本 2.0.0。插件报「依赖异常」时，先来这里核对版本与官网是否一致。',
        },
        {
          page: 'settings/about', target: '#replay-onboarding',
          title: '重看初始引导',
          body: '想重走一遍引导流程就点这里，不需要清数据。',
        },
      ],
    },

    /* ================= 流程实战 ================= */
    {
      id: 'migrate',
      group: '流程实战',
      name: '备份与迁移全流程',
      desc: '旧机备份 → 传文件 → 新机恢复，以及哪些东西不会跟过去',
      icon: '🚚',
      progress: true,
      steps: [
        {
          page: 'settings', target: '#nav-settings-data', waitFor: 'nav:settings-data',
          title: '旧机上先备份',
          body: '换机的顺序永远是：旧机备份 → 把备份文件拷到设备外 → 新机恢复。顺序反了就没救。',
        },
        {
          page: 'settings/data', target: '#data-backup',
          title: '立即备份',
          body: '备份包含会话、供应商、设置；工作区文件和模型缓存默认不在里面。能加密就加密。',
        },
        {
          page: 'settings/data', target: '#data-export',
          title: '单独导出会话',
          body: '只想要聊天记录时用导出（Markdown / JSON），比整包备份轻，也不含 Key。',
        },
        {
          page: 'settings/data', target: '#data-restore',
          title: '新机上恢复',
          body: '新机装好后在初始引导里选「从备份恢复」，或在这里手动选文件。恢复会覆盖当前数据，先确认新机上没有要留的东西。',
        },
        {
          page: 'settings/data', target: '.ext-hint',
          title: '会丢什么',
          body: '模型缓存要重下；工作区文件要单独拷；插件要重新启用（有的还要补依赖）。这三件事最容易忘。',
        },
      ],
    },
    {
      id: 'plugin-dev',
      group: '流程实战',
      name: '插件开发实战（纯文本）',
      desc: '从边界、骨架、提示词到导入启用的五步',
      icon: '🔧',
      progress: true,
      steps: [
        {
          page: 'main',
          title: '① 先定边界',
          body: '先问：它给 AI 的是「工具」（能被调用、有参数和返回值）还是「界面」（用户点的页面）？两者权限与验收方式完全不同，混着做最容易卡住。',
        },
        {
          page: 'main',
          title: '② 最小骨架',
          body: '一个插件至少要有：名称、版本、类型、入口文件、声明用到的权限、暴露的工具列表（名字 + 参数 + 说明）。先把这些写成一页清单，再让 AI 写代码。',
        },
        {
          page: 'main',
          title: '③ 提示词模板',
          body: '「写一个 Operit2 插件：名 X，版本 0.1.0，类型工具插件；暴露工具 get_weather(city: string) 返回 {temp, desc}；只用标准库，不要新增依赖；输出完整目录树与每个文件内容；最后给一份安装与自测步骤。」',
        },
        {
          page: 'main',
          title: '④ 打包与导入',
          body: '按规范打包成目录（或 zip），放进工作区的扩展目录，再到「扩展管理」右上角的 ⋮ 里选「重新加载目录」，插件就会出现在列表里。',
        },
        {
          page: 'settings/tools/ext', target: '#ext-tab-ext', waitFor: 'ext:tab',
          title: '⑤ 导入后回到扩展列表',
          body: '插件放好目录后，「扩展管理」右上角 ⋮ 里选「重新加载目录」。先在「扩展」标签上——开关只在这里，市场标签只有安装按钮。',
        },
        {
          page: 'settings/tools/ext', target: '#ext-devkit', waitFor: 'ext:toggle',
          title: '⑥ 启用与验收',
          body: '启用后在对话里让它调用一次，重点看参数与返回结构、报错怎么处理。先在「AI 能力模式」用只读跑通，再升到读写。',
        },
      ],
    },
    {
      id: 'troubleshoot',
      group: '流程实战',
      name: '故障排查树',
      desc: '模型错误码 → 插件依赖异常 → 运行时错误，按三层往下查',
      icon: '🩺',
      progress: true,
      steps: [
        {
          page: 'settings/model', target: '#nav-model-errors', waitFor: 'nav:model-errors',
          title: '第一层：先看错误码',
          body: '报错先归类，别急着重装：401/403 是凭证、404 是地址或模型名、429 是限流、5xx 是服务端、连不上是网络。',
        },
        {
          page: 'settings/errors', target: '.list-scroll',
          title: '按码对应处理',
          body: '凭证错就去模型与 AI 重新填 Key；404 先核对 endpoint 与模型名是否一字不差；429 换模型或等一会儿；5xx 基本只能等。',
        },
        {
          page: 'settings/tools/ext', target: '#ext-rolecard',
          title: '第二层：依赖异常',
          body: '插件标「依赖异常」时不是开关坏了，而是它需要的模型能力或子包没装齐。补齐依赖再启用。',
        },
        {
          page: 'workbench', target: '#wb-add-device', waitFor: 'wb:device',
          title: '第三层：运行时能力',
          body: '设备界面报 OWNER_SYSTEM_OPERATION_ERROR 是系统版本不够（要 Android 11+）；Shizuku 类报错则先确认服务还活着。',
        },
        {
          page: 'settings/tools/ai-mode', target: '#aimode-read',
          title: '兜底：降权限复现',
          body: '排不出来时把 AI 能力模式降到只读，能跑通说明是写操作被拦；再逐条放开授权，就能定位到底缺哪个权限。',
        },
      ],
    },
  ];

  /* ---------- 状态 ---------- */
  let cur = null;          // { def, i }
  let offWait = null;      // 取消当前步骤的事件监听
  let offRender = null;    // 取消重新定位监听
  let stepToken = 0;
  const openSet = new Set();   // 左侧展开的教学

  /* ---------- 分组折叠 ---------- */
  const GROUP_KEY = 'operit2-tutorial-groups-v1';
  const CHEV = '<svg class="g-chev-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5 12 15l5.5-5.5"/></svg>';
  let closedGroups = null;     // null = 还没手动改过，用默认规则

  function loadClosedGroups() {
    try {
      const raw = localStorage.getItem(GROUP_KEY);
      if (raw) return new Set(JSON.parse(raw));
    } catch (e) {}
    return null;
  }
  function saveClosedGroups() {
    try { localStorage.setItem(GROUP_KEY, JSON.stringify([...(closedGroups || [])])); } catch (e) {}
  }
  function groupNames() {
    const out = [];
    TUTORIALS.forEach((t) => { if (!out.includes(t.group)) out.push(t.group); });
    return out;
  }
  // 默认只展开「第一个还有未完成教学」的组，其余折叠，目录短很多
  function defaultOpenGroup(done) {
    const gs = groupNames();
    const g = gs.find((g) => TUTORIALS.some((t) => t.group === g && t.progress && !done[t.id]));
    return g || gs[0];
  }
  function isGroupOpen(g, done) {
    if (cur && cur.def.group === g) return true;      // 进行中的组始终展开
    if (closedGroups) return !closedGroups.has(g);
    return g === defaultOpenGroup(done);
  }
  function toggleGroup(g) {
    const done = loadDone();
    if (!closedGroups) {
      closedGroups = new Set(groupNames().filter((x) => x !== defaultOpenGroup(done)));
    }
    if (closedGroups.has(g)) closedGroups.delete(g); else closedGroups.add(g);
    saveClosedGroups();
    renderPanel();
  }

  /* ---------- 可引导的导航图 ---------- */
  // 只有存在真实可点击入口的跳转才算"可引导"
  const FORWARD_ANCHORS = {
    'main>settings': [
      { target: '#nav-menu', waitFor: 'drawer:open', title: '打开抽屉', body: '会话列表与设置都在抽屉里，先打开它。' },
      { target: '#drawer-settings', waitFor: 'nav:settings', title: '进入设置', body: '点抽屉底部的「设置」。' },
    ],
    'main>workbench': [
      { target: '#nav-workbench', waitFor: 'wb:open', title: '打开工作区侧栏', body: '点右上角的侧栏按钮。' },
    ],
    'settings>settings/model': [
      { target: '#nav-settings-model', waitFor: 'nav:settings-model', title: '进入「模型与 AI」', body: '点「模型与 AI」。' },
    ],
    'settings>settings/tools': [
      { target: '#nav-settings-tools', waitFor: 'nav:settings-tools', title: '进入「工具与权限」', body: '点「工具与权限」。' },
    ],
    'settings>settings/about': [
      { target: '#settings-about', waitFor: 'nav:about', title: '进入「关于 Operit」', body: '点「关于 Operit」。' },
    ],
    'settings>settings/storage': [
      { target: '#nav-settings-storage', waitFor: 'nav:settings-storage', title: '进入「设备空间」', body: '点设置页最上面的「设备空间」。' },
    ],
    'settings>settings/local-model': [
      { target: '#nav-settings-local', waitFor: 'nav:settings-local', title: '进入「本地模型」', body: '在 AI 与创作里点「本地模型」。' },
    ],
    'settings>settings/token': [
      { target: '#nav-settings-token', waitFor: 'nav:settings-token', title: '进入「Token 用量报告」', body: '在 AI 与创作里点「Token 用量报告」。' },
    ],
    'settings>settings/workspace': [
      { target: '#nav-settings-workspace', waitFor: 'nav:settings-workspace', title: '进入「工作区与浏览器」', body: '在「工作与自动化」里点它。' },
    ],
    'settings>settings/behavior': [
      { target: '#nav-settings-behavior', waitFor: 'nav:settings-behavior', title: '进入「全局行为设置」', body: '在「显示与交互」里点它。' },
    ],
    'settings>settings/data': [
      { target: '#nav-settings-data', waitFor: 'nav:settings-data', title: '进入「数据与备份」', body: '在「数据与系统」里点它。' },
    ],
    'settings/tools>settings/tools/ext': [
      { target: '#nav-tools-ext', waitFor: 'nav:tools-ext', title: '进入「扩展管理」', body: '在「扩展」里点「扩展管理」。' },
    ],
    'settings/tools>settings/tools/ai-mode': [
      { target: '#nav-tools-aimode', waitFor: 'nav:tools-aimode', title: '进入「AI 能力模式」', body: '在「系统授权」里点第一项。' },
    ],
    'settings/tools>settings/shizuku': [
      { target: '#nav-settings-shizuku', waitFor: 'nav:settings-shizuku', title: '进入「内置 Shizuku」', body: '点「内置 Shizuku」。' },
    ],
    'settings/model>settings/model/add': [
      { target: '#model-add', waitFor: 'nav:model-add', title: '添加供应商', body: '点「添加供应商」。' },
    ],
    'settings/model>settings/model/assign': [
      { target: '#model-assign', waitFor: 'nav:model-assign', title: '进入「功能模型分配」', body: '点「功能模型分配」。' },
    ],
    'settings>settings/appearance': [
      { target: '#nav-settings-appearance', waitFor: 'nav:settings-appearance', title: '进入「外观与交互」', body: '点「外观与交互」，主题都在这里。' },
    ],
    'settings>settings/character': [
      { target: '#nav-settings-character', waitFor: 'nav:settings-character', title: '进入「角色卡」', body: '点「角色卡」。' },
    ],
    'settings/model>settings/errors': [
      { target: '#nav-model-errors', waitFor: 'nav:model-errors', title: '打开「错误码速查」', body: '点「错误码速查」。' },
    ],
    'settings/tools>settings/tools/market': [
      { target: '#nav-tools-market', waitFor: 'nav:tools-market', title: '进入「插件市场」', body: '在「扩展」里点「插件市场」。' },
    ],
    'settings/tools>settings/tools/browser': [
      { target: '#nav-tools-browser', waitFor: 'nav:tools-browser', title: '进入「浏览器自动化」', body: '在「扩展」里点「浏览器自动化」。' },
    ],
    'settings/tools>settings/tools/ui-auto': [
      { target: '#nav-tools-uiauto', waitFor: 'nav:tools-uiauto', title: '进入「UI 自动化」', body: '在「系统授权」里点「UI 自动化（手机控制）」。' },
    ],
  };

  /**
   * 计算从当前界面走到目标界面的可操作路径。
   * 返回 null 表示当前无法通过界面操作走过去（此时不提供"引导前往"）。
   */
  function buildPath(fromPage, toPage) {
    if (!fromPage || !toPage) return null;
    const from = App.routeOf(fromPage);
    const to = App.routeOf(toPage);
    if (to[0] !== 'main') return null;          // 初始引导页不支持引导前往
    if (from[0] !== 'main') return null;        // 人在初始引导里时也不提供「引导前往」
    if (fromPage === toPage) return [];

    let shared = 0;
    while (shared < from.length && shared < to.length && from[shared] === to[shared]) shared += 1;

    const steps = [];
    // 没有返回控件的页面（Shizuku 全屏页）用系统返回代替点按钮
    const NO_BACK_BTN = ['settings/shizuku', 'settings/model/add', 'settings/model/edit', 'workbench'];
    for (let i = from.length - 1; i >= shared; i--) {
      if (NO_BACK_BTN.indexOf(from[i]) >= 0) {
        steps.push({
          page: from[i],
          auto: true,
          title: '返回上一级',
          body: '这一页没有返回按钮，教学会用系统返回手势回到上一级。',
        });
      } else {
        steps.push({
          page: from[i],
          target: '.list-head [data-action="back"]',
          waitFor: 'nav:back',
          title: '返回上一级',
          body: '当前不在目标界面，先点左上角的返回箭头。',
        });
      }
    }

    let cursor = shared > 0 ? to[shared - 1] : 'main';
    for (let j = shared; j < to.length; j++) {
      const anchors = FORWARD_ANCHORS[cursor + '>' + to[j]];
      if (!anchors) return null;
      anchors.forEach((a) => steps.push(Object.assign({ page: cursor }, a)));
      cursor = to[j];
    }
    return steps;
  }

  const $ = (sel) => document.querySelector(sel);
  // 覆盖层挂在 .phone-screen 内，坐标系即屏幕区域
  const PHONE_W = 390;
  const PHONE_H = 844;

  /* ---------- 已完成记录 ---------- */
  function loadDone() {
    try { return JSON.parse(localStorage.getItem(DONE_KEY) || '{}'); } catch (e) { return {}; }
  }
  function markDone(id) {
    const done = loadDone();
    done[id] = true;
    try { localStorage.setItem(DONE_KEY, JSON.stringify(done)); } catch (e) {}
  }

  /* ---------- 左侧目录 ---------- */
  function renderPanel() {
    const done = loadDone();
    const groups = [];
    TUTORIALS.forEach((t) => {
      if (!groups.includes(t.group)) groups.push(t.group);
    });

    let html = '';
    groups.forEach((g) => {
      const items = TUTORIALS.filter((t) => t.group === g);
      const doneN = items.filter((t) => t.progress && done[t.id]).length;
      const open = isGroupOpen(g, done);
      html += `
        <div class="tut-group ${open ? '' : 'closed'}" data-group="${g}">
          <div class="tut-group-title" data-group-toggle="${g}" title="${open ? '收起' : '展开'}该分组">
            <span class="g-chev">${CHEV}</span>
            <span class="g-name">${g}</span>
            <span class="g-cnt">${doneN}/${items.length}</span>
          </div>
          <div class="tut-body">`;
      items.forEach((t) => {
        const isActive = cur && cur.def.id === t.id;
        const isDone = !!done[t.id];
        const isOpen = isActive || openSet.has(t.id);
        html += `
          <div class="tut ${isActive ? 'active' : ''} ${isOpen ? 'open' : ''} ${isDone ? 'done' : ''}" data-tut="${t.id}">
            <div class="tut-head">
              <span class="tut-icon">${t.icon}</span>
              <span class="tut-titles">
                <span class="tut-name">${t.name}</span>
                <span class="tut-desc">${t.desc}</span>
              </span>
              <span class="tut-state">${isActive ? `${cur.i + 1}/${t.steps.length}` : (isDone ? '✓' : `${t.steps.length} 步`)}</span>
            </div>
            <div class="tut-steps">
              ${t.steps.map((s, i) => {
                const canGuide = t.id !== 'onboarding' && !t.replay
                  && buildPath(App.pageKey(), s.page) !== null;
                return `
                <div class="tut-step ${isActive && cur.i === i ? 'current' : ''}" data-tut="${t.id}" data-step="${i}">
                  <span class="idx">${i + 1}</span>
                  <span class="step-t">${s.title}</span>
                  <span class="step-acts">
                    <button class="mini" data-jump="${t.id}" data-jump-step="${i}" title="直接跳转到该界面开始">⤓</button>
                    ${canGuide ? `<button class="mini" data-guide="${t.id}" data-guide-step="${i}" title="从当前界面一步步引导前往">➜</button>` : ''}
                  </span>
                </div>`;
              }).join('')}
            </div>
          </div>`;
      });
      html += '</div></div>';
    });

    const list = $('#tutorial-list');
    if (list) list.innerHTML = html;

    const doneCount = TUTORIALS.filter((t) => t.progress && done[t.id]).length;
    const total = TUTORIALS.filter((t) => t.progress).length;
    const text = $('#progress-text');
    const bar = $('#progress-bar');
    if (text) text.textContent = `${doneCount} / ${total} 已完成`;
    if (bar) bar.style.width = total ? `${(doneCount / total) * 100}%` : '0%';
  }

  /* ---------- 覆盖层 ---------- */
  function overlay() { return $('#tutorial-overlay'); }

  function hideOverlay() {
    const ov = overlay();
    if (ov) ov.hidden = true;
    const spot = $('#spot');
    if (spot) spot.style.display = 'none';
    const wait = $('#coach-wait');
    if (wait) wait.hidden = true;
  }

  function showOverlay() {
    const ov = overlay();
    if (ov) ov.hidden = false;
  }

  function phoneScale() {
    const screen = $('.phone-screen');
    if (!screen) return 1;
    const r = screen.getBoundingClientRect();
    return r.width / PHONE_W || 1;
  }

  /** 计算元素在手机屏幕内的坐标 */
  function localRect(el) {
    const screen = $('.phone-screen');
    const pr = screen.getBoundingClientRect();
    const s = phoneScale();
    const r = el.getBoundingClientRect();
    return {
      left: (r.left - pr.left) / s,
      top: (r.top - pr.top) / s,
      width: r.width / s,
      height: r.height / s,
    };
  }

  function paintSpot(el) {
    const spot = $('#spot');
    if (!spot) return;
    if (!el) { spot.style.display = 'none'; return; }
    spot.style.display = 'block';
    const rect = localRect(el);
    const pad = 6;
    spot.style.left = (rect.left - pad) + 'px';
    spot.style.top = (rect.top - pad) + 'px';
    spot.style.width = Math.max(rect.width + pad * 2, 26) + 'px';
    spot.style.height = Math.max(rect.height + pad * 2, 26) + 'px';
  }

  function paintCoach(el) {
    const coach = $('#coach');
    if (!coach) return;
    const W = 288;
    if (!el) {
      coach.style.left = ((PHONE_W - W) / 2) + 'px';
      coach.style.top = '300px';
      return;
    }
    const rect = localRect(el);
    const above = rect.top;
    const below = PHONE_H - (rect.top + rect.height);
    const coachH = coach.offsetHeight || 170;
    let top;
    if (above > coachH + 18) top = rect.top - coachH - 14;
    else if (below > coachH + 18) top = rect.top + rect.height + 14;
    else top = Math.max(12, Math.min(PHONE_H - coachH - 12, rect.top - coachH - 10));
    let left = rect.left + rect.width / 2 - W / 2;
    left = Math.max(10, Math.min(PHONE_W - W - 10, left));
    coach.style.left = left + 'px';
    coach.style.top = top + 'px';
  }

  /* ---------- 页面与元素等待 ---------- */
  function waitFor(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async function ensurePage(page, token) {
    if (App.pageKey() === page) return;
    const waitEl = $('#coach-wait');
    if (waitEl) waitEl.hidden = false;
    await waitFor(240);                 // 先让「正在前往」出现，避免闪一下就消失
    if (token !== stepToken) return;
    App.navigateDirect(page);
    await waitFor(180);
  }

  async function waitForElement(selector, token) {
    for (let i = 0; i < 30; i++) {
      if (token !== stepToken) return null;
      const el = document.querySelector(selector);
      if (el && el.getBoundingClientRect().width > 0) return el;
      await waitFor(60);
    }
    return document.querySelector(selector);
  }

  /* ---------- 初始引导的状态补齐 ---------- */
  function primeOnboardingForStep(index) {
    const st = App.state;
    // 从中间步骤开始重玩时，把前面的选择补好，避免按钮不可用
    if (index >= 3) st.ob.mode = st.ob.mode || 'quickStart';
    if (index >= 5) {
      st.ob.permissions = { notification: true, location: true, bluetooth: true, overlay: true, battery: true, shizuku: true };
    }
    if (index >= 8) {
      st.ob.providerPick = st.ob.providerPick || 'deepseek';
    }
    if (index >= 11) {
      st.ob.key = st.ob.key || 'sk-demo';
    }
    if (index >= 12) {
      st.ob.fetchedModels = st.ob.fetchedModels.length
        ? st.ob.fetchedModels
        : ['DeepSeek V4 Flash', 'DeepSeek V4'];
    }
    if (index >= 13) {
      st.ob.defaultModelPick = st.ob.defaultModelPick || 'DeepSeek V4 Flash';
    }
  }

  /* ---------- 步骤展示 ---------- */
  async function showStep() {
    if (!cur) return;

    // 用户已经在更深的页面时，跳过「回到目标页面」这类前置步骤
    const maybeSkip = cur.def.steps[cur.i];
    if (maybeSkip.skipIfOn && cur.i < cur.def.steps.length - 1) {
      const here = App.routeOf(App.pageKey());
      if (here.includes(maybeSkip.page) && App.pageKey() !== maybeSkip.page) {
        cur.i += 1;
        return showStep();
      }
    }

    const token = ++stepToken;
    const def = cur.def;
    const step = def.steps[cur.i];

    renderPanel();
    showOverlay();

    if (offWait) { offWait(); offWait = null; }

    await ensurePage(step.page, token);
    if (token !== stepToken) return;

    // 自动步骤：没有可点的返回控件时，由引擎发起返回
    if (step.auto) {
      const w = $('#coach-wait');
      if (w) w.hidden = false;
      await waitFor(340);
      if (token !== stepToken) return;
      App.back();
      await waitFor(200);
      if (token !== stepToken) return;
      next();
      return;
    }

    if (step.prefill) {
      const input = document.querySelector(step.prefill.selector);
      if (input && !input.value) {
        input.value = step.prefill.value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }

    let el = step.target ? await waitForElement(step.target, token) : null;
    if (token !== stepToken) return;

    if (el) {
      try { el.scrollIntoView({ block: 'center', behavior: 'instant' }); } catch (e) { el.scrollIntoView(); }
      await waitFor(60);
      if (token !== stepToken) return;
      el = document.querySelector(step.target) || el;
    }

    const waitEl = $('#coach-wait');
    if (waitEl) waitEl.hidden = true;

    const count = $('#coach-count');
    const title = $('#coach-title');
    const body = $('#coach-body');
    const nextBtn = $('#coach-next');
    const prevBtn = $('#coach-prev');
    if (count) count.textContent = `${cur.i + 1} / ${def.steps.length}`;
    if (title) title.textContent = step.title;
    if (body) body.textContent = step.body;
    if (nextBtn) nextBtn.textContent = cur.i === def.steps.length - 1 ? '完成' : '下一步';
    if (prevBtn) prevBtn.disabled = cur.i === 0;

    paintSpot(el);
    paintCoach(el);

    // 页面重绘后重新定位，避免高亮框丢失
    if (offRender) offRender();
    offRender = App.on('render', () => {
      if (!cur) return;
      const st = def.steps[cur.i];
      const target = st.target ? document.querySelector(st.target) : null;
      paintSpot(target);
      paintCoach(target);
    });

    // 等待用户完成本步操作
    if (step.waitFor) {
      const idx = cur.i;
      offWait = App.once(step.waitFor, () => {
        if (cur && cur.i === idx) next();
      });
    }
  }

  function next() {
    if (!cur) return;
    if (cur.i >= cur.def.steps.length - 1) { finish(); return; }
    cur.i += 1;
    showStep();
  }

  function prev() {
    if (!cur || cur.i === 0) return;
    cur.i -= 1;
    showStep();
  }

  function finish() {
    if (!cur) return;
    // "引导前往"只是带路，走完后再交回真正的教学
    if (cur.def.id === '__guide') {
      const handoff = cur.handoff;
      stop(true);
      if (handoff) start(handoff.id, handoff.index);
      return;
    }
    markDone(cur.def.id);
    const name = cur.def.name;
    stop(true);
    App.toast(`「${name}」已完成`);
  }

  function stop(silent) {
    if (offWait) { offWait(); offWait = null; }
    if (offRender) { offRender(); offRender = null; }
    stepToken++;
    cur = null;
    hideOverlay();
    renderPanel();
    if (!silent) App.toast('已结束本次教学');
  }

  /* 引导前往：先沿界面路径把用户带到目标页，再开始目标教学 */
  function guideTo(tutorialId, index) {
    const def = TUTORIALS.find((t) => t.id === tutorialId);
    if (!def) return;
    const step = def.steps[index];
    if (def.id === 'onboarding' || def.replay) {
      App.toast('初始引导请用「⤓ 跳转」开始');
      return;
    }
    const path = buildPath(App.pageKey(), step.page);
    if (path === null) {
      App.toast('当前界面无法引导到该界面，请用「⤓ 跳转」');
      return;
    }
    if (path.length === 0) { start(tutorialId, index); return; }

    cur = {
      def: { id: '__guide', name: '引导前往', steps: path, progress: false },
      i: 0,
      handoff: { id: tutorialId, index },
    };
    renderPanel();
    showStep();
  }

  /* ---------- 启动 ---------- */
  function start(tutorialId, index) {
    const def = TUTORIALS.find((t) => t.id === tutorialId);
    if (!def) return;

    let startIndex = index || 0;

    // 起始引导：只有在教学入口里才能重玩
    if (def.id === 'onboarding' || def.replay) {
      if (def.replay) {
        App.startOnboardingReplay();
        startIndex = 0;
      } else if (App.state.onboarded) {
        App.startOnboardingReplay();
        startIndex = 0;
      }
      primeOnboardingForStep(startIndex);
    }

    // 「关于初始引导的教学」等价于从头播放初始引导
    cur = { def: def.replay ? TUTORIALS[0] : def, i: startIndex };

    renderPanel();
    showStep();
  }

  /* ---------- 事件绑定 ---------- */
  function initPanel() {
    const list = $('#tutorial-list');
    if (!list) return;

    list.addEventListener('click', (e) => {
      // 分组标题 = 折叠/展开
      const gt = e.target.closest('[data-group-toggle]');
      if (gt) {
        e.preventDefault();
        toggleGroup(gt.dataset.groupToggle);
        return;
      }
      // 「⤓ 跳转」/「➜ 引导前往」
      const jump = e.target.closest('[data-jump]');
      if (jump) {
        e.preventDefault();
        start(jump.dataset.jump, Number(jump.dataset.jumpStep) || 0);
        return;
      }
      const guide = e.target.closest('[data-guide]');
      if (guide) {
        e.preventDefault();
        guideTo(guide.dataset.guide, Number(guide.dataset.guideStep) || 0);
        return;
      }
      // 点击步骤行 = 直接跳转
      const stepEl = e.target.closest('.tut-step');
      if (stepEl) {
        start(stepEl.dataset.tut, Number(stepEl.dataset.step) || 0);
        return;
      }
      // 点击标题 = 展开/收起
      const head = e.target.closest('.tut-head');
      if (head) {
        const id = head.closest('.tut').dataset.tut;
        if (openSet.has(id)) openSet.delete(id); else openSet.add(id);
        renderPanel();
      }
    });

    const close = $('#coach-close');
    if (close) close.addEventListener('click', () => stop());

    const nextBtn = $('#coach-next');
    if (nextBtn) nextBtn.addEventListener('click', () => next());

    const prevBtn = $('#coach-prev');
    if (prevBtn) prevBtn.addEventListener('click', () => prev());

    const resetAll = $('#reset-all');
    if (resetAll) {
      resetAll.addEventListener('click', () => {
        try {
          localStorage.removeItem(DONE_KEY);
          localStorage.removeItem('operit2-teach-state-v1');
        } catch (e) {}
        location.reload();
      });
    }
  }

  function init() {
    initPanel();
    renderPanel();

    // 从「设置 → 关于 Operit」里点击「关于初始引导的教学」
    App.on('replay:onboarding', () => start('onboarding', 0));

    // 用户直接点了引导页右上角的「跳过」时，教学没有意义了，直接收起
    App.on('ob:skip', () => { if (cur) stop(true); });

    // 界面切换后刷新"能否引导前往"的可达性
    App.on('render', () => { renderPanel(); });
  }

  return { init, start, stop, next, prev };
})();

document.addEventListener('DOMContentLoaded', () => Tutor.init());
