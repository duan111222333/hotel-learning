let desk={i:0,t:18,w:1,r:0,v:-1,m:1,group:'version',limit:3,hold:3,tab:0};
const opsTests=[['screening','看懂错误比例','grafana'],['promql','读懂 PromQL','query'],['trace','查找慢请求','logs'],['alarm','触发条件','alert'],['call0','哪版出错','case'],['call1','流量变化','case'],['call2','连接池排队','case']];
opsTests.push(['collect','排查空图','connect']);
function opsURL(tab=desk.tab){
 const d=desk;return '#ops/'+[modes[tab],d.i,d.r,d.v,d.t,d.w,d.m,d.limit,d.hold,d.group||'total',d.fault,d.mask].join('/')
}
function setupDesk(args){
 const [tab,i,r,v,t,w,m,limit,hold,group]=args;
 desk={tab:Math.max(0,modes.indexOf(tab)),i:num(i,0,2),r:['0','1','-1'].includes(r)?+r:0,v:['0','1','-1'].includes(v)?+v:-1,t:Math.max(1,num(t,18,30)),w:[1,3,5,10].includes(+w)?+w:1,m:num(m,1,4),limit:Math.max(1,num(limit,3,10)),hold:num(hold,3,5),group:group==='total'?'':group==='route'?'route':'version'};
 desk.fault=num(args[10],0,5);desk.mask=num(args[11],[1,2,4,8,0,15][desk.fault],15);
 if(tab==='query'&&m===undefined)desk.m=0;
 if(tab==='alert'&&v===undefined)desk.v=1;
 if(![1,2,3,5,8,10].includes(desk.limit))desk.limit=3;
 drawDesk()
}
function deskSet(k,value){
 if(k==='i')Object.assign(desk,{r:value===2?1:0,v:-1,t:18,m:value===1?0:1,w:1});
 desk[k]=value;drawDesk()
}
function snap(s){
 const plans=[[0,0,-1,18,1],[0,0,1,18,1],[0,0,0,18,1],[1,0,-1,18,0],[2,1,-1,18,2]];
 const [i,r,v,t,m]=plans[s];Object.assign(desk,{i,r,v,t,m,w:1});drawDesk()
}
function filterRow(){
 const {i,t,w,r,v}=desk;
 return `<div class="filters">
 ${panelSelect('模拟事件',ix(cases),i,"deskSet('i',+this.value)")}
 ${panelSelect('接口',[[-1,'全部接口'],[0,'查价 /api/quote'],[1,'预订 /api/bookings']],r,"deskSet('r',+this.value)")}
 ${panelSelect('发布版本',[[-1,'全部版本'],[0,'旧版 v1'],[1,'新版 v2']],v,"deskSet('v',+this.value)")}
 ${panelSelect('截至时刻',Array.from({length:30},(_,j)=>[j+1,timeAt(j+1)]),t,"deskSet('t',+this.value)")}
 ${panelSelect('每个点看多久',[1,3,5,10].map(m=>[m,'近 '+m+' 分钟']),w,"deskSet('w',+this.value)")}
 </div>`
}
const opsTabOrder=[5,0,1,2,3,4];
function drawDesk(useTemplate=false){
 replaceLessonPosition(opsURL());
 const {tab}=desk;
 const row=inDirectory() && resolveLesson('ops/'+modes[tab]);
 const intro=row ? '' :
   `<p>从图表发现变化，用查询缩小范围，再拿一条请求核对。以下是 30 分钟的可重复教学数据，和原课发布表是两组独立案例。</p>
    <div class="opsTabs">${opsTabOrder.map(i=>`<a class="${i===tab?'on':''}" href="${opsURL(i)}">${modeText[i]}</a>`).join('')}</div>`;
 $('app').innerHTML=`<div class="desk"><div class="row between"><div><div class="eyebrow">松风小院 · 模拟值班室</div><h1>${row?h(row.title):'流量与排障实战'}</h1></div>${btn(icon('copy')+'复制当前看板','copyURL()','link')}</div>
 ${intro}<p>${tutor.intro('ops/'+modes[tab])}</p>
 ${tutor.guided('ops/'+modes[tab],'先做这一步')}
 ${tab<4?filterRow():''}<div id="opsBody">${[board,queryPanel,logPanel,alarmPanel,exams,setupMenu][tab](useTemplate)}</div>
 ${tutor.practice('ops/'+modes[tab])}</div>`;
 if(tab===1)runMetric();
 if(tab===2)listEvents();
 if(tab===5)paintConnect();
}
function calc(d=desk){return metrics(d.i,d.t,d.w,d.r,d.v)}
function headline(stat){
 const {m}=desk;
 return '<div class="tiles">'+[0,1,2,4].map(k=>btn('<small>'+measure[k]+'</small><b>'+fmt(stat.values[k],k===2?0:2)+' <i>'+units[k]+'</i></b>',"deskSet('m',"+k+")",m===k?'chosen':'')).join('')+'</div>'
}
const tone=['#197c80','#ce5633','#315cdc'];
function chart(){
 const {i,t,w,r,v,m}=desk;
 const lines=(v<0?[0,1,-1]:[v]).map(k=>({k,name:k<0?'整体':vers[k],color:tone[k<0?2:k],data:Array.from({length:30},(_,n)=>metrics(i,n+1,w,r,k).values[m])}));
 const high=Math.max(.1,...lines.flatMap(l=>l.data))*1.1;
 const narrow=innerWidth<700,width=narrow?350:730,H=narrow?195:217,left=narrow?45:60,wide=width-left-16;
 const x=n=>left+(n-1)/29*wide,y=z=>H-((H-20)*z/high);
 const ticks=narrow?[1,10,20,30]:[1,5,10,15,20,25,30];
 return `<div class="row between"><h2>${measure[m]} <small>${units[m]}</small></h2><small>${timeAt(t)} · 近 ${w} 分钟</small></div><div class="legend">${lines.map(l=>`<span style="--tone:${l.color}">${l.name}　<b>${fmt(l.data[t-1],m===2?0:2)}</b></span>`).join('')}</div>
 <svg class="trend" viewBox="0 0 ${width} ${H+35}" role="img" aria-label="过去 30 分钟的${measure[m]}折线图，下面可查每分钟的数据" onclick="pickPoint(event,${left},${wide},${width})">
 <rect x="${x(10.5)}" y="15" width="${x(20.5)-x(10.5)}" height="${H-15}" fill="#fff4e6"/>
 ${[0,.25,.5,.75,1].map(f=>`<path d="M${left} ${y(f*high)}H${width-12}" stroke="#d7e3ed" stroke-dasharray="3 3"/><text x="${left-6}" y="${y(f*high)+4}" text-anchor="end">${fmt(f*high,high<1?3:high<20?2:0)}</text>`).join('')}
 ${ticks.map(n=>`<text x="${x(n)}" y="${H+22}" text-anchor="middle">${timeAt(n)}</text>`).join('')}
 <path d="M${x(t)} 11V${H}" stroke="#8194aa" stroke-width="1.5"/>
 ${lines.map(l=>`<polyline points="${l.data.map((z,j)=>x(j+1)+','+y(z)).join(' ')}" fill="none" stroke="${l.color}" stroke-linejoin="round" stroke-width="2.6" ${l.k<0?'stroke-dasharray="6 3"':''}/><circle cx="${x(t)}" cy="${y(l.data[t-1])}" r="4.5" fill="${l.color}" stroke="white" stroke-width="2"/>`).join('')}
 </svg><small>淡橙色标出事件影响时段。点图或拖动时钟查看某一分钟。</small>
 <div class="clockbar">${btn('早 1 分',"deskSet('t',"+(t-1)+")",'',t===1)}<input type="range" aria-label="截至分钟" min="1" max="30" value="${t}" onchange="deskSet('t',+this.value)" oninput="$('stamp').textContent='10:'+pad(this.value)"><b id="stamp">${timeAt(t)}</b>${btn('晚 1 分',"deskSet('t',"+(t+1)+")",'',t===30)}</div>`
}
function pickPoint(e,l,w,viewWidth){const rect=e.currentTarget.getBoundingClientRect();deskSet('t',Math.max(1,Math.min(30,1+Math.round(((e.clientX-rect.left)/rect.width*viewWidth-l)/w*29))))}
function mathGuide(m,data,w){
 const {total,bad,hist,values}=data;
 const k=hist.findIndex(z=>z>=total*.95);
 return [
 `把每次请求看成前台收到的一张小票。${fmt(total)} 张 ÷ ${w*60} 秒 = ${fmt(values[0])} 次/秒。这是这个窗口的平均 QPS。同一个人连点三次可能记三次，不能当成三位客人。`,
 `${fmt(bad)} 次 5xx ÷ ${fmt(total)} 次请求 × 100 = ${fmt(values[1])}%。合并版本时先加请求数和错误数，再做除法。只统计 5xx，售罄这类 409 要单独看。`,
 `把耗时从短到长排。第 95 百分位落在 ${bounds[k-1]||0} 到 ${bounds[k]} ms 的桶里，估计约 ${fmt(values[2],0)} ms。可以理解为约 95% 的请求在这个时间内完成。合并版本先合并桶，不平均两个 P95。`,
 `${fmt(bad)} 次 5xx ÷ ${w*60} 秒 = ${fmt(values[3])} 次/秒。和百分比不同，这说明每秒有多少次这样的失败。`,
 `这 ${w} 分钟一共收到 ${fmt(total)} 次请求。加长时间窗口，总数通常会涨，即使每秒流量一直没变。比较繁忙程度时先看每秒请求数。`
 ][m]
}
function board(){
 const {i,t,w,r,v,m}=desk,a=calc(),old=metrics(i,t,w,r,0),newer=metrics(i,t,w,r,1);
 const context=['查价新版','整体流量','预订'][i];
 return `<div class="row samples">${['对比新旧版','只看新版','只看旧版'].map((label,j)=>btn(label,"deskSet('v',"+[-1,1,0][j]+")",'term')).join('')}${btn('看高峰案例','snap(3)','term')}${btn('看排队案例','snap(4)','term')}${btn('恢复初始图','snap(0)','term')}</div>
 ${headline(a)}
 <div class="gridpair"><section class="card lower plot">${chart()}</section>
 <section class="card lower teacher"><div class="eyebrow">Grafana 看板练习</div><h2>这一格怎么算？</h2><p>${mathGuide(m,a,w)}</p><h3>下一眼看哪里</h3><p>${t<=10||t-w>=20?'这段窗口没有覆盖事件。把时钟调到 10:18，看一下'+context+'。':i===1?'流量变大值得关注。再看错误率和 P95 有没有一起升高，别急着判定故障。':r===(i===0?1:0)?'现在看的接口比较平稳。换到'+context+'，同一时间再比较一次。':'同一接口的旧版错误率为 '+fmt(old.values[1])+'%，新版为 '+fmt(newer.values[1])+'%。'+(i===2?'两版可能共用同一瓶颈。':'切到只看新版，再找一条失败的日志。')}</p><a href="${opsURL(1)}">看这张图的查询语句</a></section></div>
 ${blockBox('一张图背后有谁',`<div class="stepsMini"><div><b>应用记数</b><p>酒店程序完成一次请求，按接口、版本和状态码给计数器加一，同时记录耗时。</p></div><div><b>Prometheus 采样</b><p>它定期读取指标，按时间保存数字。用 PromQL 查询某一段时间内数字怎么变。</p></div><div><b>Grafana 展示</b><p>选择数据源、时间、变量和查询，画出一排点。点一下就能换条件，不用翻成千上万行日志。</p></div></div>
 ${detail('第一次用真实 Grafana，先找这五样东西','<ol><li>先确认环境、服务和时区。测试环境的平稳曲线不能说明线上正常。</li><li>在 Dashboard 选绝对时间，给异常前后各留一段正常样本。</li><li>确认面板数据源和单位。Grafana 可以连多个数据源，图上的 0.2 可能是秒，也可能是比值。</li><li>用变量筛接口与版本。若面板没引用这个变量，切换它不会影响该面板。</li><li>在有权限的 Explore 中选同一数据源，查看查询与标签，再切日志数据源。空白曲线先查筛选、采集、时间范围，不能直接当零。</li></ol>')}
 ${detail('P95 是怎么从桶里估出来的？',histTable(a))}
 ${detail('网页的数字和真实服务有什么区别？',`<p>这里每分钟有一份模拟增量，按完整分钟汇总，10:11 到 10:20 的点受事件影响，最早的窗口还会用到 10:00 之前的样本。请求分成成功和 5xx 两类。表中一次请求指一次接口调用，带宽看字节/秒，独立访客需要其他统计。</p><p>实际请求要先埋点。Spring Boot 可以通过 Micrometer 和 Actuator 暴露指标，Prometheus 配好采集目标后才能查询。指标名和标签以团队环境为准。${resource('Spring Boot 指标','https://docs.spring.io/spring-boot/reference/actuator/metrics.html')} · ${resource('Grafana 变量','https://grafana.com/docs/grafana/latest/visualizations/dashboards/variables/')}</p>`)}
 ${challenge('screening','旧版 900 次错 0 次，新版 100 次错 8 次，整体错误率是多少？',['4%','0.8%','8%'],1,'合并后共 1000 次请求，失败 8 次。新版单独看才是 8%。')}${topicNote('screening','整体很平稳时，我还会看哪条曲线？')}`)}
 ${nextLesson('#ops/query/'+[i,r,-1,t,w,0,desk.limit,desk.hold,'version'].join('/'),'下一站 · 按版本查流量')}`
}
function histTable(a){
 const n=a.total*.95,k=a.hist.findIndex(v=>v>=n);
 return `<p>每一格都包含更快的请求。例如 ≤ 200 ms 的格子也包含 ≤ 100 ms 的请求。找第一个达到 ${fmt(n)} 次的格子。</p><div class="bins">${a.hist.map((z,j)=>`<div class="${k===j?'hit':''}"><small>${Number.isFinite(bounds[j])?'≤ '+bounds[j]+' ms':'全部'}</small><b>${fmt(z)}</b></div>`).join('')}</div><p>这个桶下界是 ${bounds[k-1]||0} ms，估算时假设桶内均匀分布。用目标累计次数减去上一个桶的 ${fmt(a.hist[k-1]||0)} 次，再除以本桶新增次数 ${fmt(a.hist[k]-(a.hist[k-1]||0))}，就知道在这个区间里大约走了多少。桶越宽，估计可能越粗。</p>`
}
