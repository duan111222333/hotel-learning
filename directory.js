// The directory is also the reading surface. Each row points to one existing lesson.
const fullGoals = [
  '用 Java 变量算房费，给整单加一次清洁费',
  '写出连住优惠，验证刚好满 3 晚的情况',
  '看懂传入的参数，找出提前返回的位置',
  '用循环把每晚的价格加起来',
  '解释两个人修改同一份库存时会发生什么',
  '过滤售罄房型，把重复的搜索结果去掉',
  '找出边界条件写错的那一行',
  '从查价按钮追到 SQL，再跟回网页',
  '用 Git 记录一次修改，用 Maven 跑测试',
  '跟着 Spring 接口区分 200、400 和 404',
  '写 SQL 查出有库存的房型并按价格排序',
  '读懂关联查询和索引，核对统计结果',
  '模拟两位客人同时抢最后一间房',
  '验证重复下单与取消会不会多扣或多还',
  '去陌生项目里找到保存数据的方法',
  '画出 Redis 缓存过期前后的数据路径',
  '判断订单通知重发时该怎样处理',
  '用 Linux 命令找出同一笔请求的日志',
  '读 Prometheus 指标，在 Grafana 查流量',
  '练习 OneOps 灰度发布和回滚流程',
  '对比两个版本的指标，写出故障复盘',
  '从网页按钮追到响应，修改房价显示',
  '防止旧请求覆盖最新的房价',
  '判断酒店助手什么时候需要追问',
  '追踪 RAG 怎样找出正确的酒店条款',
  '为 AI 设计只读工具并检查权限',
  '修复两条错误回答，再用旧题验证',
  '完成 A 房连住优惠，补上对应测试',
  '找出 AI 写错的优惠规则并给出证据',
  '独立完成 B 房的新需求并检查旧功能'
];
const redisGoals = [
  '追踪 GET 命中、缺失和类型错误三条路',
  '把网络里的命令拆成参数，再找到处理函数',
  '比较 320 和 0320 的存储方式',
  '用 SET 和 NX 判断旧房价能否被覆盖',
  '沿着字典查找一个房价键',
  '比较到期前后的读操作和删除时机',
  '沿着 AOF 和 RDB 找回重启前的数据'
];
const mainGoals = [
  '分清网页、后端和数据库各自做什么',
  '点读 Java，找到单价与晚数相乘的地方',
  '补写计价公式，再试 0 晚和 7 晚',
  '判断 Redis 命中和过期后该去哪取价',
  '重试订单 r1，核对库存和短信状态',
  '模拟两次请求，算出平均每秒查价次数',
  '用版本错误率和日志找到慢请求'
];
const monitoringGoals = [
  ['connect','接通 Prometheus','排查空图，区分没有数据和零流量','collect'],
  ['grafana','看懂 Grafana 图表','对比两个版本的流量、错误率与 P95','screening'],
  ['query','动手写 PromQL','按接口和版本查询过去 5 分钟的流量','promql'],
  ['logs','查日志和调用链','搜索 503，找到最慢的一步','trace'],
  ['alert','配置告警','调整阈值，找出何时触发告警','alarm'],
  ['case','独立排障','核对 3 个案例的证据，写一份交接记录','case']
];
const engineeringGoals = {
  http:'跟着浏览器从查域名走到发 HTTP 请求',
  cdn:'调整 CDN 命中率，算出多少图片要回源',
  gateway:'少一台机器，算算 Nginx 怎样分流',
  rpc:'调整响应时间，找出 RPC 什么时候超时',
  mysql:'读 MySQL 执行计划，比较两种查询要扫几行',
  transaction:'模拟同时抢房，检查 MySQL 会不会超卖',
  pool:'调长连接占用时间，看连接池何时开始排队',
  cache:'改变 Redis 命中率，算数据库每秒要查几次',
  search:'用 Elasticsearch 找酒店，判断库存该去哪查',
  queue:'比较收发速度，算出消息队列积压多少条',
  kafka:'改变消费者人数，看 Kafka 怎样分配分区',
  ack:'跟着一条 RabbitMQ 消息看确认和重试',
  threads:'给 Java 线程池加任务，找出哪些会排队',
  limit:'模拟流量突然增加，算出能放行多少请求',
  breaker:'改变每层重试次数，算下游实际收到多少次',
  config:'查看 Nacos 配置变更后哪些实例还没更新',
  docker:'给 Docker 容器分配内存，看看堆外还剩多少',
  k8s:'改变就绪数量，看 Kubernetes 把流量发给谁',
  release:'模拟 OneOps 灰度，估算新版本影响范围',
  prom:'用 Prometheus 把一分钟的请求数换算成每秒',
  grafana:'换一个 Grafana 时间窗口，观察流量尖峰',
  hist:'改变慢请求的比例，比较 P95 和 P99',
  logs:'缩小时间范围，用 Loki 定位一条异常日志',
  traces:'读调用链，算出两个并行请求总共等了多久',
  alertmanager:'计算可容忍的失败数，判断何时应该告警',
  vector:'调整 RAG 返回条数，看能否找对酒店政策',
  evals:'核对一批测试题，判断 AI 助手能否上线'
};

