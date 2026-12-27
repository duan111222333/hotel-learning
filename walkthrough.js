const quoteAddress = '/api/quote?id=A&nights=2';
const quoteRate = 'sum(rate(http_server_requests_seconds_count{uri="/api/quote",status="200"}[1m]))';
const walkthroughTitles = [
  '住两晚，网页该显示多少钱？',
  '哪一行算出了房费？',
  '换个输入，程序会走到哪？',
  '再查一次，能省掉哪一步？',
  '点两次预订，会扣两次房吗？',
  '一次查价怎样出现在监控里？',
  '查价出错，慢在了哪里？'
];

const walkLessons = [
  {
    label: '从网页到后端',
    body() {
      return `<div class="roomOffer">
        ${inn()}
        <div><h2>松风小院 · A 房</h2>
        <p>¥ <b>320</b> / 晚</p><span>1 间　入住 2 晚</span></div>
      </div>
      <p>${tutor.intro('start/1')}</p>
      <p>你操作的网页叫<strong>前端</strong>，负责查价和算账的程序叫<strong>后端</strong>。它去<strong>数据库</strong>翻酒店的价目表，再把总价送回网页。</p>`;
    },
    questions() {
      return walkNumber('客人一共要付多少？','元') +
        walkSelect('如果明天调了价，后端该信谁给的单价？',
          ['客人在网页里填的价格','酒店数据库里的最新价格']);
    },
    check({amount, choice}) {
      if (amount !== 640) return '一晚 320 元。住两晚要加两次 320，单位还是元。';
      if (choice !== '1') return '总价算对了。想一想，客人可以改网页上的数字，谁在维护正式价目表？';
    },
    recap() {
      return `<strong>¥640.00 · 只查价，库存没变</strong>
        ${walkRows([['网页发去','A 房、2 晚'],['数据库交回','单价 320 元'],['后端计算','320 × 2 = 640 元']])}
        <p>后端按「分」记账，所以它实际返回 64000 分。网页除以 100，客人看到 640 元。接下来去找做乘法的那一行。</p>`;
    },
    extra: ['走一遍完整的查价流程','#lab/0/0/2/0']
  },
  {
    label: '跟读 Java',
    body() {
      return `<p>刚才的两晚在代码里叫 <code>nights</code>，A 房的编号叫 <code>id</code>。网页把它们交给 Java 方法 <code>quote</code>，也就是专门算报价的一小段程序。</p>
        <p><b>点一行</b>，看它拿到了什么，又把什么交给下一行。星号 <code>*</code> 就是乘号。</p>
        <div class="walkLines">${[29,30,31,32,33].map(line =>
          `<button type="button" onclick="readQuoteLine(${line},true)" data-line="${line}">
            <span>${line}</span><code>${line===30?'    throw …;':h(snippets.svc[1][line - 1].trim())}</code></button>`
        ).join('')}</div>
        <div class="walkHint" id="lineHint" aria-live="polite"></div>
        ${detail('看完整代码和它的调用者', '<p>第 30 行的省略号代表异常的具体内容。客人点查价，浏览器发出下面的请求。问号前面是接口地址，后面是两个输入。</p>' +
          preBox('GET ' + quoteAddress) + source(buildScene(0,0,2).steps[2]) +
          '<p>接口把输入交给下面的业务方法。这里可以看到它的完整写法。</p>' + source({...buildScene(0,0,2).steps[5],src:'svc:28-34'}))}`;
    },
    init() { readQuoteLine(29); },
    questions() {
      return walkNumber('哪一行把单价和晚数相乘？', '行') +
        walkNumber('这行算出的总价是多少分？', '分','cents');
    },
    check({amount,cents}) {
      if (amount !== 33) return '先找乘号 *。room(id) 只负责拿到房型信息，乘法在后面。';
      if (cents !== 64000) return '行号找对了。priceCents 是以分计的单价，把 320 元换成分，再乘 2。';
    },
    recap() {
      return '<strong>第 33 行把 32000 分乘以 2。</strong><p>return 把报价交回接口，网页再把 64000 分显示成 640 元。现在换一个房型，再试一次非法晚数。</p>';
    },
    extra: ['加练 Java 变量和赋值','full.html?day=1']
  },
  {
    label: '独立读代码',
    body() {
      return `<p>这次把 Java 方法简化一下。<code>int</code> 表示整数，<code>=</code> 把右边算出的值存进左边的变量。“或”写成 <code>||</code>。一旦执行 <code>return</code>，这个方法就结束了。</p>
        ${preBox('1   if (nights < 1 || nights > 7) {\n2       return -1;\n3   }\n4   int price = findPrice(id);\n5   return __________;')}
        <p>这个小练习按元计价。<code>findPrice</code> 会查价目表，<code>-1</code> 代表输入有误。B 房单价 450 元。</p>`;
    },
    questions() {
      return '<label class="walkField"><span>用 price 和 nights 补齐第 5 行的乘法</span><input name="formula" spellcheck="false" autocapitalize="off" placeholder="只填横线部分" maxlength="80" required></label>' +
        walkNumber('B 房住 3 晚，返回多少？','元') +
        walkSelect('A 房住 0 晚，最后执行的是哪行？',
          ['第 4 行，先查价','第 2 行，提前返回','第 5 行，算出免费']) +
        walkSelect('再换成 7 晚，程序会查价吗？',['会','不会'],'edge');
    },
    check({amount,choice,edge,formula}) {
      const expression=formula.trim().replace(/^return\s+/,'').replace(/;$/,'').trim();
      const product=/^(price|nights)\s*\*\s*(price|nights)$/;
      const operands=product.exec(expression.replace(/^\((.*)\)$/, '$1').trim());
      if (!operands || operands[1]===operands[2]) return '用两个不同的变量写规则，单价叫 price，晚数叫 nights。Java 的乘号是 *。';
      if (amount !== 1350) return '把 3 代入第 1 行。两个条件都不成立，所以查 B 房的价格，再乘以 3。';
      if (choice !== '1') return '0 小于 1，所以进入花括号。看到 return 就停下来，想想第 4 行还有没有机会执行。';
      if (edge !== '0') return '仔细看第 1 行的符号。7 大于 7 吗？';
    },
    recap() {
      return preBox('return price * nights;')+walkRows([['3 晚','1 → 4 → 5，返回 1350'],['0 晚','1 → 2，返回 -1'],['7 晚','1 → 4 → 5，仍然查价']]) +
        '<p>项目里的错误分支会给网页发 400。两个版本都在查库前拦住了 0 晚。接下来，想办法让有效请求少查一次库。</p>';
    },
    extra: ['跟进 Java 的参数与返回值','full.html?day=3']
  },
  {
    label: '从查库到 Redis',
    body() {
      return `<p>回到 A 房两晚。每次都查价目表，数据库会很忙。我们给后端加一个步骤，把查过的单价存进 Redis，保留 3 秒。</p>
        ${walkRows([['第一次查','Redis 里没有副本'],['后端查库','拿到单价 32000 分'],['写一份副本','SET price:A 32000 EX 3']])}
        <p><code>SET</code> 存一份数据，<code>price:A</code> 是它的名字，<code>EX 3</code> 让它 3 秒后过期。下次用 <code>GET price:A</code> 取它。</p>
        ${detail('把 GET 命令拆成两格', preBox('GET price:A\nargv[0]  →  GET\nargv[1]  →  price:A') +
          '<p>Redis 先把命令拆成两个格子。格子从 0 开始数，第 0 格表示做什么，第 1 格表示取哪个键。网页的 GET 把问题交给 Java，Java 再用 Redis 的 GET 取价格。</p>')}`;
    },
    questions() {
      return walkSelect('1 秒后再查，后端去哪取单价？',['直接用 Redis 的副本','再查数据库']) +
        walkSelect('从写入算起过了 4 秒，副本过期了，怎么办？',
          ['告诉客人已售罄','让 Redis 自己去查数据库','后端重新查数据库'],'expired');
    },
    check({choice,expired}) {
      if (choice !== '0') return '刚过去 1 秒，副本可以用 3 秒。再看一眼保存时的 EX 3。';
      if (expired !== '2') return '副本过期只说明这份价格太旧了。哪个程序先问 Redis，又能发起数据库查询？';
    },
    recap() {
      return '<strong>两次都算出 640 元，取单价的路径变了。</strong>' +
        walkRows([['第 1 秒','后端 → Redis → 计价'],['第 4 秒','后端 → Redis 未命中 → 查库 → 回填 → 计价']]) +
        '<p>查的是价格。客人真的要入住时还得核对库存，接下来试一次预订。</p>';
    },
    extra: ['比较缓存命中、过期和查库','#lab/2/0/2/0']
  },
  {
    label: '预订、重试和通知',
    body() {
      return `<p>查完价，客人改订了 <b>B 房最后一间，住一晚</b>。网页给这笔订单取个编号 <code>r1</code>。把扣库存和写订单放进同一个事务，两件事要一起成功。</p>
        <div class="orderSim"><div id="orderReceipt" aria-live="polite"></div>
        <button type="button" id="orderAction" onclick="advanceOrder()"></button></div>
        <p>通知服务依次处理队列里的消息。排在 r1 前面的消息越多，客人等短信的时间就越长。</p>`;
    },
    init() { renderOrder(); },
    questions() {
      return walkNumber('重试后，一共扣掉几间房？','间') +
        walkSelect('短信还在排队时，该怎样答复客人？',
          ['请再提交一笔','订单 r1 已确认，通知还在等候','短信没到，订单已取消']);
    },
    check({amount,choice}) {
      if (!state.walkRetried) return '先在上方按顺序提交、重试，比较两次操作后的库存和订单号。';
      if (amount !== 1) return '填的是扣减量。看最初有几间、现在还剩几间，再做一次减法。';
      if (choice !== '1') return '重试能查到已写入的 r1。请分别看订单状态与通知状态。';
    },
    recap() {
      return '<strong>相同的 r1 只生效一次，这叫幂等。</strong><p>两次请求，一张订单，一次扣减。接下来回到查价，看看系统怎样记录每一次请求。</p>';
    },
    extra: ['对照 r1 重试时执行的代码','#lab/1/1/2/0']
  },
  {
    label: '从 Java 到监控',
    body() {
      return `<p>回到 A 房两晚的查价接口。计数器专门记请求次数，同一个人点两次也记两次。点下面的按钮模拟 2 次成功查价。</p>
        <div class="orderSim"><code>GET ${quoteAddress}</code>
          <p id="walkCounter" aria-live="polite"></p>
          <button type="button" onclick="countQuote()" id="countAction"></button></div>
        ${walkRows([['Java','完成一次查价，计数加一'],['Prometheus','定时读数，计算一段时间里的变化'],['Grafana','把查询结果画成图']])}`;
    },
    init() { renderCount(); },
    questions() {
      return walkSelect('谁定时从 Java 读取数字？',['Grafana','Prometheus','Redis']) +
        walkNumber('换个繁忙时段，60 秒内从 20000 增到 26000。平均每秒几次？','次 / 秒');
    },
    check({amount,choice}) {
      if (!state.walkCounted) return '请先点击两次查价，比较价格和计数各自的变化。';
      if (choice !== '1') return '回看三行分工。画图之前先要有人采集数字。';
      if (amount !== 100) return '先算后一次读数减前一次读数，得到这段时间多了多少次，再除以 60 秒。';
    },
    recap() {
      return '<strong>6000 次 ÷ 60 秒 = 100 次/秒。</strong><p>看板上的请求速率就是这样读的。接下来用同一分钟的 6000 次查价，找出哪一版出了问题。</p>' +
        detail('选做 · 在本机看到真实计数从 1 变到 2', localMetricsLesson());
    },
    extra: ['练习 Prometheus 采集设置','#ops/connect']
  },
  {
    label: '用日志验证判断',
    body() {
      return `<p>10:18 前一分钟，这 6000 次查价分给了旧版和新版。5xx 表示服务器处理失败。<b>错误率 = 失败次数 ÷ 请求次数 × 100%</b>。</p>
        <div class="versionStats">${['全部','旧版 v1','新版 v2'].map((name,i)=>{
          const info=metrics(0,18,1,0,i-1);
          return `<div><b>${name}</b><span>${info.total} 次请求</span><span>失败 ${info.bad} 次</span></div>`;
        }).join('')}</div>
        <p>点开一条日志，查看这次请求的各个步骤。<code>trace</code> 后面是追踪编号，用来找回同一个请求。<code>ms</code> 是毫秒。</p>
        ${incidentSamples().map(sample=>detail('查看 '+vers[sample.ver]+' 日志',preBox(sample.row)+
          walkRows(sample.spans.map(([stage,ms])=>[stage,ms+' ms'])))).join('')}`;
    },
    questions() {
      return walkNumber('新版的 5xx 错误率是多少？','%') +
        '<label class="walkField">哪条请求失败了？<input name="trace" maxlength="15" placeholder="填追踪编号" required></label>' +
        walkSelect('从这条记录能看出什么？',['所有请求都被缓存拖慢了','这次主要在等供应商，还需对比更多样本','可以确定所有故障都由供应商导致']);
    },
    check({amount,trace,choice}) {
      if (amount !== 8) return '分子和分母都用新版那一列。把相除得到的小数乘以 100。';
      if (cleanTrace(trace) !== incidentSamples().find(s=>s.status===503).id) return '展开有 status=503 的那一条，找到 trace= 后面的编号。';
      if (choice !== '1') return '把各步骤的毫秒数放在一起比一比。这条日志只覆盖一次请求。';
    },
    recap() {
      return '<strong>整体只有 0.88%，新版却有 8%。</strong><p>H1801 的 890 毫秒里有 850 毫秒在等供应商。下一步要对比更多请求和两个版本的调用参数。</p><p>现在合上提示，试着从头说一遍。谁提供晚数？哪一行算价？缓存过期时谁去查库？哪条日志能解释一次慢请求？</p>';
    },
    extra: ['去看板独立调查三起故障','#ops/case']
  }
];

