function queryScope() {
  const {i,r,v,w,m,group} = desk;
  return [i,r,v,w,m,group].join('/');
}

function saveQueryDraft() {
  state.queryDraft = {scope:queryScope(), text:$('promptQ').value};
  save();
  $('qResult').textContent='草稿已保存。运行后会按语句同步接口、版本和时间窗口。';
  $('practiceQ').textContent='';
}

function loadQueryDraft() {
  if (typeof state.queryDraft?.text !== 'string') return;
  $('promptQ').value=state.queryDraft.text;
  runMetric(true);
}

function shortestQuery() {
  Object.assign(desk,{r:-1,v:-1,m:0,w:5,group:''});
  drawDesk(true);
}

function queryPanel(useTemplate=false){
 const {r,v,w,m,group}=desk;
 const draft=state.queryDraft;
 const hasDraft=typeof draft?.text==='string';
 const reuse=hasDraft && !useTemplate && draft.scope===queryScope();
 const expression=reuse ? draft.text : qMetric(m,r,v,w,group);
 return blockBox('Prometheus · 从一句问题写到 PromQL',`<p>先选一个问题生成示例，或直接在下方改写。运行会同步筛选条件。切换示例后，仍可找回上次手写的草稿。</p>
 <div class="row toolsOp">${panelSelect('想看什么',ix(measure),m,"deskSet('m',+this.value)") }${panelSelect('怎样分组',[['','汇总'],['version','按版本'],['route','按接口']],group,"deskSet('group',this.value)")}</div>
 <textarea id="promptQ" class="terminalInput" rows="4" maxlength="1000" spellcheck="false" aria-label="PromQL 表达式" oninput="saveQueryDraft()">${h(expression)}</textarea>
 <div class="row">${btn(icon('play')+'运行查询','runMetric(true)','primary')}${btn('恢复示例','drawDesk(true)')}${btn('从最短一句开始','shortestQuery()','link')}${hasDraft?btn('取回手写草稿','loadQueryDraft()','link'):''}</div>
 <div id="qResult" role="status"></div>
 ${detail('从里往外读懂它',`<ol><li><b>先读名字。</b> hotel_http_requests_total 是示例请求计数器。累计 8000 次不能直接解释为每秒 8000 次。</li><li><b>再看花括号。</b> route 限定接口，version 限定版本，status=~"5.." 用模式匹配三位的 5xx。选太多条件会找不到序列。</li><li><b>取一段时间。</b> [5m] 是每次向前看五分钟。看板的显示范围和计算每个点的窗口是两件事。</li><li><b>看变化。</b> rate 估计每秒增加多少，increase 估计窗口内增加多少。先对每条计数器算 rate 再汇总，才能识别各自重启归零。</li><li><b>最后合并。</b> sum 把数字相加。sum by (version) 保留版本，就能看到 v1 和 v2 两行。要算百分比，分子分母的分组必须能对得上。</li></ol>`,true)}
 ${detail('试一次从 Java 读到指标',`<p>下面是单独的 Micrometer 示意。假设每个已完成的请求只执行一次，并且 route 使用固定路由模板。先看标签，再找最后的加一。</p>${preBox('registry.counter("hotel.http.requests",\\n    "route", route, "version", version,\\n    "status", status).increment();'.replaceAll('\\n','\n'))}<p>假设映射后的指标为下面这条。数字是进程启动后的累计值，和上面的模拟数据独立。</p>${preBox('hotel_http_requests_total{route="/api/quote",version="v2",status="503"} 246')}<p>不要把订单号、手机号或每次都不同的 traceId 用作指标标签。不同标签组合过多会制造大量时间序列。要找单笔请求，用日志和链路。</p>`)}
 ${detail('支持的写法和模拟边界',`<p>仅支持上面五种模板，route、version 的精确匹配、status=~"5.."、按接口或版本分组以及 1、3、5、10 分钟窗口。延迟使用经典直方图，le 表示桶上界，秒乘 1000 转成毫秒。解析器不会连接外部服务器。</p><p>课堂按完整分钟增量算。真实 rate 和 increase 会处理计数器重置、对齐窗口边界，可能产生小数。实际结果还取决于采集间隔、缺失点和标签。分母为 0、没有序列、确实为 0 需要分别处理。</p>${resource('PromQL 函数','https://prometheus.io/docs/prometheus/latest/querying/functions/')} · ${resource('直方图','https://prometheus.io/docs/practices/histograms/')}`)}`)+
 blockBox('自己写一遍',`<p>查过去 5 分钟查价接口的每秒请求数，按版本分别列出。可以手写，也可以用上方选择器组合。点击“运行查询”会一起检查。</p><div id="practiceQ"></div>
 ${detail('看参考写法',preBox(qMetric(0,0,-1,5,'version')))}${challenge('promql','某个实例刚重启，累计请求数从 820 变成 12。多实例统计时怎样减少误判？',['先把所有实例总数相加，再算变化','先给各条计数器算 rate，再按版本 sum','把负数直接去掉'],1,'先观察各条序列，才能识别哪一条重启归零。其他实例的增长可能把下降盖住。')}${topicNote('promql','我常用的一条查询想回答什么问题？')}`)+nextLesson(opsURL(2),'下一站 · 日志与链路')
}
function runMetric(manual=false){
 const out=$('qResult');$('practiceQ').innerHTML='';
 if(manual)saveQueryDraft();
 try{
  const q=parseMetric($('promptQ').value),rows=queryRows(desk.i,desk.t,q);
  if(manual) {
    Object.assign(desk,{r:q.r,v:q.v,w:q.w,m:q.m,group:q.g});
    state.queryDraft.scope=queryScope();
    save();
    document.querySelector('.filters').outerHTML=filterRow();
    const controls=document.querySelectorAll('.toolsOp select');
    controls[0].value=q.m;
    controls[1].value=q.g;
    document.querySelectorAll('.opsTabs a').forEach((a,index)=>a.href=opsURL(opsTabOrder[index]));
    try{history.replaceState(null,'',opsURL())}catch{}
  }
  const ok=q.m===0&&q.r===0&&q.v===-1&&q.w===5&&q.g==='version';
  out.innerHTML=`<div class="queryLine"><b>${measure[q.m]} · ${timeAt(desk.t)} 之前 ${q.w} 分钟</b><small>${endpoints[q.r]||'所有接口'} · ${vers[q.v]||'所有版本'}</small></div>${rows.map(a=>`<div class="queryStat"><b>${a.label}</b><span>${fmt(a.value)} ${units[q.m]}</span><small>${mathGuide(q.m,a.stat,q.w)}</small></div>`).join('')}`;
  $('practiceQ').innerHTML='<p class="result '+(ok?'correct':'')+'">'+(ok?'完成了！两行分别表示两个版本在这个窗口内的平均每秒请求数。':'当前查询有效。要完成练习，'+(q.m!==0?'先选“请求速率”。':q.r!==0?'把接口限制为 /api/quote。':q.v!==-1?'去掉对单一版本的限制。':q.w!==5?'把窗口改成 [5m]。':'把 sum 改成按 version 分组。'))+'</p>';
  if(ok){state.promComplete=true;save()}
 }catch(e){out.innerHTML='<p class="result miss">'+h(e.message)+'</p>'}
}
function cleanTrace(text) {
 return String(text||'').trim().toUpperCase().replace(/^TRACE=/,'');
}
function incidentSamples() {
 return eventSamples({i:0,t:18,r:0,v:-1,w:1});
}
function eventSamples({i,t,r,v,w}=desk){
 let list=[];
 for(let minute=t;minute>Math.max(0,t-w);minute--)for(let rt of [0,1])for(let ver of [0,1]){
  if((r!==-1&&r!==rt)||(v!==-1&&v!==ver))continue;
  const issue=interval(i,minute,rt,ver).problem;
  const label='H'+pad(minute)+rt+ver;
  const spans=issue?(i===0?[['接入和校验',12],['读缓存 · 未命中',4],['供应商报价 · 超时',850],['组装响应',24]]:[['接入和校验',12],['等数据库连接',950],['等待超时后返回',18]]):rt?[['校验参数',6],['等数据库连接',5],['更新库存并写单',78],['返回',11]]:[['校验参数',5],['读缓存',4],['计算价格',23],['返回',9]];
  const ms=spans.reduce((s,[,d])=>s+d,0);
  const status=issue?503:200;
  // Timestamp is inside the minute ending at the selected point.
  list.push({id:label,spans,ms,status,rt,ver,row:timeAt(minute-1)+':42 '+(issue?'ERROR':'INFO')+' trace='+label+' route='+endpoints[rt]+' version='+vers[ver]+' status='+status+' ms='+ms})
 }
 return list
}
function logPanel(){
 return blockBox('先在日志里找一张小票',`<p>下面每个接口、每个版本每分钟只抽一条教学样本，不能拿它们计算失败率。10:18 的点覆盖刚刚结束的一分钟，所以会看到 10:17:42。</p>
 <div class="row">${btn('看新版异常','snap(1)')}${btn('看旧版正常','snap(2)')}${btn('看连接池等待','snap(4)')}</div>
 <label>搜索日志里的原文<input id="findLog" type="search" maxlength="90" autocomplete="off" placeholder="试试 503、ERROR、v2 或 trace=H1801" oninput="listEvents()"></label>
 <div id="logList"></div><div id="waterfall"></div>
 ${detail('真实环境怎么找同一个请求？',`<p>Loki 用标签先缩小日志范围，再筛选正文。下面的 job 和日志格式是举例，打开方式取决于团队的数据源。</p>
 ${preBox('{job="hotel"} |= "status=503" |= "version=v2"')}<p>OpenTelemetry 可以记录单次请求及内部步骤。接入链路后，可以在 Grafana Explore 的 Tempo 数据源按真实 Trace ID 查证。课堂 H 开头的短编号仅用于练习。</p>
 <p>在本地日志文件中，也可以用 Linux 工具做普通文本筛选。</p>${preBox("grep -F 'trace=H1801' service.log")}${resource('Loki 日志查询','https://grafana.com/docs/loki/latest/query/log_queries/')} · ${resource('OpenTelemetry 链路','https://opentelemetry.io/docs/concepts/signals/traces/')} · ${resource('Tempo','https://grafana.com/docs/tempo/latest/')}`)}`)+
 blockBox('别让第一条异常带偏判断',challenge('trace','一条 890 ms 请求里，缓存未命中用了 4 ms，等待供应商用了 850 ms。哪个结论有证据？',['Redis 一定坏了','所有请求都慢在供应商','这条请求主要耗在供应商等待，仍要扩样核实'],2,'一条链路能解释一次经历。比较其他失败、成功样本和版本差异，才能判断影响范围。')+topicNote('trace','我观察到什么？还要拿什么证据？'))+nextLesson(opsURL(3),'下一站 · 模拟告警')
}
function listEvents(){
 const a=eventSamples(),f=$('findLog').value.trim().toLowerCase(),match=a.filter(e=>e.row.toLowerCase().includes(f));
 $('logList').innerHTML='<small>匹配 '+match.length+' 条 · 点任一行看这次请求</small><div class="linesLog">'+match.map(e=>btn(h(e.row),"traceEvent('"+e.id+"')",e.status===503?'errorLog':'')).join('')+'</div>';
 if(match.length)traceEvent((match.find(e=>e.status===503)||match[0]).id);
 else $('waterfall').innerHTML='<p>没有这条样本。清空搜索词，检查时间和接口筛选。</p>'
}
function traceEvent(id){
 const e=eventSamples().find(k=>k.id===id);if(!e)return;
 document.querySelectorAll('.linesLog button').forEach(b=>b.classList.toggle('picked',b.textContent.includes('trace='+id+' ')));
 let start=0,peak=Math.max(...e.spans.map(a=>a[1]));
 $('waterfall').innerHTML=`<div class="row between"><h2>链路 ${id}</h2><b>${e.status} · ${e.ms} ms</b></div><p>每条横线是一个步骤。越靠右，开始得越晚。越长，耗时越久。</p>
 ${e.spans.map(([name,d])=>{let x=start;start+=d;return `<div class="spanRow"><small>${name}</small><div><i style="left:${100*x/e.ms}%;width:${100*d/e.ms}%;background:${d===peak?'#cb5a32':'#3163d8'}"></i></div><b>${d} ms</b></div>`}).join('')}
 <div class="read">最长的一步占 ${fmt(peak/e.ms*100,1)}%。这里的步骤依次执行。真实的链路可能有并行和嵌套，不能直接把所有跨度相加。</div>`
}
function alarmPanel(){
 const {i,r,v,t,w,limit,hold}=desk,arr=alertAt(i,30,r,v,limit,hold,w),names=['正常','等待确认','正在告警'],first=arr.find(a=>a.phase===2);
 return blockBox('超过阈值，多久才该叫醒人？',`<p>每分钟评估一次同一组请求的 5xx 错误率。把“第一次超过”与“持续超标”分开，短暂波动就不容易打扰值班人员。</p>
 <div class="row">${btn('用新版查价练习','snap(1)','sub')}${panelSelect('严格超过',[1,2,3,5,8,10].map(x=>[x,x+'%']),limit,"deskSet('limit',+this.value)") }${panelSelect('持续时间',ix(['立刻','1 分钟','2 分钟','3 分钟','4 分钟','5 分钟']),hold,"deskSet('hold',+this.value)")}</div>
 <div class="alarms">${arr.map(({t:n,phase,rate})=>`<button aria-label="${timeAt(n)} ${names[phase]} ${fmt(rate)}%" class="a${phase} ${t===n?'selected':''}" onclick="deskSet('t',${n})">${pad(n)}</button>`).join('')}</div>
 <p>蓝灰表示正常，黄色表示等待，红色表示进入告警。点击任一分钟查看。</p>
 <div class="read"><b>${timeAt(t)} · ${fmt(arr[t-1].rate)}% · ${names[arr[t-1].phase]}</b><p>${first?'整个 30 分钟内首次进入告警的时刻是 '+timeAt(first.t)+'。':'这 30 分钟里没有达到触发条件。'} 例如 10:11 首次超标，连续保持 3 分钟，到 10:14 才满足条件。中间若恢复正常，就重新计时。</p></div>
 ${detail('读一条 Prometheus 规则片段',preBox('alert: HotelServerErrors\nexpr: |\n  ('+qMetric(1,r,v,w).replaceAll('\n','\n  ')+') > '+limit+'\nfor: '+hold+'m')+'<p>只展示一条规则的核心字段。告警状态由规则评估决定。Alertmanager 再做分组、去重与通知路由。状态变化与人收到消息的时刻可能不同。真实规则还要考虑最低流量、指标中断和告警责任人。</p>'+resource('规则状态','https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/')+' · '+resource('Alertmanager','https://prometheus.io/docs/alerting/latest/alertmanager/'))}
 ${challenge('alarm','首次超标在 10:11，持续要求 3 分钟。10:13 恢复，10:14 再次超标并保持，何时首次告警？',['10:14','10:16','10:17'],2,'10:13 已经清掉之前的等待。第二段从 10:14 重新起算，满三分钟是 10:17。')}${topicNote('alarm','窗口和持续时间有什么区别？')}`)+nextLesson(opsURL(4),'下一站 · 独立排障')
}
function caseEvidence(i) {
  const inputs=[
    [['bad','新版 5xx 次数'],['total','新版请求总数'],['trace','失败请求的追踪编号']],
    [['before','10:08 的请求速率'],['after','10:17 的请求速率']],
    [['trace','一条慢请求的追踪编号'],['wait','等数据库连接的毫秒数']]
  ][i];
  const fields=inputs.map(([key,label])=>`<label>${label}
    <input name="${key}" type="${key==='trace'?'text':'number'}" required maxlength="16"
      value="${h(state['evidence_'+i+'_'+key])}"></label>`).join('');
  return `<form class="evidence" onsubmit="submitEvidence(event,${i})" oninput="editEvidence(event,${i})">
    <div class="evidenceInputs">${fields}</div>
    <button type="submit">核对证据</button>
    <p role="status" id="checked${i}">${state['evidenceOK'+i]?'证据已核对，继续判断。':''}</p>
  </form>`;
}

