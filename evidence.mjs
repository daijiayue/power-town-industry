import {fmt,time,row,go,shapeName,names,worlds} from './industry_source.mjs';
const unit=(n,u,d=2)=>fmt(n,d)+' '+u;
const read=(x,u='kW')=>!x?'未提供':x.status==='sparse'?'人数少，已抑制':x.status!=='observed'?'缺报':unit(u==='kW'?x.average_kw:x.energy_kwh,u);
export function plot(series,names,limit=false){
 const max=Math.max(...series.flat(),0.1);
 const upper=Math.ceil(Math.max(max,limit||0)/10)*10, width=series[0].length-1;
 return `<div class="plot"><b>${names}<br>${upper} kW</b><svg viewBox="0 0 ${width} 82" preserveAspectRatio="none" aria-label="${names}时间曲线">${series.map((v,i)=>`<polyline points="${v.map((p,j)=>j+','+(80-77*p/upper).toFixed(2)).join(' ')}" class="trace t${series.length===1?1:i}"/>`).join('')}</svg></div>`
}
export function curves(frame,state){
 const x=frame.trends[state.idx],a=frame.arm.examples[state.sample];
 return (a?.supply?plot([Object.values(Object.assign(Array(x.length).fill(0),Object.fromEntries(a.supply)))],'本车实供'):'')+
 [['车辆合计',[0,1]],['园区进口',[2,3,4]]].map(([label,cols])=>{
   const max=Math.max(...frame.trends.map(d=>Math.max(...d.map(v=>Math.max(...cols.map(c=>v[c]))))));
   return (state.overlay?[0,1]:[state.idx]).map(i=>plot(cols.map(c=>frame.trends[i].map(v=>v[c])),label+(state.overlay?' · '+names[frame.keys[i]]:''),max)).join('')
 }).join('')
}
export function protection(frame,state,names){
 const {records,keys,active:f}=frame;
 const reveal=state.reveal;
 const max=Math.max(1,...records.map(x=>x.requested_kw));
 return `<div class="row"><h2>${time(state.k)} · 车辆功率</h2><span class="unit">kW</span></div><p class="hint">${state.world==='local'?'18:00–18:30 工厂突增为合成情景':state.world==='shared'?'17:00–次日 05:00 共享进口额度 738 kW':'普通日 · 共享进口额度 1,600 kW'}</p>${records.map((r,i)=>`<section class="power"><div class="row"><button data-idx="${i}" class="arm a${i}">${names[keys[i]]}${state.idx===i?'　✓':''}</button><small>${r.starts} 辆首次得电</small></div>${(reveal?['requested_kw','actual_kw']:['actual_kw']).map(k=>`<div class="pwline ${k}"><span>${k==='actual_kw'?'实供':'请求'}</span><div><i style="width:${r[k]/max*100}%"></i></div><b>${fmt(r[k],3)}</b></div>`).join('')}</section>`).join('')}
 <button class="action" id="reveal">${reveal?'收起请求对照 ↑':'查看保护前请求　→'}</button>
 ${reveal?`<h3>${names[keys[state.idx]]} · 园区进口</h3>${row('全请求 → 最终',fmt(f.pcc_before_kw,3)+' → '+fmt(f.pcc_kw,3)+' kW')}${row('生效额度 / 裕度',f.limit_kw+' / '+fmt(f.margin_kw,3)+' kW')}<p class="hint">${f.requested_kw-f.actual_kw>1e-6?'本分钟比例限充 '+fmt(f.requested_kw-f.actual_kw,3)+' kW。':'本分钟没有限充。'}候选只作核验，最终供电结算一次。</p>`:`<p class="tip">只看实供，能判断价格有没有改变充电需求吗？展开请求，再追踪居民选择。</p>`}
 <button data-panel="car" class="more">${frame.arm.examples.A?'跟踪 R2 预约 →':'查看区域记录 →'}</button>`
}
export const nearest=(feedback,k)=>feedback?.issues.findLast(q=>q.cutoff<=k);
const shot=(o,r,t)=>o?.reports[r].planned.find(p=>p.start===t);
function capShape(q){return ['R1','R2'].map(r=>shapeName[q.shapes[r]]||'—').join(' / ')}
function shortShape(q){return capShape(q).replaceAll('夜谷','')}
export function explain(data,state){
 const {k}=state;
 const arms=data.map(x=>nearest(x,k)),m=arms[0],a=arms[1];
 if(!a||!m)return '<p>首个报价截点前尚无边缘上报。</p>';
 const region=state.region,win=state.win;
 const report=a.reports[region], plan=shot(a,region,win);
 const forecasts=data[0].forecast;
 const rate=forecasts.factory_kw[Math.floor(k/15)%96];
 let past=data[1].issues.filter(x=>x.cutoff<=k);
 const history=[1095,1200,1260,win+15].filter(x=>x<=k).map(b=>past.find(x=>x.cutoff===b)).filter(Boolean);
 const jump=[1065,1080,1095,1200,1260,1500,1515].map(x=>go(x,time(x),x===k?'class="on"':'')).join('');
 return `<div class="row feedbackHead"><h2>云边协同 · ${time(k)}</h2><button class="more" id="back">返回沙盘 ↗</button></div>
 <p class="hint">${worlds[state.world]}　/　只看当时已送达的信息　/　两种权限，同一报价规则　/　园区时间 KST</p>
 <div class="flow"><span>边缘 · 汇总</span><i>匿名上报 ⇢</i><span>云端 · 报价</span><i>分区下发 ⇢</i><span>居民 · 锁价选时</span><i>实供反馈 ↺</i></div><div class="steps">${jump}</div>
 <div class="card explain"><div class="row"><h2>01　边缘上报</h2><div class="switch">${['R1','R2'].map(n=>`<button data-region="${n}" aria-pressed="${region===n}">${n}</button>`).join('')}</div></div>
 <div class="two"><div><h3>已关闭的表计窗口</h3>${row(time(report.meter.start)+' – '+time(report.meter.end),read(report.meter))}${row('实际取电',read(report.meter,'kWh'))}<p class="hint">两种方案各自使用此前的实供。仅表计方案此窗为 ${read(m.reports[region].meter)}。</p></div>
 <div><h3>额外授权的匿名预约</h3><div class="steps">${[1260,1275,1500,1515].map(x=>`<button data-window="${x}" class="${x===win?'on':''}">${time(x)}</button>`).join('')}</div>
 ${row('计划窗均 / 电量',read(plan)+' · '+read(plan,'kWh'))}
 ${row('新启动功率',plan?plan.start_status==='observed'?unit(plan.new_start_kw,'kW'):'已抑制':'未提供')}</div></div>
 <p class="tip">整窗占用含续充。少于 3 户贡献时抑制数值，并非实测零。仅增强方案在云内把稀疏计划先验限制到 0–12 kW。已结束的计划窗请回到较早截点查看。</p></div>
 <div class="card explain"><h2>02　云端选择价表</h2><p class="hint">${time(a.cutoff)} 发布，${time(a.effective)} 生效。排序先看生效后 24 小时预计限充，再看可控峰值，最后按菜单顺序。每区未承诺响应代理为 24 kWh。</p>
 <div class="two">${arms.map((arm,i)=>`<div><h3>${i?'表计加预约':'仅表计'}　·　${capShape(arm)}</h3>
 ${arm.scores.length?`<table><thead><tr><th>R1 / R2</th><th>限充 kWh</th><th>峰值 kW</th></tr></thead><tbody>${arm.scores.map(q=>`<tr class="${shortShape(q)===shortShape(arm)?'best':''}"><td>${shortShape(q)}</td><td>${fmt(q.estimated_curtailment_kwh)}</td><td>${fmt(q.predicted_peak_kw)}</td></tr>`).join('')}</tbody></table>`:'<p>按登记的回退条件沿用日前表。</p>'}
 </div>`).join('')}</div>
 <details><summary>预测来源与提前窗诊断</summary><p>报价只用已送达的历史七日同窗均值，当前工厂预测 ${fmt(rate)} kW。只有生效后的时段可被新报价影响。</p>${arms.map((q,i)=>`<h3>${i?'加预约':'仅表计'} · 提前窗 / 全时域峰值（kW）</h3>${q.scores.map(s=>row(shortShape(s),fmt(s.lead_peak_kw)+' / '+fmt(s.full_horizon_peak_kw))).join('')}`).join('')}</details></div>
 <div class="card explain"><h2>03　端侧接受与后续反馈</h2><p>报价下发到区，居民在生效后自行锁定整张价表。新预约最早进入下一次报价，已锁定的计划不受后发报价影响。</p>
 <h3>${region} · 跟踪 ${time(win)} 至 ${time(win+15)}</h3>
 ${history.map(q=>row(time(q.cutoff)+(q.cutoff===win+15?' 闭窗实供':' 已锁计划'),read(q.cutoff===win+15?q.reports[region].meter:shot(q,region,win)))).join('')||'<p class="hint">前进至 18:15 查看第一个跟踪截点。</p>'}
 <p class="hint">此处只列已到达的选定截点。切到次日 01:15 查看 01:00 窗的实际取电。</p>
 <button id="follow" class="primary">返回执行视角　→</button></div>`
}
export function cases(d){
 const per=d.permissions,b=d.billing;
 const table=(labels,rows)=>`<div class="tablebox"><table><thead><tr>${labels.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
 const money=(name,v)=>[name,...['I_kwh','U_kwh','actual_grid_kwh','expected_fee','actual_fee'].map(k=>fmt(v[k],3))];
 return `<h2>如果换一个条件，会发生什么？</h2><p class="hint">独立验证片段 · 各片段使用本身的价格、日期和条件，返回后继续原记录。</p>
 <div class="card explain"><h2>新价表能改变已锁定的计划吗？</h2>
 <p>后发价表只影响尚未承诺的会话。比较同一片段增加匿名计划前后，变化量均为加计划减仅表计。</p>
 ${table(['到站方式','改变启动','限充差 kWh','欠充差 kWh','实供差 kWh','费用差 元'],[['早到全锁',per.all_locked],['多波到站',per.multiple_waves],['跨窗续充',per.cross_window]].map(([label,v])=>[label,v.changed,...[v.I_kwh,v.U_kwh,v.actual_grid_kwh,v.actual_fee].map(n=>fmt(n,4))]))}
 <p class="tip">所有人已锁价时，新增信息不再改变预约。多波到站时，增加信息也可能让电费更高。</p></div>
 <div class="card explain"><h2>同样少供过 0.10 kWh，最后一定充不够吗？</h2>
 ${table(['锁价短例','限充 kWh','欠充 kWh','实供 kWh','预计 元','实付 元'],[money('顺延进高价段',b.hand_expensive),money('截止来不及',b.hand_deadline),money('按原价补回',b.hand_restored),money('跨午夜',b.hand_midnight)])}
 <p>短暂限充可以补回。当补电落入更贵时段，仍使用原合同对应价格。截止前未补足时，少付的账单要结合少供的电量解读。</p></div>
 <div class="card explain"><h2>住宅错峰能解决哪一种超额？</h2><p>并网点（PCC）按有功进口判断。设备热负载和电压单列诊断，未模拟跳闸或工业停电。</p>
 ${table(['静态快照','工厂 kW','车辆 kW','进口 kW','裕度 kW','专变 %'],[['全充',d.static.shared_full_ev],['降低充电',d.static.shared_reduced_ev],['零车超额',d.static.zero_ev_exceeds_cap],['工厂突增',d.static.paper_surge_zero_ev]].map(([name,v])=>[name,...[v.industry_kw,v.actual_kw,v.pcc_kw,v.margin_kw,v.industry_pct].map(x=>fmt(x,2))]))}
 ${[['shared_pcc','降额与恢复'],['local_transformer','专变突增与恢复'],['zero_ev','无车仍不可行'],['midnight','跨午夜结算'],['normal','正常供电']].map(([id,l])=>`<details><summary>逐分钟查证 · ${l}</summary>${table(['索引','进口额度','全请求进口','最终进口','车辆实供','专变 %'],d.physics[id].map(v=>[v.k,fmt(v.limit_kw,0),fmt(v.pcc_before_kw),v.status==='failed'?'拒绝提交':fmt(v.pcc_kw),fmt(v.actual_kw),fmt(v.industry_pct)]))}<p class="hint">功率单位 kW。失败尝试不计费、不推进成功区间。</p></details>`).join('')}</div>
 <div class="card explain"><h2>来源与使用边界</h2><p>工厂取韩国 Paper 样本的 15 分钟有功均值。挪威住宅车辆会话的当地钟点及次日偏移移植到园区 KST，两地并非同址采样。发电侧可供电，工厂采用恒功率等值，功率因数 0.90。降额、工业突增与设备效率为模型设定。</p>
 ${d.dataset.map(x=>`<p><a href="https://doi.org/${x.doi}" target="_blank" rel="noreferrer">${x.title}</a><br>${x.creators.join('、')} · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></p>`).join('')}</div>`
}