function walkRows(pairs) {
  return `<dl class="walkRows">${pairs.map(([name,value]) =>
    `<div><dt>${h(name)}</dt><dd>${h(value)}</dd></div>`).join('')}</dl>`;
}

function walkNumber(label, unit, name='amount') {
  return `<label class="walkField"><span>${label}</span><span class="numberUnit">
    <input type="number" name="${name}" inputmode="numeric" min="0" step="1" required>${unit}</span></label>`;
}

function walkSelect(label, choices, name='choice') {
  return `<label class="walkField"><span>${label}</span><select name="${name}" required>
    <option value="">请选择</option>${choices.map((text,i) => `<option value="${i}">${text}</option>`).join('')}</select></label>`;
}

function readQuoteLine(line, clicked=false) {
  const explanation = {
    29: 'if 是“如果”，|| 表示“或者”。2 既不小于 1，也不大于 7。跳过下一行，去第 32 行。',
    30: 'throw 带着错误提前结束方法。省略号里是报错的细节。只有住 0 晚或超过 7 晚等非法输入才会走到这里。',
    31: '右花括号标记条件分支的结束。2 晚符合规定，可以继续取单价。',
    32: '从右向左读。room(id) 按编号查 A 房，把查到的房型交给左边的变量 r。它保存了单价 32000 分。',
    33: 'r.priceCents() 读出单价，* 表示乘法，nights 是 2。new Quote 把这些数据装进报价，return 把报价交给调用者。'
  };
  $('lineHint').textContent=explanation[line];
  document.querySelectorAll('.walkLines button').forEach(button =>
    button.setAttribute('aria-pressed', Number(button.dataset.line)===line));
  if (clicked) $('lineHint').scrollIntoView({block:'nearest'});
}

