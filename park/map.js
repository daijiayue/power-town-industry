/* One SVG object for each electrical asset. Coordinates are schematic. */
window.ParkMap=(()=>{
const $=id=>document.getElementById(id),S=$('park'),v=$('viewport'),G=window.PARK;
const small=matchMedia('(max-width: 670px)');
let phone=small.matches;
const teal='#008d80',ink='#183749',blue='#4773c0',orange='#d67424',steel='#608196',warn='#cd4039';
const f=(n,d=1)=>Number(n).toFixed(d);
const path=(d,c,w=2,dash='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const rect=(x,y,w,h,fill,r=0,stroke='none',more='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" '+more+'/>';
const circle=(x,y,r,c,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+extra+'/>';
const txt=(x,y,label,size=16,fill=ink,weight=560,anchor='middle',m='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+weight+'" text-anchor="'+anchor+'" '+m+'>'+label+'</text>';
const tag=(x,y,k,w=600,sz=16,c=ink)=>txt(x,y,'',sz,c,w,'middle','id="'+k+'"');
const loc=(x,y,body,sc=1)=>'<g transform="translate('+x+' '+y+') scale('+sc+')">'+body+'</g>';
const use=(key,x,y,s=1)=>loc(x,y,'<use href="#'+key+'"/>',s);
const box=(x,y,w,h)=>rect(x,y,w,h,'transparent',8,'none','class="hot"');
const part=(k,body,title=k)=>'<g tabindex="0" role="button" aria-label="'+title+'" data-part="'+k+'">'+body+'</g>';
const group=(k,s)=>'<g class="district" id="g-'+k+'">'+s+'</g>';
const zone=(k,s)=>'<g role="button" tabindex="0" aria-label="'+(k==='plant'?'工业区':k+' 居民区')+'" data-zone="'+k+'">'+s+'</g>';
const peg=(x,y,r=6,c=ink)=>circle(x,y,r+2.7,'#fff')+circle(x,y,r,c)+circle(x,y,r*.49,'#fff');
const line=(k,d,w=4)=>part(k,path(d,'#fff',w+4)+'<path class="inkline" d="'+d+'" stroke="'+teal+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path class="spark" d="'+d+'" stroke="white" opacity=".95" stroke-width="'+(w*.52)+'" stroke-linecap="round" stroke-dasharray="6 34" fill="none"/><path d="'+d+'" stroke="transparent" stroke-width="18" fill="none"/>',k[0]==='l'?'线路 '+k.slice(1):'变压器 '+k.slice(1))
function defs(){
 let p='<defs><filter id="shade" x="-30%" y="-30%" width="160%" height="175%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".12" flood-color="#183a48"/></filter>'
 p+='<g id="tree"><ellipse cx="4" cy="6" rx="9" ry="4" fill="#468c782a"/>'+rect(-1,0,2.6,8,'#618575')+circle(0,-3,8,'#87c0a5')+circle(-2,-5,6,'#acdab7')+'</g>'
 p+='<g id="house"><path d="M-15 8 4 0 25 7 6 17Z" fill="#304d5923"/><path d="M-14-8 0-16 14-8V6L0 13 -14 6Z" fill="#fffef9"/><path d="M0-3 14-9V6L0 13Z" fill="#b4cdd6"/><path d="M-14-8 -10-18 -1-15 0-2Z" fill="#f5fbfb"/><path d="M-18-7 -10-19 1-14 4-1 -10-14Z" fill="currentColor"/><path d="M-10-19 5-25 18-10 3-2Z" fill="currentColor"/><path d="M-10-19 5-25 18-10 3-2Z" fill="#ffffff30"/><path d="M3-2 18-10 18-8 3 0Z" fill="#233e5660"/><path d="M-11-2 -7 0V9L-11 7Z M-5 0 -2 1V5L-5 4Z M4 1 7-1V3L4 5Z M9-2 12-3V1L9 3Z" fill="#3a6177"/><path d="M-9 -8 -6 -7V-4L-9-5Z" fill="#97c2d8"/></g>'
 p+='<g id="tower"><ellipse cx="5" cy="2" rx="34" ry="7" fill="#a8bdc94f"/>'
 for(let d of ['M-26 2 -8-56 -5-90 0-105 5-90 8-56 26 2','M-22-7H22 M-14-32H14 M-8-55H8 M-6-75H6','M-23-6 14-32 -8-55 6-75 -5-90 M23-6 -14-32 8-55 -6-75 5-90','M-7-62 -39-53H39L7-62 M-5-84 -29-76H29L5-84'])p+=path(d,'#36536b',3)
 for(let [x,y] of [[-37,-51],[37,-51],[-27,-74],[27,-74]])p+=path('M'+x+' '+y+'v7',teal,3)
 p+='</g><g id="trans"><path d="M-39 6 0-10 42 6 0 23Z" fill="#91acbc" /><path d="M-39 2 0-14 42 2 0 19Z" fill="#ccdce4"/><path d="M-28 1V-26L5-39 30-28V-1L-3 12Z" fill="#a7bfcd"/><path d="M-28-26 -3-15 30-28 5-39Z" fill="#e2edf3"/><path d="M-3-15 30-28V-1L-3 12Z" fill="#68869d"/>'
 for(let i=0;i<6;i++)p+=path('M'+(2+i*5)+' '+(-14-2*i)+'v19','#3c5b74',2.4)
 for(let i=0;i<3;i++)p+=loc(-12+i*10,-28-i*3,path('M0 0v-13','#385977',5)+path('M-3-10H3M-3-6H3','#80a5bc',2)+circle(0,-14,2.6,'#eead54'))
 p+='<path d="M-23-1 -16-15 -9 4Z" fill="#ffe379" stroke="#c39434"/><path d="M-15-11 -19-5H-16L-17 0 -13-6H-16Z" fill="#744524"/></g>'
 p+='<g id="mill"><path d="M-100 2 -4-40 121 8 32 52Z" fill="#947f5828"/><path d="M-103-3 -5-46 113 1 18 45Z" fill="#d4c6ac"/><path d="M-103-7 -5-50 113-3 18 41Z" fill="#eee1c8"/>'
 for(let [x,y] of [[-54,-30],[-20,-44]]){
 p+=loc(x,y,'<g class="haze">'+circle(-2,-90,7,'#c7d3d9')+circle(-12,-97,8,'#d6e1e4')+circle(-21,-100,6,'#dae4e8')+'</g><path d="M-10 0 -6-80H6L10 0Z" fill="#b86637"/><path d="M2-80H6L10 0H4Z" fill="#794538"/>'+path('M-6-64H6M-7-44H7M-8-24H8','#f3e4cb',9)+rect(-8,-83,16,5,'#556571',2))
 }
 p+='<path d="M-82-7V-57L-4-90 72-60V-7L-4 27Z" fill="#ffc474"/><path d="M-4-27 72-60V-7L-4 27Z" fill="#c4813d"/>'
 for(let i=0;i<3;i++){
 p+=loc(-82+26*i,-56+10*i,'<path d="M0 0V-21L26 10V17L0 7Z" fill="#f7dbab"/><path d="M0-21 76-54 102-23 26 10Z" fill="#566c7e" stroke="#8da2b2" stroke-width="1.7"/><path d="M6-16 79-47 84-42 11-10Z" fill="#a2bcca"/>')
 for(let j=0;j<2;j++)p+=loc(-75+24*i,-42+10*i+16*j,'<path d="M0 0 16 6V15L0 9Z" fill="#547284"/>')
 }
 for(let i=0;i<4;i++)p+=loc(4+16*i,-16-7*i,'<path d="M0 0 11-5V5L0 10Z" fill="#f7ddb2"/>')
 for(let [x,y] of [[72,-5],[46,9]])p+=loc(x,y,'<path d="M-17-32H17V0C17 12-17 12-17 0Z" fill="#bbcbd3"/><path d="M0-32H17V0Q16 8 0 9Z" fill="#8ba1aa"/><ellipse cy="-32" rx="17" ry="8" fill="#e5edf0" stroke="#9badb2"/>'+path('M-17-16Q0-3 17-16','#fff2cf',4))
 return p+'</g></defs>'
}
function backdrop(){
 let s='<g opacity=".88" pointer-events="none">'
 const roads=['M-50 103H155Q180 103 180 128V185Q180 211 210 211H302L403 265H1160','M-30 216H105L168 272V580','M315-50V126L413 205V580','M535-20V580','M830-80V630','M-20 508H1180','M-75 48H1160','M10-20V580']
 for(let d of roads)s+=path(d,'#e1eaed',16)+path(d,'white',12)+path(d,'#d7e2e4',1,'9 10')
 s+=path('M380-180C339-19 449 93 425 146S331 259 369 388 452 578 374 720','#d6eaf1',27)+path('M380-180C339-19 449 93 425 146S331 259 369 388 452 578 374 720','#e1f0f6',19)
 for(let [x,y] of [[34,204],[48,200],[109,203],[319,27],[340,34],[347,114],[373,106],[382,125],[301,237],[456,213],[443,229],[441,299],[469,330],[403,474],[420,483],[437,472],[419,501],[750,256],[767,255],[1009,284],[1084,267],[1094,118],[892,15],[934,18],[549,527],[685,521],[223,54],[201,56]])s+=use('tree',x,y,1)
 return s+'</g>'
}
function estate(i){
 const y=i===0?14:286,color=i?blue:teal,region='R'+(i+1),root=i?25:4,ti=i+2;
 let s=rect(482,y,600,238,i?'#e7effbcf':'#def4eddb',25,i?'#a0bfed':'#94d8c4','stroke-width="1.4" stroke-dasharray="6 4"')
 s+=zone(region,rect(499,y+11,558,38,'#ffffffb9',10)+rect(509,y+17,40,26,color,7)+txt(529,y+35,region,16,'white',650)+txt(559,y+36,'居民区',18,ink,650,'start')+txt(635,y+35,'20 户',15,steel,500,'start')+tag(770,y+36,'ev'+i,640,17,ink)+rect(876,y+16,170,28,'#ffffff',7,'#e2ebef')+tag(961,y+35,'price'+i,680,16,color))
 const yy=y+140
 s+=line('t'+ti,phone?('M'+(i?'724':'734')+' -168 V'+(i?'-17':'-7')+' H'+(i?'378':'389')+' V'+yy+' H536'):'M374 132'+(i?' V413 Q374 426 387 426':'')+' H430 Q441 '+(i?426:132)+' 441 '+yy+' H536',5)
 s+=part('t'+ti,use('trans',453,yy,.97)+txt(452,yy+40,region+' 配变',16,ink,640)+tag(452,yy+61,'res'+i,600,16)+box(408,yy-52,87,120),region+' 配电变压器')
 s+=part('b'+root,rect(529,y+114,7,57,ink,3)+peg(532,yy,5)+txt(531,y+97,'0.4 kV',14,steel)+box(508,y+80,47,105),region+' 低压母线')
 for(const side of [0,1]){
  const row=y+(side?169:115)
  for(let j=0;j<10;j++){
   const [b,l]=G.connections[i*20+side*10+j],X=578+j*51.8,sy=row+(side?32:-26)
   s+=line('l'+l,'M'+(j?X-51.8:535)+' '+row+'H'+X,3.8)
   s+=part('b'+b,path('M'+X+' '+row+' V'+(sy+(side?-12:7)),'#89aab5',1.6)+
    '<g id="house'+b+'" color="'+(i?'#6687b8':'#4a9a92')+'">'+use('house',X,sy,1.1)+'</g>'+
    '<g id="volt'+b+'" style="display:none">'+rect(X-24,sy-18,48,24,'white',5,'#a8bec8')+tag(X,sy-1,'v'+b,650,14)+'</g>'+
    '<g id="bolt'+b+'">'+circle(X+13,sy-13,12,'#007f74','class="halo" opacity=".4"')+circle(X+13,sy-13,9.3,'#008475','stroke="white" stroke-width="1.4"')+loc(X+13,sy-13,'<path d="M1-7 -5 1H0L-2 7 5-2H1Z" fill="white"/>')+'</g>'+
    peg(X,row,4.8,color)+box(X-21,sy-25,42,42)+circle(X,row,9,'transparent'),region+' 接入节点 '+b)
   s+=tag(X-18,row+(side?-12:21),'lval'+l,600,13,ink)
  }
 }
 return group('res'+i,phone?loc(-355,300,s):s)
}
function build(){
 S.setAttribute('viewBox',phone?'0 -43 740 876':'0 0 1100 548');let s=defs()+(phone?'':backdrop());
 s+=rect(14,12,335,185,'#ffffff83',22,'#cddde5')+txt(34,43,'园区受电站',18,ink,680,'start')
 s+=line('t0','M78 119H374V132',5.5)
 s+=part('b0',use('tower',82,124,.64)+txt(82,154,'并网点',17,ink,660)+tag(82,178,'pcc',640,17,teal)+box(21,50,122,137),'110 千伏并网点')
 s+=part('t0',use('trans',216,116,1.08)+txt(216,155,'园区主变',17,ink,660)+tag(216,178,'main')+box(157,50,116,138),'园区主变')
 s+=estate(0)+estate(1)
 let p=rect(14,258,333,265,'#fff0dace',22,'#edbd82','stroke-width="1.5" stroke-dasharray="6 4"')
 p+=line('l0',phone?'M-6 376 V246 Q-6 225 15 225 H255 Q272 225 272 244 V278':'M374 132H352Q333 132 333 152V201Q333 222 312 222H289Q272 222 272 240V278',5)
 p+=part('l0',rect(49,207,200,31,'#fffffff5',7,'#d2e0e7')+tag(149,228,'ll',610,15),'20 kV 工业专线')
 p+=part('b2',peg(272,278,6)+txt(298,282,'20 kV',14,steel,560,'start')+box(257,261,86,31),'工业专线末端')
 p+=line('t1','M272 278V401Q272 417 255 417H153',5)
 p+=part('t1',use('trans',272,351,1)+txt(272,454,'工业专变',17,ink,650)+tag(272,478,'induct',650,18)+box(221,297,105,96)+box(218,434,108,56),'工业专用变压器')
 p+=zone('plant',rect(30,272,82,29,'#e09241',7)+txt(71,292,'工业区',17,'#fff',650)+txt(126,293,'造纸厂',18,ink,650,'start'))
 p+=part('b3',use('mill',121,435,.82)+peg(207,417,6)+tag(117,499,'millp',680,20)+box(20,306,193,203),'造纸厂低压端')
 for(let [x,y] of [[39,361],[49,368],[40,472],[53,479],[192,471],[202,463],[325,493],[308,502]])p+=use('tree',x,y,.85)
 s+=group('ind',phone?loc(380,-244,p):p)
 s+=part('b1',rect(368,94,12,81,ink,5)+peg(374,132,6)+(phone?rect(246,58,118,30,'white',7,'#dce8ed')+txt(305,79,'20 kV 母线',16,ink,640):rect(311,59,124,29,'white',7,'#dce8ed')+txt(373,79,'20 kV 母线',15,ink,640))+box(phone?247:311,56,124,34)+box(360,94,28,83),'20 kV 公共受电母线')
 S.innerHTML='<g id="pan">'+s+'</g>'
}
let current,mode,section,chosen='',scale=1,tx=0,ty=0,drag=null,wasDrag=false,update,selectors
function loadColor(x){return x>100?warn:x>=80?'#e99424':x>=50?'#4379ca':x>=10?'#009688':'#59abae'}
function rate(c){return c<1?'低谷':c>1?'高峰':'平段'}
function voltage(b){let x=current.bus[b][0];return x<.95||x>1.05?warn:x>=1.01?blue:x<.99?'#c18221':teal}
function val(k,a,clr=ink){let n=$(k);n.textContent=a;n.setAttribute('fill',clr)}
function paint(data,view,layer,selected){
 let change=layer!==mode||view!==section||selected!==chosen||!current
 if(current?.ac===data.ac&&current?.signal===data.signal&&!change)return
 current={...data,...data.ac};section=view;mode=layer;chosen=selected
 const {ac,signal}=data,{v:info,trafo:t,line:l,bus}=ac
 const volts=layer==='volt',loading=layer==='load'
 if(change){
  $('g-res0').classList.toggle('faded',section==='plant')
  $('g-res1').classList.toggle('faded',section==='plant')
  $('g-ind').classList.toggle('faded',section==='home')
  for(let el of S.querySelectorAll('[data-part]'))el.classList.toggle('picked',el.dataset.part===selected)
  for(let [b] of G.connections){$('house'+b).style.display=volts?'none':'';$('volt'+b).style.display=volts?'':'none'}
 }
 const tagV=b=>f(bus[b][0],4)+' pu'
 val('pcc',volts?tagV(0):f(info[0],2)+' kW',volts?voltage(0):teal)
 val('main',volts?tagV(1):f(t[0][0])+'%',volts?voltage(1):ink)
 val('ll',volts?'专线末端　'+tagV(2):'工业专线　'+f(l[0][0])+'%',volts?voltage(2):ink)
 val('millp',volts?tagV(3):f(info[2],2)+' kW',volts?voltage(3):ink)
 val('induct',f(t[1][0],2)+'%',t[1][0]>100?warn:ink)
 for(let i=0;i<2;i++){
  let c=signal[1+i],b=i?25:4
  val('price'+i,rate(c)+' '+f(c,2)+' 元/度',c<1?teal:c>1?orange:'#445877')
  val('ev'+i,'充电 '+f(info[7+i])+' kW',i?blue:teal)
  val('res'+i,volts?tagV(b):f(t[i+2][0])+'%',volts?voltage(b):t[i+2][0]>100?warn:ink)
 }
 for(const [b,line] of G.connections){
  const on=bus[b][4]>0
  $('bolt'+b).style.display=on&&!volts?'':'none'
  if(volts)val('v'+b,f(bus[b][0],3),voltage(b))
  const z=l[line][0]
  val('lval'+line,loading?f(z)+'%':'',z>=80?loadColor(z):'#355d70')
 }
 for(let el of selectors){
  const key=el.parentNode.dataset.part,i=+key.slice(1)
  const n=key[0]==='l'?l[i][0]:t[i][0]
  const width=key[0]==='l'&&i>0?2.3+Math.min(3,n*.12):5
  el.setAttribute('stroke',loadColor(n));el.setAttribute('stroke-width',width)
  el.nextElementSibling.style.animationDuration=(2.4-Math.min(1.8,Math.round(n/10)*.2))+'s'
  el.nextElementSibling.setAttribute('opacity',layer==='volt'?.3:.88)
 }
}
function describe(key){
 const {bus,line,trafo}=current, i=+key.slice(1),type=key[0],kv=b=>b===0?110:[1,2].includes(b)?20:.4
 const id=type==='b'?'母线':type==='l'?'线路':'变压器',name=id+' '+('00'+i).slice(-3)
 if(type==='b'){
  const [u,p,q,a,ev]=bus[i],con=G.connections.findIndex(r=>r[0]===i)
  const title=({0:'园区并网点',1:'20 kV 受电母线',2:'工业专线末端',3:'造纸厂用电端',4:'R1 低压母线',25:'R2 低压母线'})[i]||'R'+(con<20?'1':'2')+' · '+(Math.floor(con/10)%2+1)+' 号支路 · 第 '+(con%10+1)+' 户'
  const rows=[['额定电压',kv(i)+' kV'],['实际电压',f(u*kv(i),4)+' kV'],['电压标幺值',f(u,5)+' pu'],['相角',f(a,2)+'°'],[i?'节点净用电':'全网进口',f(i?p:-p,3)+' kW'],['无功功率',f(i?q:-q,2)+' kvar']]
  if(ev!=null)rows.push(['其中车辆充电',f(ev,3)+' kW'])
  const note=ev!=null?(ev>0?'该接入点正在充电。':'该接入点当前没有充电功率。'):i===0?'并网点计量全园区进口，包含变压器与线路损耗。':i===3?'厂端用电与工业专变负载分别计量。':'此处为转接节点。可点选相邻线路查看通过的功率。'
  return {title,name,rows,note,summary:f(u,4)+' pu · '+f(i?p:-p,2)+' kW'}
 }
 if(type==='t'){
  const [load,p,q,loss,h,l]=trafo[i],[from,to,rating]=G.trafo[i]
  return {title:['园区主变','工业专变','R1 居民配变','R2 居民配变'][i],name,rows:[['电压等级',kv(from)+' / '+kv(to)+' kV'],['额定容量',rating+' kVA'],['负载率',f(load,2)+'%'],['输入有功',f(p,2)+' kW'],['输入无功',f(q,2)+' kvar'],['高压侧电流',f(h,2)+' A'],['低压侧电流',f(l,2)+' A'],['有功损耗',f(loss,3)+' kW']],summary:'负载率 '+f(load,2)+'%',note:load>100?'当前超过额定负载，园区进口合规也可能发生局部过载。':'点击相邻节点可查看两侧电压。'}
 }
 const [from,to,len,max]=G.line[i],[load,c,p,q,w]=line[i]
 return {title:i?'居民支路线段 '+i:'工业专线',name,rows:[['起止母线',from+' → '+to],['长度',len+' km'],['额定电流',max+' A'],['实际电流',f(c,2)+' A'],['负载率',f(load,2)+'%'],['首端有功',f(p,3)+' kW'],['首端无功',f(q,2)+' kvar'],['有功损耗',f(w,4)+' kW']],summary:f(c,2)+' A · '+f(load,2)+'%',note:i?'同一支路各段负载不同，越靠近配变通常汇集的用电越多。':'专线和下游工业专变各有独立的额定值。'}
}
function move(){
 const w=(phone?740:1100)*(scale-1),h=(phone?876:548)*(scale-1)
 tx=Math.max(-w,Math.min(0,tx));ty=Math.max(-h,Math.min(0,ty));S.style.touchAction=scale>1?'none':'pan-y'
 $('pan').setAttribute('transform','translate('+tx+' '+ty+') scale('+scale+')')
 $('tooltip').hidden=true
}
function zoom(action,x=phone?370:550,y=phone?393:274){
 const old=scale;scale=action==='fit'?1:Math.min(4.2,Math.max(1,action==='in'?scale*1.36:scale/1.36))
 tx=x-(x-tx)*scale/old;ty=y-(y-ty)*scale/old;move()
}
function init(handler){
 build();selectors=S.querySelectorAll('.inkline');update=handler
 $('zoom').onclick=e=>{
  const btn=e.target.closest('button')
  if(btn?.dataset.zoom)zoom(btn.dataset.zoom)
  else if(btn?.id==='large'){const full=$('mapcard').classList.toggle('expanded');btn.title=full?'收起电网':'展开电网';btn.setAttribute('aria-label',btn.title);zoom('fit')}
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('mapcard').classList.contains('expanded'))$('large').click()})
 small.addEventListener('change',()=>{phone=small.matches;build();selectors=S.querySelectorAll('.inkline');zoom('fit');current=null;handler(null,null)})
 const pick=e=>{if(wasDrag){wasDrag=false;return}const el=e.target.closest('[data-part],[data-zone]');$('tooltip').hidden=true;update(el?.dataset.part||null,el?.dataset.zone)}
 S.addEventListener('click',pick)
 S.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();wasDrag=false;pick(e)}})
 S.addEventListener('wheel',e=>{
  if(!e.ctrlKey&&!$('mapcard').classList.contains('expanded'))return
  e.preventDefault();const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(S.getScreenCTM().inverse());zoom(e.deltaY<0?'in':'out',p.x,p.y)
 },{passive:false})
 S.addEventListener('pointerdown',e=>{wasDrag=false;if(scale>1)drag=[e.clientX,e.clientY,tx,ty]})
 S.addEventListener('pointermove',e=>{
  if(drag){
   let dx=e.clientX-drag[0],dy=e.clientY-drag[1]
   if(Math.abs(dx)+Math.abs(dy)>5||wasDrag){
    wasDrag=true;S.setPointerCapture(e.pointerId);v.classList.add('drag')
    let r=S.getScreenCTM().a;tx=drag[2]+dx/r;ty=drag[3]+dy/r;move()
   }return
  }
  const tip=$('tooltip'),el=e.target.closest('[data-part]')
  if(!el||e.pointerType==='touch'){tip.hidden=true;return}
  let desc=describe(el.dataset.part),rect=$('mapcard').getBoundingClientRect()
  tip.innerHTML='<strong>'+desc.title+'</strong><small>'+desc.summary+'</small>';tip.hidden=false
  tip.style.left=Math.max(7,Math.min(e.clientX-rect.left+13,rect.width-tip.offsetWidth-12))+'px'
  tip.style.top=Math.max(4,e.clientY-rect.top-tip.offsetHeight-15)+'px'
 })
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])S.addEventListener(ev,()=>{drag=null;v.classList.remove('drag')})
 S.addEventListener('pointerleave',()=>{$('tooltip').hidden=true})
}
return {init,paint,describe,zoom}
})()
