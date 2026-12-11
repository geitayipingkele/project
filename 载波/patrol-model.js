/* 检测任务、固定周期与结果关联。 */
(function () {
  const types = { offline:'节点长期离线', quality:'STA 信道质量' };
  const roles = ['CCO','PCO','STA'];
  const unitMs = { 分钟:60000, 小时:3600000, 天:86400000 };
  const clone = value => JSON.parse(JSON.stringify(value));
  const parse = value => typeof value === 'number' ? value : Date.parse(String(value).replace(' ','T'));
  function time(ms) {
    const d = new Date(ms);
    const p = n => String(n).padStart(2,'0');
    return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());
  }
  const assetRows = [
    ['CCO-001','CCO','载波终端-001','广州供电局','科城 F25','SPLC-C01','华南载波'],
    ['PCO-0001','PCO','载波终端-001','广州供电局','科城 F25','SPLC-P01','华南载波','CCO-001'],
    ['PCO-003','PCO','载波终端-001','广州供电局','科城 F25','SPLC-P02','华南载波','CCO-001'],
    ['STA-0012','STA','载波终端-001','广州供电局','科城 F25','SPLC-S01','华南载波','CCO-001'],
    ['STA-0015','STA','载波终端-001','广州供电局','科城 F25','SPLC-S01','华南载波','CCO-001','STA-0012'],
    ['STA-0018','STA','载波终端-001','广州供电局','科城 F25','SPLC-S02','华南载波','CCO-001','PCO-003'],
    ['CCO-002','CCO','载波终端-002','广州供电局','黄埔 F18','SPLC-C01','华南载波'],
    ['PCO-0008','PCO','载波终端-002','广州供电局','黄埔 F18','SPLC-P01','华南载波','CCO-002'],
    ['PCO-005','PCO','载波终端-002','广州供电局','黄埔 F18','SPLC-P02','华南载波','CCO-002'],
    ['STA-0021','STA','载波终端-002','广州供电局','黄埔 F18','SPLC-S02','岭南通信','CCO-002'],
    ['STA-0023','STA','载波终端-002','广州供电局','黄埔 F18','SPLC-S02','岭南通信','CCO-002','PCO-005']
  ];
  const assets = assetRows.map(([id,role,device,unit,area,model,vendor,cco,relay],index)=>
    ({id,role,device,unit,area,model,vendor,cco,parent:relay||cco,mac:'02:00:00:00:00:'+String(index+1).padStart(2,'0')}));
  const assetById=new Map(assets.map(asset=>[asset.id,asset]));
  const span = rule => rule.mode==='periodic' ? '每 '+rule.interval+' '+rule.unit : '手动执行';

  function initial(now) {
    const oldLong = FP.state.rules.longOffline;
    const oldQuality = FP.state.qualityPlan;
    const makeRule = (id,type,name,params,interval,unit,enabled=true) =>
      ({id,type,name,params,mode:'periodic',interval,unit,enabled,updated:FP.stamp()});
    const rules = [
      makeRule('PR-001','offline','节点长期离线规则',{threshold:oldLong.threshold,unit:oldLong.unit,roles:oldLong.roles},2,'小时',oldLong.enabled),
      makeRule('PR-002','offline','重点模块长期离线规则',{threshold:48,unit:'小时',roles},4,'小时'),
      makeRule('PR-003','quality','信道质量检测规则',clone(FP.state.rules.quality),oldQuality.interval,oldQuality.unit),
      makeRule('PR-004','quality','重点台区信道质量规则',clone(FP.state.rules.quality),1,'小时')
    ];
    Object.assign(rules[3].params.success,{good:99,fair:98,mid:96});
    const task = (id,name,rule,scope,enabled) =>
      ({id,name,type:rule.type,ruleId:rule.id,scope,enabled,nextAt:enabled?now+rule.interval*unitMs[rule.unit]:null});
    const tasks = [
      task('PT-001','节点长期离线检测',rules[0],{mode:'conditions',criteria:{unit:'广州供电局'}},oldLong.enabled),
      task('PT-002','重点模块连续离线检测',rules[1],{mode:'assets',ids:['STA-0012','PCO-0008']},false),
      task('PT-003','科城台区信道质量检测',rules[2],{mode:'assets',ids:[...oldQuality.stas]},oldQuality.enabled),
      task('PT-004','重点台区信道质量巡检',rules[3],{mode:'assets',ids:['STA-0012','STA-0015']},false)
    ];
    const baseRun = (id,rule,t,plan,start,status,error,target,completed,results) => ({
      id,type:rule.type,ruleId:rule.id,ruleName:rule.name,ruleSnapshot:clone(rule), taskId:t.id,taskName:t.name,
      plan,start,end:start,status,error,target,completed,results,trigger:plan?'周期执行':'立即执行'
    });
    const runs = FP.state.longRuns.map(old=>{
      const run=baseRun(old.id,rules[0],tasks[0],old.start,old.start,old.status,old.error,old.checked,old.checked,clone(old.results));
      const threshold=String(old.threshold).match(/^(\d+)\s*(小时|天)$/);
      if(threshold) Object.assign(run.ruleSnapshot.params,{threshold:Number(threshold[1]),unit:threshold[2]});
      if(run.status==='执行中') {
        run.status=old.results?.length?'部分成功':'失败';
        run.error='执行中断';
      }
      return {...run,end:old.end,added:old.added};
    }).concat(FP.state.qualityTasks.map(old=>{
      const actual=old.actual==='—'?null:old.actual;
      const run=baseRun(old.id,rules[2],tasks[2],old.plan==='—'?null:old.plan,actual,
        old.status,old.reason,old.total,old.valid,clone(old.paths));
      const evaluated=run.results.find(result=>result.ruleSnapshot);
      if(evaluated) run.ruleSnapshot.params=clone(evaluated.ruleSnapshot);
      return run;
    }));
    runs.push(baseRun('FD-20261208-000',rules[0],tasks[0],'2026-12-08 04:00:00',null,
      '跳过','上一轮任务未完成',0,0,[]));
    const baselines=Object.fromEntries(Object.entries(FP.state.qualityBaselines||{}).map(([key,value])=>['PR-003|'+key,value]));
    for (const alarm of [...FP.state.alarms.active,...FP.state.alarms.history]) {
      if(alarm.type==='长期离线'&&!alarm.ruleId) {
        alarm.ruleId='PR-001'; alarm.ruleName=rules[0].name;
        const run=runs.find(item=>item.results.some(result=>result.alarm===alarm.id));
        if(run) {alarm.detectionRun=run.id; alarm.detectionThreshold=thresholdText(run.ruleSnapshot);}
      }
      if(alarm.type==='通信质量劣化'&&!alarm.ruleId) {
        alarm.ruleId='PR-003'; alarm.ruleName=rules[2].name;
        if(alarm.qualityKey) alarm.qualityKey='PR-003|'+alarm.qualityKey;
      }
    }
    return {rules,tasks,runs,baselines};
  }

  const state = FP.state.patrol ||= initial(Date.now());
  if(!state.rules.some(rule=>rule.id==='PR-005')) {
    state.rules.push({id:'PR-005',name:'信道质量抽检规则',type:'quality',mode:'manual',interval:null,unit:'小时',
      enabled:true,params:clone(FP.defaults.rules.quality),updated:FP.stamp()});
    state.tasks.push({id:'PT-005',name:'科城台区信道质量抽检',type:'quality',ruleId:'PR-005',enabled:true,
      nextAt:null,scope:{mode:'assets',ids:['STA-0012','STA-0015']}});
  }
  for(const rule of state.rules.filter(rule=>rule.type==='offline')) {
    const previousRoles=rule.params.roles;
    for(const task of state.tasks.filter(task=>task.ruleId===rule.id)) {
      const scope=task.scope;
      if(scope.mode==='assets'&&previousRoles) {
        // Match the previous rule and asset selection before dropping the rule scope.
        scope.ids=assets.filter(asset=>scope.ids.includes(asset.id)&&previousRoles.includes(asset.role)).map(asset=>asset.id);
      }
      if(scope.mode==='conditions'&&(previousRoles||scope.criteria.role)) {
        const priorRole=scope.criteria.role;
        scope.roles=(scope.roles||roles).filter(role=>(!previousRoles||previousRoles.includes(role))&&(!priorRole||role===priorRole));
        delete scope.criteria.role;
      }
    }
    delete rule.params.roles;
  }
  FP.save();
  const getRule = id => state.rules.find(rule=>rule.id===id);
  const getTask = id => state.tasks.find(task=>task.id===id);
  const getRun = id => state.runs.find(run=>run.id===id);
  function nextId(prefix) {
    state.serial=(state.serial||1000)+1;
    return prefix+'-'+state.serial;
  }
  function thresholdText(rule) {
    if(rule.type==='offline') return rule.params.threshold+' '+rule.params.unit;
    return Object.values(rule.params).map(metric=>metric.label+' '+[metric.good,metric.fair,metric.mid].join('/')+' '+metric.unit).join(' · ');
  }
  function resolveScope(rule,scope) {
    if(scope.mode==='assets') return [...new Set(scope.ids)].map(id=>assetById.get(id)).filter(asset=>asset&&(rule.type!=='quality'||asset.role==='STA'));
    return assets.filter(asset=>{
      if(rule.type==='quality'&&asset.role!=='STA') return false;
      if(rule.type==='offline'&&scope.roles&&!scope.roles.includes(asset.role)) return false;
      return Object.entries(scope.criteria).every(([key,value])=>!value||asset[key]===value);
    });
  }

  function rescheduleRule(rule,now=Date.now()) {
    for(const task of state.tasks.filter(task=>task.ruleId===rule.id)) {
      task.nextAt=task.enabled&&rule.enabled&&rule.mode==='periodic'?now+rule.interval*unitMs[rule.unit]:null;
    }
    FP.save();
  }

  function pending(taskId) {
    return state.runs.find(run=>run.taskId===taskId&&run.status==='执行中');
  }

  function channelOf(asset) {
    const parent=assetById.get(asset.parent);
    return {sta:asset.id,parent:parent?.id||null,parentRole:parent?.role||null};
  }

  function makeRun(task,rule,plan,start,status='执行中') {
    const targets=resolveScope(rule,task.scope);
    const run={
      id:nextId('EX'),type:rule.type,ruleId:rule.id,ruleName:rule.name,ruleSnapshot:clone(rule),
      taskId:task.id,taskName:task.name,plan:plan==null?null:time(plan),start:start==null?null:time(start),
      end:null,status,error:status==='跳过'?'上一轮任务未完成':'',target:targets.length,completed:0,added:0,
      targetIds:targets.map(asset=>asset.id),results:[],trigger:plan==null?'立即执行':'周期执行'
    };
    if(start!=null) {
      run.completeAt=start+900;
      if(rule.type==='quality') run.channels=targets.map(channelOf);
    }
    state.runs.unshift(run);
    return run;
  }

  function enableTask(task,enabled,now=Date.now()) {
    const rule=getRule(task.ruleId);
    if(enabled&&(!rule?.enabled||!resolveScope(rule,task.scope).length)) return false;
    task.enabled=enabled;
    task.nextAt=enabled&&rule.mode==='periodic'?now:null;
    tick(now);
    FP.save();
    return true;
  }

  function manual(task,now=Date.now()) {
    const rule=getRule(task.ruleId);
    if(!task.enabled||!rule?.enabled||pending(task.id)||!resolveScope(rule,task.scope).length) return null;
    const run=makeRun(task,rule,null,now);
    FP.save();
    return run;
  }

  function tick(now=Date.now()) {
    let changed=false;
    for(const task of state.tasks) {
      const rule=getRule(task.ruleId);
      let active=pending(task.id);
      if(task.enabled&&rule?.enabled&&rule.mode==='periodic'&&task.nextAt!=null&&task.nextAt<=now) {
        const interval=rule.interval*unitMs[rule.unit];
        // 保持原计划时间轴。页面恢复时处理最近一个应执行的计划点。
        const plan=task.nextAt+Math.floor((now-task.nextAt)/interval)*interval;
        task.nextAt=plan+interval;
        if(active&&active.completeAt<=plan) { finish(active); active=null; }
        if(active) makeRun(task,rule,plan,null,'跳过');
        else active=makeRun(task,rule,plan,now);
        changed=true;
      }
      if(active&&active.completeAt<=now) {finish(active); changed=true;}
    }
    if(changed) FP.save();
    return changed;
  }

  function finish(run) {
    run.end=time(run.completeAt);
    try {
      const detected=run.type==='offline'?detectOffline(run):detectQuality(run);
      Object.assign(run,detected);
    } catch {
      run.status=run.results.length?'部分成功':'失败';
      run.error='检测结果读取失败';
    }
    delete run.completeAt;
  }

  const alarms=()=>[...FP.state.alarms.active,...FP.state.alarms.history];
  function detectOffline(run) {
    const params=run.ruleSnapshot.params;
    const threshold=params.threshold*unitMs[params.unit];
    const elapsed=segment=>parse(run.start)-parse(segment.since);
    const selected=FP.state.offlineSegments.filter(segment=>run.targetIds.includes(segment.node)&&elapsed(segment)>=0);
    const results=[];
    let added=0;
    for(const segment of selected.sort((a,b)=>Number(!!a.affected)-Number(!!b.affected))) {
      const meets=elapsed(segment)>=threshold;
      const group=segment.affected?FP.state.offlineSegments.find(item=>item.device===segment.device&&item.role==='CCO'):segment;
      let alarm=group&&alarms().find(item=>item.type==='长期离线'&&item.ruleId===run.ruleId&&item.segmentId===group.id);
      let result='未触发';
      if(segment.affected) result='随 CCO 离线';
      else if(meets&&alarm) result='沿用已有告警';
      else if(meets) {
        const asset=assets.find(item=>item.id===segment.node);
        alarm=FP.receiveAlarm({
          type:'长期离线',severity:'重要',device:segment.device,node:segment.node,role:segment.role,
          sourceKey:run.ruleId+'|'+segment.node,unit:asset?.unit,time:run.start,sourceId:run.id,source:'节点长期离线检测',
          segmentId:segment.id,attribution:'节点独立离线',reason:'连续离线达到 '+thresholdText(run.ruleSnapshot),
          ruleId:run.ruleId,ruleName:run.ruleName,detectionRun:run.id,detectionThreshold:thresholdText(run.ruleSnapshot)
        }).alarm;
        if(alarm){added++;result='新增告警';}
      }
      const minutes=Math.floor(elapsed(segment)/60000);
      results.push({...segment,at:run.start,duration:Math.floor(minutes/60)+' 小时 '+minutes%60+' 分',
        reached:meets?'是':'否',result,alarm:meets?alarm?.id:null});
    }
    return {results,completed:results.length,added,status:'成功'};
  }

  const readings={
    'STA-0012':[13,-73,98,97,5.1], 'STA-0015':[21,-63,99,99,2.8],
    'STA-0018':[null,null,null,null,null], 'STA-0021':[11,-77,98,96,8.5],
    'STA-0023':[18,-69,98,98,null]
  };
  function detectQuality(run) {
    const channels=run.channels||run.targetIds.map(id=>channelOf(assetById.get(id)));
    if(!channels.length) return {results:[],completed:0,added:0,status:'失败',error:'未匹配到 STA'};
    const samplingSlot=Math.floor(parse(run.plan)/(30*unitMs.分钟));
    const results=channels.map(channel=>{
      const {sta,parent}=channel;
      const reading=run.taskId==='PT-003'&&sta==='STA-0015'&&samplingSlot%3===1?[13,-73,98,97,5.1]:readings[sta];
      const [snr=null,signal=null,up=null,down=null,delay=null]=parent?(reading||[]):[];
      const missing=[['信噪比',snr],['信号强度',signal],['上行成功率',up],['下行成功率',down],['平均时延',delay]]
        .filter(([,value])=>value==null).map(([name])=>name);
      const failed=missing.length===5;
      const path={...channel,path:parent?sta+' ↔ '+parent:null,
        snr,signal,up,down,delay,success:up==null||down==null?null:Number((up*down/100).toFixed(2)),
        status:failed?'检测异常':missing.length?'采样不完整':'成功',
        reason:!parent?'未找到直接上级':failed?'未收到采样数据':missing.length?'缺少'+missing.join('、'):''};
      FP.savedAssessment(path,run.ruleSnapshot.params);
      return path;
    });
    const completed=results.filter(path=>path.score!=null).length;
    let added=0;
    if(run.trigger==='周期执行') {
      for(const path of results.filter(path=>path.score!=null)) if(applyQualityAlarm(run,path)) added++;
    }
    let error='';
    if(completed!==results.length) {
      const failed=results.filter(channel=>channel.status==='检测异常').length;
      const incomplete=results.length-completed-failed;
      error=[failed&&`${failed} 条信道数据采集失败`,incomplete&&`${incomplete} 条信道采样不完整`].filter(Boolean).join('，');
    }
    return {results,completed,added,status:completed===results.length?'成功':completed?'部分成功':'失败',error};
  }

  function applyQualityAlarm(run,path) {
    const grades=['差','中','良','优'];
    const key=['channel',run.ruleId,path.sta].join('|');
    const signature=path.parent+'|'+JSON.stringify(path.ruleSnapshot);
    const previous=state.baselines[key];
    state.baselines[key]={signature,grade:path.grade,run:run.id,at:run.start};
    if(!previous||previous.signature!==signature) {
      path.comparison={verdict:'建立基准',basis:previous?'上级节点或检测规则已变更':'首次有效周期检测'};
      return false;
    }
    const change=grades.indexOf(path.grade)-grades.indexOf(previous.grade);
    const judgment=path.comparison={verdict:'未劣化',change,previousGrade:previous.grade,previousRun:previous.run,previousAt:previous.at};
    const existing=FP.state.alarms.active.find(alarm=>alarm.qualityKey===key&&alarm.qualitySignature===signature);
    const link='patrol.html?view=records&run='+encodeURIComponent(run.id)+'&sta='+encodeURIComponent(path.sta);
    if(existing) {
      path.alarm=existing.id;
      judgment.recoveryGrade=existing.beforeGrade;
      judgment.verdict='劣化未恢复';
      if(grades.indexOf(path.grade)>=grades.indexOf(existing.beforeGrade)) {
        judgment.verdict='已恢复';
        FP.moveToHistory(existing.id,{clearMethod:'质量恢复',clearTime:run.end,remark:'综合等级恢复为'+path.grade,recoveryLink:link});
      }
      return false;
    }
    if(change>=0) return false;
    judgment.verdict='发生劣化';
    judgment.recoveryGrade=previous.grade;
    const {alarm}=FP.receiveAlarm({
      type:'通信质量劣化',severity:'次要',device:assetById.get(path.sta)?.device,node:path.sta,role:'STA',source:'周期质量评估',
      sourceId:run.id,time:run.end,sourceKey:key+'|'+signature,qualityKey:key,qualitySignature:signature,
      path:path.path,channelParent:path.parent,beforeGrade:previous.grade,triggerGrade:path.grade,recoverGrade:previous.grade,qualityLink:link,
      ruleId:run.ruleId,ruleName:run.ruleName,detectionRun:run.id
    });
    path.alarm=alarm?.id;
    return !!alarm;
  }

  window.PM = {state,types,roles,unitMs,assets,clone,time,span,getRule,getTask,getRun,nextId,thresholdText,resolveScope,
    rescheduleRule,enableTask,manual,pending,tick};
})();