function buildDirectory() {
  const groups=[];
  function addGroup(id, title, rows) {
    const group={id,title,rows};
    rows.forEach((row,i)=>{
      row.group=group;
      row.number=i+1;
    });
    groups.push(group);
  }
  addGroup('start','入门 · 跟着查价学全栈',walkthroughTitles.map((title,i)=>({
    title, goal:mainGoals[i], path:'start/'+(i+1), keywords:walkLessons[i].label
  })));
  [fullGoals,redisGoals].forEach((goals,k)=>{
    const id=k?'redis':'full';
    addGroup(id,k?'Redis 源码 · 7 天':'AI 全栈 · 30 天',allDays[k].map((title,i)=>({
      title, goal:goals[i], path:id+'/'+(i+1), keywords:'第'+(i+1)+'天 '+(k?'C 语言':'D'+String(i+1).padStart(2,'0')+(i<10?' Java':''))
    })));
  });
  addGroup('ops','监控排障 · 6 个实验',monitoringGoals.map(([mode,title,goal,check])=>({
    title,goal,check,path:'ops/'+mode
  })));
  addGroup('stack','中间件与工程 · 27 课',topics.map(t=>({
    title:t.name, goal:engineeringGoals[t.id]||t.tool, path:'stack/'+t.id, keywords:[sections[t.group],t.id,t.tool,t.question].join(' '),check:t.id
  })));
  addGroup('lab','酒店业务 · 流程图',[
    {title:'系统全景图',goal:'从一次请求看各个组件怎样配合',path:'overview'},
    ...catalog.map((scene,i)=>({title:scene.label,goal:scene.title,path:'lab/'+i+'/0/2/0'}))
  ]);
  return groups;
}

const readingGroups=buildDirectory();
const directoryRows=readingGroups.flatMap(group=>group.rows);
const mobileReader=matchMedia('(max-width: 850px)');
let activeLesson;
let currentReadingPath='';
let outlineSearch='';
let outlineTop=0;
let resultsTop=0;
let renderedPath='';
let activeProgress=false;
const inDirectory=()=>document.body.classList.contains('studying');
const listOnly=()=>mobileReader.matches && inDirectory() && !document.body.classList.contains('readingLesson');
const jumpNames={start:'入门',full:'全栈',redis:'Redis',ops:'监控',stack:'中间件',lab:'流程图'};

function resolveLesson(route) {
  const [type,key]=route.split('/');
  if(type==='overview')return directoryRows.find(row=>row.path==='overview');
  const group=readingGroups.find(group=>group.id===type);
  if(!group)return;
  return group.rows.find(row=>row.path.split('/')[1]===key);
}

function progressFor(row,days) {
  const i=row.number-1;
  switch(row.group.id){
    case 'start':return walkPassed(i);
    case 'full':return !!days.full.done?.[i+1];
    case 'redis':return !!days.redis.done?.[i];
    case 'lab':return i>0 && passed(i-1);
    case 'ops':if(row.check==='case')return ['call0','call1','call2'].every(savedPass);
  }
  return savedPass(row.check);
}

