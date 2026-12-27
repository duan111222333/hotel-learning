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
 const locked=/^call[012]$/.test(id) && !state['evidenceOK'+id.slice(-1)];
 return '<div class="training" id="train'+id+'" '+(locked?'hidden':'')+'>'+showTraining(id)+'</div>'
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
function myExtras(){
 const all=topics.map(t=>[t.id,t.name,'#stack/'+t.id]).concat(opsTests.map(([id,title,route])=>[id,title,'#ops/'+route]));
 const good=all.filter(([id])=>savedPass(id)).length,miss=all.filter(([id])=>state['check_'+id]===false);
 const notes=all.concat([['report','排障报告','#ops/case']]).filter(([id])=>state['memo_'+id]);
 const previous=walkthroughTitles.filter((_,i)=>state['mile'+i]).length;
 return blockBox('导学与实战',`<div class="readouts"><div><b>${walkthroughTitles.filter((_, index) => state['walkPassed' + index]).length} / ${walkthroughTitles.length}</b><small>主课已验证</small></div><div><b>${good} / ${all.length}</b><small>中间件与监控题</small></div><div><b>${miss.length}</b><small>待订正</small></div></div><div class="row"><a href="#start">继续主课</a><a href="#stack">中间件课堂</a><a href="#ops">流量实战</a></div>
 ${previous?'<small>旧版导学自评已掌握 '+previous+' / 7，主课按实际答题单独记录。</small>':''}
 ${miss.length?'<h3>再做一遍</h3><div class="row">'+miss.map(([,title,route])=>'<a href="'+route+'">'+h(title)+'</a>').join('')+'</div>':''}
 ${notes.map(([id,title,route])=>detail('笔记 · '+h(title),'<p class="note">'+h(state['memo_'+id])+'</p><a href="'+route+'">回到这一节</a>')).join('')}`)
}
function nextLesson(href,label){
 return '<div class="continue"><a href="#review">复习记录</a><a class="primary" href="'+href+'">'+label+'</a></div>'
}