function advanceOrder() {
  state.orderStep=(num(state.orderStep,0,3)+1)%4;
  if (state.orderStep===2) state.walkRetried=true;
  save();
  renderOrder();
}

function renderOrder() {
  const step=num(state.orderStep,0,3);
  const receipts=[
    ['1 间','还没下单','暂无'],
    ['0 间','r1 已确认，网页等回复超时','r1 排在第 3 位'],
    ['0 间','查到原单 r1，直接返回','r1 仍在第 3 位'],
    ['0 间','r1 已确认','r1 已送达']
  ];
  const [stock,order,notice]=receipts[step];
  $('orderReceipt').innerHTML=walkRows([['剩余库存',stock],['订单',order],['短信',notice]]);
  $('orderAction').textContent=['提交订单 r1','用 r1 重试','依次发出队列里的 3 条短信','再试一次'][step];
}

function countQuote() {
  state.quoteCount=(num(state.quoteCount,0,2)+1)%3;
  if (state.quoteCount===2) state.walkCounted=true;
  save();
  renderCount();
}

function renderCount() {
  const count=num(state.quoteCount,0,2);
  $('walkCounter').textContent=count ? '成功 · 房费 ¥640.00 · 累计 '+ count +' 次' : '成功查价累计 0 次';
  $('countAction').textContent=['查一次房价','再查一次','重新计数'][count];
}