function suggestedPath() {
  const last=typeof state.lastReading==='string' && resolveLesson(state.lastReading);
  if(last){
    if(last.group.id==='start' && walkPassed(last.number-1) && !walkthroughTitles.every((_,i)=>walkPassed(i))){
      return walkRoute(num(state.walkNext,0,6)).slice(1);
    }
    return state.lastReading;
  }
  if(!walkthroughTitles.every((_,i)=>walkPassed(i)))return 'start/'+(num(state.walkNext,0,6)+1);
  const full=read(keys[1]), redis=read(keys[2]);
  return (redis.studyTime||0)>(full.studyTime||0)
    ? 'redis/'+(num(redis.day,0,6)+1)
    : 'full/'+Math.max(1,num(full.day,1,30));
}

function setupOutline() {
  $('outline').innerHTML=`<div class="outlineHead">
    <h1>课程目录</h1>
    <label class="courseQuery">${icon('search')}<input type="search" id="courseQuery" placeholder="搜索课程，如 Java、查价、Redis" aria-label="搜索全部课程" maxlength="60"></label>
    <div class="groupJumps" role="group" aria-label="快速定位课程">
      ${readingGroups.map(g=>`<button onclick="jumpToGroup('${g.id}')" title="${g.title}">${jumpNames[g.id]}</button>`).join('')}
    </div>
    <div id="mobileResume"></div>
  </div>
  <div id="courseRows" aria-label="按学习顺序排列的课程"></div>`;
  $('courseQuery').value=outlineSearch;
  $('courseQuery').oninput=event=>{
    outlineSearch=event.target.value;
    resultsTop=0;
    drawCourseList();
    $('courseRows').scrollTop=outlineSearch?0:outlineTop;
  };
  $('courseRows').onscroll=()=>{
    if(!$('courseRows').clientHeight)return;
    if(outlineSearch)resultsTop=$('courseRows').scrollTop;
    else outlineTop=$('courseRows').scrollTop;
  };
}

function jumpToGroup(id) {
  if(!id)return;
  outlineSearch='';
  $('courseQuery').value='';
  drawCourseList();
  $('courseRows').scrollTop=$('group-'+id).offsetTop;
}

function drawCourseList() {
  const list=$('courseRows');
  const lastTop=list.scrollTop;
  const words=outlineSearch.trim().toLowerCase().replace(/普罗米修斯/g,'prometheus')
    .replace(/grafuna/g,'grafana').replace(/格拉法纳/g,'grafana').split(/\s+/).filter(Boolean);
  const days={full:read(keys[1]),redis:read(keys[2])};
  activeProgress=progressFor(activeLesson,days);
  let count=0;
  list.innerHTML=readingGroups.map(group=>{
    const matches=group.rows.filter(row=>{
      const text=[group.title,row.title,row.goal,row.keywords].join(' ').toLowerCase();
      return words.every(word=>text.includes(word));
    });
    if(!matches.length)return '';
    count+=matches.length;
    const finished=group.rows.filter(row=>progressFor(row,days)).length;
    const progress=group.id==='lab'?'':`<small>${finished} / ${group.rows.length}</small>`;
    return `<section id="group-${group.id}">
      <h2>${h(group.title)}${progress}</h2>
      ${matches.map(row=>{
        const done=progressFor(row,days);
        const serial=group.id==='lab'?row.number-1:row.number;
        const status=done?'已完成':serial?'第 '+serial+' 课':'系统全景';
        return `<a class="courseItem ${done?'finished':''}" href="#library/${row.path}" ${row===activeLesson?'aria-current="page"':''}>
          <span class="serial" aria-label="${status}">${done?icon('check'):serial?pad(serial):icon('layers')}</span>
          <span class="courseName"><b>${h(row.title)}</b><small>${h(row.goal)}</small></span>
          ${icon('chevron')}
        </a>`
      }).join('')}</section>`;
  }).join('');
  if(!count)list.innerHTML=`<div class="noLesson"><p>没找到这节课，试试「日志」或「SQL」。</p>${btn('查看全部课程','clearCourseSearch()','link')}</div>`;
  list.scrollTop=lastTop;
}

