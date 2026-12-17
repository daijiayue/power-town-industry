import {HistoryPlayer} from './timeline.mjs';
import {park} from './park.mjs';
import {$,fmt,time,get,readMinute,names,worlds,pairs,shapeName,row,bar,go} from './industry_source.mjs';
import {protection,curves,explain,cases} from './evidence.mjs';
import {accounts,intent} from './accounts.mjs';
import {tour} from './guide.mjs';
let cw='shared',cp='price',stopTour=()=>{};
let view='home',previous=null,evSeq=0;
const state={overlay:false,reveal:false,region:'R2',win:1500,world:'shared',pair:'price',k:1260,idx:1,panel:'power',asset:'R2',sample:'A'};
let manifest,graph,frame,seq=0,player,painted='',rate=10;
const options=(entries,val)=>entries.map(([k,t])=>`<option value="${k}" ${k===val?'selected':''}>${t}</option>`).join('');
const keys=()=>pairs[state.pair].slice(1);
const world=()=>manifest.worlds[state.world];
const tabs={power:'功率对照',price:'价格信号',car:'车辆预约',asset:'设备读数'};
const tip=t=>`<p class="tip">${t}</p>`;
const showError=msg=>{$('error').hidden=false;$('error').textContent=msg+' · ';const b=document.createElement('button');b.textContent='重新载入';b.onclick=()=>location.reload();$('error').append(b)};
function pause(){seq++;player?.pause()}
function url(){
 const {world,pair,k,idx,panel,asset,sample}=state;
 return '#'+[world,pair,k,idx,panel,asset,sample].join('/');
}
function resetPlayer(){
 player?.destroy();
 player=new HistoryPlayer({getCursor:()=>state.k,seek:(k,signal)=>load({k},signal),totalSteps:world().minutes,
 durationMs:world().minutes*1000/rate,onState:s=>{
 $('play').textContent=s.playing?'Ⅱ':'▶';$('play').setAttribute('aria-label',s.playing?'暂停':'播放');
 }});
}
async function load(change={},signal=null){
 if(!signal)pause();
 const ticket=++seq, n={...state,...change},w=manifest.worlds[n.world];
 if(n.world!=='shared'&&n.panel==='car')n.panel='asset';
 const ns=pairs[n.pair].slice(1),arms=ns.map(key=>w.arms[key]);
 n.k=Math.max(0,Math.min(n.k,w.minutes-1));
 try{
 const records=await Promise.all(arms.map(arm=>readMinute(arm,n.k)));
 const trends=await Promise.all(arms.map(arm=>get(arm.trend)));
 if(ticket!==seq||signal?.aborted)return false;
 if(trends.some(a=>a.length!==w.minutes))throw Error('趋势长度不符');
 const oldWorld=state.world;Object.assign(state,n);
 frame={arms,records,trends,keys:ns,world:w,active:records[n.idx],arm:arms[n.idx]};
 if(oldWorld!==state.world||!player){resetPlayer();jumps()}
 $('error').hidden=true;$('workspace').hidden=false;$('trackBox').hidden=false;paint();history.replaceState(null,'',url());
 return true
 }catch(e){if(ticket===seq){pause();showError(e.message);if(frame){paint();$('workspace').hidden=true;$('trackBox').hidden=true}}return false}
}
const getOffer=(a,version)=>a.offers.find(x=>x.version===version);
const kwh=n=>fmt(n,3)+' kWh';
function heading(){
 const w=world();
 $('world').innerHTML=options(['shared','ordinary','local'].filter(w=>manifest.worlds[w]).map(x=>[x,worlds[x]]),state.world);
 $('pair').innerHTML=options(Object.entries(pairs).filter(([,a])=>a.slice(1).every(id=>w.arms[id])).map(([key,a])=>[key,a[0]]),state.pair);
 $('date').textContent=w.date+'  ·  园区时间 KST　/　'+w.sessions+' 笔到站';
 $('switch').innerHTML=frame.keys.map((x,i)=>`<button data-idx="${i}" aria-pressed="${i===state.idx}">${names[x]}</button>`).join('');
 $('panels').innerHTML=Object.entries(tabs).filter(([k])=>k!=='car'||frame.arm.examples.A).map(([k,t])=>`<button data-panel="${k}" aria-pressed="${k===state.panel}">${t}</button>`).join('');
}
function mapStats(){
 const f=frame.active;
 $('map').classList.toggle('message',state.panel==='price'||state.panel==='car');
 $('zonepcc').textContent=fmt(f.pcc_kw,1)+' / '+f.limit_kw+' kW';
 $('zonefactory').textContent=fmt(f.industry_kw,1)+' kW';
 for(const id of ['R1','R2']) $('zone'+id).textContent=fmt(f[id].actual_kw,1)+' kW · '+fmt(f[id].rate)+' 元/度';
 for(const el of $('map').querySelectorAll('[data-asset]'))el.classList.toggle('chosen',el.dataset.asset===state.asset);
 $('footmap').innerHTML=[['进口裕度',fmt(f.margin_kw),'kW',f.margin_kw<0],['工业专变',fmt(f.industry_pct),'%',f.industry_pct>100],['EV 实供',fmt(f.actual_kw,1),'kW'],['最低电压',fmt(f.min_pu,4),'pu']].map(([l,n,u,w])=>`<div class="${w?'warn':''}"><small>${l}</small><strong>${n}</strong> ${u}</div>`).join('')
}
function strip(offer){
 const from=1020,to=1860;
 return `<div class="band" aria-label="${shapeName[offer.shape]}">${offer.segments.filter(([a,b])=>b>from&&a<to).map(([a,b,r])=>{
 const x=Math.max(from,a),y=Math.min(to,b);
 return `<button data-k="${x}" class="t${Math.round(r*10)}" title="${time(x)}–${time(y)} · ${fmt(r)} 元/度" style="width:${(y-x)/(to-from)*100}%">${fmt(r)}</button>`}).join('')}</div>`
}
function pricing(){
 const {records,arms,keys:ks}=frame, value=state.k;
 return `<div class="row"><h2>两个区，何时开始便宜？</h2><span class="unit">元 / kWh</span></div>
 <p class="hint">选中时刻已生效的价表 · 点击色带定位</p>${records.map((f,i)=>`<section class="tariff"><button data-idx="${i}" class="a${i} arm">${names[ks[i]]}${i===state.idx?'　✓':''}</button>${['R1','R2'].map(id=>`<div class="priceband"><b>${id}</b>${strip(getOffer(arms[i],f[id].version))}</div>`).join('')}<div class="ticks"><span>17:00</span><span>21:00</span><span>次日 01:00</span><span>05:00</span><span>07:00</span></div></section>`).join('')}
 ${tip('两区共用进口。实线是供电，虚线是上下行报文。新价表只对未锁价的预约有效。')}
 <button class="action" data-panel="car">${frame.arm.examples.A?'追踪一笔预约':'查看 R2 读数'}　→</button><button class="more" id="versions">核对报价与生效时间 ↗</button>`
}
function car(){
 const {sample,k}=state,{arm,active,keys:ks,arms}=frame;
 const ex=arm.examples[sample],e=active.examples[sample];
 if(!ex)return tip('该工况只发布区域合计，不开放单户记录。');
 const q=getOffer(arm,ex.version);
 return `<div class="row"><h2>R2 · 预约 ${sample}</h2><div class="switch">${['A','B'].map(x=>`<button data-sample="${x}" aria-pressed="${x===sample}">${time(arm.examples[x].arrival)} 到</button>`).join('')}</div></div>
 <p class="hint">${time(ex.arrival)} 至 ${time(ex.deadline)} · 网侧需 ${fmt(ex.need_kwh)} kWh · 精确枚举</p>
 ${arms.map((a,i)=>`<div class="row info"><span class="arm a${i}">${names[ks[i]]}</span>${go(a.examples[sample].start,time(a.examples[sample].start)+' 起充 ↗','data-idx="'+i+'"')}</div>`).join('')}
 <div class="context">${names[ks[state.idx]]} · ${k<ex.accepted?'尚未到站，以下为事后记录':'已锁定整表'} · ${shapeName[q.shape]}</div>
 ${strip(q)}
 <p class="hint">17:00 至次日 07:00　·　${ex.candidates} 个起点中 ${ex.ties} 个同价，满足服务后优先低价，同价取最早。</p>
 ${row('当前实供 / 每度单价',e?fmt(e.actual_kw)+' kW / '+fmt(e.unit_rate)+' 元':'未在会话内')}
 ${row('预计 / 实付（整笔）',fmt(ex.expected_fee,3)+' / '+fmt(ex.actual_fee,3)+' 元')}
 <button class="action" data-more="contract">查看锁价与履约　→</button><button class="more" id="intent">居民需求交互 · 待接入</button>`
}
function detail(title,body){
 pause();$('content').innerHTML='<h2>'+title+'</h2>'+body;
 $('modal').showModal();$('modal').scrollTop=0
}
function contract(){
 const e=frame.arm.examples[state.sample],q=getOffer(frame.arm,e.version);
 detail('预约 '+state.sample+' · 整笔回看',`<p>单次连续充电先最大化可达服务，再选最低预计费用。10⁻¹⁰ 元内同价取最早，仍并列按稳定标识。整张分时价表在接受时锁定。预约或应急顺延跨到次日，仍按同一版本对应时段的价格结算。</p>
 ${row('价表版本',q.version)}${row('发布 / 送达',time(q.published)+' / '+time(q.delivered))}${row('生效 / 接受',time(q.effective)+' / '+time(e.accepted))}
 ${row('计划起充 / 首次得电',time(e.start)+' / '+time(e.first))}
 ${row('实供电量（网侧）',kwh(e.grid_kwh))}${row('截止欠充（电池侧）',kwh(e.U_kwh))}
 ${row('预计 / 实付',fmt(e.expected_fee,3)+' / '+fmt(e.actual_fee,3)+' 元')}
 <h3>连接期间合同价格 · 元/度</h3>${q.segments.filter(([x,y])=>y>e.arrival&&x<e.deadline).map(([x,y,r])=>row(time(Math.max(x,e.arrival))+' 至 '+time(Math.min(y,e.deadline)),fmt(r))).join('')}`)
}
function assetPanel(){
 const f=frame.active,id=state.asset,g=graph.assets;
 const items={pcc:'并网点',factory:'造纸厂',R1:'R1',R2:'R2'};
 const nav=`<div class="switch">${Object.entries(items).map(([key,l])=>`<button data-asset="${key}" aria-pressed="${key===id}">${l}</button>`).join('')}</div>`;
 const line=(a,b,u,d=2)=>row(a,fmt(b,d)+' '+u);
 if(id==='pcc')return nav+line('保护前全请求进口',f.pcc_before_kw,'kW',3)+'<h3>上级电网 · 110 kV</h3>'+line('园区进口',f.pcc_kw,'kW',3)+line('额度',f.limit_kw,'kW')+line('裕度',f.margin_kw,'kW',3)+line('主变负载率 · 25 MVA',f.upstream_pct,'%')+line('居民背景',f.background_kw,'kW')+line('网损',f.loss_kw,'kW')+tip('并网点包含网损。进口额度按每分钟当时的约束判断。');
 if(id==='factory')return nav+'<h3>造纸厂 · 20 kV 工业专线</h3>'+line('厂端有功',f.industry_kw,'kW')+line('感性无功',f.industry_kvar,'kvar')+line('工业线电流',f.line_a,'A')+line('工业线负载率',f.line_pct,'%')+line('工业专变 · 1,000 kVA',f.industry_pct,'%')+line('厂端电压',f.factory_pu,'pu',4)+tip(f.industry_pct>100?'工业专变越限。记录设备风险，未模拟停电。':'工厂独立专线接入。居民错峰只能调整共享进口。')+'<button class="more" id="factorySource">厂端数据从哪里来？ ↗</button>';
 const z=graph.regions[id],v=f[id];
 return nav+'<h3>'+id+' · 生活区 · '+z.households+' 户</h3>'+line('居民配变 · 400 kVA',v.trafo_pct,'%')+line('最低电压',v.min_pu,'pu',4)+line('EV 请求 / kW',v.requested_kw,'')+line('EV 实供',v.actual_kw,'kW',3)+line('生效电价',v.rate,'元/度')+z.feeders.map(a=>row(a.id,a.households+' 户')).join('')+(id==='R2'&&frame.arm.examples.A?'<button class="action" data-panel="car">查看预约样例 →</button>':'')
}