function walkRoute(i) { return '#start/'+(i+1); }
function walkPassed(i) { return state['walkPassed'+i]===true; }

function continueCourse() {
  const full=read(keys[1]), redis=read(keys[2]);
  const isRedis=(redis.studyTime||0)>(full.studyTime||0);
  const course=isRedis?redis:full;
  const start=isRedis?0:1;
  const max=isRedis?6:30;
  let day=Math.max(start,num(course.day,start,max));
  if(course.done?.[day] && day<max) day++;
  const label=(isRedis?'Redis 源码':'全栈')+'第 '+(day+1-start)+' 天';
  return `<a class="primary" href="${isRedis?'redis':'full'}.html?day=${day+1-start}">继续 · ${label} · ${h(allDays[isRedis?1:0][day-start])}</a>`;
}

function showWalkResult(index) {
  const missing=walkLessons.findIndex((_,i)=>!walkPassed(i));
  const next=index<walkLessons.length-1?index+1:missing;
  const label=next>index?'下一步':'补练';
  const link=next<0 ? continueCourse() :
    `<a class="primary" href="${walkRoute(next)}">${label} · ${walkthroughTitles[next]}</a>`;
  $('walkResult').innerHTML=`<div class="walkRecap">${walkLessons[index].recap()}</div>
    ${tutor.practice('start/'+(index+1))}
    <div class="row between">${link}${btn('重做这一步','retryWalk()','link')}</div>`;
}