function updateCourseProgress() {
  if(!activeLesson || ['full','redis'].includes(activeLesson.group.id))return;
  if(progressFor(activeLesson,{})!==activeProgress)drawCourseList();
}

function clearCourseSearch() {
  $('courseQuery').value='';
  outlineSearch='';
  drawCourseList();
  $('courseRows').scrollTop=outlineTop;
}

function revealCourse() {
  const list=$('courseRows');
  const item=list.querySelector('[aria-current]');
  if(!item||!list.clientHeight)return;
  if(item.offsetTop<list.scrollTop+42 || item.offsetTop+item.offsetHeight>list.scrollTop+list.clientHeight)
    list.scrollTop=Math.max(0,item.offsetTop-43);
}

function readingControls() {
  const row=activeLesson;
  const i=directoryRows.indexOf(row);
  const previous=directoryRows[i-1];
  const next=directoryRows[i+1];
  function link(entry,label) {
    if(!entry)return '';
    const keepFilters=row.group.id==='ops' && entry.group.id==='ops' && view==='ops';
    const path=keepFilters?opsURL(modes.indexOf(entry.path.split('/')[1])).slice(1):entry.path;
    return `<a href="#library/${path}" title="${h(entry.title)}" aria-label="${label} ${h(entry.title)}">${label}</a>`;
  }
  const unit=['full','redis'].includes(row.group.id)?'天':'课';
  const label=row.group.id==='lab'?(row.number===1?'系统全景图':'流程图 · 场景 '+(row.number-1)):
    row.group.title.split(' · ')[0]+' · 第 '+row.number+' '+unit;
  $('lessonNav').innerHTML=`<button class="backToList" onclick="showCourseList()">‹ 目录</button>
    <span>${label}</span><div class="lessonArrows">${link(previous,'上一课')}${link(next,'下一课 ›')}</div>`;
  $('mobileResume').innerHTML=state.lastReading||state.walkNext?`<a href="#library/${h(currentReadingPath)}">${icon('play')}
    <span><small>继续学习 · ${label}</small><b>${h(row.title)}</b></span>${icon('chevron')}</a>`:'';
}

function showCourseList() {
  if(!inDirectory()||listOnly())return;
  if(history.state?.fromOutline)return history.back();
  history.replaceState(null,'','#library');
  loadRoute();
}

function prepareDirectory(hash) {
  const [target,...args]=hash.slice(1).split('/');
  const enabled=target==='library';
  const returning=enabled && !args.length && inDirectory() && renderedPath;
  document.body.classList.toggle('studying',enabled);
  document.body.classList.toggle('readingLesson',enabled && !!args.length);
  $('outline').hidden=!enabled;
  $('lessonNav').hidden=!enabled;
  if(!enabled){
    renderedPath='';
    $('app').classList.remove('dailyReader');
    return hash.slice(1);
  }
  if(!$('courseRows'))setupOutline();
  const requested=args.join('/');
  currentReadingPath=resolveLesson(requested)?requested:(returning||suggestedPath());
  activeLesson=resolveLesson(currentReadingPath);
  if(!activeLesson) {
    activeLesson=directoryRows[0];
    currentReadingPath=activeLesson.path;
  }
  return currentReadingPath;
}

function refreshDirectory() {
  if(!inDirectory())return;
  readingControls();
  drawCourseList();
  if(listOnly()){
    $('courseRows').scrollTop=outlineSearch?resultsTop:outlineTop;
    return;
  }
  renderedPath=currentReadingPath;
  revealCourse();
  rememberLesson(currentReadingPath);
}

function rememberLesson(route) {
  if(route!==state.lastReading){
    state.lastReading=route;
    save();
  }
}

function openLesson(route) {
  if(!resolveLesson(route))return;
  const hash='#library/'+route;
  if(!document.body.classList.contains('readingLesson')) {
    if(outlineSearch)resultsTop=$('courseRows').scrollTop;
    else outlineTop=$('courseRows').scrollTop;
    history.pushState({fromOutline:true},'',hash);
  } else if(location.hash!==hash)history.replaceState(history.state,'',hash);
  loadRoute();
}