function drawTracks(){
 const {k,idx}=state,{arm,world:w}=frame, n=w.minutes;
 const priceSig=frame.active.R1.version+frame.active.R2.version;
 const sig=[state.pair,state.world,idx,state.panel,state.sample,state.overlay,priceSig].join('-');
 $('event').value=world().events.some(e=>e.k===k)?String(k):'';$('time').textContent=time(k);$('seek').max=n-1;$('seek').value=k;$('seek').setAttribute('aria-valuetext',time(k));
 $('marker').style.left=(100*k/(n-1))+'%';
 for(const el of $('jumps').querySelectorAll('[data-k]'))el.classList.toggle('on',Number(el.dataset.k)===k);
 if(painted===sig)return;painted=sig;
 $('overlay').textContent=state.overlay?'只看选中方案':'上下对照曲线';
 const place=(x,y)=>`left:${100*x/n}%;width:${100*(Math.min(y,n)-x)/n}%`;
 $('axis').innerHTML=Array.from({length:Math.floor((n-1)/360)+1},(_,i)=>`<span style="left:${i*36000/n}%">${time(i*360)}</span>`).join('');
 const track=(label,s)=>`<div class="track"><b>${label}</b>${s}</div>`;
 let html=['R1','R2'].map(id=>track(id+' 价表',getOffer(arm,frame.active[id].version).segments.filter(([x])=>x<n).map(([x,y,r])=>`<i style="${place(x,y)}" class="t${Math.round(10*r)}"></i>`).join(''))).join('');
 if(arm.examples[state.sample]){
 const e=arm.examples[state.sample];
 html+=track('预约 '+state.sample,`<i class="window" style="${place(e.arrival,e.deadline)}"></i><i class="locked" style="${place(e.start,Math.min(e.deadline,e.start+Math.ceil(e.need_kwh*10-1e-8)))}"></i>`)
 }
 $('tracks').innerHTML=html+curves(frame,state);
 $('key').innerHTML='<span>当前整表 · 元/度</span><span><i class="t14"></i>高 1.40</span><span><i class="t10"></i>平 1.00</span><span><i class="t6"></i>低 0.60</span>'+(arm.examples.A?'<span><i class="window"></i>可连接</span><span><i class="locked"></i>计划充电</span>':'')+'<span>┄ 橙色虚线 请求</span><span>━ 绿色实线 实供</span><span>┄ 红色虚线 额度</span>'
}
async function openView(next,change={}){
 pause();const key=++evSeq;
 if(view==='home'&&next!=='home')previous={...state};
 if(next==='home'){
   const ok=await load({...((view==='home'?null:previous)||{}),...change});if(!ok||key!==evSeq)return;view='home';previous=null;
 }else{
   if(next==='intent'){
     $('other').innerHTML=intent();
   }else if(next==='compare'){
     const c=await get(manifest.comparison);if(key!==evSeq)return;
     cw=change.cw||state.world;cp=change.cp||state.pair;
     $('other').innerHTML=accounts(c,cw,cp,manifest)
   }else if(next==='cloud'){
    Object.assign(state,change);
    const f=await Promise.all(pairs.info.slice(1).map(a=>get(world().arms[a].feedback)));
    if(key!==evSeq)return;
    $('other').innerHTML=explain(f,state);
   }else if(next==='cases'){
    const d=await get(manifest.cases);if(key!==evSeq)return;
    $('other').innerHTML=cases(d);
   }
 }
 view=next;
 if(next!=='home')history.replaceState(next==='intent'?{from:previous}:null,'',next==='intent'?'#/resident-intent':url()+'/'+next+'/'+(next==='compare'?cw+'/'+cp:state.region+'/'+state.win));
 $('error').hidden=true;$('home').hidden=view!=='home';$('other').hidden=view==='home';
 document.querySelectorAll('[data-view]').forEach(el=>el.classList.toggle('active',el.dataset.view===next));
 if(next!=='cloud'||change.k===1065)scrollTo(0,0);
}
function paint(){
 const old=document.activeElement;

 if(!player.playing||!$('panels').childNodes.length)heading();
 mapStats();drawTracks();
 $('detail').innerHTML=({power:()=>protection(frame,state,names),price:pricing,asset:assetPanel,car})[state.panel]();
 if(!document.activeElement||document.activeElement===document.body){
 const match=old?.closest('button')?.dataset;
 if(match)for(const p of ['panel','idx','asset','sample'])if(match[p]){document.querySelector('button[data-'+p+'="'+match[p]+'"]')?.focus({preventScroll:true});break}
 }
}
function jumps(){
 $('event').innerHTML=options([['', '定位事件'],...world().events.map(e=>[String(e.k),time(e.k)+' · '+e.label])], '');
 const items=state.world==='local'?[[1079,'17:59 突增前'],[1080,'18:00 突增'],[1110,'18:30 恢复'],[1440,'跨午夜']]:[[state.world==='shared'?1087:1020,state.world==='shared'?'18:07 锁价':'17:00 高价'],[1260,'21:00 前夜'],[1440,'跨午夜'],[1500,'01:00 后夜']];
 $('jumps').innerHTML=items.map(([k,l])=>go(k,l)).join('');
}
async function init(){
 manifest=await (await fetch('./data/manifest.json',{cache:'no-cache'})).json();
 if(manifest.schema!=='ind-demo/1'||manifest.network!=='ind_park_mv_lv_v1')throw Error('园区版本不匹配');
 graph=await get(manifest.topology);
 if(graph.network!==manifest.network)throw Error('接线不匹配');
 $('map').innerHTML=park();
 const [w,p,k,i,t,a,s,tab,extra,extra2]=location.hash.slice(1).split('/');
 const resident=location.hash==='#/resident-intent';
 if(Object.hasOwn(manifest.worlds,w)&&Object.hasOwn(pairs,p)&&pairs[p].slice(1).every(q=>manifest.worlds[w].arms[q])&&/^\d+$/.test(k)&&['0','1'].includes(i)&&Object.hasOwn(tabs,t)&&['factory','R1','R2','pcc'].includes(a)&&['A','B'].includes(s))Object.assign(state,{world:w,pair:p,k:+k,idx:+i,panel:t,asset:a,sample:s});
 if(resident)Object.assign(state,history.state?.from||{panel:'car',k:1087});
 if(!await load())return;
 stopTour=tour((v,c)=>openView(v,c).catch(e=>showError(e.message)));
 if(resident)await openView('intent');
 if(tab==='compare')await openView(tab,{cw:Object.hasOwn(worlds,extra)?extra:state.world,cp:Object.hasOwn(pairs,extra2)?extra2:state.pair});
 if(tab==='cloud')await openView(tab,{region:extra==='R1'?'R1':'R2',win:[1260,1275,1500,1515].includes(+extra2)?+extra2:1500});
 if(tab==='cases')await openView(tab)
}
$('play').onclick=()=>{if(!player)return;if(player.playing)return pause();if(state.k===world().minutes-1)load({k:0}).then(()=>{resetPlayer();player.play()});else{resetPlayer();player.play()}};
$('speed').onchange=e=>{rate=+e.target.value;const playing=player.playing;resetPlayer();if(playing)player.play()};
$('prev').onclick=()=>load({k:state.k-1});$('next').onclick=()=>load({k:state.k+1});
$('seek').oninput=e=>load({k:+e.target.value});
$('tracks').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();load({k:Math.round((e.clientX-r.left)/r.width*(world().minutes-1))})};
$('world').onchange=e=>{stopTour();const w=e.target.value;load({world:w,pair:w==='shared'?'price':'info',idx:1,panel:w==='local'?'asset':'power',k:w==='local'?1080:1260,sample:'A',asset:w==='local'?'factory':'R2',reveal:false})};
$('event').onchange=e=>{if(e.target.value!=='')load({k:+e.target.value})};
$('pair').onchange=e=>{stopTour();load({pair:e.target.value,idx:1})};
$('close').onclick=()=>$('modal').close();
$('map').onkeydown=e=>{if(e.target.matches('g[role=button]')&&['Enter',' '].includes(e.key)){e.preventDefault();load({asset:e.target.dataset.asset,panel:'asset'})}};
document.addEventListener('click',e=>{
 const el=e.target.closest('button');
 const u=el?.dataset||{};
 const show=(v,c)=>openView(v,c).catch(e=>showError(e.message));
 if(u.view){stopTour();return show(u.view,u.view==='cloud'?{k:1065,win:1500,region:'R2'}:{})}
 if(u.case)return show('compare',{cw:u.case,cp:'info'});
 if(u.diff)return show('compare',{cw,cp:u.diff});
 if(el?.id==='showpair')return show('home',{world:cw,pair:cp,idx:1,k:cw==='local'?1080:1260,panel:'power',reveal:true,sample:'A'});
 if(el?.id==='intent'){stopTour();return show('intent')}
 if(el?.id==='overlay')return load({overlay:!state.overlay});
 if(el?.id==='origin'){stopTour();return show('home',{pair:'info',idx:1,panel:'power',k:0,overlay:false,reveal:false})}
 if(el?.id==='factorySource'||el?.id==='evidence')return sources();
 if(el?.id==='versions')return versions();
 if(el?.id==='back')return show('home');
 if(el?.id==='follow')return show('home',{pair:'info',idx:1,k:state.k,panel:state.world==='shared'?'car':'power'});
 if(el?.id==='reveal'){pause();state.reveal=!state.reveal;paint();return}
 if(view==='cloud'){
  if(u.region)return show(view,{region:u.region});
  if(u.window)return show(view,{win:+u.window});
  if(u.k)return show(view,{k:+u.k});
 }
 const b=e.target.closest('[data-k],[data-idx],[data-panel],[data-asset],[data-sample],[data-more]');
 if(!b)return;
 const d=b.dataset;
 if(d.more==='contract')return contract();
 const next={};for(const k of ['k','idx','panel','sample','asset'])if(k in d)next[k]=['k','idx'].includes(k)?+d[k]:d[k];
 if(next.asset)next.panel='asset';if(next.panel==='car'){next.asset='R2';if(!frame.arm.examples.A)next.panel='asset'}
 load(next)
});
function sources(){
 const w=world();
 detail('来源与版本 · '+worlds[state.world],`<p>韩国造纸厂取 ${w.date} 的 15 分钟有功均值，功率因数设为 0.90。挪威 ${w.norway_date} 的会话按民用钟点及次日偏移移植到园区时间。两者不代表同址采样。</p>
 <p>每个生活区有 20 户。此日共 ${w.sessions} 笔到站，${w.overnight_sessions} 笔跨夜。先结清已结束区间，再报价、锁价、选时，经交流潮流核验后只结算最终供电。端侧需求以网侧电量计。</p>
 <p>共享日的降额、工业局部日 18:00 至 18:30 的厂端突增（908.42 kW）均为设定。完整数据署名和许可见机制验证。</p>
 <h3>工业 07 · ${manifest.network}</h3>${[['协议',manifest.protocol_sha256],['世界',w.world_sha256],['选中记录',frame.arm.archive_sha256],['报价轨迹',frame.arm.trajectory_sha256],['账本',frame.arm.ledger_sha256]].map(([l,v])=>`<p>${l}<br><code>${v}</code></p>`).join('')}`)
}
function versions(){
 const a=frame.arm;
 detail(names[frame.keys[state.idx]]+' · 当时的报价', ['R1','R2'].map(r=>{
 const q=getOffer(a,frame.active[r].version);
 const pending=a.offers.find(x=>x.region===r&&x.delivered<=state.k&&x.effective>state.k);
 return `<h3>${r} · ${shapeName[q.shape]}</h3>${row('生效版本',q.version)}${row('发布 / 送达',time(q.published)+' / '+time(q.delivered))}${row('已生效',time(q.effective))}${row('已送达待生效',pending?time(pending.effective)+' · '+shapeName[pending.shape]:'无')}`
 }).join('')+'<p>新报价只影响未承诺会话。两区共用进口，R1 的报价未变也可能因保护改变实供。</p>')
}
init().catch(e=>showError(e.message));