function retryWalk() {
  const form=$('walkForm');
  form.hidden=false;
  form.reset();
  $('walkResult').innerHTML=tutor.practice('start/'+form.dataset.chapter);
  $('walkFeedback').hidden=true;
  form.elements[0].focus();
}

function rememberWalk(form, index) {
  const responses=Object.fromEntries(new FormData(form));
  state['walkDraft'+index]=responses;
  state.walkNext=index;
  save();
  return responses;
}

function checkWalkthrough(event,index) {
  event.preventDefault();
  const form=event.currentTarget;
  const responses=rememberWalk(form,index);
  const message=walkLessons[index].check({...responses,amount:Number(responses.amount), cents:Number(responses.cents)});
  if (message) {
    $('walkFeedback').hidden=false;
    $('walkFeedback').textContent=message;
    $('walkFeedback').scrollIntoView({block:'nearest'});
    return;
  }
  state['walkPassed'+index]=true;
  state.walkNext=Math.min(index+1,walkLessons.length-1);
  save();
  form.hidden=true;
  showWalkResult(index);
  $('walkResult').scrollIntoView({block:'nearest'});
  $('walkResult').querySelector('a.primary').focus({preventScroll:true});
}

function starter(step) {
  if (!step && walkthroughTitles.every((_,i)=>walkPassed(i))) {
    $('app').innerHTML=`<div class="walkthrough"><section class="card walkCard">
      <h1>接着上次的位置学</h1>
      <p>主课 7 步已通过。读下一段代码前，试着先说出它拿到什么输入，会交出什么结果。</p>
      <div class="row">${continueCourse()}</div>
      <details><summary>复习这笔查价</summary>
        ${walkthroughTitles.map((title,i)=>`<p><a href="${walkRoute(i)}">${i+1}. ${title}</a></p>`).join('')}
      </details></section></div>`;
    return;
  }
  const last=walkthroughTitles.length-1;
  const index=step ? Math.max(0,num(step,1,last+1)-1) : num(state.walkNext,0,last);
  const lesson=walkLessons[index];
  const [resourceTitle,resourceLink]=lesson.extra;
  if (!step) {
    try { history.replaceState(null,'',walkRoute(index)); } catch {}
  } else {
    state.walkNext=index;
    save();
  }
  const progress = walkthroughTitles.map((title,i)=>
    `<a href="${walkRoute(i)}" aria-label="第 ${i+1} 步 ${title}" title="${title}"
      class="${walkPassed(i)?'done':''}" ${index===i?'aria-current="step"':''}></a>`).join('');
  $('app').innerHTML=`<div class="walkthrough">
    <div class="walkPosition"><strong>${lesson.label}</strong><span>第 ${index+1} / ${last+1} 步</span></div>
    <div class="walkMeter">${progress}</div>
    <section class="card walkCard">
      <h1>${walkthroughTitles[index]}</h1>
      ${index?'<p>'+tutor.intro('start/'+(index+1))+'</p>':''}
      ${lesson.body()}
      ${tutor.guided('start/'+(index+1),['记两个词','这行怎么读','试着自己走','两个新词','分开记账','读图顺序','找同一笔'][index])}
      <form id="walkForm" data-chapter="${index+1}" onsubmit="checkWalkthrough(event,${index})" oninput="rememberWalk(this,${index})" ${walkPassed(index)?'hidden':''}>
        ${lesson.questions()}
        <button class="primary">验证我的答案</button>
        <p class="result miss" id="walkFeedback" role="alert" hidden></p>
      </form>
      <div id="walkResult">${tutor.practice('start/'+(index+1))}</div>
    </section>
    <div class="walkFooter">
      ${index?`<a href="${walkRoute(index-1)}">← 上一步</a>`:'<span>进度保存在本机浏览器</span>'}
      <a href="${resourceLink}">${resourceTitle} ↗</a>
    </div>
    ${available?'':'<p role="alert">浏览器限制保存，请到「我的学习」备份。</p>'}
  </div>`;
  const draft=state['walkDraft'+index]||{};
  for (const field of $('walkForm').elements) {
    if (field.name && typeof draft[field.name]==='string') field.value=draft[field.name];
  }
  lesson.init?.();
  if (walkPassed(index)) showWalkResult(index);
}

