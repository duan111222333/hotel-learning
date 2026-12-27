const setupFields=[
 ['采集目标端口','18080','8080'],
 ['采集路径','/actuator/prometheus','/metrics'],
 ['Grafana 数据源','Prometheus','Loki'],
 ['查询中的 job','hotel','payment']
];
const troubleNames=['端口不对','路径不对','数据源不对','标签不对','确实没流量','组合排查'];
function setupMenu(){
 const j=desk.fault;
 return `<div class="row samples">${troubleNames.map((s,i)=>btn(s,'loadTrouble('+i+')',j===i?'primary':'')).join('')}</div>
 <div class="gridpair"><section class="card lower"><div class="eyebrow">从程序到图表</div><h2>看板为什么没有数据？</h2>
 <p>想象 Prometheus 是定时抄表的人，Grafana 是把读数画成图的人。先选一个练习，再对照配置修正下方条件。按检查结果的顺序，找到第一处不通的地方。</p>
 <div class="read"><b>第一步 · 看程序实际开在哪</b><p>原全栈练习工程的三行配置</p>${preBox('server.address=127.0.0.1\nserver.port=18080\nmanagement.endpoints.web.exposure.include=health,prometheus')}<p>假设 JVM、Spring Boot 及指标依赖正常，使用默认的 Actuator 路径。采集程序和服务在同一台电脑、同一网络空间里，端口 18080 上只有本练习服务。</p></div>
 <h3>第二步 · 让两边的配置对起来</h3><div class="connectPicks">${setupFields.map(([label,x,y],k)=>panelSelect(label,[[0,x],[1,y]],desk.mask>>k&1,'toggleFault('+k+',+this.value)')).join('')}</div>
 ${btn('重新制造当前故障','loadTrouble('+j+')','link')}
 ${detail('要在哪里核对这些值？','<p>在练习项目的 application.properties 找端口。在 Prometheus 的采集目标状态里找最近一次抓取与错误。在 Grafana 的 Explore 确认数据源、查询标签和时区。真实生产环境请使用团队批准的内部访问方式。</p><p>127.0.0.1 指进程所在网络空间里的本机。如果采集程序在另一个容器里，照抄这个地址通常找不到宿主机上的应用。</p>')}
 </section><section class="card lower"><h2>当前检查结果</h2><div id="scrape" aria-live="polite"></div></section></div>
 ${blockBox('看一次完整的采集过程',`<p>下面是 Prometheus 采集配置片段。它说明要去哪里读。Grafana 查询的是保存下来的指标，通常不用它直接反复访问 Java 接口。</p>
 <div id="yml"></div>
 <p><b>每 15 秒抄一次表，为什么图上看 1 分钟？</b>前者是采集频率，后者是计算平均速度时回看的时长。想象 10:17 到 10:18 的读数依次是 20000、21500、23000、24500、26000。课堂用首尾差帮你心算。实际的 rate 会使用窗口内的样本，处理计数器重置，并向窗口边界估算。窗口内至少要有两个可用样本。</p>
 <p>up 是 Prometheus 为采集目标生成的指标。一次采集成功能证明这次读到了监控端点，不能证明所有业务接口都健康。上面模拟的是一个已配置的目标，未配置目标时也可能连 up 序列都不存在。</p>
 <p>后续查询课中的 hotel_http_requests_total 是为了方便练习自定义的名字。真实项目先检查实际暴露的指标名、单位和标签。</p>
 <div class="localLesson">${detail('用本机 Java 工程跟一次真实采集',localMetricsLesson())}</div>
 <div class="row">${resource('Spring Boot 监控端点','https://docs.spring.io/spring-boot/reference/actuator/endpoints.html')}${resource('Prometheus 配置','https://prometheus.io/docs/prometheus/latest/configuration/configuration/')}</div>
 ${challenge('collect','采集目标 up 为 1，但某个面板没有曲线。能断定没人访问吗？',['不能，先看指标名、数据源、标签和时间范围','能，采集成功说明没流量','必须先重启服务'],0,'up 为 1 只反映该目标上次抓取成功。没有匹配序列和匹配到了数值 0 是两件事。')}${topicNote('collect','实际没有数据时，我打算先检查什么？')}`)}
 <p>下一站会切换到另一批模拟数据。你将调查 10:18 前一分钟里的 6000 次查价，平均每秒 100 次。</p>
 ${nextLesson('#ops/grafana','进入新版查价案例')}`
}
function loadTrouble(j){desk.fault=j;desk.mask=[1,2,4,8,0,15][j];drawDesk()}
function toggleFault(i,v){desk.mask=(desk.mask&~(1<<i))|(v<<i);paintConnect()}
function paintConnect(){
 const {mask,fault}=desk,[port,path,db,job]=setupFields.map((row,i)=>row[1+(mask>>i&1)]);
 const failure=mask&1?'端口不相符，模拟连接失败。对照 server.port。':mask&2?'能到达程序，但这个路径返回 404。这里的指标在默认 Actuator 前缀下。':mask&4?'Prometheus 采到了数据，但 Loki 是日志数据源。这个查询需要指标数据源。':mask&8?'job 只配置为 hotel，查 payment 没有匹配的序列。筛选标签必须和实际样本一致。':'';
 const outcome=failure?'无可用曲线':fault===4?'0 次/秒':'100 次/秒';
 $('scrape').innerHTML=`<div class="checkPipe">${[['Java 服务','127.0.0.1:18080 · 运行中',false],['Prometheus 采集','up{job="hotel"} = '+(mask&3?0:1),mask&3],['Grafana 查询',db+' · job="'+job+'"',mask&12],['图表',outcome,mask]].map(([title,value,broken],i)=>`<div class="${broken?'off':''}"><small>${title}</small><b>${h(value)}</b></div>`).join('')}</div>
 <div class="result ${failure?'miss':'correct'}">${h(failure||(fault===4?'有连续样本，计数器一分钟内没有增加。这里可以画出一条值为 0 的水平线。':'各环节已接通。计数器从 20000 增到 26000。60 秒增加 6000 次，平均 100 次/秒。'))}</div>
 <div class="flatGraph ${failure?'nodata':''}">${failure?'No data':`<div style="bottom:${fault===4?0:65}%">${outcome}</div>`}</div><small>简化演示 · 每 15 秒采集一次，对比相隔 60 秒的读数</small>`;
 $('yml').innerHTML=preBox(`scrape_configs:
  - job_name: hotel
    scrape_interval: 15s
    metrics_path: ${path}
    static_configs:
      - targets: ['127.0.0.1:${port}']`);
 try{if(location.hash!==opsURL())history.replaceState(null,'',opsURL())}catch{}
 if(!mask){state['scrape'+fault]=true;save()}
}
