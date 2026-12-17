import {$} from './industry_source.mjs';
const route=[
 ['今晚，两个区都九点开始便宜，会怎样？','共享进口在 17:00 至次日 05:00 降至 738 kW。两种方案的车辆实供都在 30 kW 左右。','home',{}],
 ['保护遮住了多少请求？','统一低谷时居民要 66 kW，错峰后只要 30 kW。应急保护让实供看起来相近。','home',{reveal:true}],
 ['沿价格信号找原因','R1 仍用前夜谷。R2 推迟四小时，次日 01:00 才降价。居民用整张价表挑时间。','home',{panel:'price'}],
 ['看同一辆车怎样选择','18:07 到站，目标不变。两份合同的预计费用都是 5.184 元，最佳起充从 21:00 移到了次日 01:00。','home',{panel:'car',k:1087}],
 ['云端如何知道谁准备充电？','看 17:45 当时收到的两种信息。边缘只传区域汇总，云端比较四个菜单，18:00 后的新预约才使用新表。','cloud',{k:1065,win:1500,region:'R2'}],
 ['价格引导之后仍有保护','22:15 看滚动加预约。全请求进口超过 738 kW，最终供电经比例限充与潮流核验后才结算。','home',{pair:'info',k:1335,reveal:true}],
 ['预约和电表读数有何区别？','次日 01:15 才能看到 01:00–01:15 的实供。对比先前上报的计划，以及最后闭窗的 6 kWh。','cloud',{k:1515,win:1500,region:'R2'}],
 ['少限充，是否就能充得更足？','滚动加预约相对静态错峰少限充 2.407 kWh，却多欠充 0.489 kWh。再看看两区谁多付了钱。','compare',{cw:'shared',cp:'change'}],
 ['住宅错峰的边界在哪里？','这里换成工业局部受限日。18:00 厂端注入合成突增，进口合规但工业专变过载。点击 18:30 查看恢复。','home',{world:'local',pair:'info',panel:'asset',k:1080,asset:'factory'}]
];
const start={world:'shared',pair:'price',k:1260,idx:1,panel:'power',asset:'R2',sample:'A',reveal:false,overlay:false};
export function tour(show){
 const g=$('guide');
 let key=0;
 const stop=()=>{key++;g.hidden=true;g.replaceChildren()};
 async function step(i){
  const t=++key,[title,tip,v,s]=route[i];
  if(v!=='home')await show('home',start);
  if(t!==key)return;
  await show(v,v==='home'?{...start,...s}:s);
  if(t!==key)return;
  g.hidden=false;
  g.innerHTML=`<strong>${String(i+1).padStart(2,'0')} / ${route.length}</strong><div aria-live="polite"><b>${title}</b><p>${tip}</p></div><div class="gbtn"><button id="restart">重置</button><button id="prevGuide" ${i?'':'disabled'}>上一步</button><button class="primary" id="nextGuide">${i===route.length-1?'回到开场':'下一步 →'}</button><button id="leave">退出</button></div>`;
  $('prevGuide').onclick=()=>step(i-1);
  $('restart').onclick=()=>step(0);
  $('nextGuide').onclick=()=>{if(i===route.length-1){stop();show('home',start)}else step(i+1)};
  $('leave').onclick=stop;scrollTo(0,0);
  $('nextGuide').focus({preventScroll:true})
 }
 $('tour').onclick=()=>step(0);$('tour').disabled=false;
 return stop
}