function localMetricsLesson() {
  return `<p>在配套的 Java 项目目录中运行。这里用同一台 Windows 电脑，Spring Boot、Prometheus 和 Grafana 各自运行在这台电脑上。</p>
  <ol>
    <li>在 PowerShell 运行 <code>.\\study.cmd run</code>，等日志显示应用已启动。保留这个窗口。</li>
    <li>另开一个 PowerShell 窗口。先运行下面这一组，再重复一次。每次都观察价格和查价成功次数。</li>
  </ol>
  ${preBox("Invoke-RestMethod 'http://127.0.0.1:18080" + quoteAddress + "'\n" +
  "(Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:18080/actuator/prometheus').Content -split '\\n' |\n  Select-String 'http_server_requests_seconds_count\\{.*uri=\"/api/quote\"'")}
  <p>返回里的 <code>totalCents</code> 应是 64000。新启动且只有这两次成功查价时，<code>status=\"200\"</code> 那条的末尾会先显示 1，再显示 2。如果已经查过，观察同一行增加 1 即可。</p>
  <p>想继续画图时，用下面这份 <code>prometheus.yml</code> 让 Prometheus 每 15 秒来读一次。</p>
  ${preBox("scrape_configs:\n  - job_name: hotel\n    scrape_interval: 15s\n    metrics_path: /actuator/prometheus\n    static_configs:\n      - targets: ['127.0.0.1:18080']")}
  <p>如果配置文件和程序在同一目录，在该目录的 PowerShell 中启动采集。</p>
  ${preBox(".\\prometheus.exe --config.file=prometheus.yml")}
  <p>在 <code>http://127.0.0.1:9090/targets</code> 找到 hotel，等到显示 UP，再发几次查价，等下一轮采集后在 Prometheus 查询页运行下面的表达式。</p>
  ${preBox(quoteRate)}
  <p>这是本地项目的实际指标写法，单位为成功请求次数每秒。若要看包括非 200 在内的查价请求，删去 <code>status</code> 条件。最后在 Grafana 配置 Prometheus 数据源，填 <code>http://127.0.0.1:9090</code>，在 Explore 执行同一句查询。容器运行时需要按网络设置改地址。</p>
  <div class="row">${resource('Prometheus 启动和查询', 'https://prometheus.io/docs/prometheus/latest/getting_started/')}${resource('Grafana 数据源配置', 'https://grafana.com/docs/grafana/latest/datasources/prometheus/configure/')}</div>`;
}
