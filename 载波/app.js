/* 原型公共脚本：外壳渲染 + 交互helper + 模拟数据字典 */
(function () {
  const ICONS = {
    home: '<path d="M2 6.5 8 2l6 4.5V14H2z"/>',
    resource: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M2 7h12M6 7v6"/>',
    network: '<circle cx="8" cy="3.5" r="1.8"/><circle cx="3.5" cy="12.5" r="1.8"/><circle cx="12.5" cy="12.5" r="1.8"/><path d="M8 5.3v3.2M6.6 9.8 4.6 11.4M9.4 9.8l2 1.6"/>',
    topo: '<circle cx="4" cy="4" r="1.6"/><circle cx="12" cy="8" r="1.6"/><circle cx="4" cy="12" r="1.6"/><path d="M5.4 4.7 10.6 7.4M10.6 8.6 5.4 11.3"/>',
    alarm: '<path d="M8 2a4 4 0 0 0-4 4v3l-1.2 2.4h10.4L12 9V6a4 4 0 0 0-4-4z"/><path d="M6.4 13a1.7 1.7 0 0 0 3.2 0"/>',
    system: '<circle cx="8" cy="8" r="2.2"/><path d="M8 1.6v1.8M8 12.6v1.8M1.6 8h1.8M12.6 8h1.8M3.5 3.5l1.3 1.3M11.2 11.2l1.3 1.3M12.5 3.5l-1.3 1.3M4.8 11.2l-1.3 1.3"/>',
    auth: '<path d="M8 1.8 13 3.6v4.2c0 3-2.1 5.4-5 6.4-2.9-1-5-3.4-5-6.4V3.6z"/><path d="m6 8 1.6 1.6L10.4 6.6"/>',
    ip: '<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c1.8 1.7 2.7 3.8 2.7 6S9.8 12.3 8 14c-1.8-1.7-2.7-3.8-2.7-6S6.2 3.7 8 2z"/>',
    config: '<path d="M2 5h6M11 5h3M2 11h3M8 11h6"/><circle cx="9.5" cy="5" r="1.6"/><circle cx="6" cy="11" r="1.6"/>',
    ai: '<path d="M8 1.6 9.7 6l4.4 1.7-4.4 1.7L8 13.8 6.3 9.4 1.9 7.7 6.3 6z"/><path d="M12.8 11.4l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7z"/>',
    analysis: '<path d="M2.5 2.5v11h11"/><rect x="4.6" y="8.2" width="2.4" height="3.6"/><rect x="8.4" y="5.4" width="2.4" height="6.4"/><path d="M4.6 5.6 8.4 3.4l3.6 1.2"/>'
  };

  const MENU = [
    { key: 'home', label: '总览', icon: 'home', href: 'index.html' },
    { key: 'ai', label: '网管AI助手', icon: 'ai', href: 'ai-assistant.html', tag: 'new' },
    { key: 'res', label: '资源管理', icon: 'resource', children: [{ label: '模块资产', href: '#' }] },
    {
      key: 'net', label: '网络管理', icon: 'network', children: [
        { label: '主节点网络信息', href: '#' }, { label: '从节点网络信息', href: '#' },
        { label: '节点变更记录', href: '#' }, { label: '串台记录分析', href: '#' }, { label: '入网被拒记录', href: '#' }]
    },
    { key: 'topo', label: '拓扑视图', icon: 'topo', children: [{ label: '通信拓扑', href: '#' }] },
    {
      key: 'alarm', label: '告警管理', icon: 'alarm', children: [
        { label: '告警监控', href: 'alarm-monitor.html', tag: 'mod' },
        {
          group: '故障诊断', items: [
            { label: '检测管理', href: 'patrol.html' },
            { label: '故障根因分析', href: 'root-cause.html', tag: 'new' },
            { label: '故障影响范围分析', href: 'impact-scope.html', tag: 'new' }
          ]
        },
        {
          group: '故障统计与分析', items: [
            { label: '故障频率统计', href: 'freq-stats.html', tag: 'new' },
            { label: '故障趋势分析', href: 'trend-stats.html', tag: 'new' },
            { label: '故障分布分析', href: 'dist-stats.html', tag: 'new' },
            { label: '故障统计报表', href: 'report-stats.html', tag: 'new' }
          ]
        }
      ]
    },
    {
      key: 'net', label: '网络分析', icon: 'analysis', tag: 'new', children: [
        {
          group: '台区网络分析', items: [
            { label: '台区健康度模型', href: 'net-health-model.html' },
            { label: '台区健康度评分', href: 'net-health-score.html' },
            { label: '台区健康度报表生成', href: 'net-health-report.html' },
            { label: '台区问题诊断分析', href: 'net-health-diag.html' }
          ]
        },
        {
          group: '台区通信质量分析', items: [
            { label: '通信质量模型', href: 'net-quality-model.html' },
            { label: '通信质量评分', href: 'net-quality-score.html' },
            { label: '通信质量报表生成', href: 'net-quality-report.html' },
            { label: '通信质量问题诊断分析', href: 'net-quality-diag.html' }
          ]
        },
        {
          group: '台区拓扑组网分析', items: [
            { label: '拓扑组网模型', href: 'net-topo-model.html' },
            { label: '拓扑组网评分', href: 'net-topo-score.html' },
            { label: '拓扑组网报表生成', href: 'net-topo-report.html' }
          ]
        }
      ]
    },
    {
      key: 'sys', label: '系统管理', icon: 'system', children: [
        { label: '角色管理', href: '#' }, { label: '用户管理', href: '#' }, { label: '字典管理', href: '#' },
        { label: '系统参数', href: '#' }, { label: '操作日志', href: '#' }, { label: '设备日志', href: '#' }]
    },
    { key: 'auth', label: '电鸿认证', icon: 'auth', children: [{ label: '认证记录', href: '#' }, { label: '认证状态', href: '#' }] },
    { key: 'ip', label: 'IP地址管理', icon: 'ip', children: [{ label: 'IP总览', href: '#' }, { label: '分配管理', href: '#' }] },
    {
      key: 'cfg', label: '配置管理', icon: 'config', children: [
        { label: '设备配置', href: 'device-config.html', tag: 'new' },
        { label: '上报频率', href: '#' }, { label: '召测配置', href: '#' }, { label: '模板管理', href: '#' },
        { label: '告警规则配置', href: 'rule-config.html', tag: 'new' }]
    }
  ];

  const SEV = {
    critical: { text: '紧急', cls: 'tag-critical' },
    major: { text: '重要', cls: 'tag-major' },
    minor: { text: '次要', cls: 'tag-minor' },
    warning: { text: '提示', cls: 'tag-warning' },
    eliminate: { text: '消除', cls: 'tag-eliminate' }
  };

  const ALARM_STATUS = {
    0: { text: '待处理', cls: 'tag-red' },
    1: { text: '已处理', cls: 'tag-blue' },
    2: { text: '已消除', cls: 'tag-eliminate' }
  };

  const EVENT_TYPE = {
    devicePowerOff: '停电',
    deviceOn: '复电',
    iotDeviceOffline: '台区终端-设备离线',
    ccoHeartbeatOffline: 'CCO 心跳离线',
    topoDeviceOffline: '拓扑设备离线',
    IPAllocationFailed: 'IP 分配失败',
    qualityDegrade: '通信质量劣化',
    linkBroken: '链路中断'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function ico(name) {
    return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
  }

  function renderShell(opt) {
    opt = opt || {};
    const app = document.getElementById('app');
    const menuHtml = MENU.map(m => {
      const open = m.key === opt.top;
      let h = '<div class="menu-item' + (open ? ' on open' : '') + '" data-key="' + m.key + '"'
        + (m.href ? ' data-href="' + m.href + '"' : '') + '>'
        + '<span class="ico">' + ico(m.icon) + '</span><span class="lbl">' + m.label + '</span>'
        + (m.tag === 'new' ? '<span class="badge-new"' + (m.children ? ' style="margin-left:4px"' : '') + '>新增</span>' : '')
        + (m.children ? '<span class="arrow">&#9654;</span>' : '') + '</div>';
      if (m.children) {
        h += '<div class="submenu' + (open ? ' open' : '') + '">' + m.children.map(c => {
          const subLink = (it, pad) => {
            const on = it.label === opt.sub;
            const badge = it.tag === 'new' ? '<span class="badge-new">新增</span>' : (it.tag === 'mod' ? '<span class="badge-mod">改造</span>' : '');
            return '<a href="' + it.href + '" class="' + (on ? 'on' : '') + '" style="padding-left:' + pad + 'px">' + it.label + badge + '</a>';
          };
          if (c.items) {
            return '<div style="height:24px;line-height:24px;padding:0 8px 0 32px;font-size:11px;color:#909399">' + c.group + '</div>'
              + c.items.map(it => subLink(it, 46)).join('');
          }
          return subLink(c, 38);
        }).join('') + '</div>';
      }
      return h;
    }).join('');

    app.innerHTML =
      '<div class="topbar">'
      + '  <div class="brand">'
      + '    <span class="sys">SPLC载波通信网络管理系统</span>'
      + '  </div>'
      + '  <div class="right">' + (opt.right || '') + '<span class="clock" id="clock"></span>'
      + '    <span class="user"><span class="avatar">载</span><span>载**络**管**</span></span>'
      + '  </div>'
      + '</div>'
      + '<div class="layout">'
      + '  <div class="sidebar">' + menuHtml + '</div>'
      + '  <div class="main">'
      + '    <div class="tabs">' + (opt.tabs || []).map((t, i) =>
        '<div class="tab' + (t.on ? ' on' : '') + '">' + esc(t.label) + (i ? '<span class="x">&times;</span>' : '') + '</div>').join('') + '</div>'
      + '    <div class="content" id="content"></div>'
      + '  </div>'
      + '</div>'
      + '<div class="toast" id="toast"></div>';

    document.querySelectorAll('.menu-item').forEach(el => {
      el.addEventListener('click', () => {
        const key = el.dataset.key;
        if (el.dataset.href) { location.href = el.dataset.href; return; }
        const sub = el.nextElementSibling;
        if (sub && sub.classList.contains('submenu')) {
          sub.classList.toggle('open');
          el.classList.toggle('open');
        } else if (el.querySelector('a') || key === 'home') {
          location.href = 'index.html';
        }
      });
    });
    document.querySelectorAll('.submenu a[href="#"]').forEach(a => {
      a.setAttribute('aria-disabled','true');
      a.addEventListener('click', e => e.preventDefault());
    });

    tickClock();
    setInterval(tickClock, 1000);
    return document.getElementById('content');
  }

  function tickClock() {
    const el = document.getElementById('clock');
    if (!el) return;
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    el.textContent = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }

  let toastTimer = null;
  function toast(msg, type) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.className = 'toast show ' + (type || 'ok');
    el.innerHTML = (type === 'warn' ? '&#9888; ' : '&#10003; ') + esc(msg);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = 'toast'; }, 2200);
  }

  function openDialog(cfg) {
    const wrap = document.createElement('div');
    wrap.className = 'overlay show';
    wrap.innerHTML = '<div class="dialog" style="width:' + (cfg.width || 560) + 'px">'
      + '<div class="dialog-head">' + esc(cfg.title) + '<span class="x">&times;</span></div>'
      + '<div class="dialog-body">' + cfg.body + '</div>'
      + (cfg.footer === false ? '' : '<div class="dialog-foot">' + (cfg.footer || '<button class="btn" data-close>取消</button><button class="btn btn-primary" data-ok>确定</button>') + '</div>')
      + '</div>';
    document.body.appendChild(wrap);
    wrap.querySelector('.x').onclick = () => wrap.remove();
    wrap.querySelectorAll('[data-close]').forEach(b => b.onclick = () => wrap.remove());
    const ok = wrap.querySelector('[data-ok]');
    if (ok) ok.onclick = () => { if (!cfg.onOk || cfg.onOk(wrap) !== false) wrap.remove(); };
    wrap.addEventListener('click', e => { if (e.target === wrap) wrap.remove(); });
    return wrap;
  }

  function openDrawer(cfg) {
    const wrap = document.createElement('div');
    wrap.className = 'drawer-wrap show';
    wrap.innerHTML = '<div class="drawer" style="width:' + (cfg.width || 680) + 'px">'
      + '<div class="drawer-head">' + esc(cfg.title) + '<span class="x">&times;</span></div>'
      + '<div class="drawer-body">' + cfg.body + '</div>'
      + '</div>';
    document.body.appendChild(wrap);
    wrap.querySelector('.x').onclick = () => wrap.remove();
    wrap.addEventListener('click', e => { if (e.target === wrap) wrap.remove(); });
    return wrap;
  }

  function pager(total, page, size, onGo, sizes) {
    const pages = Math.max(1, Math.ceil(total / size));
    let h = '<div class="pager"><span>共 ' + total + ' 条</span>'
      + '<select class="select" style="height:26px;min-width:88px;font-size:12px">'
      + (sizes || [20, 50, 100]).map(s => '<option' + (s === size ? ' selected' : '') + '>' + s + ' 条/页</option>').join('')
      + '</select><button class="pg" data-p="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>&lsaquo;</button>';
    const list = [];
    for (let i = 1; i <= pages; i++) if (i <= 2 || i > pages - 2 || Math.abs(i - page) <= 1) list.push(i); else if (list[list.length - 1] !== '...') list.push('...');
    list.forEach(i => {
      h += i === '...' ? '<span>...</span>' : '<button class="pg' + (i === page ? ' on' : '') + '" data-p="' + i + '">' + i + '</button>';
    });
    h += '<button class="pg" data-p="' + (page + 1) + '"' + (page >= pages ? ' disabled' : '') + '>&rsaquo;</button></div>';
    const div = document.createElement('div');
    div.innerHTML = h;
    div.querySelectorAll('.pg[data-p]').forEach(b => {
      b.onclick = () => { const p = +b.dataset.p; if (p >= 1 && p <= pages && onGo) onGo(p); };
    });
    return div.firstElementChild;
  }

  function sevTag(sev) { const s = SEV[sev] || { text: sev, cls: 'tag-gray' }; return '<span class="tag ' + s.cls + '">' + s.text + '</span>'; }
  function statusTag(st) { const s = ALARM_STATUS[st] || { text: st, cls: 'tag-gray' }; return '<span class="tag ' + s.cls + '">' + s.text + '</span>'; }

  function lineChart(opt) {
    const w = opt.width || 640, h = opt.height || 180, pad = { l: 42, r: opt.dual ? 44 : 12, t: 14, b: 26 };
    const maxArr = opt.maxY
      ? opt.maxY.slice()
      : (opt.dual
        ? opt.series.map(s => Math.max.apply(null, s.data) * 1.2 || 1)
        : [Math.max.apply(null, opt.series.map(s => Math.max.apply(null, s.data))) * 1.15 || 1]);
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const step = opt.labels.length > 1 ? iw / (opt.labels.length - 1) : 0;
    const x = i => pad.l + step * i;
    const y = (v, si) => pad.t + ih - (v / (maxArr[si] || maxArr[0])) * ih;
    let g = '';
    for (let i = 0; i <= 4; i++) {
      const yy = pad.t + ih * i / 4;
      g += '<line x1="' + pad.l + '" y1="' + yy + '" x2="' + (w - pad.r) + '" y2="' + yy + '" stroke="#ebeef5" stroke-width="1"/>';
      g += '<text x="' + (pad.l - 8) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="10" fill="#909399">' + Math.round(maxArr[0] * (4 - i) / 4) + '</text>';
      if (opt.dual) g += '<text x="' + (w - pad.r + 8) + '" y="' + (yy + 4) + '" font-size="10" fill="' + (opt.series[1].color || '#909399') + '">' + Math.round(maxArr[1] * (4 - i) / 4) + '</text>';
    }
    opt.labels.forEach((l, i) => { g += '<text x="' + x(i) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="10" fill="#909399">' + esc(l) + '</text>'; });
    opt.series.forEach((s, si) => {
      const pts = s.data.map((v, i) => x(i) + ',' + y(v, si)).join(' ');
      g += '<polyline points="' + pts + '" fill="none" stroke="' + s.color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
      s.data.forEach((v, i) => { g += '<circle cx="' + x(i) + '" cy="' + y(v, si) + '" r="3" fill="#fff" stroke="' + s.color + '" stroke-width="2"/>'; });
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '">' + g + '</svg>';
  }

  function barChart(opt) {
    const w = opt.width || 640, h = opt.height || 200, pad = { l: opt.labelWidth || 96, r: 40, t: 10, b: 10 };
    const max = Math.max.apply(null, opt.items.map(i => i.value)) || 1;
    const ih = (h - pad.t - pad.b) / opt.items.length;
    let g = '';
    opt.items.forEach((it, i) => {
      const yy = pad.t + i * ih + 6;
      const bw = (it.value / max) * (w - pad.l - pad.r);
      g += '<text x="' + (pad.l - 10) + '" y="' + (yy + 11) + '" text-anchor="end" font-size="11" fill="#606266">' + esc(it.label) + '</text>';
      g += '<rect x="' + pad.l + '" y="' + yy + '" width="' + Math.max(2, bw) + '" height="12" rx="3" fill="' + (it.color || '#2159fc') + '"/>';
      g += '<text x="' + (pad.l + Math.max(2, bw) + 8) + '" y="' + (yy + 11) + '" font-size="11" fill="#303133">' + it.value + '</text>';
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '">' + g + '</svg>';
  }

  function donutChart(opt) {
    const size = opt.size || 160, r = size / 2 - 12, cx = size / 2, cy = size / 2;
    const total = opt.items.reduce((a, b) => a + b.value, 0) || 1;
    let start = -Math.PI / 2, g = '';
    opt.items.forEach(it => {
      const ang = (it.value / total) * Math.PI * 2;
      const x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
      const x2 = cx + r * Math.cos(start + ang), y2 = cy + r * Math.sin(start + ang);
      const large = ang > Math.PI ? 1 : 0;
      if (it.value > 0) g += '<path d="M' + cx + ' ' + cy + ' L' + x1 + ' ' + y1 + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2 + ' ' + y2 + ' Z" fill="' + it.color + '"/>';
      start += ang;
    });
    g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.58) + '" fill="#fff"/>';
    g += '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" font-size="16" font-weight="600" fill="#1f2329">' + total + '</text>';
    g += '<text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" font-size="10" fill="#909399">条</text>';
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '">' + g + '</svg>';
  }

  const moduleRoles = ['CCO', 'PCO', 'STA'];
  function moduleRoleSelect(values = [], emptyLabel = '全部') {
    return `<details class="module-role-select" data-module-roles>
      <summary class="select" aria-label="模块角色"></summary>
      <div class="module-role-options">${moduleRoles.map(role =>
        `<label><input type="checkbox" value="${role}" ${values.includes(role) ? 'checked' : ''}>${role}</label>`).join('')}</div>
      <span hidden data-empty-label>${esc(emptyLabel)}</span>
    </details>`;
  }
  function bindModuleRoleSelect(root, onChange) {
    const control = root.querySelector('[data-module-roles]');
    const summary = control.querySelector('summary');
    const boxes = [...control.querySelectorAll('input')];
    const values = () => boxes.filter(box => box.checked).map(box => box.value);
    const refresh = () => {
      const selected = values();
      summary.textContent = selected.length === moduleRoles.length ? '全部' :
        selected.join('、') || control.querySelector('[data-empty-label]').textContent;
    };
    control.onchange = event => { event.stopPropagation(); refresh(); onChange?.(values()); };
    control.ontoggle = () => {
      if (!control.open) return;
      const bottom = control.closest('.dialog-body')?.getBoundingClientRect().bottom ?? window.innerHeight;
      const options = control.querySelector('.module-role-options');
      const bounds = control.getBoundingClientRect();
      const queryActions = control.closest('form')?.querySelector('.patrol-picker-actions, .dn-query-actions');
      const clearBelow = Math.min(bottom, queryActions?.getBoundingClientRect().top ?? bottom) - bounds.bottom;
      control.classList.toggle('opens-up', clearBelow < options.offsetHeight + 4);
    };
    control.onfocusout = event => { if (!control.contains(event.relatedTarget)) control.open = false; };
    control.onkeydown = event => {
      if (event.key === 'Escape' && control.open) { event.stopPropagation(); control.open = false; summary.focus(); }
    };
    refresh();
    return { values, reset() { boxes.forEach(box => box.checked = box.defaultChecked); refresh(); } };
  }

  window.P = { esc, ico, renderShell, toast, openDialog, openDrawer, pager, sevTag, statusTag, lineChart, barChart, donutChart, moduleRoles, moduleRoleSelect, bindModuleRoleSelect, SEV, ALARM_STATUS, EVENT_TYPE, MENU };
})();
