'use strict';
const $=id=>document.getElementById(id),h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(t,a,c='',disabled=false)=>`<button class="${c}" type="button" onclick="${h(a)}" ${disabled?'disabled':''}>${t}</button>`;
const pad=n=>String(n).padStart(2,'0');
const key='journey.study.1',keys=[key,'roomStudy.v1','redis.sourcelab.724.v1'];
function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
let state=read(key),available=true;
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{available=false}}
let view='lab',scene=0,opt=0,nights=2,pos=0,current,lesson,timer,showCode=false;
const routeKey=()=>[scene,opt,nights].join('-'),url=()=>`#lab/${scene}/${opt}/${nights}/${pos}`;
const num=(x,d,max)=>Number.isInteger(+x)&&+x>=0&&+x<=max?+x:d;
function loadRoute(){
 stop();
 const [target,...args]=location.hash.slice(1).split('/');
 view=['library','review','overview','stack','start','ops'].includes(target)?target:'lab';
 const [s,o,n,p]=target==='lab'&&args.length?args:(state.last||[]);
 scene=num(s,0,5);opt=num(o,0,catalog[scene].choices.length-1);nights=scene===0?num(n,2,8):2;pos=num(p,0,24);
 showCode=false; render(args);scrollTo(0,0)
}
window.addEventListener('hashchange',loadRoute);
function locate(s,o=0,n=2,p=0){
 const t=`#lab/${s}/${o}/${n}/${p}`;
 if(location.hash===t)loadRoute();else location.hash=t
}
function header(){
 $('lex').innerHTML=icon('book')+'术语手册';
 $('nav').innerHTML=[['start','零基础导学'],['lab','流程课堂'],['overview','全景图'],['stack','中间件'],['ops','监控实战'],['library','课程目录'],['review','我的学习']].map(([u,t])=>`<a href="#${u}" ${view===u?'aria-current="page"':''}>${t}</a>`).join('')
}
function render(args=[]){
 header();
 if(view==='start')return starter();
 if(view==='stack')return openTopics(args[0]);
 if(view==='ops')return setupDesk(args);
 if(view==='overview')return overview();
 if(view==='library')return library();
 if(view==='review')return review();
 lesson=catalog[scene];current=buildScene(scene,opt,nights);pos=Math.min(pos,current.steps.length-1);
 $('app').innerHTML=`<div class="layout"><aside><div class="sideCard">${inn()}<div class="sideTitle"><b>松风小院</b><small>模拟酒店</small></div>
 <div class="stories">${catalog.map((c,i)=>btn(icon(c.icon)+c.label+(passed(i)?'<b class="tick">✓</b>':''),'locate('+i+')',scene===i?'sel':'')).join('')}</div></div>
 <div class="asideLinks"><h3>配套课堂</h3><a href="full.html">${icon('code')}AI 全栈 <small>30 天</small></a><a href="redis.html">${icon('layers')}Redis 源码 <small>7 天</small></a></div>
 </aside><section class="stage">
 <div class="smallNav"><select aria-label="选择场景" onchange="locate(+this.value)">${catalog.map((l,i)=>`<option ${i===scene?'selected':''} value="${i}">${l.label}</option>`).join('')}</select>${btn(icon('copy')+'学习位置','copyURL()','link')}</div>
 <div class="titleBlock"><div><div class="eyebrow">场景 ${pad(scene+1)} / 06　 ·　 ${lesson.label}</div><h1>${lesson.title}</h1><p>${lesson.sub}</p></div>${btn(icon('copy')+'复制学习位置','copyURL()','copylink')}</div>
 <div class="onramp"><a href="#start">${icon('book')}第一次学？从这里开始</a><a href="#ops/grafana">${icon('pulse')}体验 Grafana 看板</a></div>
 <div class="board card"><div class="options" id="options"></div><div class="map" id="map"></div>
 <div id="playbar"></div></div>
 <article class="card" id="explain" aria-live="polite"></article>
 ${labLinks()}<section class="card lower" id="recall"></section>
 <section class="card lower"><h2>接下来可以学什么</h2><p>看懂流程后，先选一节最想弄明白的课。</p><div class="related">${[lesson.full,lesson.redis].map((a,k)=>a.map(i=>linkDay(k,i)).join('')).join('')}</div></section>
 <div class="foot">浏览器教学模拟 · 无真实订单或支付 · <a href="#review">管理本机进度</a></div>
 </section></div>`;
 drawOptions();stepView();recall()
}
function drawOptions(){
 $('options').innerHTML='<span class="typeLabel">'+(scene?'换个情况':'试算条件')+'</span>'+lesson.choices.map((c,i)=>btn(c,'change('+i+','+nights+')',i===opt?'choice':'')).join('')+
 (scene===0?`<div class="counter">${btn('−','change(opt,nights-1)','',nights===0)}<b>${nights} 晚</b>${btn('＋','change(opt,nights+1)','',nights===8)}</div>`:'')
}
function change(o,n){
 stop();opt=o;nights=n;pos=0;showCode=false;current=buildScene(scene,opt,nights);drawOptions();stepView();recall()
}
function stepView(){
 const {steps}=current,now=steps[pos],prev=steps[pos-1],end=pos===steps.length-1;
 state.last=[scene,opt,nights,pos];
 if(end)state['seen'+scene]=true;
 save();
 try{if(location.hash!==url())history.replaceState(null,'',url())}catch{}
 const currentNode=now.node,from=prev?.node??currentNode;
 $('map').innerHTML=`<div class="nodes">${lesson.nodes.map(([pic,t,work],i)=>{
  const first=steps.findIndex(k=>k.node===i),used=steps.slice(0,pos).some(k=>k.node===i);
  const a=steps.findIndex((k,j)=>k.node===i&&j>pos);
  return btn(art(pic)+'<b>'+t+'</b><small>'+(first<0?'本次跳过':work)+'</small>','gotoStep('+(a>=0?a:first)+')','node '+(currentNode===i?'focus':used?'used':''),first<0)
 }).join('')}
 <div class="rail"></div><div class="journey" style="left:${12.5+25*Math.min(from,currentNode)}%;width:${Math.abs(from-currentNode)*25}%"></div>
 <div class="packet" style="--origin:${12.5+25*from}%;--arrive:${12.5+25*currentNode}%">${icon('mail')}</div></div>`;
 $('playbar').innerHTML=`<div class="controls"><div class="playgroup">${btn(icon(timer?'pause':'play')+(timer?'暂停':'自动演示'),'play()','sub')}${btn(icon('undo')+'重来','gotoStep(0)','reset')}</div>
 <div class="progress"><small>第 ${pos+1} / ${steps.length} 步</small><div class="bars">${steps.map((k,i)=>`<button onclick="gotoStep(${i})" title="${h(k.title)}" aria-label="第 ${i+1} 步" class="${i<=pos?'past':''}"></button>`).join('')}</div></div>
 <div class="playgroup">${btn('上一步','gotoStep(pos-1)','',!pos)}${btn(end?'做道小题':'下一步',end?'toQuiz()':'gotoStep(pos+1)','primary')}</div></div>`;
 $('explain').innerHTML=`<div class="row between"><span class="badge">${icon('lamp')}${lesson.nodes[now.node][1]}</span>${btn(icon('code')+(showCode?'收起代码':'看这几行代码'),'toggleCode()','link')}</div>
 <h2>${h(now.title)}</h2><p>${h(now.body)}</p>
 <div class="receipt"><div><small>这一步拿到</small><b>${h(now.input)}</b></div><span aria-hidden="true">→</span><div><small>${end?'最终结果':'这一步交出'}</small><b>${h(now.output)}</b></div></div>
 ${showCode?source(now):''}
 <div class="terms"><small>点词看解释</small>${now.terms.map(t=>btn(t,"dict('"+t+"')",'term')).join('')}</div>`;
 if(!available)$('explain').insertAdjacentHTML('beforeend','<p>浏览器无法保存进度，可以在我的学习里备份。</p>')
}
function source(t){
 const demo=t.src.startsWith('~');
 const [k,range]=t.src.split(':'),[a,b]=demo?[1,1]:range.split('-').map(Number);
 const [f,src]=demo?['教学示意',t.src.slice(1).split('\\n')]:snippets[k];
 const lines=demo?src:Array.from({length:(b||a)-a+1},(_,i)=>src[a-1+i]);
 const indent=Math.min(...lines.filter(l=>l.trim()).map(l=>l.search(/\S/)));
 return `<div class="code"><div>${h(f)}${demo?'':'　·　第 '+range+' 行'}</div>${lines.map((l,i)=>'<code><i>'+String(a+i)+'</i><span>'+h(l.slice(indent))+'</span></code>').join('')}</div><p class="read"><b>怎么读　</b>${h(t.explain)}</p>`
}
function stop(){clearTimeout(timer);timer=null}
function gotoStep(i){stop();pos=Math.max(0,Math.min(i,current.steps.length-1));stepView()}
function play(){
 if(timer){stop();stepView();return}
 if(pos===current.steps.length-1)pos=0;
 function next(){
  timer=pos<current.steps.length-1?setTimeout(()=>{pos++;next()},8500):null;stepView()
 }
 next()
}
function toggleCode(){
 stop();showCode=!showCode;stepView();
 if(showCode){
  let excess=$('explain').getBoundingClientRect().bottom-innerHeight+8;
  let room=$('playbar').getBoundingClientRect().top-10;
  if(excess>0&&room>0)scrollBy({top:Math.min(room,excess),behavior:'smooth'})
 }
}
function toQuiz(){stop();stepView();$('recall').scrollIntoView({block:'start'})}
function passed(s){return Object.keys(state).some(k=>k.startsWith('right'+s+'-')&&state[k])}
function recall(){
 const q=current.recall,k=routeKey(),answer=state['guess'+k],ok=q.correct===answer;
 $('recall').innerHTML=`<div class="eyebrow">换你来判断</div><h2>${h(q.ask)}</h2>
 <div class="answers">${q.choices.map((c,i)=>btn('<b>'+('ABC'[i])+'</b>'+h(c),'grade('+i+')',i===answer?ok?'correct':'miss':'')).join('')}</div>
 ${answer===undefined?'':`<p class="result ${ok?'correct':'miss'}">${ok?'答对了。':'再试一次。'}${h(q.reason)}</p>`}
 <div class="challenge"><b>再试一次</b>　${h(current.task)}</div>
 <details><summary>用自己的话讲一遍</summary><textarea aria-label="复述笔记" oninput="state['note'+scene]=this.value;save()" maxlength="3000" rows="4" placeholder="谁发出请求？谁做决定？结果怎么回到页面？">${h(state['note'+scene])}</textarea><p>本场景笔记会自动保存在当前浏览器。</p></details>
 <div class="row between">${btn('回到流程','topView()','link')}${scene<5?btn('下一课 · '+catalog[scene+1].label,'locate(scene+1)','primary'):'<a class="primary" href="#library">进入课程目录</a>'}</div>`
}
function grade(i){stop();stepView();let k=routeKey();state['guess'+k]=i;state['right'+k]=i===current.recall.correct;save();recall();const row=document.querySelectorAll('.stories button')[scene];if(passed(scene)&&!row.querySelector('.tick'))row.insertAdjacentHTML('beforeend','<b class="tick">✓</b>');if(!passed(scene))row.querySelector('.tick')?.remove()}
function topView(){scrollTo(0,0)}
function popup(t,html){$('dialog').innerHTML='<div class="row between"><h2>'+h(t)+'</h2>'+btn('关闭',"$('dialog').close()")+'</div>'+html;$('dialog').showModal();$('dialog').scrollTop=0}
function dict(term){
 if(timer){stop();stepView()}
 popup(term||'术语手册',term?'<p>'+h(glossary[term])+'</p>':'<input id="dictSearch" placeholder="查一个词，比如接口" aria-label="查找术语" oninput="listTerms(this.value)"><div id="termsList"></div>');
 if(!term)listTerms('')
}
function listTerms(t){$('termsList').innerHTML=Object.entries(glossary).filter(r=>r.join('').toLowerCase().includes(t.trim().toLowerCase())).map(([k,v])=>'<details><summary>'+h(k)+'</summary><p>'+h(v)+'</p></details>').join('')||'换一个关键词试试。'}
async function copyURL(){
 if(timer){stop();stepView()}
 const v=location.href.split('#')[0]+(view==='ops'?opsURL():view==='stack'?'#stack/'+topics[selectedTopic].id:url());
 let msg='把下面的网址复制到另一台设备，打开就能回到这一步。';
 if(location.protocol==='file:')msg='这是离线文件。跨设备请打开网页版，再复制学习位置。';
 else try{await navigator.clipboard.writeText(v);msg='已复制网址。在另一台设备上打开，就会回到这一步。'}catch{}
 popup('继续刚才的步骤','<p>'+msg+'</p><input aria-label="当前位置" readonly onclick="this.select()" value="'+h(v)+'"><p>链接只保留课堂位置和看板筛选条件。手改的查询请另存到笔记。学习记录可在“我的学习”里备份。</p>')
}
function linkDay(k,i){return `<a class="day" href="${k?'redis':'full'}.html?day=${i}"><small>${k?'Redis':'全栈'} · 第 ${i} 天</small>${h(allDays[k][i-1])}</a>`}
function library(){
 $('app').innerHTML=`<div class="inside"><div class="eyebrow">学习路线</div><h1>先走一趟，再读代码</h1><p>第一次来，建议先试“查房价”。每节课开头都能回到对应的流程图。</p>
 <div class="row"><a class="primary" href="#start">七站零基础导学</a><a href="#overview">打开全景图</a></div>${extensions()}
 <div class="related">${catalog.map((l,i)=>btn(icon(l.icon)+l.label,'locate('+i+')')).join('')}</div>${allDays.map((a,k)=>`<section class="card lower"><div class="row between"><h2>${k?'Redis 源码 · 7 天':'AI 全栈 · 30 天'}</h2><a class="primary" href="${k?'redis':'full'}.html">继续课堂</a></div>
 <p>${k?'先学全栈第 16 天的缓存场景，再跟进 Redis 内部。':'从变量开始，到第 8 天再跨文件。网页可做互动题，真正运行 Java 工程需要电脑上的配套项目。'}</p>
 <div class="related">${a.map((_,i)=>linkDay(k,i+1)).join('')}</div></section>`).join('')}</div>`
}
function review(){
 $('app').innerHTML=`<div class="inside"><div class="eyebrow">学习记录</div><h1>我的学习</h1><p>在同一个浏览器里自动保存。换手机或电脑前，可用备份带走三部分进度和笔记。</p>
 <div class="totals">${['流程答对','全栈完成','Redis 完成'].map((t,i)=>'<div class="card"><small>'+t+'</small><b>'+(i?Object.values(read(keys[i]).done||{}).filter(Boolean).length:catalog.filter((l,n)=>passed(n)).length)+' / '+[6,30,7][i]+'</b></div>').join('')}</div>
 ${myExtras()}<section class="card lower"><div class="row between"><h2>场景复习</h2><a href="#lab" class="primary">继续学习</a></div>
 ${catalog.map((l,i)=>`<details><summary>${l.label}　<small>${passed(i)?'已答对':state['seen'+i]?'待练习':'继续跟读'}</small></summary><p class="note">${h(state['note'+i]||'还没有写复述笔记。')}</p>${btn('重走流程','locate('+i+')')}</details>`).join('')}
 </section><section class="card lower"><h2>换设备学习</h2><p>只想接着看，用流程页的“复制学习位置”。还想保留笔记和课堂进度，就下载备份并在另一台设备导入。这里也兼容原来两套离线课堂各自导出的进度文件。</p>
 <div class="row">${btn('下载全部进度','backup()','primary')}<label class="upload">导入学习记录<input type="file" accept=".json" onchange="restore(this)"></label></div><p id="message" role="status"></p><small>进度不会自动上传。文件包含你写的笔记，请妥善保管。</small></section></div>`
}
function backup(){
 const a=document.createElement('a'),b=new Blob([JSON.stringify({edition:'journey1',states:[state,read(keys[1]),read(keys[2])]})],{type:'application/json'});
 a.href=URL.createObjectURL(b);a.download='住一晚-三课进度.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function restore(el){
 try{
 const f=el.files[0];if(!f)return;if(f.size>1e7)throw Error();
 const data=JSON.parse(await f.text(),(k,v)=>['__proto__','constructor','prototype'].includes(k)?undefined:v);
 let rows=data.edition==='journey1'?data.states:data.edition==='room30'?[null,data.state,null]:data.course===keys[2]?[null,null,data.state]:[];
 if(!Array.isArray(rows)||rows.length!==3||!rows.some(Boolean)||rows.some(x=>x!==null&&(!x||typeof x!=='object'||Array.isArray(x))))throw Error();
 if(rows[0]?.last&&(!Array.isArray(rows[0].last)||!rows[0].last.every(Number.isInteger)))throw Error();
 if(!confirm('用备份替换所含课堂的进度和笔记？只导入单课时，其他课程保持原样。'))return;
 const old=keys.map(k=>localStorage.getItem(k));
 try{rows.forEach((v,i)=>{if(v)localStorage.setItem(keys[i],JSON.stringify(v))})}catch(e){old.forEach((v,i)=>v===null?localStorage.removeItem(keys[i]):localStorage.setItem(keys[i],v));throw e}
 state=read(key);review();$('message').textContent='进度已导入。'
 }catch{$('message').textContent='导入失败。请检查是否是课堂导出的进度文件，并确保有足够的存储空间。'}finally{el.value=''}
}
document.addEventListener('keydown',e=>{if(view!=='lab'||$('dialog').open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();gotoStep(pos+(e.key==='ArrowRight'?1:-1))}});
loadRoute();
