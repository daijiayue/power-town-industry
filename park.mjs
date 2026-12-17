// Schematic, not geographic: physical routes use the role assignments in topology.json.
const move=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function box(w,d,h,top,left,right){
  return path(`M0 0l${w} ${w/2}v-${h}l-${w} -${w/2}Z`,left)
   +path(`M${w} ${w/2}l${d} -${d/2}v-${h}l-${d} ${d/2}Z`,right)
   +path(`M0 -${h}l${w} ${w/2}l${d} -${d/2}l-${w} -${w/2}Z`,top);
}
function tree(x,y,s=1){
  return move(x,y,s,`<ellipse cx="4" rx="9" ry="3.8" fill="#779990" opacity=".23"/><path d="M0 0v-10" stroke="#597e75" stroke-width="2.8"/><path d="M-7-10Q-7-25 0-27Q7-25 7-10Q6-4 0-4Q-7-4-7-10" fill="#4a9478"/><ellipse cx="-2.3" cy="-16" rx="4.5" ry="9.4" fill="#78b899"/>`);
}
function building(x,y,h,roofs){
 const [roof,side]=roofs;
 return move(x,y,1,box(30,24,h,'#f8f7ec','#faf8eb','#c1d3d4')+
 times(Math.floor((h-5)/10),i=>times(4,j=>move(3+j*6,1.5+j*3-h+5+i*10,1,path('M0 0l3.4 1.7v5L0 5Z','#6094a5')))+times(3,j=>move(33+j*7,13-j*3.5-h+5+i*10,1,path('M0 0l4-2v5l-4 2Z','#52798b'))))+
 move(-1,-h,1,box(31,25,3,roof,side,side))+move(13,-h-4,1,box(10,10,4,'#f8ffff','#d1dee0','#94b1bd')));
}
function block(colors){
 return box(99,85,4,'#a0cdb9','#8db9ae','#81a69f')+move(6,-4,1,box(91,80,1,'#c8e0d3','#adcccb','#a4c1b9'))+
 path("M14-8l80 40 72-36-8-4-64 32-72-36Z","#fbf9f0")+
 tree(56,-25,.85)+tree(114,-24,.72)+building(64,-31,39,colors)+building(22,-12,38,colors)+tree(83,-1)+building(111,-9,48,colors)+building(67,13,30,colors)+
 tree(46,9,.84)+tree(141,15)+tree(128,22,.87)+tree(60,17,.65)+tree(108,32,.73)+tree(96,36,.64)
}
function plant(){
 const chimney=(x,y)=>move(x,y,1,`<path d="M-7 0L-5-61H5L7 0Q2 6-7 0" fill="#b4c4c7"/><path d="M-6-43h12M-5-57H5" stroke="#e78051" stroke-width="8"/><ellipse cy="-61" rx="5" ry="2.4" fill="#80554a"/>`)
 return box(112,89,4,'#bdcfd3','#9db3ba','#819fa8')+chimney(76,-34)+chimney(96,-26)+
 move(109,-20,1,box(32,27,22,'#fefefe','#dce8e8','#9fb5c2'))+
 move(15,-6,1,box(91,54,26,'#899faf','#e5edf0','#9eb5c1')+times(3,j=>move(j*30,15*j-26,1,
 path('M0 0L0-12L54-39L54-27Z','#44627b')+path('M0-12l30 27 54-27-30-27Z','#68879d')+path('M0 0V-12L30 15Z','#f2f6f7')))+
 times(11,i=>move(4+i*7.6,-18+i*3.8,1,path('M0 0l5 2.5v7L0 7Z','#3c657c')))+times(3,i=>move(96+i*17,28-i*8.5,1,path('M0 0l11-5.5v15L0 15Z','#557589'))))+
 times(2,i=>move(161+i*16,-1-i*8,1,'<path d="M-10 0v-22H10V0Q0 8-10 0" fill="#f8faf9"/><ellipse cy="-22" rx="10" ry="5" fill="#d5e3e7"/><path d="M-10-9Q0-2 10-9" fill="none" stroke="#90afc2" stroke-width="3"/>'))+
 tree(23,9,.78)+tree(35,15,.62)+tree(138,28,.85)+tree(151,22,.76);
}
const tower=move(349,103,1,box(50,48,6,'#cbd7df','#99acbf','#8296ae')+move(15,-4,1,box(21,18,11,'#f2f5f6','#aec2d4','#7c93a6'))+move(50,-7,1,`<g stroke="#405d74" fill="none" stroke-width="2.7" stroke-linejoin="round"><path d="M-16 10L0-67 16 10M-12-5L9-20-7-34 4-47M12-5L-9-20 7-34-4-47M-26-32H26L0-42-26-32M-19-48H19L0-57-19-48"/><path d="M-23-31v7m46-7v7m-40-24v6m34-6v6" stroke="#689899" stroke-width="4"/></g>`));
export function park(){
 const cables=['M398 116 L398 153 143 210 143 230','M398 116V254','M398 116V153L656 210V230'];
 const zones=[['pcc','园区并网点',tower],['factory','工业专线',move(42,268,.99,plant())],['R1','生活区 R1',move(301,295,1.08,block(['#4686c4','#355e8e']))],['R2','生活区 R2',move(558,264,1.06,block(['#159385','#14695f']))]];
 return `<svg class="park" viewBox="0 0 800 427" aria-label="园区供电示意图，点击一个区域查看资产">
 <defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#007d71"/></marker><pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#cedbd9"/></pattern><filter id="shade" x="-35%" y="-50%" width="170%" height="200%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#153751" flood-opacity=".12"/></filter></defs>
 <rect width="800" height="427" fill="#f3f7f8"/><rect width="800" height="427" fill="url(#dots)"/>
 <g fill="none" stroke-linejoin="round"><path d="M-5 198L416 390 832 190M-20 348L306 197 543 313 810 426M600 260L825 363" stroke="#dae5e7" stroke-width="13"/><path d="M-5 198L416 390 832 190M-20 348L306 197 543 313 810 426M600 260L825 363" stroke="#fff" stroke-width="1.6" stroke-dasharray="10 8"/>
 ${cables.map((d,i)=>`<path d="${d}" stroke="#fff" stroke-width="9"/><path class="wire" d="${d}" stroke="${['#5b748c','#4e88c3','#059380'][i]}" stroke-width="4"/>`).join('')}</g>
 <g class="msg" fill="none" stroke="#007d71" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arrow)"><path d="M444 119L700 162V203"/><path d="M605 201L435 166"/><path d="M373 124L358 224"/><path d="M431 224L429 125"/></g>
 <circle cx="398" cy="153" r="6" stroke="white" stroke-width="2" fill="#455d73"/>
 ${[[23,195],[36,202],[262,285],[287,276],[534,318],[551,324],[753,294],[766,301],[700,158],[717,150],[280,110],[262,119],[200,331],[219,322]].map(([x,y],i)=>tree(x,y,i%2?.83:.64)).join('')}
 ${zones.map(([id,title,g])=>`<g class="site" data-asset="${id}" tabindex="0" role="button" aria-label="${title}">${g}</g>`).join('')}
 </svg>${zones.map(([id,label])=>`<button class="zone ${id}" data-asset="${id}"><span>${label}</span> <b id="zone${id}"></b></button>`).join('')}`
}

