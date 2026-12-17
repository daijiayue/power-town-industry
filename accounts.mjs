import {names,worlds,fmt,row,pairs} from './industry_source.mjs';
const measures=['I_kwh','U_kwh','actual_grid_kwh','expected_fee','actual_fee'];
const order=['fixed','uniform_early','uniform_late','static_el','static_le','rolling_meter','rolling_plan','C0','H1'];
const signed=(x,d=3)=>Number.isFinite(x)?(x>=.5*10**-d?'+':'')+fmt(Math.abs(x)<.5*10**-d?0:x,d):'—';
const name=k=>['C0','H1'].includes(k)?k+' '+names[k]:names[k];
const totals=m=>measures.map((k,i)=>fmt(m[k],i>1?2:3));
const bytes=n=>n==null?'未计':n.toLocaleString('en-US');
const table=(labels,items)=>`<div class="tablebox" tabindex="0"><table><thead><tr>${labels.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${items.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
const heads=['限充 I','欠充 U','实供 kWh','预计 元','实付 元'];
const explainers={
 shared:'静态错峰比统一前夜更少触发保护。滚动加预约进一步减少限充，但和静态错峰相比，截止欠充、等服务费用都增加了。',
 ordinary:'增加预约上报后，没有居民改变起充计划。额外传输的信息在这一天没有带来服务改善。',
 local:'共享进口还有余量，工业专变仍短时过载。加入预约信息后，等服务费用增加 6.960 元。居民移峰无法消除工厂自身的过载。'
}
export function accounts(d,w,p,m){
 const a=d.worlds[w].arms, [x,y]=pairs[p].slice(1);
 const t=d.worlds[w].pairs.find(b=>b.left===x&&b.right===y);
 if(!t)throw Error('缺少同工况对照');
 const common=order.slice(0,7),n=a[y],u=n.U,f=n.post;
 const links=(list,attr,current)=>list.map(([id,label])=>`<button data-${attr}="${id}" class="${id===current?'on':''}">${label}</button>`).join('');
 const able=[x,y].every(q=>m.worlds[w].arms[q]);
 return `<div class="row feedbackHead"><h2>同一批车，谁按时充够了？</h2><button id="back" class="more">返回沙盘 ↗</button></div>
 <div class="steps">${links(Object.entries(worlds),'case',w)}</div>
 <p class="hint">${m.worlds[w].date} · ${m.worlds[w].sessions} 笔到站会话，跟踪至次日截止。三天用于机制展示，不推断普遍效果。</p>
 <section class="card explain"><h2>只在同一天比较</h2><div class="steps">${links(Object.entries(pairs).map(([k,v])=>[k,v[0]]),'diff',p)}</div>
 <div class="row"><strong>${names[y]}　减　${names[x]}</strong>${able?'<button class="more" id="showpair">定位这组回放 →</button>':'<small>此组合仅展示汇总</small>'}</div>
 <div class="deltas">${[['限充差 · 网侧 kWh',signed(t.delta.I_kwh)],['欠充差 · 电池侧 kWh',signed(t.delta.U_kwh)],['等服务费用差 · 元',signed(t.delta.matched_fee)],['改变启动 · 笔',t.start_changed]].map(([s,v])=>`<div><small>${s}</small><strong>${v}</strong></div>`).join('')}</div>
 <p>${explainers[w]}</p>
 <details open><summary>匹配电量后，谁多付了钱？</summary>
 <div class="two"><div>${row('R1 · 等服务费用差',signed(t.R1.matched_fee)+' 元')}${row('R2 · 等服务费用差',signed(t.R2.matched_fee)+' 元')}</div>
 <div>${row('共同网侧电量',fmt(t.matched_grid_kwh,3)+' kWh')}${row('匹配费用 · 左 → 右',fmt(t.left_matched_fee,3)+' → '+fmt(t.right_matched_fee,3)+' 元')}</div></div>
 <p class="hint">每笔取两方案实供电量的较小值，再按各自实际供电顺序计费。不同配对可匹配的电量不同。差值使用未舍入记录。</p></details>
 ${row('边缘上行 · 正文（字节）',bytes(a[x].uplink_bytes)+' → '+bytes(n.uplink_bytes))}
 <p class="hint">只计授权上报的紧凑 JSON。完整通信协议、重传和端侧开销不在统计内。</p></section>
 <section class="card explain"><h2>充电服务与账单</h2>
 ${table(['方案',...heads],order.map(k=>[`<span class="${k===x?'a0':k===y?'a1':''}">${name(k)}${k===x?' · 左':k===y?' · 右':''}</span>`,...totals(a[k].metrics)]))}
 <p>限充 I 是每分钟可执行请求与实供正差的积分，含后续可补回的网侧电量。欠充 U 是截止时刻仍未满足的电池侧电量，每笔只结算一次。两者单位均为 kWh。</p>
 <p class="tip">价格方案由两区广播价表，居民自行选时。C0 直接分配全园区逐车功率，H1 由四条馈线分层分配，两者按固定价结算。权限也有变化，比较结果不能只归因于价格。</p>
 <h3>${names[y]} · 欠充来自哪里？</h3>
 ${row('原连接窗不足下限',fmt(u.connection_only_lower_bound,3)+' kWh')}${row('无保护预约的欠充',fmt(u.unprotected_plan_shortfall,3)+' kWh')}${row('相对无保护预约新增',signed(u.additional_vs_unprotected_plan)+' kWh')}
 <details><summary>按区域与自然日拆开 · ${names[y]}</summary>
 ${table(['区域',...heads],['R1','R2'].map(r=>[r,...totals(n.by_region[r])]))}
 ${table(['园区自然日','限充 kWh','实供 kWh','实付 元'],Object.entries(n.natural_days).map(([day,b])=>[day,fmt(b.I_kwh,3),fmt(b.actual_grid_kwh,3),fmt(b.actual_fee,3)]))}
 <p>流量按自然日分列，服务归入到站队列。次日只跟踪已有队列的尾段。</p></details>
 </section>
 <section class="card explain"><h2>并网点和设备分别查</h2>
 ${table(['方案','进口峰值 kW','最小裕度 kW','工业专变 %','过载 min','最低 pu'],order.map(k=>{const z=a[k].post;return [name(k),fmt(z.pcc_peak_kw),fmt(z.min_margin_kw,3),fmt(z.industry_trafo_peak_pct),z.industry_overload_minutes,fmt(z.min_voltage_pu,4)]}))}
 <p>裕度逐分钟按有效额度计算。${w==='shared'?'17:00–次日 05:00 额度降至 738 kW，其余时段为 1,600 kW。':''}设备越限仅作物理诊断，不能据此判断工厂停电。</p>
 <details><summary>${names[y]} · 全请求与最终供电</summary>${table(['状态','EV 峰值 kW','进口超额 kW','工业线 %','R1 配变 %','R2 配变 %','网损 kWh'],[n.pre,f].map((z,i)=>[i?'最终':'全请求',...[z.ev_peak_kw,z.max_excess_kw,z.industry_line_peak_pct,z.R1_trafo_peak_pct,z.R2_trafo_peak_pct,z.loss_kwh].map(x=>fmt(x,3))]))}</details></section>
 <section class="card explain"><details><summary>一次只换一个条件 · 同价打散与预约窗口</summary>
 <p>主对照允许整个连接窗预约，同价尽早。分别改为等价起点均匀随机，或保留最早破平但加上 6–120 分钟的家庭初启上限。其余条件不变。</p>
 ${table(['方案','条件',...heads],common.flatMap(k=>['main','uniform','legacy_cap'].map(mode=>[names[k],{main:'主对照',uniform:'随机打散',legacy_cap:'初启上限'}[mode],...totals(mode==='main'?a[k].metrics:a[k].sensitivity[mode])])))}</details>
 <p class="hint">三类代表日使用同一园区接线。完整预约主对照采用同价尽早。固定 96 kWh 参考日均为 96 元，实际支出随用电时间与服务量变化。</p></section>`
}
export function intent(){
 return `<div class="row feedbackHead"><h2>居民需求交互 · 待接入</h2><button id="back" class="more">返回原预约 ↗</button></div>
 <section class="card explain"><p>当前园区按合法起点精确枚举。以后可在这里说明离站要求、禁充时段或授权变更。</p><div class="two">${['需求输入','澄清确认','候选选择','执行回执'].map(v=>`<div class="empty"><strong>${v}</strong><p>暂未开放</p></div>`).join('')}</div></section>`
}
