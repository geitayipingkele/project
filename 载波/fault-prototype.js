/* 故障管理原型共享状态：仅保存浏览器本地样例，不连接现网。 */
(function () {
  const KEY = 'splc-fault-prototype-v3';
  const VERSION = 12;

  const defaults = {
    version: VERSION,
    rules: {
      compression: {
        name: '同源同类型告警压缩', enabled: true,
        units: ['南方电网', '广州供电局', '黄埔供电局', '科城F25', '深圳供电局', '佛山供电局']
      },
      denoise: [
        { id: 'DN-001', name: '测试告警采集过滤', mode: '采集过滤', scope: { mode: 'assets', ids: ['STA-0018'], criteria: {} }, alarmTime: '', type: '', level: '', cause: '', enabled: true },
        { id: 'DN-002', name: '维护告警显示过滤', mode: '显示过滤', scope: { mode: 'conditions', ids: [], criteria: {} }, alarmTime: '', type: '节点离线', level: '提示', cause: '计划检修', enabled: true }
      ],
      eliminate: { trigger: '终端清除消息', enabled: true },
      offline: { cco: 'CCO 状态通知', sub: 'PCO、STA 拓扑比对', enabled: true },
      longOffline: { name: '节点长期离线检测规则', roles: ['CCO', 'PCO', 'STA'], threshold: 24, unit: '小时', enabled: true },
      quality: {
        snr: { label: '信噪比', unit: 'dB', good: 20, fair: 12, mid: 6, weight: 20, direction: 'high' },
        signal: { label: '信号强度', unit: 'dBm', good: -65, fair: -75, mid: -85, weight: 15, direction: 'high' },
        success: { label: '通信成功率', unit: '%', good: 98, fair: 95, mid: 90, weight: 40, direction: 'high' },
        delay: { label: '平均时延', unit: 'ms', good: 3, fair: 6, mid: 12, weight: 25, direction: 'low' }
      }
    },
    alarms: {
      active: [
        {
          id: 'AL-20261208-001', type: '停电', severity: '重要', device: '智能电表-001', peid: 'PEID-METER-001', meter: 'METER-44010001', unit:'广州供电局', sourceKey:'METER-44010001',
          first: '2026-12-08 08:31:06', last: '2026-12-08 08:35:26', repeat: 2, status: '活动', process: '待处理',
          source: '终端告警上报', report: 'eventType=devicePowerOff, indication=1', reason: '设备停电',
          sources: [
            { id: 'SRC-001', time: '2026-12-08 08:31:06', rule: '—', result: '正常入库', visible: true },
            { id: 'SRC-002', time: '2026-12-08 08:33:18', rule: '—', result: '归入活动告警' },
            { id: 'SRC-003', time: '2026-12-08 08:35:26', rule: '—', result: '归入活动告警' }
          ]
        },
        {
          id: 'AL-20261208-002', type: '节点离线', severity: '提示', device: '载波终端-001', node: 'STA-0012', role: 'STA', unit:'广州供电局', sourceKey:'STA-0012', segmentId:'SEG-STA-0012-20261207',
          first: '2026-12-08 07:20:00', last: '2026-12-08 07:20:00', repeat: 0, status: '活动', process: '待处理',
          source: 'PCO、STA 拓扑比对', attribution: '节点独立离线', reason: '连续两份成功拓扑中缺失',
          sources: [{ id: 'TOPO-20261208-02', time: '2026-12-08 07:20:00', rule: 'DN-002', result: '未命中（原因不同）', visible: true }]
        },
        {
          id: 'AL-20261208-003', type: '通信质量劣化', severity: '次要', device: '载波终端-001', node: 'STA-0015', role: 'STA',
          first: '2026-12-08 09:00:00', last: '2026-12-08 09:00:00', repeat: 0, status: '活动', process: '待处理',
          source: '周期质量评估', path: 'CCO-001 → PCO-003 → STA-0015', beforeGrade: '良', triggerGrade: '差', recoverGrade: '良',
          qualityLink:'quality-monitor.html?run=QR-20261208-002&sta=STA-0015',
          sources: [{ id: 'QR-20261208-002', time: '2026-12-08 09:00:00', rule: '—', result: '有效评估', visible: true }]
        }
      ],
      history: [
        {
          id: 'AL-20261207-008', type: '长期离线', severity: '重要', device: '载波终端-002', node: 'PCO-0008', role: 'PCO',
          segmentId: 'SEG-PCO-0008-20261206',
          first: '2026-12-06 06:00:00', last: '2026-12-07 08:10:00', repeat: 0, status: '已清除', process: '已处理',
          source: '节点长期离线检测', attribution: '节点独立离线', clearMethod: '人工处置', clearTime: '2026-12-07 08:12:25', operator: '载**络**管**', processReason: '故障告警', remark: '已安排现场处理',
          sources: [{ id: 'FD-20261207-01', time: '2026-12-07 08:10:00', rule: '—', result: '新增告警', visible: true }]
        },
        {
          id:'AL-20261208-012', type:'长期离线', severity:'重要', device:'载波终端-001', node:'STA-0007', role:'STA',
          segmentId:'SEG-STA-0007-20261207', first:'2026-12-08 10:00:03', last:'2026-12-08 10:00:03',
          repeat:0,status:'已清除',process:'已处理',source:'节点长期离线检测',attribution:'节点独立离线',
          clearMethod:'终端上报',clearTime:'2026-12-08 10:20:00',remark:'拓扑确认节点恢复',
          sources:[{id:'FD-20261208-003',time:'2026-12-08 10:00:03',rule:'—',result:'新增告警',visible:true}]
        }
      ]
    },
    filterAudit: [],
    filterRecordSequences: { '20261208': 1 },
    displayFilterResults: [{
      id:'FR-20261208-00000001', sourceId:'SRC-20261208-0920', time:'2026-12-08 09:20:00', device:'载波终端-001', node:'STA-0012',
      type:'节点离线', severity:'提示', rule:'DN-002', reason:'计划检修'
    }],
    topology: {
      baseline: ['PCO-0001', 'STA-0015', 'STA-0018'],
      ccoOnline: true,
      awaitingTopology: false,
      status: '已建立比对基准',
      lastResult: '最近成功拓扑包含 3 个节点。'
    },
    offlineSegments: [
      { id:'SEG-STA-0012-20261207', device:'载波终端-001', node:'STA-0012', role:'STA', since:'2026-12-07 07:20:00' },
      { id:'SEG-PCO-0008-20261206', device:'载波终端-002', node:'PCO-0008', role:'PCO', since:'2026-12-06 06:00:00' }
    ],
    longRuns: [
      {
        id: 'FD-20261208-003', start: '2026-12-08 10:00:00', end: '2026-12-08 10:00:08', status: '成功', threshold: '24 小时', checked: 4, added: 1, error: '—',
        results: [
          { device: '载波终端-001', node: 'STA-0007', role: 'STA', since: '2026-12-07 07:20:00', at: '2026-12-08 10:00:03', duration: '26小时40分', reached: '是', result: '新增告警', alarm: 'AL-20261208-012' },
          { device: '载波终端-001', node: 'STA-0015', role: 'STA', since: '2026-12-08 02:30:00', at: '2026-12-08 10:00:04', duration: '7小时30分', reached: '否', result: '未触发', alarm: '—' },
          { device: '载波终端-002', node: 'PCO-0008', role: 'PCO', since: '2026-12-06 06:00:00', at: '2026-12-08 10:00:05', duration: '52小时', reached: '是', result: '沿用已有告警', alarm: 'AL-20261207-008' },
          { device: '载波终端-003', node: 'STA-0031', role: 'STA', since: '2026-12-07 23:00:00', at: '2026-12-08 10:00:06', duration: '11小时', reached: '否', result: '随 CCO 离线', alarm: '—' }
        ]
      },
      { id: 'FD-20261208-002', start: '2026-12-08 08:00:00', end: '2026-12-08 08:00:05', status: '成功', threshold: '24 小时', checked: 0, added: 0, error: '—', results: [] },
      { id: 'FD-20261208-001', start: '2026-12-08 06:00:00', end: '2026-12-08 06:00:04', status: '部分成功', threshold: '24 小时', checked: 2, added: 0, error: '设备载波终端-004状态读取失败', results: [
        { device: '载波终端-001', node: 'STA-0012', role: 'STA', since: '2026-12-07 07:20:00', at: '2026-12-08 06:00:02', duration: '22小时40分', reached: '否', result: '未触发', alarm: '—' },
        { device: '载波终端-003', node: 'STA-0031', role: 'STA', since: '2026-12-07 23:00:00', at: '2026-12-08 06:00:03', duration: '7小时', reached: '否', result: '随 CCO 离线', alarm: '—' }
      ] }
    ],
    qualityTasks: [
      { id: 'QR-20261208-004', task: 'QP-001', plan: '2026-12-08 10:00:00', actual: '—', status: '跳过', reason: '上一轮任务未完成', valid: 0, total: 3, paths: [] },
      { id: 'QR-20261208-003', task: 'QP-001', plan: '2026-12-08 09:30:00', actual: '2026-12-08 09:30:01', status: '部分成功', reason: '1 条路径采样不完整，1 条路径采样数据未返回', valid: 1, total: 3, paths: [
        { cco: 'CCO-001', sta: 'STA-0012', path: 'CCO-001 → STA-0012', status: '成功', reason: '—', snr: 21, signal: -63, up: 99, down: 99, success: 98.01, delay: 2.8, score: 100, grade: '优' },
        { cco: 'CCO-001', sta: 'STA-0015', path: 'CCO-001 → PCO-003 → STA-0015', status: '采样不完整', reason: '缺少平均时延', snr: 13, signal: -73, up: 98, down: 97, success: 95.06, delay: null, score: null, grade: '—' },
        { cco: 'CCO-001', sta: 'STA-0018', path: 'CCO-001 → PCO-003 → STA-0018', status: '检测异常', reason: '采样数据未返回', snr: null, signal: null, up: null, down: null, success: null, delay: null, score: null, grade: '—' }
      ] },
      { id: 'QR-20261208-002', task: 'QP-001', plan: '2026-12-08 09:00:00', actual: '2026-12-08 09:00:01', status: '成功', reason: '—', valid: 3, total: 3, paths: [
        { cco: 'CCO-001', sta: 'STA-0012', path: 'CCO-001 → STA-0012', status: '成功', reason: '—', snr: 7, signal: -82, up: 0, down: 100, success: 0, delay: 9.0, score: 47, grade: '差' },
        { cco: 'CCO-001', sta: 'STA-0015', path: 'CCO-001 → PCO-003 → STA-0015', status: '成功', reason: '—', snr: 5, signal: -87, up: 92, down: 96, success: 88.32, delay: 13.2, score: 20, grade: '差' },
        { cco: 'CCO-001', sta: 'STA-0018', path: 'CCO-001 → PCO-003 → STA-0018', status: '成功', reason: '—', snr: 24, signal: -61, up: 99, down: 99, success: 98.01, delay: 2.5, score: 100, grade: '优' }
      ] }
    ],
    qualityPlan: { task: 'QP-001', cco: 'CCO-001', stas: ['STA-0012', 'STA-0015', 'STA-0018'], interval: 30, unit: '分钟', enabled: true, next: '2026-12-08 10:30:00', running: true }
  };

  defaults.qualityTasks.forEach(run => run.paths.forEach(path => savedAssessment(path, defaults.rules.quality)));
  const initialQuality = defaults.alarms.active.find(alarm => alarm.type === '通信质量劣化');
  initialQuality.qualityKey = 'CCO-001|STA-0015';
  initialQuality.qualitySignature = initialQuality.path + '|' + JSON.stringify(defaults.rules.quality);
  initialQuality.sourceKey = initialQuality.qualityKey;
  defaults.qualityBaselines = {[initialQuality.qualityKey]:{
    signature:initialQuality.qualitySignature, grade:'差', run:'QR-20261208-002'
  }};

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  // 旧样例曾把命中显示过滤的上报并入告警，升级时把这些上报移入独立结果。
  function migrateDisplayFiltering(previous) {
    previous.displayFilterResults = [];
    for (const group of ['active', 'history']) {
      previous.alarms[group] = previous.alarms[group].filter(alarm => {
        const sources = alarm.sources || [];
        const eligible = sources.filter(source => source.visible !== false);
        for (const source of sources.filter(item => item.visible === false)) {
          previous.displayFilterResults.push({
            id:source.id, time:source.time, rule:source.rule, type:alarm.type, severity:alarm.severity,
            device:alarm.device, node:alarm.node
          });
        }
        if (eligible.length === sources.length) return true;
        if (!eligible.length) return false;
        alarm.sources = eligible;
        alarm.first = eligible[0].time;
        alarm.last = eligible.reduce((latest, source) => source.time > latest ? source.time : latest, alarm.first);
        alarm.repeat = eligible.length - 1;
        return true;
      });
    }
    previous.version = 7;
    return previous;
  }

  // 降噪规则由手填 PEID 改为设备范围：旧规则补齐 scope，告警条件保留。
  function migrateDenoiseScope(previous) {
    for (const rule of previous.rules.denoise || []) {
      if (!rule.scope) {
        const mapped = /^(?:CCO|PCO|STA)-/.test(rule.peid || '');
        rule.scope = mapped ? { mode: 'assets', ids: [rule.peid], criteria: {} } : { mode: 'all', ids: [], criteria: {} };
        if (rule.mode === '采集过滤' && !mapped) {
          rule.scope = { mode: 'assets', ids: [], criteria: {} };
          rule.enabled = false;
        }
      }
      if (rule.mode === '采集过滤') Object.assign(rule, { alarmTime: '', type: '', level: '', cause: '' });
      delete rule.peid;
    }
      previous.version = 8;
      return previous;
  }

  // 补全人工处置样例的告警原因，便于历史详情展示。
  function migrateClearReason(previous) {
    for (const group of ['active', 'history']) {
      for (const alarm of previous.alarms[group] || []) {
        if (alarm.clearMethod === '人工处置' && !alarm.processReason) alarm.processReason = '故障告警';
      }
    }
    previous.version = 10;
    return previous;
  }

  // 设备条件不再支持终端型号：旧数据清理该条件。
  function migrateDropModel(previous) {
    for (const rule of previous.rules.denoise || []) {
      if (rule.scope && rule.scope.criteria) delete rule.scope.criteria.model;
    }
    previous.version = 11;
    return previous;
  }

  // 设备范围取消「全部设备」档：旧数据统一按设备条件处理。
  function migrateScopeWithoutAll(previous) {
    for (const rule of previous.rules.denoise || []) {
      if ((rule.scope || {}).mode === 'all') rule.scope = { mode: 'conditions', ids: [], criteria: {} };
    }
    previous.version = 9;
    return previous;
  }

  function nextFilterRecordId(sequences, time) {
    const day = String(time || stamp()).slice(0, 10).replace(/-/g, '');
    const sequence = (sequences[day] || 0) + 1;
    sequences[day] = sequence;
    return `FR-${day}-${String(sequence).padStart(8, '0')}`;
  }

  function migrateFilterRecordIds(previous) {
    previous.filterRecordSequences = {};
    const records = [...(previous.displayFilterResults || [])].reverse();
    records.sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));
    for (const record of records) {
      record.sourceId = record.sourceId || record.id;
      record.id = nextFilterRecordId(previous.filterRecordSequences, record.time);
    }
    previous.version = 12;
    return previous;
  }

  function load() {
    try {
      let parsed = JSON.parse(localStorage.getItem(KEY));
      if (parsed?.version === 6) parsed = migrateDisplayFiltering(parsed);
      if (parsed?.version === 7) parsed = migrateDenoiseScope(parsed);
      if (parsed?.version === 8) parsed = migrateScopeWithoutAll(parsed);
      if (parsed?.version === 9) parsed = migrateClearReason(parsed);
      if (parsed?.version === 10) parsed = migrateDropModel(parsed);
      if (parsed?.version === 11) parsed = migrateFilterRecordIds(parsed);
      if (parsed && parsed.version === VERSION) {
        localStorage.setItem(KEY, JSON.stringify(parsed));
        return parsed;
      }
      return clone(defaults);
    } catch (e) { return clone(defaults); }
  }
  let state = load();
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
  function reset() { state = clone(defaults); save(); return state; }
  function esc(v) { return P.esc(v == null ? '' : v); }
  function moveToHistory(id, clear) {
    const i = state.alarms.active.findIndex(a => a.id === id);
    if (i < 0) return false;
    const alarm = state.alarms.active.splice(i, 1)[0];
    const clearBy = clear.clearBy || (clear.clearMethod === '人工处置' ? clear.operator : alarm.node || alarm.meter || alarm.device);
    Object.assign(alarm, { status: '已清除', process: '已处理', clearBy }, clear);
    state.alarms.history.unshift(alarm); save(); return alarm;
  }
  function stamp() { return '2026-12-08 10:30:00'; }
  function nextId(prefix) {
    state.sequence = (state.sequence || 0) + 1;
    return prefix + '-SIM-' + String(state.sequence).padStart(4, '0');
  }

  // 设备资产由检测管理原型提供，按设备 ID（PEID）识别告警的上报设备。
  function assetList() { return (window.PM && window.PM.assets) || []; }

  function assetOf(event) {
    const id = event.peid || event.node || event.device;
    return assetList().find(asset => asset.id === id) || null;
  }

  function matchCriteria(asset, key, value) {
    if (Array.isArray(value)) return !value.length || value.includes(asset[key]);
    return !value || asset[key] === value;
  }

  function inScope(rule, event) {
    const scope = rule.scope || { mode: 'all' };
    if (scope.mode === 'all') return true;
    const asset = assetOf(event);
    if (!asset) return false;
    if (scope.mode === 'assets') return (scope.ids || []).includes(asset.id);
    return Object.entries(scope.criteria || {}).every(([key, value]) => matchCriteria(asset, key, value));
  }

  function resolveScope(rule) {
    const scope = rule.scope || { mode: 'all' };
    if (scope.mode === 'assets') return assetList().filter(asset => (scope.ids || []).includes(asset.id));
    if (scope.mode === 'conditions') {
      return assetList().filter(asset =>
        Object.entries(scope.criteria || {}).every(([key, value]) => matchCriteria(asset, key, value)));
    }
    return assetList().slice();
  }

  function matches(rule, event) {
    if (!rule.enabled) return false;
    if (!inScope(rule, event)) return false;
    const pairs = [[rule.type, event.type], [rule.level, event.severity], [rule.cause, event.reason]];
    if (!pairs.every(([expected, actual]) => !expected || expected === actual)) return false;
    if (!rule.alarmTime) return true;
    const time = event.time.slice(11, 16);
    const interval = rule.alarmTime.match(/^(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})$/);
    if (!interval) return rule.alarmTime.replace('T',' ') === event.time;
    const [, from, to] = interval;
    return from <= to ? time >= from && time <= to : time >= from || time <= to;
  }

  function receiveAlarm(event) {
    const ruleFor = mode => state.rules.denoise.find(rule => rule.mode === mode && matches(rule, event));
    const collect = ruleFor('采集过滤');
    if (collect) return { message: '命中 ' + collect.id + '，已在入库前拦截，活动告警数量不变' };

    const displayRule = ruleFor('显示过滤');
    if (displayRule) {
      state.displayFilterResults.unshift({
        id:nextFilterRecordId(state.filterRecordSequences, event.time), sourceId:event.sourceId || nextId('SRC'),
        time:event.time, device:event.device, node:event.node,
        type:event.type, severity:event.severity, rule:displayRule.id, reason:event.reason
      });
      save();
      return { message:'命中 ' + displayRule.id + '，已记录显示过滤结果' };
    }
    const policy = state.rules.compression;
    const existing = policy.enabled && policy.units.includes(event.unit) && state.alarms.active.find(alarm =>
      alarm.sourceKey === event.sourceKey && alarm.type === event.type &&
      (alarm.segmentId || '') === (event.segmentId || ''));
    const source = {
      id: event.sourceId || nextId('SRC'), time: event.time,
      result: existing ? '归入活动告警' : '正常入库'
    };
    let alarm = existing;
    if (alarm) {
      alarm.sources.push(source);
      alarm.repeat++;
      if (event.time > alarm.last) alarm.last = event.time;
    } else {
      alarm = { ...event, id: nextId('AL'), first:event.time, last:event.time, repeat:0,
        status:'活动', process:'待处理', sources:[source] };
      state.alarms.active.unshift(alarm);
    }
    return { alarm, message: source.result };
  }

  function markOffline(node, source, affected = false) {
    if (state.offlineSegments.some(segment => segment.node === node)) return;
    const role = node.split('-')[0];
    const segment = { id:nextId('SEG'), device:'载波终端-001', node, role, since:stamp(), affected };
    state.offlineSegments.push(segment);
    if (affected) return;
    receiveAlarm({ type:'节点离线', severity:'提示', ...segment, segmentId:segment.id,
      unit:'广州供电局', sourceKey:node, time:segment.since, source,
      attribution:'节点独立离线', reason:source === 'F-NotifyCCOStatus' ? 'CCO 离线通知' : '成功拓扑列表中缺失' });
  }

  function recoverNode(node, source) {
    const index = state.offlineSegments.findIndex(segment => segment.node === node);
    if (index < 0) return;
    const [segment] = state.offlineSegments.splice(index, 1);
    state.alarms.active.filter(alarm => alarm.segmentId === segment.id).forEach(alarm =>
      moveToHistory(alarm.id, { clearMethod:'终端上报', clearTime:stamp(), remark:source }));
  }

  function receiveTopology(nodes) {
    const topology = state.topology;
    if (!nodes) {
      topology.status = '接收失败';
      topology.lastResult = '保留上次判定及成功基准（' + topology.baseline.length + ' 个节点）。';
    } else {
      const missing = topology.baseline.filter(node => !nodes.includes(node));
      if (topology.ccoOnline) {
        nodes.forEach(node => recoverNode(node, '拓扑确认节点恢复'));
        if (topology.awaitingTopology) {
          for (const segment of state.offlineSegments.filter(item => item.affected)) {
            recoverNode(segment.node, 'CCO 影响区段结束');
            if (!nodes.includes(segment.node)) markOffline(segment.node, 'PCO、STA 拓扑比对');
          }
          topology.awaitingTopology = false;
        }
      }
      missing.forEach(node => markOffline(node, 'PCO、STA 拓扑比对', !topology.ccoOnline));
      topology.baseline = nodes;
      topology.status = '比对完成';
      topology.lastResult = (nodes.length ? '收到成功拓扑' : '成功收到空列表') + '，较上次缺失 ' + missing.length + ' 个 PCO/STA 节点。';
    }
    save();
  }

  function receiveCCO(online) {
    const topology = state.topology;
    if (topology.ccoOnline !== online) {
      topology.ccoOnline = online;
      if (online) {
        recoverNode('CCO-001', 'CCO 在线通知');
        topology.awaitingTopology = true;
      } else {
        markOffline('CCO-001', 'F-NotifyCCOStatus');
        topology.baseline.forEach(node => markOffline(node, 'F-NotifyCCOStatus', true));
      }
    }
    topology.status = 'CCO 状态通知';
    topology.lastResult = online ? 'CCO 在线，受影响下级等待下一份成功拓扑确认。' : 'CCO 离线，下级影响归到 CCO。';
    save();
  }
  function gradeTag(v) {
    const cls = { '优': 'tag-green', '良': 'tag-blue', '中': 'tag-warning', '差': 'tag-red' }[v] || 'tag-gray';
    return '<span class="tag ' + cls + '">' + esc(v) + '</span>';
  }
  function statusTag(v) {
    const cls = { '成功': 'tag-green', '部分成功': 'tag-warning', '失败': 'tag-red', '跳过': 'tag-gray', '执行中': 'tag-blue', '活动': 'tag-red', '已清除': 'tag-gray' }[v] || 'tag-blue';
    return '<span class="tag ' + cls + '">' + esc(v) + '</span>';
  }
  function scoreMetric(value, cfg) {
    const values = Array.isArray(value) ? value : [value];
    const valid = values.filter(v => typeof v === 'number' && Number.isFinite(v));
    if (!valid.length) return null;
    const points = valid.map(v => cfg.direction === 'low'
      ? (v <= cfg.good ? 100 : v <= cfg.fair ? 85 : v <= cfg.mid ? 65 : 20)
      : (v >= cfg.good ? 100 : v >= cfg.fair ? 85 : v >= cfg.mid ? 65 : 20));
    return Number((points.reduce((a, b) => a + b, 0) / points.length).toFixed(1));
  }
  function scorePath(path, q = state.rules.quality) {
    const samples = path.samples || {};
    const scores = {
      snr: scoreMetric(samples.snr || path.snr, q.snr), signal: scoreMetric(samples.signal || path.signal, q.signal),
      success: scoreMetric(samples.success || path.success, q.success), delay: scoreMetric(samples.delay || path.delay, q.delay)
    };
    if (Object.values(scores).some(v => v === null)) return { scores, total: null, grade: '—' };
    const total = Object.keys(scores).reduce((sum, k) => sum + scores[k] * q[k].weight / 100, 0);
    return { scores, total: Number(total.toFixed(1)), grade: total >= 90 ? '优' : total >= 75 ? '良' : total >= 60 ? '中' : '差' };
  }
  function savedAssessment(path, rules = state.rules.quality) {
    if (path.metricScores && Object.prototype.hasOwnProperty.call(path, 'score')) {
      return { scores: path.metricScores, total: path.score, grade: path.grade };
    }
    const result = scorePath(path, rules);
    path.metricScores = result.scores;
    path.score = result.total;
    path.grade = result.grade;
    path.ruleSnapshot = clone(rules);
    return result;
  }

  window.FP = {
    get state() { return state; }, save, reset, esc, moveToHistory, stamp,
    gradeTag, statusTag, scoreMetric, scorePath, savedAssessment, nextId, receiveAlarm, receiveTopology, receiveCCO,
    get assets() { return assetList(); }, assetOf, inScope, resolveScope, defaults: clone(defaults)
  };
})();
