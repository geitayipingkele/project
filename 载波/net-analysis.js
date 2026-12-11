/* SPLC 载波通信网络管理系统 —— 网络分析原型公共件
   台区选择器 / 结果追溯条 / 状态块 / 带悬停与图例的折线图；依赖 app.js 暴露的 window.P */
(function () {
  const esc = s => window.P.esc(s);

  /* 演示台区终端：名称长度与平台实测一致，用于验证长名称与重名场景 */
  const TERMS = [
    { id: 'T-01', name: '广东-广州-黄埔供电局-科城变电站-科城F25-省质量监督检验充电桩箱式配电站-省质量监督检验充电桩箱式配电站变压器-智能台区终端#001', code: '012500139970', org: '广州***电局', cco: '00:11:11:00:00:60', total: 253, pco: 12, sta: 240, online: 216, offline: 37 },
    { id: 'T-02', name: '广东-深圳-福田供电局-上步变电站-上步F12-福田保税区2号公变-福田保税区2号公变变压器-智能台区终端#014', code: '012500140215', org: '深圳***电局', cco: '00:11:22:00:00:41', total: 186, pco: 8, sta: 177, online: 171, offline: 15 },
    { id: 'T-03', name: '广东-佛山-南海供电局-桂城变电站-桂城F08-平洲工业园3号配电站-平洲工业园3号配电站变压器-智能台区终端#007', code: '012500141883', org: '佛山***电局', cco: '00:11:33:00:00:17', total: 142, pco: 6, sta: 135, online: 139, offline: 3 },
    { id: 'T-04', name: '广东-东莞-长安供电局-长安变电站-长安F21-乌沙社区1号公变-乌沙社区1号公变变压器-智能台区终端#021', code: '012500143006', org: '东莞***电局', cco: '00:11:44:00:00:88', total: 98, pco: 4, sta: 93, online: 82, offline: 16 },
    { id: 'T-05', name: '广东-珠海-香洲供电局-吉大变电站-吉大F05-情侣路2号箱变-情侣路2号箱变变压器-智能台区终端#003', code: '012500144512', org: '珠海***电局', cco: '00:11:55:00:00:23', total: 64, pco: 3, sta: 60, online: 62, offline: 2 }
  ];

  /* 演示色板：正式等级名称与颜色以模型配置为准 */
  const LEVEL = {
    '优': { cls: 'tag-eliminate', color: '#52c41a' },
    '良': { cls: 'tag-blue', color: '#2159fc' },
    '中': { cls: 'tag-major', color: '#fa8c16' },
    '差': { cls: 'tag-critical', color: '#f5222d' }
  };

  const ST = {
    '已配置': 'tag-eliminate',
    '部分配置': 'tag-major',
    '待配置': 'tag-gray',
    '待确认': 'tag-minor'
  };

  const byId = id => TERMS.find(t => t.id === id) || null;

  function levelTag(name) {
    const l = LEVEL[name] || { cls: 'tag-gray' };
    return '<span class="tag ' + l.cls + '">' + esc(name) + '</span>';
  }

  function statusTag(name) {
    return '<span class="tag ' + (ST[name] || 'tag-gray') + '">' + esc(name) + '</span>';
  }

  function demoTag() { return ''; }

  /* 台区终端字段：未选 / 已选两态，已选时展示名称、物联标识码与所属单位 */
  function termField(t) {
    return '<div class="na-term">'
      + '<div class="na-term-row">'
      + '<span class="na-term-label">台区终端</span>'
      + (t
        ? '<span class="na-term-name" title="' + esc(t.name) + '">' + esc(t.name) + '</span>'
          + '<button class="btn btn-sm" data-na-pick>更换</button>'
        : '<span class="na-term-empty">未选择台区</span>'
          + '<button class="btn btn-sm" data-na-pick>选择台区</button>')
      + '</div>'
      + (t ? '<div class="na-term-sub">物联标识码 <span class="mono">' + t.code + '</span> · ' + esc(t.org) + '</div>' : '')
      + '</div>';
  }

  /* 台区选择器弹窗 */
  function pickTerm(cb, cur) {
    let chosen = cur || TERMS[0].id;
    const wrap = window.P.openDialog({
      title: '选择台区终端',
      width: 780,
      footer: '<button class="btn" data-close>取消</button><button class="btn btn-primary" data-ok>确定</button>',
      onOk: () => { cb(byId(chosen)); },
      body: '<div class="toolbar" style="margin-bottom:10px">'
        + '<input class="input" id="naSearch" placeholder="输入台区终端名称或物联标识码" style="flex:1 1 340px;min-width:0">'
        + '<span class="hint">共 ' + TERMS.length + ' 个台区终端</span>'
        + '</div>'
        + '<div class="table-wrap" style="max-height:340px">'
        + '<table class="tb tb-fixed"><thead><tr>'
        + '<th style="width:44px"></th><th>台区终端名称</th>'
        + '<th style="width:132px">物联标识码</th><th style="width:112px">所属单位</th>'
        + '</tr></thead><tbody id="naTBody"></tbody></table></div>'
        + '<div class="hint mt8">名称过长时以省略号显示，悬停可查看全称；同一单位下重名台区以物联标识码区分。</div>'
    });

    const body = wrap.querySelector('#naTBody');
    function rows(kw) {
      const list = TERMS.filter(t => !kw || t.name.indexOf(kw) > -1 || t.code.indexOf(kw) > -1);
      body.innerHTML = list.length ? list.map(t =>
        '<tr data-id="' + t.id + '" style="cursor:pointer">'
        + '<td><input type="radio" name="naTerm" value="' + t.id + '"' + (t.id === chosen ? ' checked' : '') + '></td>'
        + '<td><div class="ellip" title="' + esc(t.name) + '">' + esc(t.name) + '</div></td>'
        + '<td class="mono">' + t.code + '</td><td>' + esc(t.org) + '</td></tr>').join('')
        : '<tr><td colspan="4" class="empty">没有匹配的台区终端</td></tr>';
      body.querySelectorAll('tr[data-id]').forEach(tr => {
        tr.onclick = () => {
          chosen = tr.dataset.id;
          body.querySelectorAll('input[name=naTerm]').forEach(r => { r.checked = r.value === chosen; });
        };
      });
      body.querySelectorAll('input[name=naTerm]').forEach(r => {
        r.onchange = () => { chosen = r.value; };
      });
    }
    rows('');
    wrap.querySelector('#naSearch').oninput = e => rows(e.target.value.trim());
  }

  function bindPick(root, onPick) {
    root.querySelectorAll('[data-na-pick]').forEach(b => {
      b.onclick = () => pickTerm(t => onPick(t));
    });
  }

  /* 结果追溯条：台区 / 模型 / 数据范围 / 结果时间 */
  function trace(items) {
    return '<div class="na-trace">' + items.map((i, k) =>
      (k ? '<span class="na-trace-sep">·</span>' : '')
      + '<span class="na-trace-i"><i>' + esc(i.k) + '</i>' + esc(i.v) + '</span>').join('') + '</div>';
  }

  function stateBlock(o) {
    return '<div class="na-state">'
      + '<div class="na-state-ico">' + (o.icon || '&#9671;') + '</div>'
      + '<div class="na-state-t">' + esc(o.title) + '</div>'
      + (o.desc ? '<div class="na-state-d">' + o.desc + '</div>' : '')
      + (o.list ? '<ul class="na-state-l">' + o.list.map(i => '<li>' + i + '</li>').join('') + '</ul>' : '')
      + (o.action ? '<div class="na-state-act">' + o.action + '</div>' : '')
      + '</div>';
  }

  function loadingBlock(text) {
    return '<div class="na-loading"><span class="na-spin"></span>' + esc(text || '正在按所选模型计算，请稍候') + '</div>';
  }

  /* 折线图：支持多曲线、悬停十字准线与浮层、图例点击显隐 */
  function chart(host, opt) {
    const W = 760, H = opt.height || 220;
    const pad = { l: 54, r: 18, t: 14, b: 30 };
    const labels = opt.labels;
    const series = opt.series.map(s => ({ name: s.name, color: s.color, data: s.data, on: true, unit: s.unit || opt.unit || '' }));

    host.classList.add('na-chart');
    host.innerHTML = '<div class="na-legend"></div><div class="na-body"></div><div class="na-tip"></div>';
    const legend = host.querySelector('.na-legend');
    const body = host.querySelector('.na-body');
    const tip = host.querySelector('.na-tip');

    function draw() {
      const vis = series.filter(s => s.on);
      if (legend) {
        legend.innerHTML = series.length > 1 ? series.map((s, i) =>
          '<span class="na-lg' + (s.on ? '' : ' off') + '" data-i="' + i + '"><i style="background:' + s.color + '"></i>' + esc(s.name) + '</span>').join('')
          : '<span class="na-lg" style="cursor:default"><i style="background:' + series[0].color + '"></i>' + esc(series[0].name) + '</span>';
        legend.querySelectorAll('.na-lg[data-i]').forEach(el => {
          el.onclick = () => {
            const i = +el.dataset.i;
            if (series[i].on && series.filter(s => s.on).length === 1) return;
            series[i].on = !series[i].on;
            draw();
          };
        });
      }

      const all = vis.length ? vis : series;
      let max = opt.max;
      let min = opt.min;
      if (max == null) max = Math.ceil(Math.max.apply(null, all.map(s => Math.max.apply(null, s.data))) * 1.08);
      if (min == null) min = Math.floor(Math.min.apply(null, all.map(s => Math.min.apply(null, s.data))) * 0.92);
      if (max === min) max = min + 1;

      const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
      const step = labels.length > 1 ? iw / (labels.length - 1) : 0;
      const X = i => pad.l + step * i;
      const Y = v => pad.t + ih - (v - min) / (max - min) * ih;

      let g = '';
      for (let i = 0; i <= 4; i++) {
        const yy = pad.t + ih * i / 4;
        const v = max - (max - min) * i / 4;
        g += '<line x1="' + pad.l + '" y1="' + yy + '" x2="' + (W - pad.r) + '" y2="' + yy + '" stroke="#ebeef5" stroke-width="1"/>';
        g += '<text x="' + (pad.l - 8) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="10" fill="#909399">' + (Math.abs(v) >= 100 ? Math.round(v) : v.toFixed(1)) + '</text>';
      }
      const skip = labels.length > 12 ? Math.ceil(labels.length / 12) : 1;
      labels.forEach((l, i) => {
        if (i % skip) return;
        g += '<text x="' + X(i) + '" y="' + (H - 9) + '" text-anchor="middle" font-size="10" fill="#909399">' + esc(l) + '</text>';
      });

      if (opt.area && vis.length) {
        const s = vis[0];
        const pts = s.data.map((v, i) => X(i) + ',' + Y(v)).join(' ');
        g += '<polygon points="' + X(0) + ',' + (pad.t + ih) + ' ' + pts + ' ' + X(labels.length - 1) + ',' + (pad.t + ih) + '" fill="' + s.color + '" opacity=".06"/>';
      }

      vis.forEach(s => {
        g += '<polyline points="' + s.data.map((v, i) => X(i) + ',' + Y(v)).join(' ') + '" fill="none" stroke="' + s.color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
        s.data.forEach((v, i) => {
          g += '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="3" fill="#fff" stroke="' + s.color + '" stroke-width="2"/>';
        });
      });
      g += '<line class="na-cross" x1="0" y1="' + pad.t + '" x2="0" y2="' + (pad.t + ih) + '" stroke="#c7d6fd" stroke-width="1" stroke-dasharray="3 3" style="display:none"/>';
      g += '<g class="na-hl" style="display:none"></g>';

      body.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '">' + g + '</svg>';
      bindHover();
    }

    function bindHover() {
      const svg = body.querySelector('svg');
      const cross = body.querySelector('.na-cross');
      const hl = body.querySelector('.na-hl');
      const vis = series.filter(s => s.on);
      const all = vis.length ? vis : series;
      let max = opt.max, min = opt.min;
      if (max == null) max = Math.ceil(Math.max.apply(null, all.map(s => Math.max.apply(null, s.data))) * 1.08);
      if (min == null) min = Math.floor(Math.min.apply(null, all.map(s => Math.min.apply(null, s.data))) * 0.92);
      if (max === min) max = min + 1;
      const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
      const step = labels.length > 1 ? iw / (labels.length - 1) : 0;

      svg.addEventListener('mousemove', e => {
        const r = svg.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width * W;
        let idx = Math.round((px - pad.l) / (step || 1));
        idx = Math.max(0, Math.min(labels.length - 1, idx));
        const cx = pad.l + step * idx;
        cross.setAttribute('x1', cx);
        cross.setAttribute('x2', cx);
        cross.style.display = '';
        hl.innerHTML = all.map(s => {
          const y = pad.t + ih - (s.data[idx] - min) / (max - min) * ih;
          return '<circle cx="' + cx + '" cy="' + y + '" r="4" fill="#fff" stroke="' + s.color + '" stroke-width="2"/>';
        }).join('');
        hl.style.display = '';
        tip.innerHTML = '<div class="h">' + esc(labels[idx]) + '</div>'
          + all.map(s => '<div class="r"><i style="background:' + s.color + '"></i>' + esc(s.name) + ' <b>' + s.data[idx] + '</b>' + esc(s.unit) + '</div>').join('');
        tip.style.display = 'block';
        const hostRect = host.getBoundingClientRect();
        const left = (cx / W) * r.width + (r.left - hostRect.left);
        const top = (e.clientY - hostRect.top) - 12;
        tip.style.left = Math.max(0, Math.min(hostRect.width - tip.offsetWidth, left + 12)) + 'px';
        tip.style.top = Math.max(0, top - tip.offsetHeight) + 'px';
      });
      svg.addEventListener('mouseleave', () => {
        cross.style.display = 'none';
        hl.style.display = 'none';
        tip.style.display = 'none';
      });
    }

    draw();
  }

  /* 拓扑关系图：按层级分行布局，父子连线，角色着色，异常节点红色描边 */
  function topo(host, opt) {
    const W = opt.width || 720, H = opt.height || 250;
    const nodes = opt.nodes.map(n => Object.assign({}, n));
    const kids = {};
    nodes.forEach(n => { if (n.parent) (kids[n.parent] = kids[n.parent] || []).push(n); });

    let leaf = 0;
    (function assign(list) {
      list.forEach(n => {
        const ch = kids[n.id] || [];
        if (!ch.length) { n._x = leaf++; }
        else { assign(ch); n._x = (ch[0]._x + ch[ch.length - 1]._x) / 2; }
      });
    })(nodes.filter(n => !n.parent));

    const leaves = Math.max(leaf, 1);
    const pad = { l: 10, r: 10, t: 12, b: 12 };
    const slot = (W - pad.l - pad.r) / leaves;
    const levels = Math.max.apply(null, nodes.map(n => n.level)) + 1;
    const rowH = (H - pad.t - pad.b) / levels;
    const NW = Math.max(86, Math.min(152, slot - 12)), NH = 44;
    const X = n => pad.l + (n._x + 0.5) * slot;
    const Y = n => pad.t + n.level * rowH + rowH / 2;

    const COLOR = {
      CCO: { fill: '#e8f0ff', stroke: '#2159fc', text: '#1d39c4' },
      PCO: { fill: '#f2f6ff', stroke: '#8fb0fd', text: '#2159fc' },
      STA: { fill: '#fafbfe', stroke: '#dcdfe6', text: '#515a6e' }
    };

    let g = '';
    nodes.forEach(n => {
      if (!n.parent) return;
      const p = nodes.filter(x => x.id === n.parent)[0];
      if (!p) return;
      g += '<line x1="' + X(p) + '" y1="' + (Y(p) + NH / 2) + '" x2="' + X(n) + '" y2="' + (Y(n) - NH / 2) + '" stroke="#dbe4fb" stroke-width="1.5"/>';
    });
    nodes.forEach(n => {
      const c = COLOR[n.role] || COLOR.STA;
      const bad = n.st === '异常';
      const x = X(n) - NW / 2, y = Y(n) - NH / 2;
      const label = n.id.length > 15 ? n.id.slice(0, 13) + '…' : n.id;
      g += '<g class="na-node" data-id="' + esc(n.id) + '" style="cursor:pointer">'
        + '<rect x="' + x + '" y="' + y + '" width="' + NW + '" height="' + NH + '" rx="6" fill="' + (bad ? '#fff1f0' : c.fill) + '" stroke="' + (bad ? '#f56c6c' : c.stroke) + '" stroke-width="1.2"/>'
        + '<text x="' + (x + 9) + '" y="' + (y + 16) + '" font-size="9" fill="' + (bad ? '#cf1322' : c.text) + '">' + n.role + ' · ' + (n.level + 1) + ' 级</text>'
        + '<text x="' + (x + 9) + '" y="' + (y + 32) + '" font-size="9.5" font-family="ui-monospace,Consolas,monospace" fill="' + (bad ? '#cf1322' : '#303133') + '">' + esc(label) + '</text>'
        + (bad ? '<circle cx="' + (x + NW - 9) + '" cy="' + (y + 9) + '" r="3" fill="#f56c6c"/>' : '')
        + '</g>';
    });

    host.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '">' + g + '</svg>';
    host.querySelectorAll('.na-node').forEach(el => {
      el.onclick = () => { if (opt.onNode) opt.onNode(el.dataset.id); };
    });
  }

  window.NA = {
    TERMS, LEVEL, byId, levelTag, statusTag, demoTag,
    termField, pickTerm, bindPick, trace, stateBlock, loadingBlock, chart, topo
  };
})();