mobileReader.addEventListener('change',()=>{
  if(!inDirectory()||document.body.classList.contains('readingLesson'))return;
  loadRoute();
});

function replaceLessonPosition(hash) {
  const route=hash.slice(1);
  if(inDirectory()){
    currentReadingPath=route;
    renderedPath=route;
    hash='#library/'+route;
    rememberLesson(route);
    if(view==='ops'&&activeLesson?.group.id==='ops')readingControls();
    if(!document.body.classList.contains('readingLesson'))return;
  }
  try { if(location.hash!==hash)history.replaceState(history.state,'',hash); }catch{}
}

function lessonLink(href) {
  if(!href)return '';
  const path=href.replace(/^\.\/index\.html/,'');
  if(path.startsWith('#library/'))return path.slice(9);
  if(path.startsWith('#'))return path.slice(1);
  const link=path.match(/^(full|redis)\.html(?:\?day=(\d+))?$/);
  if(!link)return '';
  const course=link[1];
  if(link[2])return course+'/'+link[2];
  const day=course==='redis'?num(read(keys[2]).day,0,6)+1:num(read(keys[1]).day,1,30);
  return course+'/'+day;
}

document.addEventListener('click',event=>{
  if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
  const a=event.target.closest('a');
  if(!a || a.target==='_blank')return;
  const href=a.getAttribute('href');
  const route=lessonLink(href);
  if(!inDirectory()){
    if(/^(full|redis|ops|lab|stack)\//.test(route)&&resolveLesson(route)){
      event.preventDefault();
      location.hash='#library/'+route;
    }
    return;
  }
  if(href==='#library'){
    event.preventDefault();
    if(mobileReader.matches)showCourseList();
    else {$('courseQuery').focus();revealCourse()}
    return;
  }
  if(!resolveLesson(route))return;
  event.preventDefault();
  if(a.classList.contains('courseItem') && activeLesson===resolveLesson(route))return openLesson(currentReadingPath);
  openLesson(route);
},true);

function openDailyLesson(type,n) {
  const day=Math.max(1,num(n,1,type==='full'?30:7));
  const title=(type==='full'?'全栈':'Redis')+'第 '+day+' 天';
  const currentFrame=$('app').querySelector('iframe');
  $('app').classList.add('dailyReader');
  // Reuse the loaded book so "next" never downloads it again.
  if(currentFrame?.dataset.book===type && currentFrame.dataset.ready){
    currentFrame.title=title;
    currentFrame.contentWindow.postMessage({action:'readDay',day},location.protocol==='file:'?'*':location.origin);
    return;
  }
  const frame=document.createElement('iframe');
  frame.name='hotelLesson';
  frame.title=title;
  frame.dataset.book=type;
  frame.dataset.day=day;
  if(typeof embeddedCourse!=='undefined') {
    frame.srcdoc=new TextDecoder().decode(Uint8Array.from(atob(embeddedCourse[type]),c=>c.charCodeAt(0)));
  }else frame.src=type+'.html?reader=5#day='+day;
  $('app').replaceChildren(frame);
}

window.addEventListener('message',event=>{
  const frame=$('app')?.querySelector('iframe');
  if(!inDirectory()||!frame||frame.contentWindow!==event.source)return;
  if(event.origin!==location.origin && !(location.protocol==='file:' && event.origin==='null'))return;
  const {action,route}=event.data||{};
  if(typeof route!=='string'||!resolveLesson(route))return;
  if(action==='chooseLesson')openLesson(route);
  if(action==='dailyProgress') {
    if(!route.startsWith(frame.dataset.book+'/'))return;
    frame.dataset.ready='true';
    const changed=activeLesson!==resolveLesson(route);
    activeLesson=resolveLesson(route);
    frame.title=(frame.dataset.book==='full'?'全栈':'Redis')+'第 '+activeLesson.number+' 天';
    frame.dataset.day=activeLesson.number;
    if(changed){
      replaceLessonPosition('#'+route);
      readingControls();
    }
    if(changed||progressFor(activeLesson,{full:read(keys[1]),redis:read(keys[2])})!==activeProgress)drawCourseList();
    if(changed)revealCourse();
  }
});
