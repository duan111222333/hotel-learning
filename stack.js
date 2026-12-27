let selectedTopic=0,topicSearch='';
Object.assign(glossary,{
 中间件:'在业务代码和其他系统之间提供通用能力的软件。例如消息传递、缓存和请求转发。课堂也会把数据库、监控工具和平台放在一起比较，它们承担的角色并不相同。',
 服务:'运行着、能响应特定请求的程序。查价和下单可以在同一个程序，也可以分开提供服务。',
 实例:'服务运行起来的一份。三台机器可以各跑一份同一版本的查价服务。',
 路由:'根据请求路径、域名等条件决定交给哪个服务。例如 /api/quote 交给查价服务。',
 网关:'多个服务前面的统一入口，可以负责路由、身份检查和流量控制。',
 流量:'一段时间内有多少工作到来。请求流量看调用次数，网络流量看字节量，访客量看独立访客，三者单位不同。',
 QPS:'每秒查询次数。这里按每秒接口请求数统计，也常写作 RPS。600 次请求均匀分布在 60 秒内，平均每秒 10 次。',
 并发:'同一时刻尚未处理完的工作数量。每秒来 10 次、平均处理 2 秒，稳定时平均约 20 次在途。',
 延迟:'从某个开始时刻到结束时刻的时间差。1 秒等于 1000 毫秒。先确认是在用户侧还是服务内部测量。',
 P95:'把耗时从小到大排序，取第 95 百分位的时间。多台机器要合并分布再估算，不能简单平均各自的 P95。',
 '5xx':'以 5 开头的 HTTP 响应状态码。通常表示服务端或上游处理出现问题。只统计这类错误会漏掉业务拒绝等其他失败。',
 埋点:'在程序关键位置记录可观察数据。比如每完成一次查价，就把相应计数加一并记录耗时。',
 指标:'可以随时间比较的一组数字。比如当前排队数、每分钟请求量和每秒错误数。',
 标签:'给指标加上有限的维度，比如接口名、状态码和版本。每组不同标签值会形成单独的时间序列。',
 PromQL:'用来查 Prometheus 时间序列的语言。可以筛选标签、计算速率或聚合多台机器的数据。',
 'Counter 计数器':'累积事件次数。通常只增加，进程重启可能从零重新开始。适合计算每秒请求数。',
 'Gauge 仪表':'反映当前大小，可升可降，比如当前连接数或剩余库存。',
 'Histogram 直方图':'把很多次观测按数值区间归类。经典累计桶的 le 标签表示小于或等于某个上界。',
 'Trace 链路':'一次请求在不同处理环节留下的一组相关记录。Trace ID 用来关联整次请求。',
 'Span 跨度':'链路中的一个时间段。例如查缓存、等连接或调用供应商。父子步骤可能重叠。',
 高可用:'一个实例出故障时，其他实例或备用路径仍能维持必要的服务。还要验证切换是否真的有效。',
 SLO:'服务希望达到的目标。例如一个月内合格请求中至少 99.9% 成功。先约好窗口和成功的判定。',
 分区:'把一个主题里的事件分到多份有序日志，允许多个消费者并行处理。',
 限流:'控制一段时间内获准进入的请求量，保护后面的处理能力。',
 熔断:'对持续故障的依赖暂时停止正常调用，过段时间再少量试探。',
 降级:'依赖不可用时，暂时只保留能保证正确的功能。比如仍能看酒店介绍，实时价格显示暂不可用。',
 幂等键:'为同一次业务操作指定的稳定标识，重试时重复使用。还需要服务端持久化和检查它才有效。'
});
function openTopics(id){
 selectedTopic=topics.findIndex(t=>t.id===id);
 if(selectedTopic<0)selectedTopic=Math.max(0,topics.findIndex(t=>t.id===state.lastTopic));
 const a=topics[selectedTopic];state.lastTopic=a.id;save();
 const next=topics[selectedTopic+1];
 const [lab,min,max,step,init]=a.exercise;
 $('app').innerHTML=`<div class="layout topicLayout"><aside class="card stackIndex"><h2>中间件课堂</h2><p>${topics.length} 个主题 · 已答对 <b id="mxScore"></b></p><input type="search" value="${h(topicSearch)}" placeholder="找工具或问题" aria-label="搜索中间件" oninput="topicSearch=this.value;drawTopics()"><div id="topicList"></div></aside>
 <div class="stage"><div class="row mobileTopics"><select aria-label="选一节中间件课" onchange="location.hash='#stack/'+this.value">${sections.map((name,g)=>`<optgroup label="${name}">${topics.filter(t=>t.group===g).map(t=>`<option value="${t.id}" ${t.id===a.id?'selected':''}>${t.tool}</option>`).join('')}</optgroup>`).join('')}</select></div>
 <div class="row between"><div class="eyebrow">${sections[a.group]}　/　${a.tool}</div>${btn(icon('copy')+'复制本课链接','copyURL()','link')}</div><h1>${a.name}</h1>
 <div class="card explainer"><div class="heroMini"><div><h2>${a.question}</h2><p>${tutor.intro('stack/'+a.id)}</p></div>${art(['gate','db','queue','book','web','calc'][a.group])}</div>
 ${tutor.more('再看工程里的说法','<p>'+a.body+'</p>')}
 <div class="flowMini">${a.route.split('|').map((s,i)=>'<span><b>'+pad(i+1)+'</b>'+s+'</span>').join('')}</div></div>
 ${blockBox('先猜结果，再拖动试试',`<div class="experiment"><label class="row between" for="adjust"><b>${lab}</b><output id="labValue"></output></label>
 <input id="adjust" type="range" min="${min}" max="${max}" step="${step}" value="${init}" oninput="labAnswer(+this.value)"><div class="row between"><small>${min}</small>${btn('恢复初始值',"$('adjust').value="+init+";labAnswer("+init+")",'link')}<small>${max}</small></div><div id="labAnswer" aria-live="polite"></div></div><small>课堂按给定假设演算，结果不代表真实服务容量。</small>`)}
 ${blockBox('读一小段，找一个判断',tutor.guided('stack/'+a.id)+preBox(a.code)+'<p>'+a.readTip+'</p><div class="challenge"><b>容易踩的坑　</b>'+a.trap+'</div><div class="row"><a href="#lab/'+a.scene+'/0/2/0">回到业务流程</a><a href="full.html?day='+a.day+'">全栈第 '+a.day+' 天</a>'+resource('查原始资料',a.doc)+(a.go?'<a class="primary" href="'+a.go+'">配套实验</a>':'')+'</div>')}
 ${tutor.practice('stack/'+a.id)}
 ${a.id==='kafka'?partitionExercise():''}
 ${blockBox('',challenge(a.id,...a.test)+topicNote(a.id,'谁调用它？它慢了会影响哪一步？怎样验证？'))}
 ${next?nextLesson('#stack/'+next.id,'下一节 · '+next.name):nextLesson('#ops/case','综合排障挑战')}
 </div></div>`;
 drawTopics();labAnswer(init)
}
function drawTopics(){
 const q=topicSearch.trim().toLowerCase(),active=topics[selectedTopic];let found=0;
 $('mxScore').textContent=topics.filter(t=>savedPass(t.id)).length;
 $('topicList').innerHTML=sections.map((name,i)=>{
 const subset=topics.filter(t=>t.group===i&&[name,t.tool,t.name,t.question,t.body,t.trap,t.code].join(' ').toLowerCase().includes(q));
 found+=subset.length;
 return !subset.length?'':detail(name+'　'+subset.length,subset.map(t=>`<a class="topicRow ${t===active?'current':''}" href="#stack/${t.id}">${savedPass(t.id)?'✓ ':''}${t.name}<small>${t.tool}</small></a>`).join(''),!!q||active.group===i)
 }).join('');
 if(!found)$('topicList').textContent='没找到。试试 Kafka、缓存、超时或指标。';
 const selected=$('topicList').querySelector('.current');
 if(selected&&selected.offsetTop>$('topicList').clientHeight-70)$('topicList').scrollTop=selected.offsetTop-80
}
function labAnswer(n){
 const [out,why]=topics[selectedTopic].exercise[5](n);
 $('labValue').textContent=fmt(n);$('labAnswer').innerHTML='<b>'+h(out)+'</b><p>'+h(why)+'</p>'
}
function partitionExercise() {
 return detail('订单 r1 的短信还在等，先查哪个分区？',
   '<p>r1 的通知在分区 2。用末端位置减去已提交位置，算出每个分区落后多少个位置，这个差叫 Lag。</p>'+
   preBox('分区     末端位置    已提交位置\n 0          820         815\n 1          758         752\n 2         1000         301\n 3          957         955')+
   panelSelect('先看哪个分区？',[['','选择分区'],...ix(['分区 0','分区 1','分区 2','分区 3'])],'','checkPartition(this.value)')+
   '<p id="lagResult" role="status"></p>');
}
function checkPartition(value) {
 if(!value){$('lagResult').textContent='';return}
 const gaps=[5,6,699,2];
 $('lagResult').textContent=value==='2'
   ?'分区 2 落后 699 个位置。先查这个分区的发送速度和重试次数，再看消息是否集中到这里。'
   :'这个分区只落后 '+gaps[Number(value)]+' 个位置。比较另外三行的差值。';
}
function labLinks(){
 const options=[['gateway','mysql','prom'],['transaction','pool','threads'],['cache','prom','grafana'],['queue','kafka','ack'],['vector','evals','search'],['release','grafana','traces']][scene];
 return '<div class="row toolRefs"><small>本场景里的工具</small>'+options.map(id=>'<a href="#stack/'+id+'">'+topics.find(t=>t.id===id).tool.split(' · ')[0]+'</a>').join('')+'<a href="#ops'+(scene===1?'/grafana/2/1/-1/18/1/2':'')+'">看流量图</a></div>'
}
