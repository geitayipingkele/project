/* 网管AI助手 · 交互原型（对应清单 108—116）
   外壳与组件沿用 SPLC 载波通信网络管理系统复刻样式（app.css / app.js）。
   全部台区、设备、曲线、任务、资料与案例均为合成演示数据，未连接终端或 AI 服务。 */
(function () {
  const content = P.renderShell({
    top: 'ai',
    tabs: [{ label: '首页' }, { label: '网管AI助手', on: true }],
    right: ''
  });
  content.classList.add('content-ai');

  const T = '2026-10-29 14:30';
  const esc = P.esc;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

  /* ================= 基础片段 ================= */
  const ON = '<span class="tag tag-eliminate"><span class="dot dot-green"></span>在线</span>';
  const OFF = '<span class="tag tag-gray"><span class="dot dot-gray"></span>离线</span>';

  function sev(t) {
    const map = { '紧急': ['tag-critical', 'dot-red'], '重要': ['tag-major', 'dot-amber'], '提示': ['tag-warning', 'dot-amber'] };
    const m = map[t] || ['tag-gray', 'dot-gray'];
    return '<span class="tag ' + m[0] + '"><span class="dot ' + m[1] + '"></span>' + t + '</span>';
  }

  function table(head, rows) {
    const th = h => typeof h === 'string' ? '<th>' + h + '</th>' : '<th style="width:' + h.w + 'px">' + h.t + '</th>';
    return '<div class="table-wrap"><table class="tb"><thead><tr>' +
      head.map(th).join('') + '</tr></thead><tbody>' +
      rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div>';
  }

  function acc(title, sub, body) {
    return '<div class="acc"><div class="acc-head"><span class="caret">&#9654;</span>' +
      '<span class="acc-t">' + title + '</span>' +
      (sub ? '<span class="acc-s">' + sub + '</span>' : '') +
      '<span class="acc-more"></span></div><div class="acc-body">' + body + '</div></div>';
  }

  function u(text) {
    return '<div class="msg user"><div class="bubble">' + esc(text) + '</div></div>';
  }

  function a(inner) {
    return '<div class="msg ai"><div class="who"><span class="ai-av">AI</span>' +
      '<span class="who-n">网管AI助手</span><span>' + T + '</span></div>' +
      '<div class="ai-body">' + inner + '</div></div>';
  }

  function follow(items) {
    return '<div class="follow"><span class="follow-t">建议追问</span>' +
      items.map(i => '<button class="chip" data-ask="' + i[1] + '">' + i[0] + '</button>').join('') + '</div>';
  }

  function trend(labels, data, opt) {
    opt = opt || {};
    const w = 640, h = 158, pad = { l: 54, r: 16, t: 16, b: 26 };
    const min = opt.min == null ? 0 : opt.min;
    const max = opt.max == null ? Math.ceil(Math.max.apply(null, data) * 1.15) : opt.max;
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const step = labels.length > 1 ? iw / (labels.length - 1) : 0;
    const color = opt.color || '#2159fc';
    const x = i => pad.l + step * i;
    const y = v => pad.t + ih - ((v - min) / (max - min)) * ih;
    let g = '';
    for (let i = 0; i <= 4; i++) {
      const v = min + (max - min) * (4 - i) / 4;
      const yy = pad.t + ih * i / 4;
      g += '<line x1="' + pad.l + '" y1="' + yy + '" x2="' + (w - pad.r) + '" y2="' + yy + '" stroke="#ebeef5" stroke-width="1"/>';
      g += '<text x="' + (pad.l - 8) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="10" fill="#909399">' +
        (opt.dec ? v.toFixed(opt.dec) : Math.round(v)) + (opt.unit || '') + '</text>';
    }
    labels.forEach((l, i) => {
      g += '<text x="' + x(i) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="10" fill="#909399">' + l + '</text>';
    });
    g += '<polyline points="' + data.map((v, i) => x(i) + ',' + y(v)).join(' ') + '" fill="none" stroke="' + color +
      '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
    data.forEach((v, i) => {
      g += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3.2" fill="#fff" stroke="' + color + '" stroke-width="2">' +
        '<title>' + labels[i] + '：' + v + (opt.unit || '') + '</title></circle>';
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '">' + g + '</svg>';
  }

  function caseBlock(id, title, match, feature, body) {
    return '<div class="case-i"><div class="case-h"><span class="case-id">' + id + '</span>' +
      '<span class="case-n">' + title + '</span><span class="case-match">匹配度 ' + match + '</span></div>' +
      '<div class="case-s">' + feature + '</div>' + acc('故障背景—处理过程—结果', '', body) + '</div>';
  }

  /* ================= H01 三台区批量召测 ================= */
  function h01Card(done) {
    const rows = [
      ['云景A台区', '<span class="mono">YJ-A-CCO</span>', '<span class="mono">DEMO-CCO-A</span>', ON],
      ['云景B台区', '<span class="mono">YJ-B-CCO</span>', '<span class="mono">DEMO-CCO-B</span>', ON],
      ['科创C台区', '<span class="mono">KC-C-CCO</span>', '<span class="mono">DEMO-CCO-C</span>', OFF]
    ];
    return '<div class="rcard" data-card="collect">' +
      '<div class="rcard-head"><span>召测对象与策略</span><span class="tag tag-blue">批量召测</span>' +
      '<span class="spacer"></span><span class="tstate">' + (done ? '已完成' : '待发起') + '</span></div>' +
      table(['台区', '终端简称', '完整标识', { t: '平台当前状态', w: 110 }], rows) +
      '<div class="param-row"><span><em>策略</em>批量采集策略</span><span><em>并发数</em>2</span>' +
      '<span><em>单台超时</em>60 秒</span><span><em>采集内容</em>性能 / 状态 / 实际运行配置</span></div>' +
      '' +
      '<div class="rcard-foot">' + (done
        ? '<span class="done-note">已按此策略完成召测（14:30）</span>'
        : '<button class="btn btn-primary btn-run" data-kind="collect">发起召测</button>' +
        '<span class="hint">点击后在同一消息内展示任务进度</span>') +
      '</div></div>';
  }

  function h01(done) {
    return a('已找到 3 个台区终端。本次采集性能、状态和终端实际运行配置，请查看对象与召测策略。' + h01Card(done));
  }

  function h01Result(hist) {
    return a('召测完成，2 台成功、1 台超时。' +
      table(['对象', '结果', '本次返回（14:30）'], [
        ['云景A / <span class="mono">YJ-A-CCO</span>', '<span class="tag tag-eliminate"><span class="dot dot-green"></span>成功</span>', '在线；4 个子节点；上报指标与实际运行频率可展开'],
        ['云景B / <span class="mono">YJ-B-CCO</span>', '<span class="tag tag-eliminate"><span class="dot dot-green"></span>成功</span>', '在线；3 个子节点；上报指标与实际运行频率可展开'],
        ['科创C / <span class="mono">KC-C-CCO</span>', '<span class="tag tag-major"><span class="dot dot-amber"></span>超时</span>', '本次未收到返回；保留平台原有离线状态（2026-10-28 22:41）']
      ]) +
      acc('云景A实际运行配置', '本次返回', table(['配置项', '本次返回'], [
        ['拓扑信息上报间隔', '1 分钟'],
        ['节点信息上报间隔', '5 分钟'],
        ['通信成功率上报', '开启']
      ])) +
      acc('召测报告', '范围 3 个台区终端 · 执行时间 2026-10-29 14:30', table(['对象', '耗时', '结果', '说明'], [
        ['YJ-A-CCO', '3.2 秒', '成功', '性能、状态、运行配置均已返回'],
        ['YJ-B-CCO', '4.6 秒', '成功', '性能、状态、运行配置均已返回'],
        ['KC-C-CCO', '60 秒', '超时', '未收到返回，不覆盖平台原有状态']
      ])) +
      '<div class="hint mt8">科创 C 本轮采集超时，最近一次可用状态为离线。</div>' +
      (hist ? '' : follow([['科创C的离线状态是什么时候形成的？', 'h01-status'], ['展开云景A的节点明细', 'h01-nodes']])));
  }

  function h01Status() {
    return a('平台记录科创C台区终端 <span class="mono">KC-C-CCO</span> 自 2026-10-28 22:41 起为离线状态，' +
      '本次召测超时未改变该状态，也未产生新的采集数据。' +
      table(['对象', '状态', '状态形成时间', '本次召测'], [['KC-C-CCO', OFF, '2026-10-28 22:41', '超时，无新数据']]) +
      '');
  }

  function h01Nodes() {
    return a('云景A台区共 5 个节点：1 个主节点在线，4 个子设备中 3 个在线、1 个离线。' +
      table(['节点', '角色', '标识', '状态', '最近上报'], [
        ['YJ-A-CCO', '主节点（CCO）', '<span class="mono">DEMO-CCO-A</span>', ON, '14:29'],
        ['STA-A01', '子设备', '<span class="mono">DEMO-STA-A01</span>', ON, '14:28'],
        ['STA-A02', '子设备', '<span class="mono">DEMO-STA-A02</span>', ON, '14:26'],
        ['STA-A03', '子设备', '<span class="mono">DEMO-STA-A03</span>', ON, '14:28'],
        ['STA-A04', '子设备', '<span class="mono">DEMO-STA-A04</span>', OFF, '10-28 22:41']
      ]) + '<div class="hint mt8">数据时点 2026-10-29 14:30。</div>');
  }

  /* ================= H02 云景A批量诊断 ================= */
  function h02Card(done) {
    const ck = '<span class="chk">&#10003;</span>';
    const rows = [
      [ck, '<span class="mono">YJ-A-CCO</span>', '主节点（CCO）', '<span class="mono">DEMO-CCO-A</span>', ON],
      [ck, '<span class="mono">STA-A01</span>', '子设备', '<span class="mono">DEMO-STA-A01</span>', ON],
      [ck, '<span class="mono">STA-A02</span>', '子设备', '<span class="mono">DEMO-STA-A02</span>', ON],
      [ck, '<span class="mono">STA-A03</span>', '子设备', '<span class="mono">DEMO-STA-A03</span>', ON],
      [ck, '<span class="mono">STA-A04</span>', '子设备', '<span class="mono">DEMO-STA-A04</span>', OFF]
    ];
    return '<div class="rcard" data-card="diag">' +
      '<div class="rcard-head"><span>诊断对象与检查项</span><span class="tag tag-blue">批量诊断</span>' +
      '<span class="spacer"></span><span class="tstate">' + (done ? '已完成' : '待发起') + '</span></div>' +
      table([{ t: '<span class="muted">选</span>', w: 40 }, '对象', '角色', '完整标识', { t: '当前状态', w: 110 }], rows) +
      '<div class="param-row"><span><em>检查项</em>' +
      '<span class="chk-inline">连接状态</span><span class="chk-inline">通信质量</span><span class="chk-inline">设备运行状态</span></span></div>' +
      '<div class="rcard-foot">' + (done
        ? '<span class="done-note">已完成 5 个设备的诊断（14:30）</span>'
        : '<button class="btn btn-primary btn-run" data-kind="diag">发起诊断</button>' +
        '<span class="hint">诊断覆盖承载 CCO 的台区终端及承载 STA 的子设备</span>') +
      '</div></div>';
  }

  function h02(done) {
    return a('已定位 1 个台区终端和 4 个子设备。诊断内容为连接、通信质量、设备状态，请查看对象后发起诊断。' + h02Card(done));
  }

  function h02Result(hist) {
    return a('已完成 5 个设备的诊断，3 个正常，2 个存在异常。' +
      table(['对象', '在线状态', '诊断结果', '建议'], [
        ['YJ-A-CCO、STA-A01、STA-A03', ON, '<span class="tag tag-eliminate"><span class="dot dot-green"></span>正常</span>', '查看各检查项结果'],
        ['STA-A02', ON, '<span class="tag tag-major"><span class="dot dot-amber"></span>通信质量异常</span>', '结合信道与连接情况进一步排查'],
        ['STA-A04', OFF, '<span class="tag tag-critical"><span class="dot dot-red"></span>连接异常</span><div class="hint">部分运行检查未获得数据</div>', '核查供电、接线及所属台区连接']
      ]) +
      acc('各检查项结果', '连接状态 / 通信质量 / 设备运行状态', table(['对象', '连接状态', '通信质量', '设备运行状态'], [
        ['YJ-A-CCO', '正常', '正常', '正常'],
        ['STA-A01', '正常', '正常', '正常'],
        ['STA-A02', '正常', '<span style="color:#d46b08">异常（信道质量波动）</span>', '正常'],
        ['STA-A03', '正常', '正常', '正常'],
        ['STA-A04', '<span style="color:#cf1322">异常（离线）</span>', '未获取', '未获取']
      ])) +
      acc('诊断报告', '范围 1 个台区终端 + 4 个子设备 · 执行时间 2026-10-29 14:30', table(['对象', '结果', '耗时', '说明'], [
        ['YJ-A-CCO', '正常', '2.1 秒', '连接、通信质量、运行状态均正常'],
        ['STA-A01', '正常', '2.4 秒', '三项检查均正常'],
        ['STA-A02', '异常', '2.6 秒', '通信质量波动，连接与运行状态正常'],
        ['STA-A03', '正常', '2.3 秒', '三项检查均正常'],
        ['STA-A04', '异常', '5.0 秒', '离线，运行检查未获得数据']
      ])) +
      '' +
      (hist ? '' : follow([['A02这种通信不稳定的问题怎么处理？有没有相似案例？', 'h02-know']])));
  }

  function h02Knowledge() {
    return a('可先核对近期接线变更与干扰源，再比对信道质量。以下资料与案例可供参考，当前建议不代表已确认故障原因。' +
      acc('参考资料：《载波通信运维手册》§3.2', '通信质量排查', '<p>1. 核对设备接线与耦合器安装是否在近期发生变更。</p>' +
        '<p>2. 检查台区内新增用电设备、变频设备等可能的干扰源。</p>' +
        '<p>3. 对比异常时段前后信道质量与通信成功率的变化。</p>' +
        '<p>4. 必要时更换信道或调整路由，观察 24 小时。</p>') +
      '<div class="rcard case"><div class="rcard-head"><span>相似案例</span><span class="spacer"></span>' +
      '</div>' +
      caseBlock('C-DEMO-01', '外部干扰导致通信不稳定', '0.92', '相同特征：设备型号 STTU-DEMO-A；通信异常场景',
        '<p><b>故障背景：</b>该台区新增变频设备后，部分子设备通信成功率间歇下降。</p>' +
        '<p><b>处理过程：</b>核对接线无变更，逐台停用新增设备定位干扰源，调整信道后观察。</p>' +
        '<p><b>结果：</b>调整信道后通信成功率恢复至 98% 以上，连续观察 3 天稳定。</p>') +
      caseBlock('C-DEMO-02', '接线接触不良导致间歇异常', '0.86', '相同特征：同一 CCO 下的子设备；间歇性通信异常',
        '<p><b>故障背景：</b>子设备接线端子松动，振动时通信中断。</p>' +
        '<p><b>处理过程：</b>现场紧固接线端子并复测通信质量。</p>' +
        '<p><b>结果：</b>复测通信正常，未再出现间歇异常。</p>') +
      '</div>' +
      '');
  }

  /* ================= H03 夜间自动化运维 ================= */
  const MODES = {
    cron: { label: '定时', html: '<span><em>执行日期</em>2026-10-29</span><span><em>执行时间</em>22:00</span><span><em>执行次数</em>1 次</span>' },
    event: { label: '事件触发', html: '<span><em>触发事件</em>台区终端离线</span><span><em>延迟</em>5 分钟后执行</span><span><em>执行次数</em>触发后执行一次</span>' },
    cycle: { label: '周期', html: '<span><em>周期</em>每日</span><span><em>执行时间</em>21:00</span><span><em>生效</em>长期</span>' }
  };

  function h03Card(done) {
    return '<div class="rcard" data-card="strategy" data-mode="cycle">' +
      '<div class="rcard-head"><span>策略与执行方式</span><span class="tag tag-blue">自动化运维</span>' +
      '<span class="spacer"></span><span class="tstate">' + (done ? '已建立' : '待选择') + '</span></div>' +
      '<div class="kv-list"><div><em>策略</em>夜间运行检查</div>' +
      '<div><em>对象</em>云景A台区、云景B台区（2 个台区终端）</div>' +
      '<div><em>操作序列</em>① 设备召测 → ② 诊断 → ③ 按策略下发上报频率</div></div>' +
      '<div class="seg mt12" data-seg="mode">' + Object.keys(MODES).map(k =>
        '<button data-mode="' + k + '" class="' + (k === 'cycle' ? 'on' : '') + '">' + MODES[k].label + '</button>').join('') +
      '</div>' +
      '<div class="mode-box">' + MODES.cycle.html + '</div>' +
      '' +
      '<div class="rcard-foot">' + (done
        ? '<span class="done-note">已采用此策略并建立任务 AUTO-DEMO-01</span>'
        : '<button class="btn btn-primary btn-adopt">采用此策略</button>') +
      '</div></div>';
  }

  function h03(done) {
    return a('找到「夜间运行检查」策略：设备召测 → 诊断 → 按策略下发配置。请选择执行方式。' + h03Card(done));
  }

  function modeText(mode) {
    if (mode === 'cron') return '2026-10-29 22:00 定时执行一次';
    if (mode === 'event') return '事件触发（台区终端离线，延迟 5 分钟）';
    return '周期，每日 21:00';
  }

  function autoTaskCard(status) {
    return '<div class="rcard" data-card="autotask">' +
      '<div class="rcard-head"><span>任务 <span class="mono">AUTO-DEMO-01</span></span>' +
      '<span class="spacer"></span><span class="tag tag-blue" data-role="tst">' + status + '</span></div>' +
      '<div class="steps">' + ['设备召测', '诊断', '按策略下发上报频率'].map((n, i) =>
        '<div class="step" data-step="' + i + '"><span class="pt"></span><span>' + n + '</span><span class="st">待执行</span></div>').join('') +
      '</div>' +
      acc('执行日志', '执行明细', '<div class="log-lines" data-role="log"><div class="hint">尚未执行。</div></div>') +
      '<div class="rcard-foot"><button class="btn btn-primary btn-play">播放执行过程</button>' +
      '</div></div>';
  }

  function h03Created(mode) {
    const st = mode === 'event' ? '已建立·等待事件' : '已建立·待执行';
    return a('已建立任务 <span class="mono">AUTO-DEMO-01</span>，执行方式为' + modeText(mode) + '，当前' +
      (mode === 'event' ? '等待事件' : '待执行') + '。' + autoTaskCard(st));
  }

  function h03Done() {
    return a('任务执行完成。两个台区的召测、诊断与配置下发均有结果，明细如下。' +
      table(['台区', '召测', '诊断', '配置下发'], [
        ['云景A台区', '成功（4 子节点）', '2 项异常（STA-A02、STA-A04）', '成功'],
        ['云景B台区', '成功（3 子节点）', '1 项异常（STA-B03）', '成功']
      ]) +
      '');
  }

  /* ================= H04 网络状态与实体消歧 ================= */
  function h04() {
    return a('找到云景A、云景B两个台区，你想查看哪一个？' +
      '<div class="choice-row">' +
      '<div class="choice" data-pick="A"><b>云景A台区</b><span class="mono">YJ-A-CCO · 5 个节点</span></div>' +
      '<div class="choice" data-pick="B"><b>云景B台区</b><span class="mono">YJ-B-CCO · 4 个节点</span></div>' +
      '<div class="choice" data-pick="both"><b>两个都看</b><span class="mono">云景A + 云景B</span></div>' +
      '</div>');
  }

  function nodeTable(key) {
    const rows = key === 'A' ? [
      ['YJ-A-CCO', '主节点（CCO）', '<span class="mono">DEMO-CCO-A</span>', ON, '良好'],
      ['STA-A01', '子设备', '<span class="mono">DEMO-STA-A01</span>', ON, '良好'],
      ['STA-A02', '子设备', '<span class="mono">DEMO-STA-A02</span>', ON, '<span style="color:#d46b08">波动</span>'],
      ['STA-A03', '子设备', '<span class="mono">DEMO-STA-A03</span>', ON, '良好'],
      ['STA-A04', '子设备', '<span class="mono">DEMO-STA-A04</span>', OFF, '—']
    ] : [
      ['YJ-B-CCO', '主节点（CCO）', '<span class="mono">DEMO-CCO-B</span>', ON, '良好'],
      ['STA-B01', '子设备', '<span class="mono">DEMO-STA-B01</span>', ON, '良好'],
      ['STA-B02', '子设备', '<span class="mono">DEMO-STA-B02</span>', ON, '良好'],
      ['STA-B03', '子设备', '<span class="mono">DEMO-STA-B03</span>', OFF, '—']
    ];
    return '<div class="sub-wrap">' + table(['节点', '角色', '标识', '状态', '通信质量'], rows) + '</div>';
  }

  function h04Result(pick) {
    const A = ['云景A台区', '5', '4', '1', ON];
    const B = ['云景B台区', '4', '3', '1', ON];
    const rows = pick === 'A' ? [A] : pick === 'B' ? [B] : [A, B];
    const total = pick === 'both' ? 9 : pick === 'A' ? 5 : 4;
    const on = pick === 'both' ? 7 : pick === 'A' ? 4 : 3;
    const trs = rows.map(r => {
      const key = r[0].indexOf('云景A') > -1 ? 'A' : 'B';
      return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + r[4] + '</td>' +
        '<td><button class="btn-text btn-nodes" data-zone="' + key + '">展开节点</button></td></tr>' +
        '<tr class="sub-row" data-sub="' + key + '" hidden><td colspan="6">' + nodeTable(key) + '</td></tr>';
    }).join('');
    return a((pick === 'both' ? '两个台区共 ' : '') + total + ' 个节点，' + on + ' 个在线、' + (total - on) +
      ' 个离线；主节点均在线。' +
      '<div class="rcard"><div class="rcard-head"><span>台区节点概览</span><span class="spacer"></span>' +
      '<span class="tstate">数据时点 2026-10-29 14:30</span></div>' +
      '<div class="table-wrap"><table class="tb"><thead><tr><th>台区</th><th style="width:80px">节点数</th><th style="width:70px">在线</th><th style="width:70px">离线</th><th style="width:90px">主节点</th><th style="width:110px">操作</th></tr></thead>' +
      '<tbody>' + trs + '</tbody></table></div>' +
      '</div>' +
      follow([['检查云景A异常', 'h04-diag']]));
  }

  function h04Diag() {
    return a('已定位云景A台区的 1 个终端和 4 个子设备，请确认检查项后发起诊断。' + h02Card(false));
  }

  /* ================= H05 近7天性能 ================= */
  function h05(hist) {
    const labels = ['10-23', '10-24', '10-25', '10-26', '10-27', '10-28', '10-29'];
    const flow = [126, 129, 131, 96, 118, 128, 130];
    const rate = [98.2, 98.6, 98.4, 91.3, 96.8, 98.1, 98.5];
    const rows = labels.map((l, i) => [l, i === 3 ? '<b>' + flow[i] + '</b>' : flow[i], i === 3 ? '<b>' + rate[i].toFixed(1) + '%</b>' : rate[i].toFixed(1) + '%']);
    return a('本次查询范围为 10 月 23 日至 29 日。26 日通信成功率下降，同时流量低于前后两天，建议结合当天告警进一步查看。' +
      '<div class="rcard"><div class="rcard-head"><span>近 7 天性能</span><span class="tag tag-blue">云景A台区</span>' +
      '<span class="spacer"></span><span class="tstate">数据时点 2026-10-29 14:30</span></div>' +
      '<div class="seg" data-seg="metric"><button data-metric="both" class="on">同时显示</button>' +
      '<button data-metric="flow">流量</button><button data-metric="rate">通信成功率</button></div>' +
      '<div class="chart-box" data-chart="flow"><div class="chart-t">日流量</div>' +
      '<div class="chart-s">单位 MB · 日聚合 · 悬停查看日期与数值</div>' + trend(labels, flow, { unit: ' MB' }) + '</div>' +
      '<div class="chart-box" data-chart="rate"><div class="chart-t">通信成功率</div>' +
      '<div class="chart-s">单位 % · 日聚合 · 纵轴 88%—100%</div>' + trend(labels, rate, { min: 88, max: 100, dec: 1, unit: '%', color: '#67c23a' }) + '</div>' +
      table(['日期', '流量（MB）', '通信成功率'], rows) +
      '' +
      '</div>' +
      (hist ? '' : follow([['查看26日相关告警', 'h05-alarm']])));
  }

  function h05Alarm() {
    return a('26 日云景A台区有 1 条已消除的告警记录，事件为通信质量劣化，与当日成功率下降处于同一时段。' +
      table(['事件', '对象', '等级', '活动情况', '人工处理', '发生时间'], [
        ['通信质量劣化', 'STA-A02', sev('提示'), '<span class="tag tag-gray">已消除</span>', '<span class="tag tag-blue">已处理</span>', '2026-10-26 15:20']
      ]) +
      '<div class="hint mt8">仅作时间关联展示，不断言流量下降与某告警具有因果关系。</div>');
  }

  /* ================= H06 告警与日志 ================= */
  function h06(hist) {
    return a('找到 2 条尚未消除的告警，分别涉及 STA-A04 和 STA-A02。人工处理状态与活动情况分别展示。' +
      '<div class="rcard"><div class="rcard-head"><span>云景A台区告警</span><span class="spacer"></span>' +
      '<div class="seg" data-seg="alarm"><button data-alarm="now" class="on">当前活动</button>' +
      '<button data-alarm="hist">消除告警</button></div></div>' +
      '<div class="table-wrap"><table class="tb"><thead><tr><th>事件</th><th>对象</th><th>等级</th>' +
      '<th>活动情况</th><th>人工处理</th><th>最近上报</th></tr></thead><tbody>' +
      '<tr data-set="now"><td>设备离线</td><td class="mono">STA-A04</td><td>' + sev('重要') + '</td>' +
      '<td><span class="tag tag-major"><span class="dot dot-amber"></span>活动</span></td>' +
      '<td><span class="tag tag-red">待处理</span></td><td>14:18</td></tr>' +
      '<tr data-set="now"><td>通信异常</td><td class="mono">STA-A02</td><td>' + sev('提示') + '</td>' +
      '<td><span class="tag tag-warning"><span class="dot dot-amber"></span>活动</span></td>' +
      '<td><span class="tag tag-blue">已处理</span></td><td>14:05</td></tr>' +
      '<tr data-set="hist" hidden><td>通信质量劣化</td><td class="mono">STA-A02</td><td>' + sev('提示') + '</td>' +
      '<td><span class="tag tag-gray">已消除</span></td><td><span class="tag tag-blue">已处理</span></td><td>10-28 16:20</td></tr>' +
      '</tbody></table></div>' +
      '<div class="hint mt8" data-alarm-note>当前活动 2 条：人工已处理不代表事件已消除。</div>' +
      acc('STA-A04 相关日志', '按发生时间记录', '<div class="log-lines">' +
        '<div>14:12:03 · STA-A04 · 连接中断，最后一次心跳未收到</div>' +
        '<div>14:13:10 · STA-A04 · 形成离线记录，状态置为离线</div>' +
        '<div>14:18:22 · STA-A04 · 再次连接未成功</div></div>') +
      '' +
      '</div>' +
      (hist ? '' : follow([['A04离线可能是什么原因，有处理依据吗？', 'h06-cause']])));
  }

  function h06Cause() {
    return a('根据当前离线信息，可先检查供电与连接情况。以下是可参考的排查步骤和历史相似案例。' +
      acc('参考资料：《终端离线排查预案》', '排查步骤', '<p>1. 核对该终端供电是否正常，是否存在停电或空开跳闸。</p>' +
        '<p>2. 检查终端与子设备的接线、耦合器安装是否可靠。</p>' +
        '<p>3. 查看同台区其他节点是否同时离线，判断是否为台区级问题。</p>' +
        '<p>4. 现场恢复后观察 30 分钟，确认节点重新入网。</p>') +
      '<div class="rcard case"><div class="rcard-head"><span>相似案例</span><span class="spacer"></span>' +
      '</div>' +
      caseBlock('C-DEMO-03', '子设备连接中断排查', '0.89', '相同特征：子设备离线；同台区其余节点在线',
        '<p><b>故障背景：</b>子设备 STA 离线，主节点与其他子设备正常。</p>' +
        '<p><b>处理过程：</b>现场检查发现接线端子松动，紧固后重新上电。</p>' +
        '<p><b>结果：</b>节点重新入网，通信质量恢复正常。</p>') +
      '</div>' +
      '<div class="hint mt8">该入口由故障问询直接触发，不要求先创建诊断任务；案例结论不承诺当前故障同样解决。</div>');
  }

  /* ================= 会话与侧栏 ================= */
  const SESSIONS = [
    {
      id: 'H02', group: '今天', time: '14:30', title: '云景A台区批量诊断与处理建议',
      summary: '5 个设备 3 正常 2 异常，已给排查建议',
      head: '对象：云景A台区 · 1 个 CCO、4 个 STA · 最近更新 2026-10-29 14:30',
      kw: '诊断 异常 通信质量 案例 知识',
      build: () => u('检查云景A台区的终端和子设备，看看有没有连接、通信质量和运行状态问题。') +
        h02(true) + h02Result(true) + h02Knowledge()
    },
    {
      id: 'H01', group: '今天', time: '14:26', title: '三台区批量召测',
      summary: '召测完成，2 台成功、1 台超时',
      head: '对象：云景A、云景B、科创C · 3 个台区终端 · 最近更新 2026-10-29 14:30',
      kw: '召测 采集 批量 超时',
      build: () => u('帮我召测云景A、云景B和科创C三个台区，看看当前运行情况。') + h01(true) + h01Result(true)
    },
    {
      id: 'H06', group: '今天', time: '14:05', title: '云景A离线告警排查',
      summary: '2 条活动告警，A04 附排查依据',
      head: '对象：云景A台区 · STA-A04、STA-A02 · 最近更新 2026-10-29 14:18',
      kw: '告警 离线 日志 排查 案例',
      build: () => u('列出云景A目前的活跃告警，并看看离线设备最近有没有相关日志。') + h06(true) +
        u('A04离线可能是什么原因，有处理依据吗？') + h06Cause()
    },
    {
      id: 'H03', group: '昨天', time: '21:00', title: '创建夜间自动化运维任务',
      summary: '任务 AUTO-DEMO-01 待执行', badge: '待执行', badgeCls: 'tag-blue',
      head: '对象：云景A、云景B · 策略「夜间运行检查」 · 最近更新 2026-10-28 21:00',
      kw: '自动化 定时 周期 任务 夜间',
      build: () => u('每晚检查云景A和云景B，先召测，再诊断，并按配置策略下发上报频率。') +
        h03(true) + h03Created('cycle')
    },
    {
      id: 'H04', group: '昨天', time: '16:42', title: '查询云景台区网络状态',
      summary: '9 个节点，7 在线 2 离线',
      head: '对象：云景A、云景B · 9 个节点 · 最近更新 2026-10-28 16:42',
      kw: '状态 节点 在线 消歧 台区',
      build: () => u('云景台区现在怎么样？') + h04() + h04Result('both')
    },
    {
      id: 'H05', group: '昨天', time: '09:15', title: '近7天性能变化',
      summary: '26 日成功率降至 91.3%',
      head: '对象：云景A台区 · 2026-10-23 至 10-29 · 最近更新 2026-10-28 09:15',
      kw: '性能 流量 成功率 趋势 7天',
      build: () => u('看看云景A近7天的流量和通信成功率，哪天变化比较明显？') + h05(true) +
        u('查看26日相关告警') + h05Alarm()
    }
  ];

  const EXAMPLES = [
    ['批量召测', '三台区一次采集性能、状态与运行配置', '帮我召测云景A、云景B和科创C三个台区，看看当前运行情况。'],
    ['检查台区异常', '诊断云景A终端与子设备的连接、通信质量与状态', '检查云景A台区的终端和子设备，看看有没有连接、通信质量和运行状态问题。'],
    ['查询网络状态', '按台区查看节点数与在线情况', '云景台区现在怎么样？'],
    ['分析性能', '近 7 天流量与通信成功率变化', '看看云景A近7天的流量和通信成功率，哪天变化比较明显？'],
    ['查询告警', '活动告警、人工处理状态与相关日志', '列出云景A目前的活跃告警，并看看离线设备最近有没有相关日志。'],
    ['创建自动化任务', '按策略定时召测、诊断并下发配置', '每晚检查云景A和云景B，先召测，再诊断，并按策略下发上报频率。']
  ];

  const ASK = {
    'h01-status': { q: '科创C的离线状态是什么时候形成的？', f: h01Status },
    'h01-nodes': { q: '展开云景A的节点明细', f: h01Nodes },
    'h02-know': { q: 'A02这种通信不稳定的问题怎么处理？有没有相似案例？', f: h02Knowledge },
    'h04-diag': { q: '检查云景A异常', f: h04Diag },
    'h05-alarm': { q: '查看26日相关告警', f: h05Alarm },
    'h06-cause': { q: 'A04离线可能是什么原因，有处理依据吗？', f: h06Cause }
  };

  const DEMO_ANSWER = { collect: h01, diag: h02, auto: h03, status: h04, perf: h05, alarm: h06 };

  content.innerHTML = '<div class="ai-shell"><div class="hist">' +
    '<div class="hist-top"><button class="btn btn-primary btn-new">＋ 新建对话</button>' +
    '<div class="search-wrap"><span class="s-ico">&#9906;</span>' +
    '<input id="histSearch" placeholder="搜索历史对话" autocomplete="off"></div></div>' +
    '<div class="hist-list" id="histList"></div>' +
    '<div class="hist-foot"><button class="btn-text" id="btnReset">恢复初始对话</button>' +
    '<span class="hint">浏览状态仅当前页面有效</span></div>' +
    '</div><div class="panes" id="panes"></div></div>';

  const panesEl = $('#panes');
  const histList = $('#histList');
  const searchInput = $('#histSearch');
  let activeId = '';
  let searchKW = '';
  let newSeq = 0;

  function welcomeHtml() {
    return '<div class="welcome"><h2>你好，我是网管AI助手</h2>' +
      '<p>可以帮你召测台区、诊断异常、查询网络状态与性能、排查告警。可从下列入口开始。</p>' +
      '<div class="w-grid">' + EXAMPLES.map(e =>
        '<button class="w-card" data-fill="' + e[2] + '"><b>' + e[0] + '</b><span>' + e[1] + '</span></button>').join('') +
      '</div></div>';
  }

  function scopeMsg() {
    return a('请选择一个查询或检测场景：' +
      '<div class="w-grid mt12">' + EXAMPLES.map(e =>
        '<button class="w-card" data-fill="' + e[2] + '"><b>' + e[0] + '</b><span>' + e[1] + '</span></button>').join('') +
      '</div>');
  }

  function composerHtml() {
    return '<div class="composer"><div class="composer-inner">' +
      '<div class="input-box"><textarea rows="1" placeholder="输入问题，Enter 发送，Shift+Enter 换行"></textarea>' +
      '<button class="btn btn-primary btn-send" disabled>发送</button></div>' +
      '<div class="composer-tip">' +
      '<span>Enter 发送 · Shift+Enter 换行</span></div></div></div>';
  }

  function renderRail() {
    const kw = searchKW.trim();
    const list = SESSIONS.filter(s => !kw || (s.title + s.summary + (s.kw || '')).indexOf(kw) > -1);
    let html = '', group = '';
    list.forEach(s => {
      if (s.group !== group) { html += '<div class="hist-group">' + s.group + '</div>'; group = s.group; }
      html += '<div class="hist-item' + (s.id === activeId ? ' on' : '') + '" data-id="' + s.id + '">' +
        '<div class="t">' + esc(s.title) + '</div>' +
        '<div class="s">' + esc(s.summary) + '</div>' +
        '<div class="m"><span>' + s.time + '</span>' +
        (s.badge ? '<span class="tag ' + (s.badgeCls || 'tag-gray') + '">' + s.badge + '</span>' : '') +
        '</div></div>';
    });
    if (!list.length) {
      html = '<div class="hist-empty">没有匹配的历史对话<br><button class="btn-text" data-clear>清除搜索</button></div>';
    }
    histList.innerHTML = html;
  }

  function ensurePane(s) {
    let p = $('.pane[data-id="' + s.id + '"]', panesEl);
    if (p) return p;
    p = document.createElement('div');
    p.className = 'pane';
    p.dataset.id = s.id;
    p.innerHTML = '<div class="chat-head"><button class="btn btn-sm hist-toggle" data-hist>历史对话</button>' +
      '<div class="chat-title">' + esc(s.title) + '</div>' +
      '<div class="chat-meta">' + esc(s.head) + '</div><span class="spacer"></span>' +
      '</div>' +
      '<div class="chat-body"><div class="chat-inner">' + (s.build ? s.build() : welcomeHtml()) + '</div></div>' +
      '<button class="newres" hidden>有新结果 ↓</button>' + composerHtml();
    panesEl.appendChild(p);
    bindPane(p);
    return p;
  }

  function activate(id, keepTop) {
    activeId = id;
    $$('.pane', panesEl).forEach(p => p.classList.toggle('on', p.dataset.id === id));
    const p = $('.pane[data-id="' + id + '"]', panesEl);
    if (p && !p.dataset.seen) {
      p.dataset.seen = '1';
      const b = $('.chat-body', p);
      b.scrollTop = keepTop ? 0 : b.scrollHeight;
    }
    renderRail();
  }

  /* ---------- 消息追加与滚动 ---------- */
  function appendMsg(pane, html) {
    const body = $('.chat-body', pane), inner = $('.chat-inner', pane);
    const near = body.scrollHeight - body.scrollTop - body.clientHeight < 80;
    inner.insertAdjacentHTML('beforeend', html);
    if (near) body.scrollTop = body.scrollHeight;
    else $('.newres', pane).hidden = false;
  }

  function typing(pane, cb) {
    const id = 'tp' + Date.now() + Math.round(Math.random() * 1000);
    appendMsg(pane, '<div class="msg ai" id="' + id + '"><div class="who"><span class="ai-av">AI</span>' +
      '<span class="who-n">网管AI助手</span><span>' + T + '</span></div>' +
      '<div class="ai-body"><div class="typing"><span class="tdots"><i></i><i></i><i></i></span>正在整理结果…</div></div></div>');
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.remove();
      cb();
    }, 760);
  }

  /* ---------- 交互 ---------- */
  function doAsk(pane, key) {
    const item = ASK[key];
    if (!item) return;
    appendMsg(pane, u(item.q));
    typing(pane, () => appendMsg(pane, item.f()));
  }

  function runTask(pane, btn) {
    const card = btn.closest('.rcard');
    const kind = btn.dataset.kind;
    const labels = kind === 'collect'
      ? ['YJ-A-CCO', 'YJ-B-CCO', 'KC-C-CCO']
      : ['YJ-A-CCO', 'STA-A01', 'STA-A02', 'STA-A03', 'STA-A04'];
    const total = labels.length;
    const foot = $('.rcard-foot', card);
    const tstate = $('.tstate', card);
    tstate.textContent = '运行中';
    const verb = kind === 'collect' ? '召测' : '诊断';
    foot.innerHTML = '<div class="prog"><i></i></div><span class="prog-txt">正在' + verb + ' 0/' + total + '…</span>';
    let i = 0;
    const timer = setInterval(() => {
      i++;
      const bar = $('.prog > i', foot), txt = $('.prog-txt', foot);
      if (bar) bar.style.width = (i / total * 100) + '%';
      if (txt) txt.textContent = '正在' + verb + ' ' + i + '/' + total + ' · ' + labels[i - 1];
      if (i >= total) {
        clearInterval(timer);
        tstate.textContent = '已完成';
        foot.innerHTML = '<span class="done-note">' + verb + '完成（14:30）</span>';
        typing(pane, () => appendMsg(pane, kind === 'collect' ? h01Result(false) : h02Result(false)));
      }
    }, 620);
  }

  function switchMode(btn) {
    const card = btn.closest('[data-card="strategy"]');
    const mode = btn.dataset.mode;
    card.dataset.mode = mode;
    $$('.seg[data-seg="mode"] button', card).forEach(b => b.classList.toggle('on', b === btn));
    $('.mode-box', card).innerHTML = MODES[mode].html;
  }

  function adoptStrategy(pane, btn) {
    const card = btn.closest('[data-card="strategy"]');
    const mode = card.dataset.mode || 'cycle';
    btn.disabled = true;
    $('.tstate', card).textContent = '已建立';
    const foot = $('.rcard-foot', card);
    foot.innerHTML = '<span class="done-note">已采用此策略并建立任务 AUTO-DEMO-01</span>';
    const s = SESSIONS.find(x => x.id === pane.dataset.id);
    if (s) {
      s.badge = mode === 'event' ? '等待事件' : '待执行';
      s.badgeCls = 'tag-blue';
      s.summary = '任务 AUTO-DEMO-01 ' + (mode === 'event' ? '等待事件' : '待执行');
      renderRail();
    }
    typing(pane, () => appendMsg(pane, h03Created(mode)));
  }

  function playTask(pane, btn) {
    const card = btn.closest('[data-card="autotask"]');
    const tst = $('[data-role="tst"]', card);
    const log = $('[data-role="log"]', card);
    const steps = $$('.step', card);
    $('.acc', card).classList.add('open');
    btn.disabled = true;
    btn.textContent = '执行中…';
    tst.textContent = '执行中';
    tst.className = 'tag tag-major';
    log.innerHTML = '';
    const lines = [
      ['14:30:00 任务开始，对象：云景A台区、云景B台区', '14:30:02 云景A召测完成：4 个子节点，3 在线 1 离线', '14:30:05 云景B召测完成：3 个子节点，2 在线 1 离线'],
      ['14:30:07 云景A诊断完成：STA-A02 通信质量异常，STA-A04 离线', '14:30:09 云景B诊断完成：STA-B03 离线'],
      ['14:30:11 按策略下发上报频率：云景A 成功、云景B 成功', '14:30:12 任务完成']
    ];
    let k = 0;
    const finish = () => {
      tst.textContent = '已完成';
      tst.className = 'tag tag-eliminate';
      btn.textContent = '已执行';
      const s = SESSIONS.find(x => x.id === pane.dataset.id);
      if (s && s.badge) { s.badge = '已完成'; s.badgeCls = 'tag-eliminate'; s.summary = '任务已执行完成'; renderRail(); }
      typing(pane, () => appendMsg(pane, h03Done()));
    };
    const tick = () => {
      const el = steps[k];
      el.classList.add('run');
      $('.st', el).textContent = '执行中';
      lines[k].forEach(t => log.insertAdjacentHTML('beforeend', '<div>' + t + '</div>'));
      setTimeout(() => {
        el.classList.remove('run');
        el.classList.add('ok');
        $('.st', el).textContent = '完成';
        k++;
        if (k < 3) tick(); else finish();
      }, 950);
    };
    tick();
  }

  function pickZone(pane, el) {
    const row = el.closest('.choice-row');
    if (!row || row.dataset.done) return;
    row.dataset.done = '1';
    $$('.choice', row).forEach(c => {
      c.classList.toggle('picked', c === el);
      c.style.opacity = c === el ? '1' : '.55';
    });
    const pick = el.dataset.pick;
    typing(pane, () => appendMsg(pane, h04Result(pick)));
  }

  function toggleNodes(btn) {
    const tr = btn.closest('tr');
    const sub = tr.nextElementSibling;
    if (!sub || !sub.classList.contains('sub-row')) return;
    sub.hidden = !sub.hidden;
    btn.textContent = sub.hidden ? '展开节点' : '收起节点';
  }

  function intent(t) {
    if (/自动化|定时|每晚|每天|周期|任务/.test(t)) return 'auto';
    if (/召测|采集/.test(t)) return 'collect';
    if (/性能|流量|成功率|趋势|7\s*天|七天/.test(t)) return 'perf';
    if (/告警|日志|离线/.test(t)) return 'alarm';
    if (/诊断|检查|异常|故障|问题/.test(t)) return 'diag';
    if (/状态|怎么样|在线|节点|台区/.test(t)) return 'status';
    return null;
  }

  function send(pane) {
    const ta = $('textarea', pane), btn = $('.btn-send', pane);
    const text = ta.value.trim();
    if (!text) return;
    ta.value = '';
    ta.style.height = '22px';
    btn.disabled = true;
    const s = SESSIONS.find(x => x.id === pane.dataset.id);
    if (s && s.isNew && !s.titled) {
      s.titled = true;
      s.title = text.length > 18 ? text.slice(0, 18) + '…' : text;
      s.summary = '本次对话';
      $('.chat-title', pane).textContent = s.title;
      renderRail();
    }
    appendMsg(pane, u(text));
    const key = intent(text);
    typing(pane, () => appendMsg(pane, key ? DEMO_ANSWER[key](false) : scopeMsg()));
  }

  function onClick(e) {
    const pane = e.currentTarget;
    const accHead = e.target.closest('.acc-head');
    if (accHead) { accHead.parentElement.classList.toggle('open'); return; }

    const fill = e.target.closest('[data-fill]');
    if (fill) {
      const ta = $('textarea', pane);
      ta.value = fill.dataset.fill;
      ta.dispatchEvent(new Event('input'));
      ta.focus();
      return;
    }
    const ask = e.target.closest('[data-ask]');
    if (ask) { doAsk(pane, ask.dataset.ask); return; }
    const run = e.target.closest('.btn-run');
    if (run) { runTask(pane, run); return; }
    const adopt = e.target.closest('.btn-adopt');
    if (adopt) { adoptStrategy(pane, adopt); return; }
    const play = e.target.closest('.btn-play');
    if (play) { playTask(pane, play); return; }

    const modeBtn = e.target.closest('.seg[data-seg="mode"] button');
    if (modeBtn) { switchMode(modeBtn); return; }
    const metricBtn = e.target.closest('.seg[data-seg="metric"] button');
    if (metricBtn) {
      const box = metricBtn.closest('.rcard');
      $$('.seg[data-seg="metric"] button', box).forEach(b => b.classList.toggle('on', b === metricBtn));
      const v = metricBtn.dataset.metric;
      $$('[data-chart]', box).forEach(c => { c.hidden = (v !== 'both' && c.dataset.chart !== v); });
      return;
    }
    const alarmBtn = e.target.closest('.seg[data-seg="alarm"] button');
    if (alarmBtn) {
      const box = alarmBtn.closest('.rcard');
      $$('.seg[data-seg="alarm"] button', box).forEach(b => b.classList.toggle('on', b === alarmBtn));
      const v = alarmBtn.dataset.alarm;
      $$('tbody tr[data-set]', box).forEach(tr => { tr.hidden = tr.dataset.set !== v; });
      const note = $('[data-alarm-note]', box);
      if (note) note.textContent = v === 'now'
        ? '当前活动 2 条：人工已处理不代表事件已消除。'
        : '消除告警 1 条：已消除事件不计入当前活跃数量。';
      return;
    }

    const pick = e.target.closest('.choice');
    if (pick) { pickZone(pane, pick); return; }
    const nodes = e.target.closest('.btn-nodes');
    if (nodes) { toggleNodes(nodes); return; }
  }

  function bindPane(p) {
    const ta = $('textarea', p), btn = $('.btn-send', p);
    ta.addEventListener('input', () => {
      ta.style.height = '22px';
      ta.style.height = Math.min(110, ta.scrollHeight) + 'px';
      btn.disabled = !ta.value.trim();
    });
    ta.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); send(p); }
    });
    btn.addEventListener('click', () => send(p));
    p.addEventListener('click', onClick);
    const histBtn = $('[data-hist]', p);
    if (histBtn) histBtn.addEventListener('click', () => {
      $('.ai-shell', content).classList.toggle('show-hist');
    });

    const body = $('.chat-body', p), nr = $('.newres', p);
    body.addEventListener('scroll', () => {
      if (body.scrollHeight - body.scrollTop - body.clientHeight < 60) nr.hidden = true;
    });
    nr.addEventListener('click', () => {
      body.scrollTop = body.scrollHeight;
      nr.hidden = true;
    });
  }

  /* ---------- 侧栏动作 ---------- */
  $('.btn-new').addEventListener('click', () => {
    newSeq++;
    const s = {
      id: 'N' + newSeq, group: '今天', time: '刚刚', title: '新对话', summary: '等待提问',
      head: '网管助手', isNew: true
    };
    SESSIONS.unshift(s);
    ensurePane(s);
    activate(s.id);
    setTimeout(() => $('textarea', $('.pane[data-id="' + s.id + '"]', panesEl)).focus(), 0);
  });

  searchInput.addEventListener('input', () => {
    searchKW = searchInput.value;
    renderRail();
  });

  histList.addEventListener('click', e => {
    const clear = e.target.closest('[data-clear]');
    if (clear) {
      searchInput.value = '';
      searchKW = '';
      renderRail();
      searchInput.focus();
      return;
    }
    const item = e.target.closest('.hist-item');
    if (!item) return;
    const s = SESSIONS.find(x => x.id === item.dataset.id);
    if (!s) return;
    ensurePane(s);
    activate(s.id);
    if (window.innerWidth <= 1180) $('.ai-shell', content).classList.remove('show-hist');
  });

  $('#btnReset').addEventListener('click', () => {
    P.openDialog({
      title: '恢复初始对话', width: 470,
      body: '<div style="font-size:13px;line-height:22px;color:#606266">将恢复 6 条初始对话并清除当前草稿。' +
        '</div>',
      footer: '<button class="btn" data-close>取消</button><button class="btn btn-primary" data-ok>重置</button>',
      onOk: () => { location.reload(); }
    });
  });

  /* ---------- 初始化 ---------- */
  renderRail();
  ensurePane(SESSIONS[0]);
  activate('H02', true);
})();
