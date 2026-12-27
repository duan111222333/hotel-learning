// 30 one-minute buckets, plus ten minutes of warm-up for the left edge of a chart.
// Each row carries integer increments of a counter and a classic cumulative histogram.
const cases=['新版查价报错','周末流量高峰','预订等待连接'];
const endpoints=['/api/quote','/api/bookings'],vers=['v1','v2'];
const bounds=[50,100,200,500,1000,2000,Infinity];
const modes=['grafana','query','logs','alert','case','connect'];
const modeText=['看懂图表','动手查流量','日志和链路','设置告警','独立排障','接通数据'];
const qkeys=['qps','error','p95','bad','count'];
const measure=['请求速率','5xx 错误率','P95 耗时','每秒 5xx','请求总量'];
const units=['次/秒','%','ms','次/秒','次'];
const fmt=(v,d=2)=>Number.isFinite(v)?Number(v.toFixed(d)).toLocaleString('zh-CN',{maximumFractionDigits:d}):'无数据';
const timeAt=t=>'10:'+String(t).padStart(2,'0');
function interval(i,t,r,v){
 const peak=t>=11&&t<=20;
 const wave=[0,0,1,1,2,2,1,0,1,0,0,0,1,0,2,1,0,1,0,0,1,0,1,0,0,0,1,0,0,1,0][Math.max(t,0)]||0;
 let base=(r===0?10:2)+(wave*(r?0.25:1));
 if(peak&&i===1)base*=[1.7,2.1,2.4,2.6,2.2,2.8,3,2.8,2.3,1.6][t-11];
 let total=Math.round(base*(v===0?9:1)*60);
 const problem=peak&&((i===0&&r===0&&v===1)||(i===2&&r===1));
 const pct=problem?(i===0?[6,7,9,8,10,6,7,8,9,7][t-11]:[2,3,5,5,4,6,5,5,4,3][t-11]):0.1;
 let bad=Math.round(total*pct/100);
 const dist=problem?(i===0?[.16,.47,.72,.80,.945,1,1]:[.03,.25,.55,.69,.89,1,1]):r?[.15,.54,.93,.994,1,1,1]:[.35,.84,.988,1,1,1,1];
 const hist=dist.map((d,k)=>Math.round(total*Math.max(0,d-(k<4?wave*.015:0))));
 return {r,v,t,total,bad,hist,problem}
}
const samples=cases.map((_,i)=>Array.from({length:40},(_,t)=>[0,1].flatMap(r=>[0,1].map(v=>interval(i,t-9,r,v)))).flat());
function quantile(hist,q=.95){
 const n=hist.at(-1);if(!n)return NaN;
 const rank=q*n;let k=hist.findIndex(s=>s>=rank);
 let left=bounds[k-1]||0,prev=hist[k-1]||0;
 return bounds[k]===Infinity?left:left+(bounds[k]-left)*(rank-prev)/(hist[k]-prev)
}
function metrics(i,t,w=1,r=-1,v=-1){
 const rows=samples[i].filter(a=>a.t>t-w&&a.t<=t&&(v<0||v===a.v)&&(r<0||r===a.r));
 const total=rows.reduce((s,b)=>s+b.total,0),bad=rows.reduce((s,b)=>s+b.bad,0);
 const hist=bounds.map((_,k)=>rows.reduce((s,b)=>s+b.hist[k],0));
 return {total,bad,hist,values:[total/(60*w),100*bad/total,quantile(hist),bad/(60*w),total]}
}
function qMetric(m,r,v,w,g=''){
 const stem='hotel_http_requests_total';
 const base=[r<0?'':'route="'+endpoints[r]+'"',v<0?'':'version="'+vers[v]+'"'].filter(Boolean);
 function piece(bad,bucket=false,inc=false){
  const labels=base.concat(bad?['status=~"5.."']:[]);
  const groups=[g,bucket?'le':''].filter(Boolean);
  return 'sum'+(groups.length?' by ('+groups.join(', ')+')':'')+' ('+(inc?'increase':'rate')+'('+(bucket?'hotel_http_duration_seconds_bucket':stem)+(labels.length?'{'+labels.join(', ')+'}':'')+'['+w+'m]))'
 }
 return [piece(false),'100 * '+piece(true)+'\n/ '+piece(false),'histogram_quantile(0.95, '+piece(false,true)+') * 1000',piece(true),piece(false,false,true)][m]
}
// Only accept a small teaching subset. No evaluation of arbitrary JavaScript or network calls.
function parseMetric(s){
 s=s.replace(/\s+/g,'');
 if(!s||s.length>1000)throw Error('请输入一条短查询，或先加载示例。');
 const re=/sum(?:by\((version|route|le|version,le|route,le|le,version|le,route)\))?\((rate|increase)\((hotel_http_requests_total|hotel_http_duration_seconds_bucket)(?:\{([^{}]*)\})?\[(1|3|5|10)m\]\)\)/g;
 const pieces=[];
 const pattern=s.replace(re,(_,group,fn,metric,labels,w)=>{
  let r=-1,v=-1,bad=false;
  for(let pair of labels?labels.split(','):[]){
   if(/^route="\/api\/(quote|bookings)"$/.test(pair)&&r<0)r=pair.includes('quote')?0:1;
   else if(/^version="v[12]"$/.test(pair)&&v<0)v=pair.includes('v1')?0:1;
   else if(pair==='status=~"5.."'&&!bad)bad=true;
   else throw Error('检查标签。可以写 route="/api/quote"、version="v2" 或 status=~"5.."，各出现一次。')
  }
  const groups=(group||'').split(','),bucket=metric.endsWith('_bucket');
  if(groups.includes('le')!==bucket)throw Error('经典直方图的桶要保留 le 标签，普通请求计数没有这个标签。');
  const g=groups.find(x=>x!=='le')||'';
  pieces.push({r,v,bad,bucket,w:+w,g,fn});
  return 'X'
 });
 const a=pieces[0],b=pieces[1];
 if(!a)throw Error('从 sum(rate(hotel_http_requests_total[5m])) 开始。注意括号、样例指标名和 1m、3m、5m、10m 四种窗口。');
 let m=-1;
 if(pattern==='X'&&!a.bucket){
  if(a.fn==='rate')m=a.bad?3:0;
  else if(!a.bad)m=4
 }
 if(pattern==='100*X/X'||pattern==='X/X*100'){
  if(!a.bad||b.bad||['r','v','g','fn','w','bucket'].some(k=>a[k]!==b[k])||a.fn!=='rate'||a.bucket)throw Error('分子只统计 5xx，分母包含全部状态。两边的接口、版本、窗口和分组必须一致。');
  m=1
 }
 if(pattern==='histogram_quantile(0.95,X)*1000'&&a.bucket&&!a.bad&&a.fn==='rate')m=2;
 if(m<0)throw Error('目前仅演算上方五类模板。先选一个接近的示例，再改标签、时间窗或分组。');
 return {...a,m}
}
function queryRows(i,t,a){
 let groups=a.g==='version'?vers:a.g==='route'?endpoints:['合计'];
 const out=[];
 groups.forEach((label,n)=>{
  if((a.g==='version'&&a.v>=0&&n!==a.v)||(a.g==='route'&&a.r>=0&&a.r!==n))return;
  const stat=metrics(i,t,a.w,a.g==='route'?n:a.r,a.g==='version'?n:a.v);
  out.push({label,value:stat.values[a.m],stat})
 });
 return out
}
function alertAt(i,t,r,v,limit,hold,w){
 let since=0;
 return Array.from({length:t},(_,j)=>{
  const rate=metrics(i,j+1,w,r,v).values[1];
  if(rate>limit){if(!since)since=j+1}else since=0;
  return {t:j+1,rate,phase:!since?0:j+1-since>=hold?2:1}
 })
}
