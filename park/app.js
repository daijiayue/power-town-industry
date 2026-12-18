(()=>{
'use strict';
const $=s=>document.getElementById(s),D=window.PARK,M=window.ParkMap,fb=window.PARK_EVIDENCE;
if(!D||!M||!fb){$('loading').textContent='回放数据未加载完整，请刷新页面。';return}
const svgPaths={
network:'M3 3h7v6H3zM14 15h7v6h-7zM3 15h7v6H3zM6.5 9v6m0-3h11v3M14 3h7v6h-7z',
house:'M3 10 12 3 21 10V21H15V14H9V21H3Z',plant:'M3 21V9L10 13V9L16 13V3H20L21 21Z M7 17h1m3 0h1m3 0h1',
cloud:'M8 17H6a4.5 4.5 0 0 1-1-8.8A7.4 7.4 0 0 1 19 9a4.1 4.1 0 0 1-1 8H16M12 12v9m-3-6 3-3 3 3',
calendar:'M4 5h16v16H4z M4 10h16M8 3v4m8-4v4 M8 14h2m4 0h2m-8 3h2',
tag:'M3 4h9l10 9-9 9L3 12Z M8 8h.1',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9.25 9a2.8 2.8 0 1 1 4.35 2.4Q12 12 12 14m0 3h.01',
center:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M2 12h5m10 0h5M12 2v5m0 10v5M12 12h.1',
expand:'M3 9V3h6M15 3h6v6m0 6v6h-6M9 21H3v-6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
prev:'M6 5v14M18 5 8 12l10 7Z',next:'M18 5v14M6 5l10 7-10 7Z',play:'M6 4 20 12 6 20Z',pause:'M6 4h4v16H6z M14 4h4v16h-4z',arrow:'M4 12H20m-6-6 6 6-6 6',close:'M5 5l14 14M5 19 19 5',back:'M20 12H4l6-6M4 12l6 6'
}
function icon(n){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(n)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+svgPaths[n]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
const fmt=(x,d=2)=>Number(x).toFixed(d),pad=x=>('0'+x).slice(-2),tm=(k,day=true)=>(day&&k>=1440?'次日 ':'')+pad(Math.floor(k/60)%24)+':'+pad(k%60)
const money={fixed:'固定价',early:'前夜低价',late:'后夜低价'},views={grid:'园区电网',home:'居民区充电',plant:'工业区用电'}
const state={world:'shared',policy:'static_el',k:1260,view:'grid',scope:'grid',layer:'live',asset:null,collab:'home'}
let run,frames,stage,timer=null,modal='',timeBase,frameBase
const getFrame=k=>{const [_,idx,request,pre,limit]=frames[k][0];return {ac:D.flow[idx],signal:frames[k][1],limit,request,pre}}
function expand(){
 run=D.days[state.world][state.policy]
 let a=0,b=0
 frames=Array.from({length:run.n},(_,k)=>{
 if(run.frames[a+1]?.[0]===k)a++;if(run.signal[b+1]?.[0]===k)b++
 return [run.frames[a],run.signal[b]]
 })
 state.k=Math.max(0,Math.min(state.k,run.n-1));$('date').textContent=run.date.replaceAll('-','.')+'　KST'
 $('world').value=state.world;$('policy').value=state.policy
}
const sample=(c,t,style='')=>'<span><i class="sample '+style+'" style="--sw:'+c+'"></i>'+t+'</span>'
const row=(key,val,c='')=>'<div class="row statrow"><span>'+key+'</span><strong class="'+c+'">'+val+'</strong></div>'
const badge=(t,c='')=>'<span class="badge '+c+'">'+t+'</span>'
const bar=(v,c)=>'<div class="track"><i style="width:'+Math.min(100,v)+'%;background:'+c+'"></i></div>'
const barrow=(label,n,c)=>'<div class="barrow"><span>'+label+'</span>'+bar(n,n>100?'#d34339':c)+'<b class="'+(n>100?'danger':'')+'">'+fmt(n,1)+'%</b></div>'
const tgreen='#079887',industrial='#e9a054',res1='#5485cd',res2='#8c78c5',loss='#becbd7'
const box=(label,val)=>'<section><small>'+label+'</small><b>'+val+'</b></section>'
const more=t=>'<button class="flatlink" data-more>'+t+icon('arrow')+'</button>'
function drawSide(){
 const {ac,limit,signal:s,request}=stage,{v,trafo:t,line:l,bus}=ac
 let grid=state.scope==='grid',home=state.scope==='home',margin=limit-v[0],ratio=100*v[0]/limit
 $('overview').textContent=state.asset?'设备详情':grid?'全网概况':home?'居民概况':'工业概况'
 $('side').classList.toggle('withAsset',!!state.asset);$('asset').hidden=!state.asset;$('stats').hidden=!!state.asset
 if(state.asset){
 const a=M.describe(state.asset)
 $('asset').innerHTML='<button class="back" data-back>'+icon('back')+'返回概况</button><div class="headasset"><b>'+a.title+'</b><span class="muted">'+a.name+'</span></div>'+a.rows.map(([k,v])=>row(k,v,(k==='负载率'&&parseFloat(v)>100)?'danger':'')).join('')+'<p class="tip">'+a.note+'</p>';return
 }
 let html=''
 if(grid){
 const total=v[0],parts=[['工业用电',v[2],industrial],['居民日常',v[4],res1],['车辆充电',v[6],tgreen],['电网损耗',v[5],loss]]
 let start=0,fill=parts.map(([label,x,c])=>{const first=start;start+=x/total*100;return c+' '+first+'% '+start+'%'}).join(',')
 html='<div class="block hero"><div class="row">园区进口功率'+(ratio>95?badge('接近上限','hot'):badge('额度内'))+'</div><div class="big">'+fmt(v[0])+' <span>/ '+limit+' kW</span></div>'+bar(ratio,ratio>95?'#e69236':tgreen)+'<div class="row"><span>剩余裕度 <b>'+fmt(margin,3)+' kW</b></span><span>'+fmt(ratio,1)+'%</span></div></div>'
 html+='<div class="block"><h3 class="row">用电构成 <span class="muted">kW</span></h3><div class="composition"><div class="ring" style="--pie:conic-gradient('+fill+')"><div>工业占比<strong>'+fmt(v[2]/total*100,1)+'%</strong></div></div><div class="parts">'+parts.map(([l,x,c])=>'<div class="row">'+sample(c,l,'dot')+'<b>'+fmt(x)+'</b></div>').join('')+'</div></div></div>'
 html+='<div class="block"><h3 class="row">设备负载率 '+(t[1][0]>100?badge('工业专变过载','bad'):'')+'</h3>'+barrow('工业专线',l[0][0],industrial)+barrow('工业专变',t[1][0],industrial)+barrow('R1 配变',t[2][0],tgreen)+barrow('R2 配变',t[3][0],res1)+'</div>'
 }else if(home){
 html='<div class="block hero"><div class="row">车辆实际充电功率'+badge((s[7]+s[8])+' 辆充电中')+'</div><div class="big">'+fmt(v[6])+' <span>kW</span></div>'+row('请求功率',fmt(request)+' kW')+row('当前限充',fmt(Math.max(0,request-v[6]))+' kW')+'</div>'
 for(let i=0;i<2;i++)html+='<div class="block"><div class="row"><b>R'+(i+1)+' 居民区</b><span class="amount">'+fmt(s[1+i])+' 元/度</span></div>'+row('新到站价表',money[s[3+i]])+row('接入 / 充电',s[5+i]+' / '+s[7+i]+' 辆')+row('车辆实供',fmt(v[7+i])+' kW')+barrow('配变负载率',t[i+2][0],i?res1:tgreen)+'</div>'
 html+='<div class="block row"><span class="muted">已接入车辆按锁定价表计费</span>'+more('看协同')+'</div>'
 }else{
 const over=t[1][0]>100
 html='<div class="block hero"><div class="row">造纸厂有功负荷'+(over?badge('专变过载','bad'):badge('专变额定范围内'))+'</div><div class="big">'+fmt(v[2])+' <span>kW</span></div>'+row('厂端无功功率',fmt(v[3])+' kvar')+row('厂端电压',fmt(bus[3][0],4)+' pu')+'</div>'
 html+='<div class="block"><h3>工业供电路径</h3>'+row('专线电流',fmt(l[0][1])+' / 145 A')+barrow('专线负载率',l[0][0],industrial)+row('专变容量','1,000 kVA')+barrow('专变负载率',t[1][0],industrial)+'</div>'
 html+='<div class="block">'+row('园区进口裕度',fmt(margin,3)+' kW')+'<p class="tip '+(over?'warn':'')+'">'+(over?'园区总进口仍有余量，工业专变已过载。居民错峰无法直接消除这条专用支路的过载。':'工厂和居民共用园区进口，工厂另有独立的专线与变压器。')+'</p><div class="row" style="margin-top:10px">'+more('用量申请示意')+'<button class="flatlink" data-local>查看突增时刻</button></div></div>'
 }
 $('stats').innerHTML=html
}
function selectButtons(){
 document.querySelectorAll('nav button').forEach(b=>{const a=b.dataset.view===state.view;b.classList.toggle('active',a);b.setAttribute('aria-pressed',a)})
 for(const [group,k] of [['layers','layer'],['scope','scope']])$(group).querySelectorAll('button').forEach(b=>{const a=b.dataset[k]===state[k];b.classList.toggle('active',a);b.setAttribute('aria-pressed',a)})
 $('title').textContent=views[state.view]
 if($('research'))$('research').hidden=state.view!=='grid'
 const colors=sample('#59abae','<10%','trace')+sample('#009688','10–50%','trace')+sample('#4379ca','50–80%','trace')+sample('#e99424','80–100%','trace')+sample('#cd4039','>100%','trace')
 $('mapkey').innerHTML=(state.layer==='volt'?'<b>电压 · pu</b>'+sample('#c18221','偏低','dot')+sample('#008d80','接近 1.0','dot')+sample('#4773c0','偏高','dot')+sample('#cd4039','越限','dot'):state.layer==='load'?'<b>负载率</b>'+colors:'<span><i class="sample zap">ϟ</i>正在充电</span>'+sample('#009688','供电流向','trace')+sample('#cd4039','设备过载','trace')+'<span>电价为新到站报价</span>')+'<span class="tail">点击设备查看详情</span>'
}

function series(){
 const spec=state.view==='plant'?[['厂端负荷',a=>a.ac.v[2],'kW',industrial],['专变负载',a=>a.ac.trafo[1][0],'%','#4773c0',a=>100,'额定值']]:state.view==='home'?[['R1 充电',a=>a.ac.v[7],'kW',tgreen],['R2 充电',a=>a.ac.v[8],'kW',res1]]:[['车辆实供',a=>a.ac.v[6],'kW',tgreen,a=>a.request,'车辆请求'],['园区进口',a=>a.ac.v[0],'kW','#457bc2',a=>a.limit,'进口上限']]
 return spec
}
const rateColors={'0.6':'#78d6be','1':'#e1e9f0','1.4':'#f0b477'}
function timeline(){
 const n=run.n
 $('scrub').max=n-1
 let axis=''
 for(let k=0;k<n;k+=360)if(n-k>108)axis+='<span style="left:'+100*k/(n-1)+'%;'+(k===0?'transform:none':'')+'">'+tm(k)+'</span>'
 $('axis').innerHTML=axis+'<span style="right:0;transform:none">'+tm(n-1)+'</span>'
 let bars=''
 for(let i=1;i<3;i++){
  let a=0,r=frames[0][1][i];bars+='<div>'
  for(let k=1;k<=n;k++)if(k===n||frames[k][1][i]!==r){
    bars+='<i style="width:'+100*(k-a)/n+'%;background:'+rateColors[r]+'"></i>'
    a=k;r=frames[k]?.[1][i]
  }bars+='</div>'
 }
 $('bands').innerHTML=bars
 const spec=series(),charts=[]; $('point').hidden=true
 const points=frames.map((_,i)=>getFrame(i))
 for(const [name,fn,unit,c,ref,refName] of spec){
  const data=points.map(fn),extra=ref?points.map(ref):[],all=data.concat(extra)
  const max=Math.max(...all),min=Math.min(...all),lo=Math.max(0,min-(max-min)*.09),dx=1000/(n-1),dy=33/Math.max(.1,max-lo)
  function path(v){let s='M0 '+fmt(36-(v[0]-lo)*dy,3)
   for(let k=1;k<v.length;k++)if(v[k]!==v[k-1])s+='H'+fmt(k*dx,3)+'V'+fmt(36-(v[k]-lo)*dy,3)
   return s+'H1000'
  }
  const line=path(data)
  charts.push('<svg preserveAspectRatio="none" viewBox="0 0 1000 38" aria-label="'+name+'"><path fill="'+c+'" opacity=".10" d="'+line+' V38H0Z"/><path stroke="'+c+'" stroke-width="1.7" vector-effect="non-scaling-stroke" fill="none" d="'+line+'"/>'+(extra.length?'<path stroke="'+(name==='车辆实供'?'#216b62':'#ce6c3b')+'" stroke-width="1.35" stroke-dasharray="4 4" vector-effect="non-scaling-stroke" fill="none" d="'+path(extra)+'"/>':'')+'</svg>')
 }
 $('plots').innerHTML=charts.join('')
 $('labels').innerHTML='<div>R1 电价</div><div>R2 电价</div>'+spec.map(([name],i)=>'<div>'+name+'<b id="track'+i+'"></b></div>').join('')
 $('legend').innerHTML='<span>元 / 度</span>'+sample(rateColors[.6],'低谷 0.60')+sample(rateColors[1],'平段 1.00')+sample(rateColors[1.4],'高峰 1.40')+spec.map(([name,,,c,ref,n])=>sample(c,name,'trace')+(ref?sample(name==='车辆实供'?'#216b62':'#ce6c3b',n,'dash'):'')).join('')
 const jumps=state.world==='local'?[[1065,'17:45 突增前'],[1080,'18:00 突增'],[1110,'18:30 恢复'],[1500,'次日 01:00']]:[[1020,'17:00 高峰'],[1260,'21:00 前夜'],[1440,'跨午夜'],[1500,'01:00 后夜']]
 $('jumps').innerHTML=jumps.map(([k,l])=>'<button data-jump="'+k+'">'+l+'</button>').join('')
}
function link(){return '#'+[state.view,state.world,state.policy,state.k].join('/')+(modal==='coord'?'/coord/'+collaboration.route():'')}
function url(){if(location.hash!==link())history.replaceState(null,'',link())}
function draw(force=false){
 const k=state.k,prev=stage
 if(force||k===1440||k===1439||!timer)$('date').textContent=new Date(Date.parse(run.date+'T00:00:00Z')+k*60000).toISOString().slice(0,10).replaceAll('-','.')+'　KST'
 stage=getFrame(k)
 if(force)selectButtons()
 M.paint(stage,state.view,state.layer,state.asset)
 if(force||prev?.ac!==stage.ac||prev?.signal!==stage.signal||prev?.limit!==stage.limit||prev?.request!==stage.request)drawSide()
 $('clock').innerHTML=(k>=1440?'<small>次日</small>':'')+tm(k,false)
 $('prev').disabled=k===0;$('next').disabled=k===run.n-1
 $('scrub').value=k;$('scrub').setAttribute('aria-valuetext',tm(k))
 const pct=100*k/(run.n-1)
 for(let a of $('axis').children){const x=a.style.left?parseFloat(a.style.left):100;a.style.visibility=Math.abs(x-pct)<(innerWidth<671?14:5.7)?'hidden':'visible'}
 $('cursor').style.left=pct+'%';$('cursor').firstElementChild.style.transform='translateX('+(pct<5?0:pct>95?-100:-50)+'%)';$('cursor').firstElementChild.textContent=tm(k,false)
 $('axis').style.background='linear-gradient(to right,#159884 '+pct+'%,#dfe9e9 '+pct+'%) top/100% 4px no-repeat'
 $('axis').style.borderTopColor='transparent';$('axis').style.backgroundOrigin='border-box'
 series().forEach((s,i)=>$('track'+i).textContent=fmt(s[1](stage),1)+' '+s[2])
 $('jumps').querySelectorAll('button').forEach(b=>b.classList.toggle('now',+b.dataset.jump===k))
 if(force||!timer||k%15===0)url()
}
function playLabel(){
 $('play').innerHTML=icon(timer?'pause':'play')
 $('play').title=timer?'暂停':'播放';$('play').setAttribute('aria-label',$('play').title)
}
function pause(){clearTimeout(timer);timer=null;playLabel();$('point').hidden=true}
function play(){
 if(timer){pause();url();return}
 if(state.k>=run.n-1){state.k=0;draw()}
 const speed=+$('speed').value
 timeBase=performance.now();frameBase=state.k
 function tick(){
  state.k++;draw()
  if(state.k>=run.n-1){pause();url();return}
  timer=setTimeout(tick,Math.max(0,timeBase+1000*(state.k-frameBase+1)/speed-performance.now()))
 }
 timer=setTimeout(tick,1000/speed);playLabel()
}
function jump(k){pause();state.k=Math.min(run.n-1,Math.max(0,k));draw()}
function apply(delta){
 pause();Object.assign(state,delta);expand();timeline();draw(true)
}
function changeView(view,explain=true){
 const changed=state.view!==view
 M.zoom('fit');apply({view,scope:view,asset:null})
 if(view!=='grid'&&explain&&changed)openModal(view)
}
const d=$('dialog')
// Scoped replay: no mutation of the map, its clock or its current scenario on entry.
const collaboration=(()=>{
 const sample={"rolling_meter":{"grid_kwh":8.64,"need_kwh":8.64,"U_kwh":0.0,"actual_fee":5.184,"power":{"1260":2.753906,"1275":3.164062,"1500":0}},"rolling_plan":{"grid_kwh":8.64,"need_kwh":8.64,"U_kwh":0.0,"actual_fee":5.184,"power":{"1260":0,"1275":0,"1500":6.0}},"reserved":18.0}
 const meter='rolling_meter', plan='rolling_plan'
 const homeSteps=[[1065,'区域上报'],[1065,'云端报价'],[1080,'价表生效'],[1087,'到站锁价'],[1260,'前夜充电'],[1275,'电量反馈'],[1500,'后夜充电'],[1927,'结算与效果']]
 const plantSteps=[[1065,'平稳运行'],[1080,'负荷突增'],[1109,'局部越限'],[1110,'恢复正常']]
 const concept=[[0,'用量申请'],[0,'本地核验'],[0,'园区协调'],[0,'反馈执行']]
 const modes={home:[[meter,'仅表计反馈'],[plan,'表计 + 预约反馈']],plant:[['request','用量申请示意'],['load','负载回放']]}
 const valley=s=>s==='early'?'21:00–01:00':'01:00–05:00'
 const unit=(n,u,dec=2)=>fmt(n,dec)+' '+u
 const kw=(v,n=2)=>unit(v,'kW',n)
 const exposed=a=>a.status==='observed'?unit(a.kwh,'kWh',3):a.status==='sparse'?'未披露':'暂无记录'
 let root,scope,mode,step,clock=null,observer
 const timeline=()=>scope==='home'?homeSteps:mode==='load'?plantSteps:concept
 const route=()=>[scope,step,mode].join('/')
 const minute=()=>timeline()[step][0]
 function reading(world,p,k){
  const day=D.days[world][p]
  const [,idx,request,pre,limit]=day.frames.findLast(a=>a[0]<=k)
  const ac=D.flow[idx],v=ac.v
  return {v,ac,request,pre,limit,s:day.signal.findLast(a=>a[0]<=k)}
 }
 function pair(p,k){
  const record=fb.exampleA[p],bill=sample[p],now=reading('shared',p,k)
  const pub=fb.issues.shared[p][71],last=fb.issues.shared[p][85]
  return {...now,bill,record,pub,last,extra:p===plan}
 }
 function homeEvent(){
  const k=minute(),a=pair(mode,k),{v,s,pub,limit,bill,record,last,extra}=a
  const win=valley(record.menu),time=tm(record.first)
  const two=[pair(meter,k),pair(plan,k)]
  const rows=(...args)=>args.map(([key,get])=>[key,...two.map(get)])
  const cost=d=>unit(d.bill.actual_fee,'元',3)
  const evPower=d=>kw(d.bill.power[k],3)
  const electricity=d=>unit(d.bill.grid_kwh,'kWh')
  const planTime=d=>tm(d.record.first)
  const r2charge=d=>exposed(d.last.meter.R2)
  const e=[
   {color:'up',title:'区域向云端上报了什么？',lane:'区域汇总',actor:'边端 → 云端',
    text:extra?'表计记录已发生的充电。加上预约汇总后，云端还能提前看到 R2 在 21:00–21:15 的计划平均功率为 '+kw(sample.reserved,0)+'。':'云端只收到上一个完整窗口的区域表计信息。已预约、还没开始充电的车辆，不会体现在这份实测电量中。',
    note:'少于 3 户时不显示数值，上报信息不含身份。首页默认按固定时段错峰，本案例每 15 分钟重新选价。',
    rows:rows(['R2 表计 17:30–17:45',d=>exposed(d.pub.meter.R2)],['R2 计划 21:00–21:15',d=>d.extra?kw(sample.reserved,0):'不上报'])},
   {color:'down',title:'云端为两区发布分时价表',lane:'发布价表',actor:'云端 → 边端',
    text:'云端结合工厂用电预测、园区进口上限和区域反馈选择价表。本次两区都收到'+money[record.menu]+'方案，15 分钟后生效。',
    note:'前夜低价从 21:00 持续至次日 01:00。云端综合全天多个窗口报价，单个窗口不能决定结果。',
    rows:rows(['R1 低价时段',d=>valley(d.pub.shapes.R1)],['R2 低价时段',d=>valley(d.pub.shapes.R2)])},
   {color:'down',title:'新到站车辆开始使用新价表',lane:'价表生效',actor:'边端 → 终端',
    text:'17:45 发布的价表现已生效。两种方案此时都是高价，区别在于今晚从几点开始降价。',
    note:'17:00–21:00 为高价，低谷持续 4 小时，其他时段为 1.00 元/度。已预约车辆沿用原价表。',
    rows:rows(['18:00 电价',d=>unit(d.s[2],'元/度')],['低价开始',d=>d.record.menu==='early'?'21:00':'次日 01:00'],['低谷电价',()=> '0.60 元/度'])},
   {color:'act',title:'车辆 A 锁价，选择起充时间',lane:'选择起点',actor:'终端自主决策',
    text:'车辆 A 在 R2 接入，需要从电网取电 '+unit(bill.need_kwh,'kWh')+'。它锁定到站时的整张价表，在离站前选费用最低的连续充电方案，同价选最早。',
    note:'本次由程序选时。规划中的居民侧大模型将结合分时电价、车辆需求及已有数据，选择预计费用最低的启动方案。',
    rows:rows(['到站电价',d=>unit(d.s[2],'元/度')],['计划起充',d=>tm(d.record.start)],['离站截止',d=>tm(d.record.deadline)])},
   {color:'act',title:extra?'前夜开始，车辆 A 继续等待':'前夜开始，车辆 A 开始充电',lane:'请求与供电',actor:'终端 → 电网',
    text:'若满足全部请求，园区将进口 '+kw(a.pre)+'，超过 '+kw(limit,0)+' 上限。系统按比例降低充电功率，将实际进口控制在 '+kw(v[0])+'。',
    note:'全园请求包含两区所有车辆。图中 R2 单独跟踪车辆 A，其他车辆也可能在充电。',
    rows:rows(['全园充电请求',d=>kw(d.request,0)],['全园充电实供',d=>kw(d.v[6])],['车辆 A 实供',evPower])},
   {color:'up',title:'已用电量回到云端',lane:'表计反馈',actor:'边端 → 云端',
    text:'21:00–21:15 窗口结束。区域把实际充电量汇总后上报，供下一轮报价使用。之前锁定的车辆仍按原价表充电。',
    note:'这里显示 15 分钟累计电量（kWh）。图中电网一栏显示 21:15 这一分钟的功率（kW）。',
    rows:rows(['R1 实测电量',d=>exposed(d.last.meter.R1)],['R2 实测电量',r2charge],['A 原定起充',d=>tm(d.record.start)])},
   {color:'act',title:extra?'后夜低价生效，车辆 A 起充':'后夜到来，车辆 A 已充完',lane:'按约供电',actor:'终端 → 电网',
    text:extra?'此时 R2 给新到站车辆的报价为 '+unit(s[2],'元/度')+'。车辆 A 仍按 18:07 锁定的后夜价表，以 0.60 元/度开始充电。':'车辆 A 在前夜低谷已经完成充电。切换到「表计 + 预约反馈」，可看到同一辆车在此刻才开始取电。',
    note:'同一辆车在两种回放中首次得电相差 4 小时。已锁定的分时价表跨午夜继续有效。',
    rows:rows(['首次得电',planTime],['车辆 A 实供',evPower],['A 锁定表此刻电价',d=>d.record.menu==='late'?'0.60 元/度':'1.00 元/度'])},
   {color:'act',title:'车辆 A 晚 4 小时起充，电费相同',lane:'核对电量',actor:'车辆 A · 离站结算',
    text:'加入预约汇总后，云端为 R2 选了后夜低价。车辆 A 的起充时间随之推迟，两组都在离站前充够了电。',
    note:'这张账单仅代表车辆 A。首页默认按预设时段分区错峰，本案例比较两种滚动报价。',
    rows:rows(['A 首次取电',planTime],['A 网侧取电',electricity],['A 未满足电量',d=>unit(d.bill.U_kwh,'kWh')],['A 实付电费',cost])}
  ][step]
  const reporting=step===5
  const region=(i,id)=>step===0?(extra?'21:00 计划 '+(id==='R2'?kw(sample.reserved,0):'未披露'):'表计 '+exposed(pub.meter[id])):step===5?exposed(last.meter[id]):step===1?money[pub.shapes[id]]:step<=3?money[s[i+2]]:('充电 '+kw(v[i+6]))
  const charging=i=>s[i+4]+' 辆接入 · '+s[i+6]+' 辆充电'
  const vehicle=step===2?win:step<3||reporting?charging(2):step===3?time+' 起充':step===7?'已完成 · '+unit(bill.grid_kwh,'kWh'):k<record.first?'等待 '+time:bill.power[k]>0?'实供 '+kw(bill.power[k],3):'充电完成'
  const base=step===0?(extra?'接收表计与预约汇总':'仅接收表计汇总'):step===1?'新报价 18:00 生效':step===5?'接收 21:00–21:15 电量':'进口上限 '+kw(limit,0)
  const nodes=[
   ['c','cloud','园区能源管理中心',base],
   ['r1','edge','R1 居民区',region(1,'R1')],['r2','edge','R2 居民区',region(2,'R2')],
   ['e1','cars',step===2?'R1 新到站价表':'R1 充电车辆',step===2?valley(pub.shapes.R1):charging(1)],['e2','car',step===2?'R2 新到站价表':step<3||reporting?'R2 充电车辆':'R2 · 车辆 A',vehicle],
   ['g','grid','园区电网','进口 '+kw(v[0])+' / '+kw(limit,0)]
  ]
  const active=[['r1c','r2c'],['cr1','cr2'],['r1e1','r2e2'],[],['e1g','e2g'],['r1c','r2c','e1r1','e2r2'],['e1g','e2g'],[]][step]
  if((step===4||step===6)&&!bill.power[k])active.pop()
  const focus=step===3||step===7?['e2']:[]
  return {...e,nodes,active,focus,paired:true}
 }
 function factoryEvent(){
  if(mode==='request'){
   const [title,lane,actor,text,rows,active]=[
    ['工厂提出用电需求','提交申请','终端 → 边端','工厂根据生产计划，申报预计用电时段、所需功率以及需要优先保障的工序。',[['申请方','造纸厂'],['申请内容','用电时间、功率、优先级']],['e1r1']],
    ['工业区先核对本地容量','核验结果','边端 → 云端','工业区检查专线电流和专用变压器负载，把本地能否承载这笔需求的信息交给园区。',[['工业专线','20 kV'],['工业专变','1,000 kVA']],['r1c']],
    ['园区核对共享进口额度','反馈额度','云端 → 边端','云端结合本地核验结果、其他区域用电及园区进口上限，向工业区反馈可用时段和额度。',[['园区边界','共享进口上限'],['局部边界','专线、专变承载能力']],['cr1']],
    ['工厂收到反馈，安排生产','返回工厂','边端 → 终端','工业区将核验过的额度传达给工厂。若无法满足原申请，可由工厂调整可移动的工序，再次申报。',[['接收方','造纸厂'],['后续动作','确认计划或重新申请']],['r1e1']]
   ][step]
   return {color:step<2?'up':'down',title,lane,actor,text,rows,active,focus:[],note:'用量申请尚未接入仿真。切换「负载回放」可查看同一园区已有的设备读数。',
    nodes:[['c','cloud','园区能源管理中心','统筹共享进口额度'],['r1','edge','工业区能源管理','核对专线与专变容量'],['e1','factory','造纸厂','申报生产用电需求'],['g','grid','园区电网','工业专线与专变供电']]}
  }
  const {v,ac,limit}=reading('local','static_el',minute()),t=ac.trafo[1][0],l=ac.line[0][0]
  const title=['专线和专变能承载当前负荷','工厂负荷上升，专变越限','园区有余量，专变仍过载','突增结束，专变恢复正常'][step]
  const text=['造纸厂由独立的工业专线和专变供电，与两个居民区共用一个园区进口。两处容量需要分开核对。',
   '设定的厂端负荷突增开始。工业专变负载率超过 100%，同时园区进口仍有 '+kw(limit-v[0])+' 余量。',
   '居民充电不经过工业专变。即使降低居民充电功率，也不能直接解除这台专变的过载。',
   '厂端负荷随设定波形回落，专变负载率降至 '+fmt(t)+'%。这次恢复来自突增结束，未执行用量审批或调度。'][step]
  return {title,text,actor:'电网状态核对',color:t>100?'warn':'up',lane:'供电状态',active:[],focus:t>100?['e1']:['g'],
   rows:[['园区进口余量',kw(limit-v[0])],['工业专线负载率',fmt(l)+'%'],['工业专变负载率',fmt(t)+'%']],
   note:'厂端突增为设定的压力场景。图中读数来自潮流仿真，仅反映设备状态。',
   nodes:[['c','grid','园区共享进口',kw(v[0])+' / '+kw(limit,0)],['r1','cable','20 kV 工业专线','负载率 '+fmt(l)+'%'],['e1','trans','工业专变 · 1,000 kVA','负载率 '+fmt(t)+'%'],['g','factory','造纸厂','用电 '+kw(v[2])]]}
  }
 // Inline line art, visually consistent across live readings and the proposed workflow.
 const paths={
  cloud:'M12 29H9a7 7 0 0 1 1-14 11 11 0 0 1 21 1 7 7 0 0 1 1 13h-4 M13 22h14v6H13zM13 28h14v6H13zM16 25h1m-1 6h1',
  cable:'M8 34V6m24 28V6M4 10h8m16 0h8M4 17h8m16 0h8M8 10q12 10 24 0M8 17q12 10 24 0M4 34h8m16 0h8',
  edge:'M5 20h30v11H5zM9 25h1m4 0h1m9 0h6M9 31v3m22-3v3M20 20v-5m-4-2q4-4 8 0M12 9q8-8 16 0',
  cars:'M6 23v-3l5-8h17l5 8v9H6zM6 20h27M10 24h3m13 0h3M9 29v3h4v-3m13 0v3h4v-3M3 16l4 2m26 0 4-2',
  car:'M4 30V20l4-7h13l4 7v10H4zM4 20h21M8 24h2m9 0h2M7 30v3m14-3v3M29 30h7V7h-8v9m0 8h-3m8-14-2 4h2l-2 4',
  factory:'M4 33V17l10-6v7l10-6v7l4-1 1-12h5l2 27ZM9 24h4v4H9zM19 24h4v4h-4zM29 24h2v4h-2z',
  trans:'M4 13h32v17H4zM7 30v4h5v-4m15 0v4h5v-4M9 13V6m11 7V6m11 7V6M7 9h4m7 0h4m7 0h4M9 18v7m5-7v7m5-7v7m5-7v7m5-7v7',
  grid:'M11 35 20 4l9 31M7 12h26l-13-8zM4 22h32l-12-5h-8zM15 22l13 12m-3-12L12 34M7 12v3m26-3v3M4 22v4m32-4v4'
 }
 function art(type){
  return `<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="${paths[type]}"/></svg>`
 }
 const links=[['c','r1'],['c','r2'],['r1','e1'],['r2','e2'],['e1','g'],['e2','g']]
 function diagram(ev){
  const industrial=scope==='plant',sim=mode==='load'
  const layers=sim?[['园区','PARK'],['专线','LINE'],['专变','TRAFO'],['工厂','LOAD']]:[['云端','CLOUD'],['边端','EDGE'],['终端','END'],['电网','GRID']]
  const node=([id,type,name,desc])=>{
   const lit=ev.focus.includes(id)||ev.active.some(k=>k.includes(id))
   return `<div data-node="${id}" class="cx-node ${lit?'cx-lit':''}"><i>${art(type)}</i><div><b>${name}</b><small>${desc}</small></div></div>`
  }
  const zones=[['c'],['r1','r2'],['e1','e2'],['g']]
  const network=layers.map(([title,en],i)=>{
   const cells=ev.nodes.filter(n=>zones[i].includes(n[0])).map(node).join('')
   return `<div class="cx-level"><div class="cx-rail"><b>${title}</b><small>${en}</small></div><div class="cx-tier">${cells}</div></div>`
  }).join('')
  return `<section class="cx-canvas cx-card" aria-label="${sim?'供电状态':'协同路径'}">
    <div class="cx-caption"><b>${sim?'园区与局部状态':industrial?'用量申请路径':'云边端协同路径'}</b>
    <div class="cx-key">${sim?'<span class="cx-warn">设备越限</span>':'<span class="cx-up">上报</span><span class="cx-down">下发</span>'+(industrial?'':'<span class="cx-act">执行</span>')}</div></div>
    <div class="cx-net ${industrial?'cx-single':''}"><svg class="cx-lines" aria-hidden="true"></svg>${network}</div>
   </section>`
 }
 // Geometry is measured within this panel so arrows follow the cards on resize.
 function wires(ev){
  const net=root.querySelector('.cx-net')
  if(!net||net.clientWidth===0)return
  const bounds=net.getBoundingClientRect(),svg=net.querySelector('.cx-lines')
  const locationOf=id=>{
   const b=net.querySelector('[data-node="'+id+'"]')?.getBoundingClientRect()
   return b&&{x:b.left+b.width/2-bounds.left,top:b.top-bounds.top,bottom:b.bottom-bounds.top}
  }
  let content='<defs><marker id="cx-head" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path fill="currentColor" d="M0 0L8 4L0 8Z"/></marker></defs>'
  let label=null
  for(const [a,b] of links){
   const first=locationOf(a),next=locationOf(b)
   if(!first||!next)continue
   const up=ev.active.includes(b+a),on=up||ev.active.includes(a+b)
   const gap=scope==='home'?Math.min(67,first.x*.23):0
   const x=first.x+(a==='c'?(b==='r1'?-gap:gap):0),y=first.bottom+2
   const X=next.x+(b==='g'?(a==='e1'?-gap:gap):0),Y=next.top-2,mid=(Y+y)/2
   const path=up?`M${X} ${Y}V${mid+5} Q${X} ${mid} ${X+Math.sign(x-X)*6} ${mid} H${x-Math.sign(x-X)*6} Q${x} ${mid} ${x} ${mid-5} V${y}`
               :`M${x} ${y}V${mid-5} Q${x} ${mid} ${x+Math.sign(X-x)*6} ${mid} H${X-Math.sign(X-x)*6} Q${X} ${mid} ${X} ${mid+5} V${Y}`
   content+=`<path class="cx-wire ${on?'cx-on':''}" d="${path}" ${on?'marker-end="url(#cx-head)"':''}/>`
   if(on){
    content+=`<path class="cx-pulse" d="${path}"/>`
    const center=locationOf('c').x
    if(!label)label=[center+(scope==='plant'?54:0),mid]
   }
  }
  if(label){
   const [x,y]=label
   content+=`<rect x="${x-40}" y="${y-11}" width="80" height="22" rx="8" fill="#f5fafc"/><text x="${x}" y="${y+4}" text-anchor="middle" fill="currentColor" font-size="12" font-weight="650">${ev.lane}</text>`
  }
  svg.innerHTML=content
 }
 // Compare the two frozen rolling-price runs, regardless of the map's selection.
 const peakAt=1260,nightAt=1560
 const peak=[meter,plan].map(p=>reading('shared',p,peakAt))
 const night=[meter,plan].map(p=>reading('shared',p,nightAt))
 const atEnd=()=>scope==='home'&&step===homeSteps.length-1
 function impact(){
  const [only,withPlan]=peak
  const excess=f=>kw(Math.max(0,f.pre-f.limit))
  const compare=(a,b)=>`<div class="cx-pair"><b>${a}</b>${icon('arrow')}<b>${b}</b></div>`
  const marker=(arm,name)=>`<span class="cx-line-key ${arm===meter?'cx-only':'cx-both'} ${mode===arm?'chosen':''}">${name}</span>`
  return `<section class="cx-card cx-canvas cx-impact" aria-label="协同效果对照">
   <div class="cx-caption"><b>全园对照 · 21:00</b><div class="cx-impact-key">${marker(meter,'仅表计') }${marker(plan,'表计 + 预约')}</div></div>
   <div class="cx-result">
    <div class="cx-readings">
     <div>全园充电请求${compare(kw(only.request,0),kw(withPlan.request,0))}</div>
     <div>保护前进口超额${compare(excess(only),excess(withPlan))}</div>
    </div>
    <div class="cx-explain">按全部请求供电，园区进口会超出 ${kw(only.limit,0)} 上限。加入预约反馈后，超额缩小，但两组当时都需要限充。</div>
    <div class="cx-plot-top"><b>两区充电请求合计 · kW</b><button data-cx="peak">回看 21:00 ${icon('arrow')}</button></div>
    <div class="cx-plot"><svg role="img" aria-label="从 17 时到次日 8 时，两种滚动报价下的全园充电请求功率"></svg></div>
    <div class="cx-explain">部分需求移到了后夜。${tm(nightAt)}，仅表计组请求 ${kw(night[0].request,0)}，加预约组为 ${kw(night[1].request,0)}。</div>
   </div></section>`
 }
 function plotRequests(){
  const svg=root.querySelector('.cx-plot svg')
  if(!svg||!svg.clientWidth)return
  const start=17*60,finish=32*60
  const series=[meter,plan].map(p=>{
   const frames=D.days.shared[p].frames
   const points=[[start,reading('shared',p,start).request]]
   for(const [k,,r] of frames){
    if(k>finish)break
    if(k>start&&r!==points.at(-1)[1])points.push([k,r])
   }
   return points
  })
  const w=svg.clientWidth,h=svg.clientHeight,left=27,right=w-17,bottom=h-25
  const max=20*Math.ceil(Math.max(...series.flat().map(a=>a[1]))/20)
  const x=k=>left+(right-left)*(k-start)/(finish-start),y=v=>bottom-(bottom-14)*v/max
  const ticks=w<430?[17,21,25,32]:[17,21,25,29,32]
  let content=''
  for(let v=0;v<=max;v+=20){
   content+=`<path d="M${left} ${y(v)}H${right}" stroke="#deeaee"/><text x="${left-7}" y="${y(v)+4}" text-anchor="end">${v}</text>`
  }
  for(const hr of ticks){
   const k=hr*60
   content+=`<text x="${x(k)}" y="${h-5}" text-anchor="middle" font-weight="${k===peakAt?700:400}">${hr===25?'次日 ':''}${tm(k,false)}</text>`
  }
  content+=`<path d="M${x(peakAt)} 8V${bottom}" stroke="#4b657a" stroke-dasharray="3 3"/>`
  for(const i of [1,0]){
   const arm=i===0?meter:plan,color=i===0?'#506eb2':'#008374'
   let path=`M${left} ${y(series[i][0][1])}`
   for(const [k,value] of series[i].slice(1))path+=`H${x(k)}V${y(value)}`
   content+=`<path d="${path}H${right}" stroke="${color}" fill="none" stroke-width="${mode===arm?2.7:2}" ${i===0?'stroke-dasharray="6 3"':''}/>`
  }
  peak.forEach((f,i)=>{
   const color=i===0?'#506eb2':'#008374'
   content+=`<circle cx="${x(peakAt)}" cy="${y(f.request)}" r="4" fill="${color}" stroke="white" stroke-width="1.5"/><text x="${x(peakAt)-9}" y="${y(f.request)-4}" text-anchor="end" fill="${color}" font-weight="700">${fmt(f.request,0)}</text>`
  })
  svg.innerHTML=content
 }
 function caseContext(){
  const original=$('world').selectedOptions[0].text+' · '+$('policy').selectedOptions[0].text+' · '+tm(state.k)
  return `<div class="cx-context"><span><strong>独立案例</strong>共享进口受限 · 滚动报价 · R2 车辆 A</span><span>进入前的电网　${original}</span></div>`
 }
 function panel(ev){
  const active=mode===plan?2:1
  const head=ev.paired?`<thead><tr><th>${atEnd()?'单车对照':'同刻对照'}</th><th class="${active===1?'cx-current':''}">仅表计</th><th class="${active===2?'cx-current':''}">表计 + 预约</th></tr></thead>`:''
  const rows=ev.rows.map(r=>'<tr>'+r.map((v,i)=>i===0?`<th scope="row">${v}</th>`:`<td class="${ev.paired&&i===active?'cx-current':''}">${v}</td>`).join('')+'</tr>').join('')
  return `<section class="cx-story cx-card" aria-live="polite" aria-atomic="true">
   <div class="cx-info"><span class="cx-actor">${ev.actor}</span><time>${mode==='request'?'流程示意':tm(minute())}</time></div>
   <h2>${ev.title}</h2>
   <div class="cx-body">${ev.text}</div>
   <table aria-label="${ev.paired?'两种反馈方案的同刻对照':'核对项目'}"><caption hidden>${ev.title}</caption>${head}<tbody>${rows}</tbody></table>
   <div class="cx-note">${ev.note}</div>
   <div class="cx-cta"><button data-cx="${mode==='request'?'see-load':'map'}">${mode==='request'?'查看工业负载回放':'在电网中查看此刻'} ${icon('arrow')}</button>
    ${scope==='home'&&!atEnd()?'<button class="cx-shortcut" data-cx="effects">查看协同效果 '+icon('arrow')+'</button>':''}</div>
  </section>`
 }
 function strip(){
  const events=timeline()
  const ticks=events.map(([k,text],i)=>`<button data-cx="jump" data-i="${i}" class="cx-tick ${i<step?'cx-past':''}" ${step===i?'aria-current="step"':''}>
   <small>${mode==='request'?'环节 '+pad(i+1):tm(k)}</small><i></i><b>${text}</b></button>`).join('')
  return `<div class="cx-player cx-card" role="group" aria-label="关键事件回放">
   <div class="cx-controls"><div><button data-cx="prev" aria-label="上一步" title="上一步" ${step===0?'disabled':''}>${icon('prev')}</button>
    <button data-cx="play" aria-label="${clock?'暂停':'播放'}" title="${clock?'暂停':'自动播放'}">${icon(clock?'pause':'play')}</button>
    <button data-cx="next" aria-label="下一步" title="下一步" ${step===events.length-1?'disabled':''}>${icon('next')}</button></div>
    <span>第 ${step+1} / ${events.length} 步</span></div>
   <div class="cx-scroller"><div class="cx-ticks" style="--count:${events.length}">${ticks}</div></div>
  </div>`
 }
 function revealStep(){
  const sc=root.querySelector('.cx-scroller'),sel=sc.querySelector('[aria-current]')
  const cell=sel.getBoundingClientRect(),box=sc.getBoundingClientRect()
  if(cell.left<box.left||cell.right>box.right)sc.scrollLeft+=cell.left-box.left+(cell.width-box.width)/2
 }
 function render(){
  const ev=scope==='home'?homeEvent():factoryEvent()
  const tabs=[['home','居民电价协同','house'],['plant','工业用电协同','plant']]
  const heading=atEnd()?'21:00 全园充电请求减少 '+kw(peak[0].request-peak[1].request,0):scope==='home'?'同一辆车，为什么晚了 4 小时起充？':mode==='load'?'园区进口还有余量，工业专变为何过载？':'工厂怎样申请用电额度？'
  const detail=scope==='home'?caseContext():mode==='load'?'<div>独立案例　/　工业专变受限日　/　造纸厂　/　分区错峰价表</div>':'<div>规划流程　/　尚未接入用量申请与审批</div>'
  const focus=root.contains(document.activeElement)?document.activeElement.dataset:null
  const oldScroll=root.querySelector('.cx-scroller')?.scrollLeft||0
  root.className='cx-root cx-'+ev.color
  root.innerHTML=`<div class="cx-top"><div class="cx-head cx-wrap">
    <div class="cx-identity"><button data-cx="back" aria-label="返回电网" title="返回电网 (Esc)">${icon('back')}<span>返回电网</span></button><b>云边端协同</b></div>
    <div class="cx-tabs" role="group" aria-label="协同场景">${tabs.map(([id,name,pic])=>`<button data-cx="tab" data-i="${id}" aria-pressed="${id===scope}">${icon(pic)}${name}</button>`).join('')}</div>
    <div class="cx-status ${mode==='request'?'cx-demo':''}"><i></i>${mode==='request'?'流程示意':'仿真回放 · KST'}</div>
   </div></div>
   <div class="cx-main cx-wrap">
    <div class="cx-intro"><div><h1>${heading}</h1>${detail}</div>
     <div role="group" class="cx-switch" aria-label="${scope==='home'?'切换反馈方式':'工业协同模式'}">${modes[scope].map(([id,name])=>`<button data-cx="mode" data-i="${id}" aria-pressed="${id===mode}">${name}</button>`).join('')}</div>
    </div>
    <div class="cx-panels">${atEnd()?impact():diagram(ev)}${panel(ev)}</div>${strip()}
   </div>`
  if(focus?.cx){
   let match=root.querySelector((focus.cx==='jump'?'.cx-tick':'')+'[data-cx="'+focus.cx+'"]'+(focus.i?'[data-i="'+focus.i+'"]':''))
   if(!match||match.disabled)match=root.querySelector('[data-cx="play"]')
   match.focus({preventScroll:true})
  }
  root.querySelector('.cx-scroller').scrollLeft=oldScroll
  revealStep()
  observer.disconnect()
  observer.observe(root.querySelector(atEnd()?'.cx-plot':'.cx-net'))
  if(atEnd())plotRequests();else wires(ev)
  url()
 }
 function stop(){clearInterval(clock);clock=null}
 function toggle(){
  if(clock)stop()
  else{
   if(step===timeline().length-1)step=0
   clock=setInterval(()=>{
    step++
    if(step===timeline().length-1)stop()
    render()
   },7500)
  }
  render()
 }
 function move(i){
  stop()
  step=Math.max(0,Math.min(i,timeline().length-1))
  render()
 }
 function click(e){
  const button=e.target.closest('[data-cx]')
  if(!button)return
  const {cx,i}=button.dataset
  if(cx==='back')return close()
  if(cx==='play')return toggle()
  if(cx==='map'){
   const plant=scope==='plant',view=plant?'plant':'home',k=minute()
   close()
   apply({view,scope:view,world:plant?'local':'shared',policy:plant?'static_el':mode,k,asset:null})
   M.zoom('fit')
   return
  }
  if(cx==='prev'||cx==='next')return move(step+(cx==='prev'?-1:1))
  if(cx==='effects'||cx==='peak'){
   move(cx==='effects'?homeSteps.length-1:4)
   d.scrollTop=0
   return
  }
  if(cx==='jump')return move(Number(i))
  if(cx==='tab'&&i!==scope){
   scope=i;mode=i==='plant'?'request':plan;move(0)
  }else if((cx==='mode'&&i!==mode)||cx==='see-load'){
   mode=cx==='see-load'?'load':i
   move(scope==='plant'?0:step)
  }
 }
 function visibility(){if(document.hidden&&clock){stop();render()}}
 function key(e){
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();move(step+(e.key==='ArrowRight'?1:-1))
  }else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
 }
 function leave(){
  stop();observer.disconnect()
  document.removeEventListener('visibilitychange',visibility)
  d.removeEventListener('keydown',key)
  document.documentElement.classList.remove('cx-viewing')
  root.remove()
 }
 function open(section,at,choice){
  scope=section==='plant'?'plant':'home'
  const defaultMode=scope==='plant'?'request':state.policy===meter?meter:plan
  mode=modes[scope].some(([key])=>key===choice)?choice:defaultMode
  if(at==='legacy'&&scope==='plant'&&state.world==='local')mode='load'
  step=at==='legacy'&&mode!=='request'?Math.max(0,timeline().findLastIndex(([k])=>k<=state.k)):Number(at)||0
  if(!Number.isInteger(step)||step<0||step>=timeline().length)step=0
  root=document.createElement('div')
  $('content').replaceChildren(root)
  root.onclick=click
  observer=new ResizeObserver(()=>{if(d.open&&modal==='coord'){revealStep();if(atEnd())plotRequests();else wires(scope==='home'?homeEvent():factoryEvent())}})
  document.documentElement.classList.add('cx-viewing')
  document.addEventListener('visibilitychange',visibility)
  d.addEventListener('keydown',key)
  render()
 }
 return {open,route,leave}
})()

function gotoCoord(scope,step,mode){
 pause()
 if(step===undefined)history.pushState(null,'',link())
 modal='coord'
 d.className='coord-page'
 $('dialogTitle').textContent='云边端协同过程'
 collaboration.open(scope,step,mode)
 if(!d.open)d.showModal()
 d.scrollTop=0
}
const tariffText='<div class="tariffs"><b>高峰　17:00–21:00</b><span>1.40 元/度</span><b>前夜谷　21:00–次日 01:00</b><span>0.60 元/度</span><b>后夜谷　01:00–05:00</b><span>0.60 元/度</span></div><p>每张分时价表只设一个低谷，其余非高峰时段为 1.00 元/度。固定价全天 1.00 元/度。</p>'
function openModal(kind){
 pause();modal=kind;d.className=''
 $('dicon').innerHTML=icon({home:'house',plant:'plant',coord:'cloud',help:'help'}[kind])
 $('dialogTitle').textContent={home:'居民区如何错峰充电？',plant:'工业区如何协调用电？',coord:'云边端协同过程',help:'回放说明与数据来源'}[kind]
 let text=''
 if(kind==='help'){
  text='<h3>从 21:00 看起</h3><p>在共享进口受限场景切换「统一前夜低价」和「分区错峰」，观察两区充电、车辆请求和园区进口的变化。拖动时间轴或点选设备可查看每分钟读数。</p><h3>电价与供电</h3>'+tariffText+'<p>进口上限约束园区总取电。线路和变压器单独显示负载，过载标红。图中流动光点表示供电方向，速度仅为示意。地图供观察者查看仿真节点，滚动报价只接收区域汇总，不读取逐户明细。</p><h3>数据边界</h3><p>三个代表日采用韩国造纸厂负荷和挪威住宅充电记录构建。两者来自不同地点。共享进口上限下调、厂端突增均为设定场景。页面使用存档回放，没有在线控制或实时调度。</p><p class="sources">输入经时间映射及汇总处理。Lee、Baek、Kim（2022）<a target="_blank" rel="noopener" href="https://doi.org/10.6084/m9.figshare.14822256.v9">工厂负荷</a> · Sørensen（2024）<a target="_blank" rel="noopener" href="https://doi.org/10.5281/zenodo.13896176">车辆会话</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p>'
 }else if(kind==='home'){
  text='<p>两个居民区各接入 20 户。云端发布分区电价，区域端汇总充电需求，车辆在到站至离站的时间内自主选择起充时间。</p>'+tariffText+'<p class="tip">车辆到站时锁定整张价表。后续新报价只影响新到站车辆。</p><p class="future">后续计划让居民侧大模型结合电价和车辆需求，选择低成本的起充方案。当前回放由程序完成选择。</p>'
 }else{
  text='<p>造纸厂与两个居民区共用园区进口，厂内由单独的工业专线和 1,000 kVA 专变供电。点选工业专变可查看其负载。</p><h3>用量申请 · 流程示意</h3><p>工厂申报计划用量，工业区核验设备容量，园区统筹进口额度后反馈可用功率。</p><p class="tip">当前回放展示工厂用电与专变状态，尚未接入真实申请或审批。可切换到工业专变受限场景观察突增。</p>'
 }
 text+='<div class="actions">'+(kind==='help'?'':'<button class="outline" data-open="'+kind+'">协同过程</button>')+'<button class="primary" data-dismiss>查看电网</button></div>'
 $('content').innerHTML=text
 if(!d.open)d.showModal()
 d.scrollTop=0
}
function close(){
 if(modal==='coord')collaboration.leave()
 if(d.open)d.close()
 modal='';url()
}
function local(k=1080){close();apply({world:'local',view:'plant',scope:'plant',k,asset:null});M.zoom('fit')}
$('content').onclick=e=>{
 const el=e.target.closest('button');if(!el)return
 const a=el.dataset
 if('dismiss'in a)close()
 if(a.open)gotoCoord(a.open)

}
$('close').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close()})
d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}})
$('mechanism').onclick=()=>gotoCoord(state.view==='plant'||state.scope==='plant'?'plant':'home')
$('help').onclick=$('source').onclick=()=>openModal('help')
$('side').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.scope){state.scope=b.dataset.scope;state.asset=null;draw(true)}
 else if('more'in b.dataset)gotoCoord(state.scope)
 else if('back'in b.dataset){state.asset=null;draw(true)}
 else if('local'in b.dataset)local()
}
$('layers').onclick=e=>{const b=e.target.closest('[data-layer]');if(b){state.layer=b.dataset.layer;draw(true)}}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=e=>{e.preventDefault();changeView(b.dataset.view)})
$('world').onchange=e=>{let world=e.target.value;apply({world,k:world==='local'?1080:1260,asset:null})}
$('policy').onchange=e=>apply({policy:e.target.value})
$('play').onclick=play;$('prev').onclick=()=>jump(state.k-1);$('next').onclick=()=>jump(state.k+1)
$('speed').onchange=()=>{if(timer){pause();play()}}
$('scrub').oninput=e=>jump(+e.target.value)
$('scrub').onpointerdown=pause
$('jumps').onclick=e=>{if(e.target.closest('[data-jump]'))jump(+e.target.closest('[data-jump]').dataset.jump)}
$('track').onpointermove=e=>{
 if(e.pointerType==='touch')return
 const r=$('track').getBoundingClientRect(),p=Math.max(0,Math.min(1,(e.clientX-r.x)/r.width)),k=Math.round(p*(run.n-1)),f=getFrame(k)
 const pop=$('point')
 pop.textContent=tm(k)+'　R1 '+fmt(f.signal[1])+' / R2 '+fmt(f.signal[2])+' 元/度\n'+series().map(([name,get,u])=>name+' '+fmt(get(f))+' '+u).join('　')
 pop.hidden=false;pop.style.left=Math.max(0,Math.min(r.width-pop.offsetWidth,r.width*p-pop.offsetWidth/2))+'px'
}
$('track').onpointerleave=()=>{$('point').hidden=true}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer){pause();url()}})
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||d.open||['INPUT','BUTTON','SELECT','A'].includes(e.target.tagName))return
 if(e.key===' '){e.preventDefault();play()}else if(e.key==='ArrowRight')jump(state.k+1);else if(e.key==='ArrowLeft')jump(state.k-1)
})
function restore(){
 let [view,w,p,k,extra,which,step,mode]=location.hash.slice(1).split('/')
 if(D.days[view]){
  const old={price:['uniform_early','static_el'],info:['rolling_meter','rolling_plan'],reverse:['static_el','static_le'],flat:['fixed','uniform_early'],late:['uniform_early','uniform_late']}
  const pol=old[w]?.[+k]||'static_el'
  k=p;p=pol;w=view;view='grid'
 }
 state.view=state.scope=Object.hasOwn(views,view)?view:'grid'
 state.world=Object.hasOwn(D.days,w)?w:'shared'
 state.policy=Object.hasOwn(D.days[state.world],p)?p:'static_el'
 state.k=/^\d+$/.test(k)?Number(k):state.world==='local'?1080:1260
 if(d.open)close()
 apply({asset:null})
 if(extra==='coord')gotoCoord(which,step??'legacy',mode)
}
M.init((key,zone)=>{
 if((key||zone)&&$('mapcard').classList.contains('expanded'))$('large').click()
 if(zone){state.scope=zone==='plant'?'plant':'home';state.asset=null}
 else state.asset=state.asset===key?null:key
 $('side').classList.toggle('withAsset',!!state.asset);draw(true)
 if(innerWidth<=790&&((key&&state.asset)||zone))$('side').scrollIntoView({behavior:'smooth',block:'nearest'})
})
$('loading').hidden=true;$('workspace').hidden=false
restore();window.addEventListener('hashchange',restore)
})()