function editEvidence(event,i) {
  const input=event.target;
  state['evidence_'+i+'_'+input.name]=input.value;
  state['evidenceOK'+i]=false;
  if(savedPass('call'+i)) state['check_call'+i]=false;
  save();
  $('checked'+i).textContent='已暂存。可以去看板或日志继续找证据。';
  $('traincall'+i).hidden=true;
}

function submitEvidence(event,i) {
  event.preventDefault();
  const data=Object.fromEntries(new FormData(event.currentTarget));
  const trace=cleanTrace(data.trace);
  let hint='';
  if (i===0) {
    const sample=metrics(0,18,1,0,1);
    if(+data.bad!==sample.bad || +data.total!==sample.total)hint='看板选「只看新版」，点错误率，查看分子与分母。';
    else if(!incidentSamples().some(row=>row.id===trace && row.status===503))hint='在 10:18 前一分钟的查价日志搜索 503，读 trace= 后面的编号。';
  } else if (i===1) {
    if(+data.before!==metrics(1,8,1,0).values[0] || +data.after!==metrics(1,17,1,0).values[0])
      hint='选查价、全部版本、近 1 分钟，分别点 10:08 和 10:17，单位是次/秒。';
  } else {
    const row=eventSamples({i:2,t:18,r:1,v:-1,w:1}).find(row=>row.id===trace);
    if (!row) hint='查 10:18 前一分钟的预订日志，复制一条请求的编号。';
    else if (+data.wait!==row.spans.find(([label])=>label==='等数据库连接')[1])hint='看链路里的「等数据库连接」一行，只填这一段的毫秒数。';
  }
  for(const [key,value] of Object.entries(data))state['evidence_'+i+'_'+key]=value;
  state['evidenceOK'+i]=!hint;
  save();
  $('checked'+i).textContent=hint||'证据核对通过。现在用这些数字做出判断。';
  $('traincall'+i).hidden=!!hint;
}

