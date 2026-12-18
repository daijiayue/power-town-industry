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
function link(){return '#'+[state.view,state.world,state.policy,state.k].join('/')+(modal==='coord'?'/coord/'+state.collab:'')}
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
function gotoCoord(scope){state.collab=scope==='plant'?'plant':'home';openModal('coord')}
const d=$('dialog')
function issueNote(item){
 if(!item)return '不上传'
 if(item.status==='sparse')return '未披露'
 if(item.status==='missing')return '暂无记录'
 return fmt(item.kwh,3)+' kWh'
}
function card(label,heading,body,tone=''){
 return '<article class="step '+tone+'"><span>'+label+'</span><h3>'+heading+'</h3>'+body+'</article>'
}
const tariffText='<div class="tariffs"><b>高峰　17:00–21:00</b><span>1.40 元/度</span><b>前夜谷　21:00–次日 01:00</b><span>0.60 元/度</span><b>后夜谷　01:00–05:00</b><span>0.60 元/度</span></div><p>每张分时价表只设一个低谷，其余非高峰时段为 1.00 元/度。固定价全天 1.00 元/度。</p>'
function coord(){
 const isHome=state.collab==='home',s=stage.signal,st=state.k
 let text='<div class="dbar"><div class="picker"><button data-collab="home" class="'+(isHome?'active':'')+'">居民电价</button><button data-collab="plant" class="'+(!isHome?'active':'')+'">工业用量</button></div><span>'+$('world').selectedOptions[0].text+'　'+tm(st)+'</span></div>'
 if(isHome){
 let roll=state.policy.startsWith('rolling'),item=roll?fb.issues[state.world][state.policy][Math.floor(st/15)]:null
 const ex=state.world==='shared'?fb.exampleA[state.policy]:null
 const desc={fixed:'两区全天同价，电价不随时段改变。',uniform_early:'两区都在 21:00 进入低价段。',uniform_late:'两区都在次日 01:00 进入低价段。',static_el:'R1 在 21:00 进入低价段，R2 在次日 01:00 进入低价段。',static_le:'R2 在 21:00 进入低价段，R1 在次日 01:00 进入低价段。'}
 text+='<div class="dbar"><strong>'+(roll?'区域信息上报，分区电价下发':'园区公布价表，车辆自主起充')+'</strong>'+badge('仿真回放')+'</div><div class="options">'+[['static_el','分区错峰'],['rolling_meter','滚动仅表计'],['rolling_plan','滚动加预约']].map(([k,l])=>'<button data-policy="'+k+'" class="'+(state.policy===k?'active':'')+'">'+l+'</button>').join('')+'</div>'
 if(!['static_el','rolling_plan','rolling_meter'].includes(state.policy))text+='<p>当前查看「'+$('policy').selectedOptions[0].text+'」。可切换到上面的方案，查看反馈变化。</p>'
 let first='<p>本方案按预先公布的价表运行，区域用电只用于回放，不影响报价。</p>'+row('R1 充电功率',fmt(stage.ac.v[7])+' kW')+row('R2 充电功率',fmt(stage.ac.v[8])+' kW')
 if(item){
  first='<p>'+tm(item.cutoff)+' 反馈 · 最近已结束的 15 分钟</p>'+row('R1 用电量',issueNote(item.meter.R1))+row('R2 用电量',issueNote(item.meter.R2))
  if(item.plan)first+='<p>'+tm(item.effective)+' 起 15 分钟的预约电量</p>'+row('R1 计划',issueNote(item.plan.R1))+row('R2 计划',issueNote(item.plan.R2))
  first+='<small>'+(item.plan?'仅提供已锁定计划的区域汇总。':'此方案只上报已发生的充电量。')+'少于 3 户贡献时不披露。</small>'
 }
 const cloud='<p>当前新到站报价 · 元/度</p>'+row('R1　'+money[s[3]],fmt(s[1]))+row('R2　'+money[s[4]],fmt(s[2]))+(item?'<p>'+tm(item.cutoff)+' 发布，'+tm(item.effective)+' 生效</p>'+row('下次 R1',money[item.shapes.R1])+row('下次 R2',money[item.shapes.R2])+'<small>云端参考工厂预测、进口额度与区域反馈。</small>':'<small>'+desc[state.policy]+'</small>')
 const end='<p>车辆到站后锁定整张价表，在可充时间内选择起点。</p>'+row('接入车辆',(s[5]+s[6])+' 辆')+row('正在充电',(s[7]+s[8])+' 辆')+row('请求功率',fmt(stage.request)+' kW')+row('实际功率',fmt(stage.ac.v[6])+' kW')+'<small>新报价仅对之后到站的车辆生效。</small>'
 text+='<div class="steps">'+card('边 · 区域',roll?'汇总充电需求':'记录区域用电',first)+card('云 · 园区','发布分区电价',cloud)+card('端 · 车辆','自主选择起充时间',end)+'</div>'
 text+='<div class="check"><b>并网点核验</b>　全额供电将进口 '+fmt(stage.pre,2)+' kW　→　实际进口 '+fmt(stage.ac.v[0],2)+' kW　·　上限 '+stage.limit+' kW。'+(stage.pre>stage.limit+1e-6?'超额时按比例降低车辆充电功率。':'本分钟无需限充。')+'</div>'
 if(ex)text+='<div class="example"><b>同一辆车 · '+ex.region+' 区预约 A</b><p>合同锁定「'+money[ex.menu]+'」。点击时间回到电网图。</p><div class="exnav">'+[[ex.arrival,'接入'],[ex.start,'计划起充'],[ex.first,'首次得电'],[ex.deadline,'截止']].map(([k,t])=>'<button data-at="'+k+'">'+t+' <strong>'+tm(k)+'</strong></button>').join('')+'</div></div>'
 text+='<p class="future"><b>大模型参与 · 规划中</b>　将分时电价、车辆需求和已有用电信息交给居民侧大模型，由它比较可行启动方案，选择预计费用最低的起充时间。当前回放未调用大模型。</p>'
 }else{
 const v=stage.ac.v,t=stage.ac.trafo[1][0]
 text+='<div class="dbar"><strong>工厂申报需求，园区核对容量</strong>'+badge('申请流程示意','hot')+'</div><p>本页用当前仿真读数说明拟议流程。申报、审批与生产调整尚未接入回放。</p>'
 text+='<div class="steps">'+card('端 · 工厂','提交用量申请','<p>工厂按生产计划申报用电时段和所需功率，标明优先保障的工序。</p>'+row('当前厂端用电',fmt(v[2])+' kW')+'<small>此处显示负荷读数，未生成申请单。</small>')+card('边 · 工业区','核对本地设备','<p>工业区核对专线电流和专用变压器的承载能力。</p>'+row('专线负载率',fmt(stage.ac.line[0][0])+'%')+row('专变负载率',fmt(t)+'%',t>100?'danger':''))+card('云 · 园区','协调共享额度','<p>园区核对总进口上限，向工厂反馈可用额度，并对后续居民充电发布价格信号。</p>'+row('共享上限',stage.limit+' kW')+row('当前余量',fmt(stage.limit-v[0])+' kW'))+'</div>'
 text+='<div class="example"><b>为什么还要单独看工业专变？</b><p>居民错峰能释放共享进口容量，但居民充电不经过工业专变。查看突增和恢复两个时刻，可分辨约束出现在哪里。</p><div class="exnav"><button data-local="1080">18:00 工业突增</button><button data-local="1110">18:30 恢复</button></div></div>'
 }
 return text+'<div class="actions"><button class="primary" data-dismiss>返回电网</button></div>'
}
function openModal(kind){
 pause();modal=kind;d.className=kind==='coord'?'wide':''
 $('dicon').innerHTML=icon({home:'house',plant:'plant',coord:'cloud',help:'help'}[kind])
 $('dialogTitle').textContent={home:'居民区如何错峰充电？',plant:'工业区如何协调用电？',coord:'云边端协同过程',help:'回放说明与数据来源'}[kind]
 let text=''
 if(kind==='coord')text=coord()
 else if(kind==='help'){
  text='<h3>从 21:00 看起</h3><p>在共享进口受限场景切换「统一前夜低价」和「分区错峰」，观察两区充电、车辆请求和园区进口的变化。拖动时间轴或点选设备可查看每分钟读数。</p><h3>电价与供电</h3>'+tariffText+'<p>进口上限约束园区总取电。线路和变压器单独显示负载，过载标红。图中流动光点表示供电方向，速度仅为示意。地图供观察者查看仿真节点，滚动报价只接收区域汇总，不读取逐户明细。</p><h3>数据边界</h3><p>三个代表日采用韩国造纸厂负荷和挪威住宅充电记录构建。两者来自不同地点。共享进口上限下调、厂端突增均为设定场景。页面使用存档回放，没有在线控制或实时调度。</p><p class="sources">输入经时间映射及汇总处理。Lee、Baek、Kim（2022）<a target="_blank" rel="noopener" href="https://doi.org/10.6084/m9.figshare.14822256.v9">工厂负荷</a> · Sørensen（2024）<a target="_blank" rel="noopener" href="https://doi.org/10.5281/zenodo.13896176">车辆会话</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p>'
 }else if(kind==='home'){
  text='<p>两个居民区各接入 20 户。云端发布分区电价，区域端汇总充电需求，车辆在到站至离站的时间内自主选择起充时间。</p>'+tariffText+'<p class="tip">车辆到站时锁定整张价表。后续新报价只影响新到站车辆。</p><p class="future">后续计划让居民侧大模型结合电价和车辆需求，选择低成本的起充方案。当前回放由程序完成选择。</p>'
 }else{
  text='<p>造纸厂与两个居民区共用园区进口，厂内由单独的工业专线和 1,000 kVA 专变供电。点选工业专变可查看其负载。</p><h3>用量申请 · 流程示意</h3><p>工厂申报计划用量，工业区核验设备容量，园区统筹进口额度后反馈可用功率。</p><p class="tip">当前回放展示工厂用电与专变状态，尚未接入真实申请或审批。可切换到工业专变受限场景观察突增。</p>'
 }
 if(kind!=='coord')text+='<div class="actions">'+(kind==='help'?'':'<button class="outline" data-open="'+kind+'">协同过程</button>')+'<button class="primary" data-dismiss>查看电网</button></div>'
 $('content').innerHTML=text
 if(!d.open)d.showModal()
 if(kind==='coord')url()
 d.scrollTop=0
}
function close(){
 if(d.open)d.close()
 modal='';url()
}
function local(k=1080){close();apply({world:'local',view:'plant',scope:'plant',k,asset:null});M.zoom('fit')}
$('content').onclick=e=>{
 const el=e.target.closest('button');if(!el)return
 const a=el.dataset
 if('dismiss'in a)close()
 if(a.open)gotoCoord(a.open)
 if(a.collab)gotoCoord(a.collab)
 if(a.policy){apply({policy:a.policy});openModal('coord')}
 if(a.at){close();apply({view:'home',scope:'home',asset:null,k:+a.at})}
 if(a.local)local(+a.local)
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
 let [view,w,p,k,extra,which]=location.hash.slice(1).split('/')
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
 if(extra==='coord')gotoCoord(which)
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
