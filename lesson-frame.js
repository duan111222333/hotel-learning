// When the course is read from the directory, use the parent's navigation.
if (window.name === 'hotelLesson' && window.parent !== window) {
  const redisCourse = !!document.getElementById('rail');
  const style=document.createElement('style');
  style.textContent=`
    html body { background:#f5f7fb; }
    .hubtop, #aside, #rail, #mobile, #compact, .brand, .logo { display:none !important; }
    body .layout { display:block; max-width:960px; width:100%; padding:18px 26px 56px; margin:auto; }
    body .guideNow { margin:18px 0 0; padding:12px 16px; }
    body .guideNow p { margin:4px 0; }
    body .lessonTools { max-width:908px; margin:0 auto 18px; padding:0 16px; }
    .lessonTools header { background:none; box-shadow:none; border:0; }
    .lessonTools .bar { margin:0; padding:4px 0; min-height:0; width:100%; }
    .lessonTools nav { display:flex; flex-wrap:wrap; }
    body #page h1 { font-size:clamp(24px,3.8vw,32px); }
    #experiment form label { display:block; margin:10px 0; }
    #experiment form select { max-width:100%; }
    @media(max-width:600px){
      body .layout { padding:12px 13px 32px; }
      #experiment form select { display:block; width:100%; }
    }
  `;
  document.head.append(style);
  const tools=document.createElement('details');
  tools.className='lessonTools';
  tools.innerHTML='<summary>更多课堂工具</summary>';
  tools.append(document.querySelector('header'));
  document.querySelector('main').append(tools);

  const sendLesson=(action,route)=>{
    const origin=location.origin==='null'?'*':location.origin;
    window.parent.postMessage({action,route},origin);
  };
  function reportDay() {
    const mainView=redisCourse?viewId===0:tab===0;
    if(!mainView) {
      tools.open=true;
      document.querySelector('main').prepend(tools);
      return;
    }
    const bridge=document.querySelector('.guideNow');
    if(bridge && bridge.nextElementSibling)bridge.parentElement.append(bridge);
    document.querySelector('main').append(tools);
    tools.open=false;
    sendLesson('dailyProgress',redisCourse?'redis/'+(day+1):'full/'+d);
  }
  const observer=new MutationObserver(reportDay);
  observer.observe(document.getElementById('page'),{childList:true});
  window.addEventListener('message',event=>{
    if(event.source!==window.parent || event.data?.action!=='readDay')return;
    if(location.origin!=='null' && location.origin!==event.origin)return;
    const number=event.data.day;
    if(!Number.isInteger(number)||number<1||number>(redisCourse?7:30))return;
    go(redisCourse?number-1:number);
    window.scrollTo(0,0);
  });
  window.addEventListener('click',event=>{
    const link=event.target.closest('a');
    if(!link || link.target==='_blank' || event.ctrlKey || event.metaKey)return;
    const href=link.getAttribute('href')||'';
    const lesson=href.match(/^(full|redis)\.html\?day=(\d+)$/);
    const local=href.match(/^\.\/index\.html#((?:lab|ops|stack)\/.*)$/);
    if(lesson||local){
      event.preventDefault();
      sendLesson('chooseLesson',lesson?lesson[1]+'/'+lesson[2]:local[1]);
    } else if (href==='./index.html#start'){
      event.preventDefault();
      sendLesson('chooseLesson','start/1');
    }
  },true);
  window.addEventListener('click',event=>{
    if(event.target.closest('#mark, #qStatus button'))reportDay();
  });
  reportDay();
}
