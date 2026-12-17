export const $=id=>document.getElementById(id);
export const fmt=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—';
export const time=k=>Number.isInteger(k)?(k<0?'前日 ':k>=1440?'次日 ':'')+[Math.floor((k+1440)%1440/60),(k+1440)%60].map(i=>String(i).padStart(2,'0')).join(':'):'—';
const cache=new Map();
export async function get(ref) {
 const {path,sha256}=ref;
 if(!/^[a-zA-Z_0-9/.-]+\.json$/.test(path)||path.includes('..')||path.startsWith('/')) throw Error('无效资源路径');
 if(cache.has(path)) return cache.get(path);
 const promise=(async()=>{
   const r=await fetch('./data/'+path,{cache:'no-cache'});
   if(!r.ok) throw Error('该时段数据不可用');
   const buf=await r.arrayBuffer();
   const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',buf))].map(v=>v.toString(16).padStart(2,'0')).join('');
   if(sha256!==hash)throw Error('文件校验未通过，请刷新后重试');
   return JSON.parse(new TextDecoder().decode(buf));
 })();
 cache.set(path,promise);
 try{return await promise}catch(e){cache.delete(path);throw e}
}
export async function readMinute(arm,k){
 const ref=arm.chunks.find(c=>c.start<=k&&k<c.start+c.count);
 if(!ref)throw Error('未登记此时间段');
 const data=await get(ref),frame=data[k-ref.start];
 if(data.length!==ref.count||frame?.k!==k)throw Error('分钟索引异常');
 return frame
}
export const names={uniform_early:'统一前夜',static_el:'分区错峰',rolling_meter:'仅表计',rolling_plan:'加预约',fixed:'固定价',uniform_late:'统一后夜',static_le:'分区互换',C0:'集中管理',H1:'分层管理'};
export const shapeName={flat:'固定价',early:'前夜谷',late:'后夜谷'};
export const worlds={shared:'共享进口受限',ordinary:'普通日',local:'工业专变受限'};
export const pairs={info:['仅表计 vs 加预约','rolling_meter','rolling_plan'],price:['统一前夜 vs 分区错峰','uniform_early','static_el'],reverse:['错峰 vs 互换','static_el','static_le'],flat:['固定 vs 统一前夜','fixed','uniform_early'],late:['前夜 vs 后夜','uniform_early','uniform_late'],change:['错峰 vs 滚动加预约','static_el','rolling_plan']};
export function bar(a,b,format=fmt){
 const max=Math.max(a,b,.001);
 return [a,b].map((v,i)=>`<div class="meter"><span><i style="width:${Math.max(0,v)/max*100}%"></i></span><b>${format(v)}</b></div>`).join('')
}
export const row=(a,b)=>`<div class="row info"><span>${a}</span><b>${b}</b></div>`;
export const go=(k,label,more='')=>`<button data-k="${k}" ${more}>${label}</button>`;
