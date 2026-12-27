const blockBox=(title,body,c='')=>`<section class="card lower ${c}">${title?'<h2>'+title+'</h2>':''}${body}</section>`;
const detail=(t,body,open=false)=>`<details ${open?'open':''}><summary>${t}</summary>${body}</details>`;
const preBox=(s,c='')=>`<pre class="example ${c}">${h(s)}</pre>`;
const resource=(t,href)=>`<a href="${h(href)}" target="_blank" rel="noreferrer">${h(t)}</a>`;
const panelSelect=(label,items,sel,fn)=>`<label class="selector"><small>${label}</small><select aria-label="${label}" onchange="${h(fn)}">${items.map(([value,t])=>`<option value="${h(value)}" ${value==sel?'selected':''}>${h(t)}</option>`).join('')}</select></label>`;
const ix=(a,offset=0)=>a.map((t,i)=>[i+offset,t]);
const topicNote=(id,tip)=>detail('写下你的理解',`<textarea maxlength="2400" aria-label="复习笔记" rows="4" placeholder="${h(tip)}" oninput="state['memo_${id}']=this.value;save()">${h(state['memo_'+id])}</textarea><small>保存在本浏览器，可随全部进度导出。</small>`);
const savedPass=id=>state['check_'+id]===true;
let liveQuizzes=new Map();
function challenge(id,question,answers,correct,why){
 liveQuizzes.set(id,{question,answers,correct,why});
 return '<div class="training" id="train'+id+'">'+showTraining(id)+'</div>'
}
function showTraining(id){
 const {question,answers,correct,why}=liveQuizzes.get(id),sel=state['answer_'+id],ok=sel===correct;
 return `<div class="eyebrow">${ok?'已答对 · 试着解释给同学听':'停一下，先自己判断'}</div><h3>${h(question)}</h3>
 <div class="answers">${answers.map((v,i)=>btn('<b>'+('ABCD'[i])+'</b>'+h(v),"checkTrain('"+id+"',"+i+")",sel!==i?'':ok?'correct':'miss')).join('')}</div>
 ${Number.isInteger(sel)?'<p class="result '+(ok?'correct':'miss')+'" role="status"><b>'+(ok?'答对了。':'再比较一下。')+'</b>'+h(why)+'</p>':''}`
}
function checkTrain(id,k){
 const ok=liveQuizzes.get(id).correct===k;
 state['answer_'+id]=k;state['check_'+id]=ok;save();$('train'+id).innerHTML=showTraining(id);
 if(view==='stack')drawTopics()
}
function extensions(){
 return `<div class="moreLessons"><a href="#stack">${icon('layers')}<span><b>中间件课堂</b><small>从一次请求认识 ${topics.length} 个技术主题</small></span></a><a href="#ops">${icon('pulse')}<span><b>流量与排障实战</b><small>Grafana · PromQL · 日志 · 告警</small></span></a></div>`
}
function starter(){
 const path=[
 ['先看懂一次请求','不装软件，先认识前端、后端和数据库。','把 A 房设成 2 晚，点“下一步”。沿路记下谁给晚数、谁给单价、谁相乘。再改成 0 晚，看看哪一步被跳过。','能说清 640 元是怎么算出来的。','#lab/0/0/2/0','走一次查价','full.html?day=1','Java 变量'],
 ['把人话和代码对上','每次只看一个方法。','在流程里点“看这几行代码”。把 return 读作“把结果交回去”，用纸遮住下一行。再读一遍全栈第 3 天，跟着参数走。','能指出一个输入和一个返回值。','#lab/0/0/2/5','找到乘法','full.html?day=3','方法与返回'],
 ['读懂网站入口','浏览器通过 HTTP 问后端，网关帮请求找对服务。','对照地址 /api/quote 和 @GetMapping。改一个房型，找到变化的字段。再看看网关限流，理解为什么请求有时到不了方法。','能区分请求被拒绝、参数错和记录不存在。','#stack/gateway','网关实验','full.html?day=10','接口带读'],
 ['数据怎么存，为什么会快','从数据库的原始记录到 Redis 的一份短期副本。','走一遍查库，再走一遍缓存命中。把命中率调低，预测数据库每秒要多接多少请求。','解释缓存未命中和酒店售罄的区别。','#stack/cache','调整命中率','redis.html?day=1','进入 GET 内部'],
 ['让一次下单只生效一次','理解事务、重复请求和消息队列。','重复提交订单，再给通知服务增加积压。先看库存有没有多扣，再看通知为什么迟到。','能区分订单已写入和消息已送达。','#stack/queue','队列实验','#lab/1/1/2/0','重试一笔预订'],
 ['看懂流量，再写一句查询','从请求次数、秒数入手，学会算 QPS 和错误率。','在看板选查价、新版、1 分钟。用 48 ÷ 600 验算错误率。然后换成所有版本，看总图会漏掉什么。','能说明 Grafana 的数字是从哪里来的。','#ops/grafana','打开看板','#ops/query','手写查询'],
 ['查慢请求，交一份排障结论','用证据串起日志、链路和告警。','对比新旧版本，找一条有问题的请求。先说你观察到了什么，再说你还需要哪条证据。','不看提示完成三道排障任务。','#ops/case','独立排障','full.html?day=21','故障复盘']
 ];
 $('app').innerHTML=`<div class="inside learn"><div class="eyebrow">第一次学 · 每次 15 到 30 分钟</div><h1>先跟一笔房费走，再学工具</h1>
 <p>这七站是原来两门课的入门路线。已经能完成某站的验收，就直接跳到下一站。无需提前学完 Java 或 C。</p>
 ${path.map(([t,sub,body,goal,a,b,c,d],i)=>`<section class="card lower mile"><div class="row between"><h2>${i+1}. ${t}</h2><button id="mile${i}" class="${state['mile'+i]?'correct':''}" onclick="toggleMile(${i})">${state['mile'+i]?'✓ 已掌握':'我能做到了'}</button></div><p><b>${sub}</b>${body}</p><div class="challenge">验收　${goal}</div><div class="row"><a class="primary" href="${a}">${b}</a><a href="${c}">${d}</a></div></section>`).join('')}${extensions()}<p>完成导学后，回到<a href="#library">课程目录</a>继续系统学习。代码和工具示例均使用教学数据。</p></div>`
}
function toggleMile(i){
 state['mile'+i]=!state['mile'+i];save();
 const el=$('mile'+i);el.textContent=state['mile'+i]?'✓ 已掌握':'我能做到了';el.classList.toggle('correct',state['mile'+i])
}
function myExtras(){
 const all=topics.map(t=>[t.id,t.name,'#stack/'+t.id]).concat(opsTests.map(([id,title,route])=>[id,title,'#ops/'+route]));
 const good=all.filter(([id])=>savedPass(id)).length,miss=all.filter(([id])=>state['check_'+id]===false);
 const notes=all.concat([['report','排障报告','#ops/case']]).filter(([id])=>state['memo_'+id]);
 return blockBox('导学与实战',`<div class="readouts"><div><b>${Array.from({length:7},(_,i)=>state['mile'+i]).filter(Boolean).length} / 7</b><small>入门验收</small></div><div><b>${good} / ${all.length}</b><small>中间件与监控题</small></div><div><b>${miss.length}</b><small>待订正</small></div></div><div class="row"><a href="#start">继续导学</a><a href="#stack">中间件课堂</a><a href="#ops">流量实战</a></div>
 ${miss.length?'<h3>再做一遍</h3><div class="row">'+miss.map(([,title,route])=>'<a href="'+route+'">'+h(title)+'</a>').join('')+'</div>':''}
 ${notes.map(([id,title,route])=>detail('笔记 · '+h(title),'<p class="note">'+h(state['memo_'+id])+'</p><a href="'+route+'">回到这一节</a>')).join('')}`)
}
function nextLesson(href,label){
 return '<div class="continue"><a href="#review">复习记录</a><a class="primary" href="'+href+'">'+label+'</a></div>'
}
