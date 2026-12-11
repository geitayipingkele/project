/* 检测管理公共页面。 */
(function () {
  const tabs={rules:'规则配置',tasks:'任务配置',records:'执行记录'};
  const params=new URLSearchParams(location.search);
  const content=P.renderShell({top:'alarm',sub:'检测管理',tabs:[{label:'首页'},{label:'检测管理',on:true}]});
  const runId=params.get('run');
  const taskId=params.get('task')||'';
  let view=runId||taskId||params.get('view')==='results'?'records':Object.hasOwn(tabs,params.get('view'))?params.get('view'):'rules';
  let filters={type:Object.hasOwn(PM.types,params.get('type'))?params.get('type'):'',rule:'',task:taskId,status:'',keyword:'',date:''};
  let page=1;
  let executionDialog;
  const pageSize=12;
  const esc=value=>FP.esc(value==null||value===''?'—':value);
  const attr=FP.esc;
  const act=(label,action,id)=>`<button type="button" class="btn-text" data-action="${action}" data-id="${attr(id)}">${label}</button>`;
  const alarmLink=id=>id&&id!=='—'?`<a class="patrol-link" href="alarm-monitor.html?alarmId=${encodeURIComponent(id)}">${esc(id)}</a>`:'—';
  const typeOptions=[['offline',PM.types.offline],['quality',PM.types.quality]];
  const states=['执行中','成功','部分成功','失败','跳过'];
  const metricFields={good:'优档阈值',fair:'良档阈值',mid:'中档阈值',weight:'权重（%）'};
  const thresholdSymbol=metric=>metric.direction==='low'?'≤':'≥';
  const field=(label,id,html,classes='')=>`<div class="field ${classes}"><label for="${id}">${label}</label>${html}</div>`;
  function select(id,options,value,emptyLabel='',extra='') {
    const rows=emptyLabel?[['',emptyLabel],...options]:options;
    return `<select class="select" id="${id}" name="${id}" ${extra}>${rows.map(([key,label])=>
      `<option value="${attr(key)}" ${key===value?'selected':''}>${esc(label)}</option>`).join('')}</select>`;
  }
  function input(id,value='',type='text',extra='') {
    return `<input class="input" name="${id}" id="${id}" value="${attr(value)}" type="${type}" ${extra}>`;
  }
  const optionNames=names=>names.map(name=>[name,name]);
  const filteredRules=()=>PM.state.rules.filter(rule=>!filters.type||rule.type===filters.type);
  const filteredTasks=()=>PM.state.tasks.filter(task=>!filters.type||task.type===filters.type);
  const ruleOptions=rules=>rules.map(rule=>[rule.id,rule.name+' · '+rule.id]);
  const status=(enabled)=>FP.statusTag(enabled?'启用':'停用');
  const getTime=value=>value==null?'—':PM.time(value);
  const section=(name,body)=>`<section class="patrol-section"><div class="sect-title">${name}</div>${body}</section>`;
  const details=pairs=>`<dl>${pairs.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
  const summary=pairs=>`<div class="patrol-meta">${details(pairs)}</div>`;
  const nowrap=value=>`<span class="patrol-nowrap">${esc(value)}</span>`;
  const statusText=(value,reason)=>value+(reason&&reason!=='—'?'（'+reason+'）':'');
  function runStatus(run) {
    return `<span class="patrol-status">${FP.statusTag(run.status)}${run.error&&run.error!=='—'?`<span>（${esc(run.error)}）</span>`:''}</span>`;
  }

  function table(headings,rows,empty='暂无符合条件的记录',paged=true,pageNumber=page,limit=pageSize) {
    const total=Math.max(1,Math.ceil(rows.length/limit));
    const current=Math.max(1,Math.min(pageNumber,total));
    const visible=paged?rows.slice((current-1)*limit,current*limit):rows;
    return `<div class="table-wrap"><table class="tb"><thead><tr>${headings.map(title=>`<th scope="col">${title}</th>`).join('')}</tr></thead>
      <tbody>${visible.length?visible.map(cells=>`<tr>${cells.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join(''):
        `<tr><td class="empty" colspan="${headings.length}">${empty}</td></tr>`}</tbody></table></div>
      ${paged&&total>1?`<div class="pager"><span>共 ${rows.length} 条</span>
        <button type="button" class="btn btn-sm" data-action="page" data-id="${current-1}" ${current<=1?'disabled':''}>上一页</button>
        <span>${current} / ${total}</span><button type="button" class="btn btn-sm" data-action="page" data-id="${current+1}" ${current>=total?'disabled':''}>下一页</button></div>`:''}`;
  }

  function toolbar() {
    const isConfig=view==='rules'||view==='tasks';
    const items=[field('检测类型','type',select('type',typeOptions,filters.type,'全部'))];
    if(isConfig) items.push(field(view==='rules'?'规则名称':'任务名称','keyword',input('keyword',filters.keyword)));
    if(view!=='rules') items.push(field('检测规则','rule',select('rule',ruleOptions(filteredRules()),filters.rule,'全部')));
    if(!isConfig) {
      items.push(field('检测任务','task',select('task',filteredTasks().map(task=>[task.id,task.name]),filters.task,'全部')));
      items.push(field('执行日期','date',input('date',filters.date,'date')));
    }
    items.push(field(isConfig?'启用状态':'执行状态','status',
      select('status',optionNames(isConfig?['启用','停用']:states),filters.status,'全部')));
    return `<form class="toolbar patrol-toolbar" id="patrolFilters" data-view="${view}">${items.join('')}
      <div class="patrol-filter-actions"><button class="btn btn-primary" type="submit">查询</button>
      <button class="btn" type="button" data-action="reset">重置</button></div>
      ${isConfig?`<button class="btn btn-primary push" type="button" data-action="${view==='rules'?'addRule':'addTask'}">${view==='rules'?'新增规则':'新增任务'}</button>`:''}
    </form>`;
  }
  function render() {
    const bodies={rules:renderRules,tasks:renderTasks,records:renderRecords};
    content.innerHTML=`<div class="panel">
      <div class="patrol-tabs" role="tablist" aria-label="检测管理">${Object.entries(tabs).map(([key,label])=>
        `<button class="btn" type="button" role="tab" aria-selected="${key===view}" data-action="tab" data-id="${key}">${label}</button>`
      ).join('')}</div>
      ${toolbar()}${bodies[view]()}
    </div>`;
    const form=content.querySelector('#patrolFilters');
    form.onsubmit=event=>{
      event.preventDefault();
      readFilters(form);
      page=1;
      render();
    };
    form.elements.type.onchange=()=>{
      readFilters(form);
      if(PM.getRule(filters.rule)?.type!==filters.type&&filters.type) filters.rule='';
      if(PM.getTask(filters.task)?.type!==filters.type&&filters.type) filters.task='';
      page=1;
      render();
    };
  }
  function readFilters(form) {
    for(const [key,value] of new FormData(form)) filters[key]=value.trim();
  }
  function jump(tab,scope={}) {
    view=tab;
    filters={type:'',rule:'',task:'',status:'',keyword:'',date:'',...scope};
    page=1;
    render();
  }
  function matchConfig(item) {
    return (!filters.keyword||item.name.toLowerCase().includes(filters.keyword.toLowerCase()))&&
      (!filters.status||(item.enabled?'启用':'停用')===filters.status);
  }

  function renderRules() {
    const rows=filteredRules().filter(matchConfig).map(rule=>[
      esc(rule.id),esc(rule.name),esc(PM.types[rule.type]),
      `<div class="patrol-long-text">${esc(PM.thresholdText(rule))}</div>`,esc(PM.span(rule)),
      status(rule.enabled),act(String(PM.state.tasks.filter(task=>task.ruleId===rule.id).length),'ruleTasks',rule.id),
      esc(rule.updated),`<span class="patrol-row-actions">${act('查看','ruleDetail',rule.id)} ${act('编辑','editRule',rule.id)}
        ${act(rule.enabled?'停用':'启用','toggleRule',rule.id)}</span>`
    ]);
    return table(['规则编号','规则名称','检测类型','规则参数','执行计划','状态','关联任务数','更新时间','操作'],rows,'暂无规则');
  }
  function scopeName({scope,type}) {
    if(scope.mode==='assets') return '指定模块';
    const labels=Object.values(scope.criteria).filter(Boolean);
    if(scope.roles&&scope.roles.length!==PM.roles.length) labels.unshift(scope.roles.join('、')||'未选模块角色');
    return labels.join(' · ')||(type==='quality'?'全部 STA':'全部设备');
  }
  function renderTasks() {
    const rows=filteredTasks().filter(task=>matchConfig(task)&&(!filters.rule||task.ruleId===filters.rule)).map(task=>{
      const rule=PM.getRule(task.ruleId);
      return [
        esc(task.id),esc(task.name),esc(PM.types[task.type]),act(rule.name,'ruleDetail',rule.id),
        esc(scopeName(task)),PM.resolveScope(rule,task.scope).length,esc(PM.span(rule)),
        task.enabled&&!rule.enabled?FP.statusTag('规则停用'):status(task.enabled),esc(getTime(task.nextAt)),
        `<span class="patrol-row-actions">${act('编辑','editTask',task.id)}
        ${act(task.enabled?'停用':'启用','toggleTask',task.id)}
        ${task.enabled&&rule.enabled?act('立即执行','runTask',task.id):''}
        ${act('查看记录','taskRuns',task.id)}</span>`
      ];
    });
    return table(['任务编号','任务名称','检测类型','引用规则','检测范围','目标数','执行计划','状态','下次计划','操作'],rows,'暂无任务');
  }
  function runs() {
    return PM.state.runs.filter(run=>
      (!filters.type||run.type===filters.type)&&(!filters.rule||run.ruleId===filters.rule)&&
      (!filters.task||run.taskId===filters.task)&&(!filters.status||run.status===filters.status)&&
      (!filters.date||(run.plan||run.start||'').startsWith(filters.date))
    ).sort((a,b)=>(b.start||b.plan||'').localeCompare(a.start||a.plan||''));
  }
  function renderRecords() {
    return table(['执行编号','任务','规则','执行方式','计划时间','开始时间','结束时间','目标数','完成数','执行状态','操作'],runs().map(run=>[
      nowrap(run.id),esc(run.taskName),esc(run.ruleName),nowrap(run.trigger),nowrap(run.plan),nowrap(run.start),nowrap(run.end),run.target,run.completed,
      runStatus(run),act('查看结果','runResult',run.id)
    ]),'暂无执行记录');
  }
  const resultHeadings={
    offline:['设备','节点','角色','离线起点','持续时长','达到阈值','判定结果','关联告警'],
    quality:['检测节点','上级节点','综合分／等级','采样状态','劣化判断','关联告警','操作']
  };
  const isFirstAssessment=comparison=>comparison?.basis==='首次有效周期检测';
  function resultCells(run,result,index) {
    if(run.type==='offline') return [esc(result.device),nowrap(result.node),esc(result.role),nowrap(result.since),nowrap(result.duration),
      esc(result.reached),esc(result.result),alarmLink(result.alarm)];
    const peer=result.parent||(!Object.hasOwn(result,'parent')&&result.path===result.cco+' → '+result.sta?result.cco:null);
    const verdict=isFirstAssessment(result.comparison)?'初次检测，无劣化判断':result.comparison?.verdict;
    return [nowrap(result.sta),nowrap(peer),
      result.score==null?'—':`<span class="patrol-nowrap">${esc(result.score)} / ${FP.gradeTag(result.grade)}</span>`,
      FP.statusTag(result.status),esc(verdict),alarmLink(result.alarm),act('查看明细','report',run.id+'|'+index)];
  }

  function openPatrolDialog(config) {
    const overlay=P.openDialog(config);
    overlay.classList.add('patrol-dialog');
    const panel=overlay.querySelector('.dialog');
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-modal','true');
    panel.setAttribute('aria-label',config.title);
    return overlay;
  }
  function openReadOnlyDialog(title,body,width) {
    const overlay=openPatrolDialog({title,body,width,footer:'<button class="btn" data-close>关闭</button>'});
    overlay.querySelector('[data-close]').focus();
    return overlay;
  }

  function showExecutionResult(run) {
    if(!run) return;
    const overlay=openReadOnlyDialog('执行结果 · '+run.id,'<div class="patrol-results" data-result-content></div>',1080);
    const target=overlay.querySelector('[data-result-content]');
    let resultPage=1;
    const paint=()=>{
      const overview=[['检测任务',run.taskName],['使用规则',run.ruleName],['执行状态',statusText(run.status,run.error)],
        [run.start?'开始时间':'计划时间',run.start||run.plan]];
      if(run.type==='offline') overview.push(['检测阈值',PM.thresholdText(run.ruleSnapshot)]);
      target.innerHTML=summary(overview)+
        '<div class="mt12">'+table(resultHeadings[run.type],run.results.map((result,index)=>resultCells(run,result,index)),
          run.status==='执行中'?'执行中':'本轮暂无检测结果',true,resultPage)+'</div>';
    };
    target.addEventListener('click',event=>{
      const control=event.target.closest('button[data-action]');
      if(!control||control.disabled) return;
      if(control.dataset.action==='page') {resultPage=Number(control.dataset.id);paint();}
      if(control.dataset.action==='report') actions.report(control.dataset.id);
    });
    executionDialog={overlay,paint};
    paint();
  }

  function quantity(id,value,unitId,units,unit,unitLabel,prefix='') {
    return `<div class="patrol-quantity">${prefix?`<span class="patrol-prefix" aria-hidden="true">${prefix}</span>`:''}
      ${input(id,value,'number','min="1" step="1"')}${select(unitId,optionNames(units),unit,'',`aria-label="${unitLabel}"`)}</div>`;
  }
  function ruleFields(type,record) {
    if(type==='offline') {
      const cfg=record?.params||{threshold:24,unit:'小时'};
      return `<div class="patrol-grid">${field('离线时长阈值','threshold',quantity('threshold',cfg.threshold,
        'thresholdUnit',['小时','天'],cfg.unit,'离线时长单位'))}</div>`;
    }
    const metrics=record?.params||FP.defaults.rules.quality;
    const rows=Object.entries(metrics).map(([key,metric])=>[
      esc(metric.label),esc(metric.unit),...Object.entries(metricFields).map(([fieldName,label])=>
        `<span class="patrol-metric-caption" aria-hidden="true">${label}</span><div class="patrol-metric-control">
        ${fieldName==='weight'?'':`<span aria-hidden="true">${thresholdSymbol(metric)}</span>`}<input class="input patrol-metric" type="number"
          step="any" name="${key}-${fieldName}" aria-label="${metric.label}${label}" value="${metric[fieldName]}"></div>`)
    ]);
    return `<div class="patrol-metrics">${table(['指标','单位',...Object.values(metricFields)],rows,'',false)}</div>`;
  }
  function editRule(id) {
    const record=PM.getRule(id);
    const selected=record?.type||filters.type||'offline';
    const body=`<form id="ruleEditor">${section('基本信息',`<div class="patrol-grid">
      ${field('规则名称','ruleName',input('ruleName',record?.name||''))}
      ${field('检测类型','ruleType',select('ruleType',typeOptions,selected))}</div>`)}
    ${section('执行配置',`<div class="patrol-grid">
      ${field('执行方式','runMode',select('runMode',[['manual','手动执行'],['periodic','周期执行']],record?.mode||'manual'))}
      ${field('执行周期','period',quantity('period',record?.interval||1,'periodUnit',Object.keys(PM.unitMs),record?.unit||'小时','周期单位','每'))}
      </div>`)}
    ${section('规则参数',`<div id="ruleParameters">${ruleFields(selected,record)}</div>`)}</form>`;
    const dialog=openPatrolDialog({title:record?'编辑规则':'新增规则',width:720,body,
      onOk:wrapper=>saveRule(wrapper.querySelector('form'),record)});
    const form=dialog.querySelector('form');
    if(record) form.elements.ruleType.disabled=true;
    form.elements.ruleType.onchange=()=>{form.querySelector('#ruleParameters').innerHTML=ruleFields(form.elements.ruleType.value);};
    const showPeriod=()=>{form.elements.period.closest('.field').hidden=form.elements.runMode.value!=='periodic';};
    form.elements.runMode.onchange=showPeriod;
    showPeriod();
  }
  function readRuleParams(form,type) {
    if(type==='offline') {
      const threshold=form.elements.threshold.valueAsNumber;
      if(!Number.isSafeInteger(threshold)||threshold<=0) throw Error('离线时长阈值要填大于 0 的整数');
      return {threshold,unit:form.elements.thresholdUnit.value};
    }
    const metrics=PM.clone(FP.defaults.rules.quality);
    for(const [key,metric] of Object.entries(metrics)) {
      for(const part of ['good','fair','mid','weight']) metric[part]=form.elements[key+'-'+part].valueAsNumber;
      const {good,fair,mid,weight}=metric;
      if(![good,fair,mid,weight].every(Number.isFinite)) throw Error('请填写'+metric.label+'的阈值和权重');
      if(metric.direction==='low'?!(good<fair&&fair<mid):!(good>fair&&fair>mid)) throw Error(metric.label+'的阈值须按优、良、中'+(metric.direction==='low'?'递增':'递减'));
      if(weight<=0||weight>100) throw Error(metric.label+'的权重须大于 0，且不超过 100%');
      if(key==='success'&&[good,fair,mid].some(value=>value<0||value>100)) throw Error('通信成功率阈值须在 0% 至 100% 之间');
      if(key==='delay'&&good<0) throw Error('平均时延阈值不能小于 0');
    }
    if(Math.abs(Object.values(metrics).reduce((total,metric)=>total+metric.weight,0)-100)>1e-8) throw Error('四项指标权重之和须为 100%');
    return metrics;
  }
  function saveRule(form,record) {
    try {
      const name=form.elements.ruleName.value.trim();
      const type=form.elements.ruleType.value;
      const mode=form.elements.runMode.value;
      const interval=mode==='periodic'?form.elements.period.valueAsNumber:null;
      const unit=form.elements.periodUnit.value;
      if(!name) throw Error('请填写规则名称');
      if(mode==='periodic'&&(!Number.isSafeInteger(interval)||interval<=0||
        !Number.isFinite(new Date(Date.now()+interval*PM.unitMs[unit]).getTime()))) throw Error('请输入有效的执行周期');
      const rule={id:record?.id||PM.nextId('PR'),name,type,mode,interval,unit,
        enabled:record?.enabled??true,params:readRuleParams(form,type),updated:PM.time(Date.now())};
      if(record) {
        const cadenceChanged=['mode','interval','unit'].some(key=>record[key]!==rule[key]);
        Object.assign(record,rule);
        if(cadenceChanged) PM.rescheduleRule(record);
      } else PM.state.rules.push(rule);
      FP.save();
      render();
      P.toast('规则已保存');
    } catch(error) {P.toast(error.message,'warn');return false;}
  }

  const scopeKeys={unit:'所属单位',area:'所属台区',model:'终端型号',vendor:'模块厂商'};
  const moduleHeadings=['模块标识','设备名称','模块角色','所属单位','所属台区','终端型号'];
  const moduleCells=asset=>[nowrap(asset.id),esc(asset.device),esc(asset.role),esc(asset.unit),esc(asset.area),esc(asset.model)];
  const assetOptions=(assets,key)=>optionNames([...new Set(assets.map(asset=>asset[key]))]);

  function selectModules(rule,ids,onSelect) {
    const catalog=PM.resolveScope(rule,{mode:'conditions',criteria:{}});
    const selected=new Set(ids);
    const filterField=(key,label)=>field(label,'pick-'+key,select('pick-'+key,assetOptions(catalog,key),'','全部'));
    const overlay=openPatrolDialog({title:'选择模块',width:1060,onOk:()=>onSelect([...selected]),body:`
      <div class="patrol-tabs patrol-picker-tabs" role="tablist" aria-label="模块选择">
        <button class="btn" type="button" role="tab" aria-selected="true" data-module-tab="query">查询结果</button>
        <button class="btn" type="button" role="tab" aria-selected="false" data-module-tab="selected">已选</button>
      </div>
      <form class="patrol-picker-form" id="moduleQuery">
        <div class="patrol-conditions">
          ${filterField('unit','所属单位')}${filterField('area','所属台区')}
          ${field('设备名称','pick-device',input('pick-device'))}${field('模块标识或 MAC 地址','pick-code',input('pick-code'))}
        </div>
        <div class="patrol-conditions mt12" data-extra-filters hidden>
          ${rule.type==='offline'?filterField('role','模块角色'):''}${filterField('model','终端型号')}${filterField('vendor','模块厂商')}
        </div>
        <div class="patrol-picker-actions">
          <button class="btn btn-primary" type="submit">查询</button><button class="btn" type="reset">重置</button>
          <button class="btn-text" type="button" data-extra-toggle aria-expanded="false">更多条件</button>
        </div>
      </form>
      <div class="patrol-picker-list" data-module-list></div>`});
    const form=overlay.querySelector('form');
    const list=overlay.querySelector('[data-module-list]');
    const limit=4;
    let tab='query',modulePage=1,applied={};
    const contains=(value,query)=>!query||value.toLowerCase().includes(query.toLowerCase());

    function syncPageSelection() {
      const boxes=[...list.querySelectorAll('[data-pick]')];
      const count=boxes.filter(box=>box.checked).length;
      const all=list.querySelector('[data-pick-page]');
      if(!all) return;
      all.checked=count>0&&count===boxes.length;
      all.indeterminate=count>0&&count<boxes.length;
    }

    function paint() {
      const byQuery=tab==='query';
      const modules=byQuery?catalog.filter(asset=>Object.entries(applied).every(([key,value])=>{
        if(key==='device') return contains(asset.device,value);
        if(key==='code') return contains(asset.id,value)||contains(asset.mac,value);
        return !value||asset[key]===value;
      })):catalog.filter(asset=>selected.has(asset.id));
      modulePage=Math.min(modulePage,Math.max(1,Math.ceil(modules.length/limit)));
      const checkbox='<input type="checkbox" data-pick-page aria-label="全选本页" '+(modules.length?'':'disabled')+'>';
      const headings=byQuery?[checkbox,...moduleHeadings,'MAC 地址']:[...moduleHeadings,'操作'];
      const rows=modules.map(asset=>byQuery?[`<input type="checkbox" data-pick="${attr(asset.id)}" aria-label="选择 ${attr(asset.id)}"
        ${selected.has(asset.id)?'checked':''}>`,...moduleCells(asset),nowrap(asset.mac)]:
        [...moduleCells(asset),act('移除','removeModule',asset.id)]);
      list.innerHTML=table(headings,rows,byQuery?'未查到模块':'暂无已选模块',true,modulePage,limit);
      syncPageSelection();
    }

    form.onsubmit=event=>{
      event.preventDefault();
      applied=Object.fromEntries([...new FormData(form)].map(([name,value])=>[name.slice(5),value.trim()]));
      modulePage=1;paint();
    };
    form.onreset=()=>{applied={};modulePage=1;paint();};
    form.querySelector('[data-extra-toggle]').onclick=event=>{
      const extra=form.querySelector('[data-extra-filters]');
      extra.hidden=!extra.hidden;
      event.currentTarget.setAttribute('aria-expanded',String(!extra.hidden));
      event.currentTarget.textContent=extra.hidden?'更多条件':'收起条件';
    };
    overlay.querySelectorAll('[data-module-tab]').forEach(button=>button.onclick=()=>{
      tab=button.dataset.moduleTab;
      modulePage=1;
      form.hidden=tab==='selected';
      overlay.querySelectorAll('[data-module-tab]').forEach(item=>item.setAttribute('aria-selected',String(item===button)));
      paint();
    });
    list.onchange=event=>{
      const control=event.target;
      const boxes=control.hasAttribute('data-pick-page')?[...list.querySelectorAll('[data-pick]')]:[control];
      for(const box of boxes) {
        box.checked=control.checked;
        if(box.checked) selected.add(box.dataset.pick);
        else selected.delete(box.dataset.pick);
      }
      syncPageSelection();
    };
    list.onclick=event=>{
      const control=event.target.closest('button[data-action]');
      if(!control||control.disabled) return;
      if(control.dataset.action==='page') modulePage=Number(control.dataset.id);
      if(control.dataset.action==='removeModule') selected.delete(control.dataset.id);
      paint();
    };
    paint();
  }
  function editTask(id) {
    const task=PM.getTask(id);
    const draft=task?PM.clone(task):{type:'',name:'',ruleId:'',scope:{mode:'assets',ids:[]}};
    const dialog=openPatrolDialog({title:task?'编辑检测任务':'新增检测任务',width:990,body:'<form id="taskEditor"></form>',
      onOk:wrapper=>saveTask(wrapper.querySelector('form'),draft,task)});
    const form=dialog.querySelector('form');
    let selectedPage=1;
    let scopeDrafts={};

    function drawForm() {
      const rules=PM.state.rules.filter(rule=>rule.type===draft.type);
      form.innerHTML=section('任务信息',`<div class="patrol-grid">
        ${field('任务名称','taskName',input('taskName',draft.name))}
        ${field('检测类型','taskType',select('taskType',typeOptions,draft.type,'请选择检测类型'))}
        ${field('引用规则','taskRule',select('taskRule',ruleOptions(rules),draft.ruleId,
          !draft.type?'请先选择检测类型':rules.length?'请选择检测规则':'暂无可选规则'),'patrol-full-field')}
      </div><div id="selectedRule"></div>`)+section(`检测范围 <span class="patrol-scope-count" id="scopeCount" aria-live="polite"></span>
        <button class="btn" type="button" id="chooseModules">选择模块</button>`,
        '<div class="patrol-scope" id="taskScope"></div>');
      form.elements.taskName.oninput=event=>{draft.name=event.target.value;};
      form.elements.taskType.disabled=!!task;
      form.elements.taskRule.disabled=!draft.type||!rules.length;
      form.elements.taskType.onchange=event=>{
        Object.assign(draft,{type:event.target.value,ruleId:'',scope:{mode:'assets',ids:[]}});
        scopeDrafts={};selectedPage=1;drawForm();
        form.elements.taskType.focus();
      };
      form.elements.taskRule.onchange=event=>{draft.ruleId=event.target.value;selectedPage=1;drawRuleSummary();drawScope();};
      drawRuleSummary();
      drawScope();
    }

    function drawRuleSummary() {
      const rule=PM.getRule(draft.ruleId);
      const box=form.querySelector('#selectedRule');
      if(!rule){box.innerHTML='';return;}
      const plan=rule.mode==='periodic'?PM.span(rule)+'执行':PM.span(rule);
      const parameter=rule.type==='offline'?['离线时长阈值',PM.thresholdText(rule)]:
        ['判定指标',Object.values(rule.params).map(item=>item.label).join('、')];
      box.innerHTML=`<div class="patrol-rule-summary">${details([['执行计划',plan],parameter])}
        <button type="button" class="btn-text" data-rule-detail>查看规则</button></div>`;
      box.querySelector('[data-rule-detail]').onclick=()=>showRule(rule);
    }

    function drawScope() {
      const rule=PM.getRule(draft.ruleId);
      const body=form.querySelector('#taskScope');
      body.closest('.patrol-section').hidden=!rule;
      if(!rule){body.innerHTML='';return;}
      const byConditions=draft.scope.mode==='conditions';
      const isQuality=rule.type==='quality';
      const count=form.querySelector('#scopeCount');
      const refreshCount=()=>{count.textContent=`匹配 ${PM.resolveScope(rule,draft.scope).length} 个${isQuality?' STA':'模块'}`;};
      count.textContent='';
      if(byConditions) refreshCount();
      const choose=form.querySelector('#chooseModules');
      choose.hidden=byConditions;
      choose.onclick=()=>selectModules(rule,draft.scope.ids,ids=>{
        draft.scope.ids=ids;selectedPage=1;drawScope();choose.focus();
      });
      const mode=`<div class="patrol-mode" role="radiogroup" aria-label="范围方式"><span>范围方式</span>
        ${[['assets','指定模块'],['conditions','按设备条件']].map(([value,label])=>
          `<label><input type="radio" name="scopeMode" value="${value}" ${draft.scope.mode===value?'checked':''}>${label}</label>`).join('')}</div>`;
      const roleOptions=byConditions&&!isQuality?`<fieldset class="patrol-role-options"><legend>模块角色</legend>
        <div class="patrol-checks">${PM.roles.map(role=>`<label><input type="checkbox" name="scopeRole" value="${role}"
          ${(draft.scope.roles||PM.roles).includes(role)?'checked':''}>${role}</label>`).join('')}</div></fieldset>`:'';
      const controls=mode+roleOptions;
      if(byConditions) {
        const catalog=PM.resolveScope(rule,{mode:'conditions',criteria:{}});
        const fields=Object.entries(scopeKeys).map(([key,label])=>field(label,'scope-'+key,
          select('scope-'+key,assetOptions(catalog,key),draft.scope.criteria[key],'全部'))).join('');
        body.innerHTML=`${controls}<div class="patrol-conditions patrol-scope-options">${fields}</div>`;
        Object.keys(scopeKeys).forEach(key=>form.elements['scope-'+key].onchange=event=>{
          draft.scope.criteria[key]=event.target.value;refreshCount();
        });
        const roles=body.querySelector('.patrol-role-options');
        if(roles) roles.onchange=()=>{
          draft.scope.roles=[...body.querySelectorAll('[name="scopeRole"]:checked')].map(box=>box.value);
          refreshCount();
        };
      } else {
        const current=PM.resolveScope(rule,draft.scope);
        const limit=6;
        selectedPage=Math.min(selectedPage,Math.max(1,Math.ceil(current.length/limit)));
        const rows=current.map(asset=>[...moduleCells(asset),act('移除','removeModule',asset.id)]);
        body.innerHTML=controls+`<div class="patrol-scope-options">${table([...moduleHeadings,'操作'],rows,'暂无已选模块',true,selectedPage,limit)}</div>`;
        body.querySelector('.patrol-scope-options').onclick=event=>{
          const control=event.target.closest('button[data-action]');
          if(!control||control.disabled) return;
          if(control.dataset.action==='page') selectedPage=Number(control.dataset.id);
          if(control.dataset.action==='removeModule') draft.scope.ids=draft.scope.ids.filter(id=>id!==control.dataset.id);
          drawScope();
        };
      }
      body.querySelector('.patrol-mode').onchange=event=>{
        scopeDrafts[draft.scope.mode]=draft.scope;
        const value=event.target.value;
        draft.scope=scopeDrafts[value]||(value==='assets'?{mode:value,ids:[]}:{mode:value,criteria:{}});
        selectedPage=1;drawScope();body.querySelector('[name="scopeMode"]:checked').focus();
      };
    }
    drawForm();
  }
  function saveTask(form,draft,record) {
    const name=form.elements.taskName.value.trim();
    const rule=PM.getRule(draft.ruleId);
    if(!name){P.toast('请填写任务名称','warn');return false;}
    if(!draft.type){P.toast('请选择检测类型','warn');return false;}
    if(!rule){P.toast('请选择检测规则','warn');return false;}
    if(!PM.resolveScope(rule,draft.scope).length){
      const target=rule.type==='quality'?' STA':'模块';
      P.toast(draft.scope.mode==='assets'?'请至少选择一个'+target:'当前条件未匹配到'+target,'warn');
      return false;
    }
    if(record) {
      const previousRule=record.ruleId;
      Object.assign(record,{name,type:draft.type,ruleId:draft.ruleId,scope:draft.scope});
      if(previousRule!==rule.id) record.nextAt=record.enabled&&rule.enabled&&rule.mode==='periodic'?
        Date.now()+rule.interval*PM.unitMs[rule.unit]:null;
    } else PM.state.tasks.push({...draft,name,id:PM.nextId('PT'),enabled:false,nextAt:null});
    FP.save();
    render();
    P.toast('任务已保存');
  }

  function showRule(rule) {
    const parameters=rule.type==='offline'
      ?summary([['离线时长阈值',PM.thresholdText(rule)]])
      :table(['指标','单位',...Object.values(metricFields)],Object.values(rule.params).map(metric=>
        [esc(metric.label),esc(metric.unit),...['good','fair','mid'].map(key=>thresholdSymbol(metric)+' '+metric[key]),metric.weight]),'',false);
    openReadOnlyDialog('规则详情 · '+rule.name,'<div class="patrol-rule-detail">'+
      section('基本信息',summary([['规则编号',rule.id],['检测类型',PM.types[rule.type]],['执行计划',PM.span(rule)],
        ['状态',rule.enabled?'启用':'停用'],['更新时间',rule.updated]]))+section('规则参数',parameters)+'</div>',rule.type==='offline'?740:800);
  }

  function showReport(run,index) {
    const path=run?.results[index];
    if(!path||run.type!=='quality') return;
    const metrics=Object.entries(run.ruleSnapshot.params);
    const comparison=path.comparison;
    const change=comparison?.change||0;
    const basis=comparison?.previousGrade?[
      ['上次有效周期',comparison.previousAt||comparison.previousRun],['上次等级',comparison.previousGrade],['本次等级',path.grade],
      ['等级变化',change===0?'持平':`${change<0?'下降':'上升'} ${Math.abs(change)} 档`],
      ...(comparison.recoveryGrade?[['恢复等级',comparison.recoveryGrade]]:[])
    ]:comparison?.basis&&!isFirstAssessment(comparison)?[['基准',comparison.basis.replace('信道对端','上级节点')]]:[];
    const target=Object.hasOwn(path,'parent')?['检测信道',path.path]:['原记录路径',path.path];
    openReadOnlyDialog('检测明细 · '+path.sta,'<div class="patrol-report">'+
      summary([target,['采样时间',run.start],['采样状态',statusText(path.status,path.reason)]])+
      section('采样与评分',table(['指标','采样值','检测阈值（优／良／中）','单项分'],metrics.map(([key,metricCfg])=>{
        const sample=path[key]==null?'缺样':esc(path[key]+(metricCfg.unit==='%'?'':' ')+metricCfg.unit);
        const rates=key==='success'&&path.up!=null&&path.down!=null?`<small class="patrol-sample-rates">上行 ${esc(path.up)}% · 下行 ${esc(path.down)}%</small>`:'';
        return [esc(metricCfg.label),`<span>${sample}</span>${rates}`,['good','fair','mid'].map(level=>thresholdSymbol(metricCfg)+' '+metricCfg[level]).join(' / '),
          esc(path.metricScores?.[key])];
      }),'',false))+(basis.length?section('劣化依据',summary(basis)):'')+'</div>',840);
  }

  const actions={
    tab:id=>jump(id),reset:()=>jump(view),page:id=>{page=Number(id);render();},
    addRule:()=>editRule(),editRule:id=>editRule(id),ruleDetail:id=>{const rule=PM.getRule(id);if(rule) showRule(rule);},
    ruleTasks:id=>jump('tasks',{rule:id,type:PM.getRule(id).type}),
    toggleRule:id=>{
      const rule=PM.getRule(id);
      rule.enabled=!rule.enabled;
      rule.updated=PM.time(Date.now());
      PM.rescheduleRule(rule);
      render();
      P.toast(rule.enabled?'规则已启用':'规则已停用');
    },
    addTask:()=>editTask(),editTask:id=>editTask(id),
    toggleTask:id=>{
      const task=PM.getTask(id);
      if(!PM.enableTask(task,!task.enabled)){P.toast('请启用引用规则并选择检测目标','warn');return;}
      render();
      P.toast(task.enabled?'任务已启用':'任务已停用');
    },
    runTask:id=>{
      const task=PM.getTask(id);
      if(PM.pending(id)){P.toast('当前任务正在执行','warn');return;}
      if(!PM.manual(task)){P.toast('请启用任务并检查检测范围','warn');return;}
      jump('records',{type:task.type,task:task.id});
    },
    taskRuns:id=>jump('records',{type:PM.getTask(id).type,task:id}),
    runResult:id=>showExecutionResult(PM.getRun(id)),
    report:id=>{const [execution,index]=id.split('|');showReport(PM.getRun(execution),Number(index));}
  };
  content.addEventListener('click',event=>{
    const control=event.target.closest('[data-action]');
    if(control&&!control.disabled) actions[control.dataset.action]?.(control.dataset.id);
  });
  PM.tick();
  render();
  if(runId){
    const run=PM.getRun(runId);
    const index=run?.results.findIndex(path=>path.sta===params.get('sta'));
    showExecutionResult(run);
    if(index>=0) showReport(run,index);
  }
  setInterval(()=>{
    if(!PM.tick()) return;
    if(executionDialog?.overlay.isConnected) executionDialog.paint();
    else executionDialog=null;
    if(['tasks','records'].includes(view)&&!content.contains(document.activeElement?.form)) render();
  },300);
})();