function exams(){
 const items=[
 ['查价发布后收到客诉','查价整体错误率还不到 1%。请确认新旧版的分布，并查看一条出错请求。','下一步最有依据的建议是？',['总图低于 1%，直接扩大流量','暂停扩量，核查新版的下游等待并对比旧版','先把所有缓存删掉'],1,'10:18，新版查价有 600 次请求、48 次 5xx。样本中的供应商等待约占 96%。先按发布预案控制影响，再扩大样本调查。',0],
 ['周末访问突然增加','比较 10:08 与 10:17 的请求速率，再看错误率和 P95。','单凭请求速率变大能下什么结论？',['服务肯定宕机了','请求量上升，要结合错误率、延迟和容量余量判断','必须立即回滚'],1,'这里流量增加，错误率和延迟没有相应恶化。没有资源饱和数据，不能承诺还有足够容量。',3],
 ['预订慢，查价却正常','查 10:18 预订接口的两版数据，再到链路里找最耗时的一段。','两个版本都慢，链路中“等数据库连接”很长，第一步怎么查？',['对照连接池占用、等待数、慢事务和数据库负载','直接断定 SQL 执行慢','只扩大前端按钮'],0,'拿连接和执行 SQL 是两段时间。池满可能来自慢查询、长事务、突发流量或连接没有及时归还。先取证再决定措施。',4]
 ];
 return `<p>先选一个案例。看完图表或日志，点「独立排障」回到这里。填入证据后再下结论。</p>`+
 items.map(([title,lead,q,a,k,why],i)=>blockBox(title,`<p>${lead} ${i===1?'比较查价接口、全部版本、每个点近 1 分钟，单位为次/秒。':'固定在 10:18，查看近 1 分钟。'}</p>
 <div class="row"><a href="#ops/grafana/${i}/${i===2?1:0}/-1/18/1/${i===1?0:1}">调取监控</a><a href="#ops/logs/${i}/${i===2?1:0}/-1/18">调取日志</a></div>
 ${caseEvidence(i)}${challenge('call'+i,q,a,k,why)}`)).join('')+
 blockBox('写一份可以交接的记录','<p>按“时段与接口、受影响版本、证据、还没确认的原因、下一步、恢复标准”写六行。练习只用虚构数据，不要填真实顾客信息。</p>'+topicNote('report','例如 10:18，查价 v2，600 次请求中 48 次 5xx……')+detail('看一份参考交接',preBox('10:18 前一分钟，查价接口收到新版故障反馈。\nv2 错误率 8%，v1 约 0.09%，影响集中在新版。\n样本 H1801 耗时 890 ms，其中 850 ms 在等供应商。\n仍未确认是下游变慢还是本版调用参数或超时策略变化。\n建议按预案暂停扩量，比较两版调用与其他链路样本。\n处置后复查同口径错误率、P95 和业务成功量是否回到基线。')))+nextLesson('#stack/prom','深入监控组件')
}
