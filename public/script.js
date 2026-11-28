const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],PODS=['Alpha','Bravo','Charlie','Delta'],PR=['CS','ACC','NDR','RET'];
const NM='Aarav Diya Rohan Priya Kabir Ananya Vikram Isha Arjun Meera Rahul Sneha Karan Pooja Nikhil Riya Aditya Kavya Siddharth Tanvi Manav Neha Yash Shruti Dev Anjali Harsh Nidhi Varun Simran Om Zoya Ishaan'.split(' ');
const BN='Nykaro Bluefern Urbanloom Spicery Glowlab Kidoodle Fitbowl Zenmat Petonic Hearth Auralux Wanderkit Brewhaus Snugly Craftly Veloce Mintly Ayurvia Pixelcase Oakline'.split(' ');
const HOL={'2026-12-25':'Christmas','2027-01-01':'New Year','2027-01-26':'Republic Day'};
const E=NM.map((n,i)=>({id:i,n,pod:i%4,lead:i<4,pref:i%3==0?(i*2)%7:null}));
const B=BN.map((n,i)=>{const ps=[{p:'CS',cal:['ALL','NOHOL','NOSUN'][i%3],min:1,e:[i]}];if(i%2==0)ps.push({p:'ACC',cal:'NOHOL',min:1,e:[i]});return{n,ps}});
B.push({n:'Trendora',ps:[{p:'CS',cal:'ALL',min:1,e:[20,21]},{p:'ACC',cal:'NOHOL',min:1,e:[22]}]},
{n:'Beautique',ps:[{p:'CS',cal:'ALL',min:1,mw:2,e:[23,24,25]}]},
{n:'Homenest',ps:[{p:'CS',cal:'ALL',min:1,e:[26]},{p:'NDR',cal:'NOSUN',min:1,e:[27]}]},
{n:'Gadgetly',ps:[{p:'CS',cal:'NOHOL',min:1,e:[28,29]},{p:'NDR',cal:'NOHOL',min:1,e:[19]}]},
{n:'Ethnica',ps:[{p:'CS',cal:'ALL',min:1,e:[30,31]},{p:'RET',cal:'NOSUN',min:1,e:[32]}]});
const BP=[];B.forEach((b,bi)=>b.ps.forEach(p=>BP.push({id:BP.length,b:bi,...p})));
B.forEach((b,bi)=>b.pod=E[BP.find(x=>x.b==bi).e[0]].pod);
const EBP=E.map(e=>BP.filter(x=>x.e.includes(e.id)));
const LV=[{e:6,d:'2026-12-13',t:'L'},{e:20,d:'2026-12-06',t:'L'},{e:21,d:'2026-12-06',t:'L'},{e:3,d:'2026-12-10',t:'CO'},{e:24,d:'2026-12-19',t:'L'},{e:12,d:'2026-12-24',t:'L'}];
let ym='2026-12',D=[],R=[],COV=[],V='co',F=0,ISS=[],FIX=null,IMP=null,PUB='';
const bn=bp=>B[bp.b].n+' · '+bp.p,lab=d=>DN[d.w]+' '+d.n;
function mkDays(){const[y,m]=ym.split('-').map(Number),n=new Date(Date.UTC(y,m,0)).getUTCDate();D=[];for(let i=1;i<=n;i++){const d=new Date(Date.UTC(y,m-1,i)).toISOString().slice(0,10);D.push({d,w:new Date(d).getUTCDay(),n:i})}}
const open=(bp,day)=>{const h=HOL[day.d];return bp.cal=='ALL'||(bp.cal=='NOHOL'&&!h)||(bp.cal=='NOSUN'&&!h&&day.w!=0)};
const need=(bp,day)=>(bp.mw&&(day.w==0||day.w==6))?bp.mw:bp.min;
function base(e,i){const l=LV.find(x=>x.e==e&&x.d==D[i].d);if(l)return l.t;return EBP[e].every(bp=>!open(bp,D[i]))?(HOL[D[i].d]?'PH':'X'):'W'}
const staffed=(bp,i)=>bp.e.filter(x=>R[x][i].s=='W').length+COV.filter(c=>c.bp==bp.id&&c.d==D[i].d&&R[c.e][i].s=='W').length;
function cost(e,d,prev){let c=0;const day=D[d];for(const bp of EBP[e]){if(!open(bp,day))continue;const o=bp.e.filter(x=>x!=e&&R[x][d].s=='W').length;c+=Math.max(0,need(bp,day)-o)*1000;c+=bp.e.filter(x=>x!=e&&R[x][d].s=='WO').length*20}
if(E[e].pref!=null&&day.w!=E[e].pref)c+=5;c+=E.filter(x=>R[x.id][d].s=='WO').length*.5+(7-(d-prev))*.3;return c}
function gen(keep){const old=R;COV=keep?COV.filter(c=>!c.a):[];R=E.map(e=>D.map((_,i)=>{const b=base(e.id,i),o=keep&&old[e.id]&&old[e.id][i];return(o&&o.k&&b=='W')?{s:o.s,k:1}:{s:b,k:0}}));
const n=D.length,ord=[...E].sort((a,b)=>Math.min(...EBP[a.id].map(x=>x.e.length))-Math.min(...EBP[b.id].map(x=>x.e.length)));
for(const e of ord){let prev=-1;while(n-1-prev>6){let j=-1;for(let k=prev+1;k<=prev+7;k++)if(R[e.id][k].s!='W')j=k;if(j>=0){prev=j;continue}
let best=-1,bc=1e9;for(let k=prev+1;k<=prev+7;k++){const c=cost(e.id,k,prev);if(c<bc){bc=c;best=k}}R[e.id][best].s='WO';prev=best}}autoCov()}
function autoCov(){const cnt={};COV.forEach(c=>{cnt[c.e+'_'+D.findIndex(x=>x.d==c.d)]=BP[c.bp].b});
BP.forEach(bp=>D.forEach((day,i)=>{if(!open(bp,day)||staffed(bp,i)>=need(bp,day)||!bp.e.every(x=>R[x][i].s=='WO'))return;const pd=B[bp.b].pod,k=e=>e.id+'_'+i;
const c=E.filter(e=>!bp.e.includes(e.id)&&R[e.id][i].s=='W'&&(cnt[k(e)]===undefined||cnt[k(e)]==bp.b)&&EBP[e.id].some(x=>x.p==bp.p)).sort((a,b)=>(cnt[k(a)]==bp.b?0:1)-(cnt[k(b)]==bp.b?0:1)||(a.pod==pd?0:1)-(b.pod==pd?0:1)||COV.filter(v=>v.e==a.id).length-COV.filter(v=>v.e==b.id).length)[0];
if(c){COV.push({e:c.id,bp:bp.id,d:day.d,a:1});cnt[k(c)]=bp.b}}))}
function validate(){const I=[];let req=0,ok=0;
BP.forEach(bp=>D.forEach((day,i)=>{if(!open(bp,day))return;req++;const nd=need(bp,day),h=staffed(bp,i);if(h>=nd){ok++;return}
I.push({sv:'ERROR',t:'GAP',i,bp:bp.id,m:`${bn(bp)} on ${lab(day)}: needs ${nd}, has ${h}. Assigned: ${bp.e.map(x=>E[x].n+' ('+R[x][i].s+')').join(', ')}`})}));
E.forEach(e=>{let run=0;D.forEach((_,i)=>{if(R[e.id][i].s=='W'){run++;if(run==7)I.push({sv:'ERROR',t:'CONSEC',i,e:e.id,m:`${e.n} works 7+ days in a row up to ${lab(D[i])} (max 6)`})}else run=0});
if(e.pref!=null){const w=D.filter((_,i)=>R[e.id][i].s=='WO');if(w.length&&!w.some(d=>d.w==e.pref))I.push({sv:'WARNING',t:'PREF',i:D.indexOf(w[0]),e:e.id,m:`${e.n}: preferred off day (${DN[e.pref]}) not given; mandatory coverage took priority`})}});
const sp=B.filter((b,bi)=>new Set(BP.filter(x=>x.b==bi).flatMap(x=>x.e)).size==1).length;
I.push({sv:'INFO',t:'SPOF',m:`${sp} brands depend on a single employee (single point of failure). Any leave on an open day creates a gap.`});
return{I,cov:req?Math.round(ok/req*100):100}}
const nerr=()=>validate().I.filter(x=>x.sv=='ERROR').length;
function trial(ops,cv){const sv=ops.map(o=>R[o.e][o.i].s);ops.forEach(o=>R[o.e][o.i].s=o.s);if(cv)COV.push(cv);const n=nerr();if(cv)COV.pop();ops.forEach((o,k)=>R[o.e][o.i].s=sv[k]);return n}
function sugg(is){const bp=BP[is.bp],i=is.i,pd=B[bp.b].pod,out=[];
const pool=E.filter(e=>!bp.e.includes(e.id)&&EBP[e.id].some(x=>x.p==bp.p)).sort((a,b)=>(a.pod==pd?0:1)-(b.pod==pd?0:1)).slice(0,14);
for(const c of[...bp.e.map(x=>E[x]),...pool]){const own=bp.e.includes(c.id),cell=R[c.id][i],cv=own?null:{e:c.id,bp:bp.id,d:D[i].d},tag=own?c.n:`${c.n} (${PODS[c.pod]}, cross-cover)`;
if(cell.s=='WO'&&!cell.k){let best=null;for(const j of[i-3,i-2,i-1,i+1,i+2,i+3]){if(j<0||j>=D.length||R[c.id][j].s!='W'||R[c.id][j].k)continue;const x=trial([{e:c.id,i,s:'W'},{e:c.id,i:j,s:'WO'}],cv);if(!best||x<best.x)best={x,j}}
if(best)out.push({t:`${tag}: work ${lab(D[i])}, move weekly off to ${lab(D[best.j])}`,ops:[{e:c.id,i,s:'W'},{e:c.id,i:best.j,s:'WO'}],cv,x:best.x});
else out.push({t:`${tag}: work on weekly off ${lab(D[i])} (comp-off owed, overtime flag)`,ops:[{e:c.id,i,s:'W'}],cv,x:trial([{e:c.id,i,s:'W'}],cv)})}
else if(cell.s=='W'&&!own&&EBP[c.id].every(x=>!open(x,D[i])||staffed(x,i)>need(x,D[i])))out.push({t:`${tag}: has spare capacity on ${lab(D[i])}, no schedule change needed`,ops:[],cv,x:trial([],cv)})}
return out.sort((a,b)=>a.x-b.x).slice(0,3)}
function sf(k){const is=ISS[k];FIX=FIX&&FIX.k==k?null:{k,l:sugg(is)};render()}
function ap(k){const f=FIX.l[k];f.ops.forEach(o=>{R[o.e][o.i]={s:o.s,k:1}});if(f.cv)COV.push(f.cv);FIX=null;render()}
function tg(e,i){const c=R[e][i];if(c.s!='W'&&c.s!='WO')return;R[e][i]={s:c.s=='W'?'WO':'W',k:1};FIX=null;render()}
function addL(){const e=+le.value,d=ld.value,t=lt.value;if(!d)return;const bf=validate().I.filter(x=>x.sv=='ERROR'),key=x=>x.t+x.bp+x.i+x.e;
LV.push({e,d,t});const i=D.findIndex(x=>x.d==d);if(i>=0)R[e][i]={s:t,k:1};const af=validate().I.filter(x=>x.sv=='ERROR');
IMP={e,d,bf:bf.length,af:af.length,nw:af.filter(a=>!bf.some(b=>key(b)==key(a))),gone:bf.filter(a=>!af.some(b=>key(b)==key(a))).length};FIX=null;render()}
function demo(){const d=D.filter(x=>x.w==0)[2];le.value=9;ld.value=d.d;lt.value='L';addL()}
function pub(){const n=nerr();if(n){const r=prompt(n+' errors remain. Reason to override and publish?');if(!r)return;PUB='Published with override: '+r}else PUB='Published, no errors';render()}
function setM(v){ym=v;mkDays();gen(0);IMP=null;FIX=null;render()}
function setV(v){V=v;F=0;render()}
function render(){const v=validate(),I=v.I,er=I.filter(x=>x.sv=='ERROR'),bad=new Set(er.map(x=>x.i));ISS=I.filter(x=>x.sv!='INFO').sort((a,b)=>(a.sv=='ERROR'?0:1)-(b.sv=='ERROR'?0:1));
st.innerHTML=`<div><b>${v.cov}%</b>coverage met</div><div><b class="bad">${er.length}</b>errors</div><div><b style="color:var(--wa)">${I.filter(x=>x.sv=='WARNING').length}</b>warnings</div><div><b>${E.length}</b>employees</div><div><b>${B.length}</b>brands</div><div><b>${BP.length}</b>processes</div>`;
pb.disabled=false;ps.textContent=PUB;
const T={co:'Company',pod:'Pod',br:'Brand',pr:'Process',em:'Employee'};tabs.innerHTML=Object.keys(T).map(k=>`<button class="${V==k?'on':''}" onclick="setV('${k}')">${T[k]}</button>`).join('')+
(V=='co'?'':`<select onchange="F=this.value;render()">${(V=='pod'?PODS:V=='br'?B.map(b=>b.n):V=='pr'?PR:E.map(e=>e.n)).map((o,k)=>`<option value="${V=='pr'?o:k}" ${F==(V=='pr'?o:k)?'selected':''}>${o}</option>`).join('')}</select>`);
if(V=='pr'&&F==0)F='CS';
const ef=e=>V=='co'||(V=='pod'&&e.pod==F)||(V=='br'&&BP.some(x=>x.b==F&&x.e.includes(e.id)))||(V=='pr'&&EBP[e.id].some(x=>x.p==F))||(V=='em'&&e.id==F);
const bf=bp=>V=='pod'?B[bp.b].pod==F:V=='br'?bp.b==F:V=='pr'?bp.p==F:V=='em'?bp.e.includes(+F):false;
let h=`<table><tr><th class="n">Employee / pod / brands</th>${D.map((d,i)=>`<th class="${bad.has(i)?'bad':''}" style="${d.w==0||HOL[d.d]?'background:var(--PH)':''}" title="${HOL[d.d]||''}">${d.n}<br>${DN[d.w][0]}</th>`).join('')}</tr>`;
E.filter(ef).forEach(e=>{h+=`<tr><td class="n">${e.n}${e.lead?' ★':''} <span class="mu">${PODS[e.pod][0]} · ${[...new Set(EBP[e.id].map(x=>B[x.b].n))].join(', ')}</span></td>${D.map((d,i)=>{const c=R[e.id][i];return`<td class="c ${c.s}" onclick="tg(${e.id},${i})" title="${e.n}, ${lab(d)}: ${c.s}">${c.s}${c.k?'•':''}</td>`}).join('')}</tr>`});
BP.filter(bf).forEach(bp=>{h+=`<tr><td class="n"><b>Coverage</b> ${bn(bp)}</td>${D.map((d,i)=>{if(!open(bp,d))return'<td class="X">–</td>';const hv=staffed(bp,i),nd=need(bp,d);return`<td class="${hv<nd?'gap':'W'}">${hv}/${nd}</td>`}).join('')}</tr>`});
grid.innerHTML=h+'</table>';
le.innerHTML=le.innerHTML||E.map(e=>`<option value="${e.id}">${e.n} (${PODS[e.pod]})</option>`).join('');ld.min=D[0].d;ld.max=D[D.length-1].d;
imp.innerHTML=IMP?`<div class="is">${E[IMP.e].n} change on ${IMP.d}: errors ${IMP.bf} → <b class="${IMP.af>IMP.bf?'er':''}">${IMP.af}</b>. ${IMP.nw.length?'New gaps:<ul>'+IMP.nw.map(x=>'<li>'+x.m+'</li>').join('')+'</ul>Use Suggest fixes in the Issues list below.':'No new coverage gaps created.'}</div>`:'';
iss.innerHTML=ISS.slice(0,40).map((x,k)=>`<div class="is"><span class="${x.sv=='ERROR'?'er':'wa'}">${x.sv}</span> ${x.m} ${x.t=='GAP'?`<button onclick="sf(${k})">Suggest fixes</button>`:''}${FIX&&FIX.k==k?(FIX.l.length?FIX.l.map((f,j)=>`<div class="fx"><span>${f.t}<br><span class="mu">Errors after fix: ${f.x} (now ${er.length})</span></span><button class="p" onclick="ap(${j})">Apply</button></div>`).join(''):'<div class="fx">No automatic fix. Needs a human decision: add a backup resource or relax the calendar.</div>'):''}</div>`).join('')+(ISS.length>40?`<div class="mu">+${ISS.length-40} more</div>`:'')+I.filter(x=>x.sv=='INFO').map(x=>`<div class="is mu">INFO ${x.m}</div>`).join('');rb.innerHTML=rb.innerHTML||BP.map(b=>`<option value="${b.id}">${bn(b)}</option>`).join('');rr()}
const reE=()=>EBP.forEach((_,i)=>EBP[i]=BP.filter(x=>x.e.includes(i)));
function rr(){const bp=BP[+rb.value||0];rc.innerHTML=`Calendar <select id="cc">${['ALL','NOHOL','NOSUN'].map(c=>`<option ${bp.cal==c?'selected':''}>${c}</option>`).join('')}</select> Min staff <input id="cm" type="number" min="0" style="width:60px" value="${bp.min}"> Weekend min <input id="cw" type="number" min="0" style="width:60px" value="${bp.mw||''}"> <button onclick="sr()">Save rule</button><div style="margin-top:6px">Assigned: ${bp.e.map(x=>E[x].n+` <a href="#" onclick="rm(${x});return false">remove</a>`).join(' · ')} &nbsp; Add <select id="ca">${E.filter(e=>!bp.e.includes(e.id)).map(e=>`<option value="${e.id}">${e.n}</option>`).join('')}</select> <button onclick="ad()">Add</button></div>`}
function sr(){const bp=BP[+rb.value];bp.cal=cc.value;bp.min=+cm.value;bp.mw=+cw.value||undefined;gen(1);FIX=null;render()}
function rm(x){const bp=BP[+rb.value];if(bp.e.length<2){alert('At least one employee must stay assigned.');return}bp.e=bp.e.filter(y=>y!=x);reE();gen(1);render()}
function ad(){const bp=BP[+rb.value];bp.e.push(+ca.value);reE();gen(1);render()}
function csv(){const r=[['Employee','Pod',...D.map(d=>d.d)]];E.forEach(e=>r.push([e.n,PODS[e.pod],...R[e.id].map(c=>c.s)]));ta.value=r.map(x=>x.join(',')).join('\n');ta.select();try{document.execCommand('copy')}catch(e){}}
mkDays();gen(0);render();

/* ---- Backend integration (Express + Supabase). Falls back to local-only mode if the API is unreachable. ---- */
let ONLINE=false,tm;
const api=async(u,o={})=>{const r=await fetch('/api'+u,{headers:{'Content-Type':'application/json'},...o});if(!r.ok)throw new Error(r.status);return r.json()};
const dbs=document.createElement('span');dbs.className='mu';document.querySelector('.bar').append(dbs);
document.querySelector('.bar').insertAdjacentHTML('beforeend','<button onclick="resetAll()">Reset to sample data</button>');
const setDb=t=>dbs.textContent=t;
function save(){if(!ONLINE)return;clearTimeout(tm);tm=setTimeout(()=>api('/roster/'+ym,{method:'PUT',body:JSON.stringify({cells:R,cov:COV,status:PUB})}).then(()=>setDb('● Saved to Supabase')).catch(()=>setDb('⚠ Save failed')),500)}
const saveRule=bp=>ONLINE&&api('/rules/'+bp.id,{method:'PUT',body:JSON.stringify({cal:bp.cal,min:bp.min,mw:bp.mw||null,emp_ids:bp.e})}).catch(()=>setDb('⚠ Save failed'));
async function loadMonth(){mkDays();try{const s=await api('/state?month='+ym);ONLINE=true;
Object.keys(HOL).forEach(k=>delete HOL[k]);s.holidays.forEach(h=>HOL[h.date]=h.name);
s.rules.forEach(r=>{const bp=BP[r.id];if(bp){bp.cal=r.cal;bp.min=r.min;bp.mw=r.mw||undefined;bp.e=r.emp_ids}});reE();
LV.length=0;s.leaves.forEach(l=>LV.push({e:l.employee_id,d:l.date,t:l.type}));
const c=s.roster&&s.roster.cells;if(c&&c.length==E.length&&c[0].length==D.length){R=c;COV=s.roster.cov||[];PUB=s.roster.status||''}else gen(0);
setDb('● Connected to Supabase')}catch(e){ONLINE=false;gen(0);setDb('Offline: data not saved (API unreachable)')}
FIX=null;render()}
const _render=render;render=()=>{_render();save()};
['sr','rm','ad'].forEach(n=>{const f=window[n];window[n]=(...a)=>{f(...a);saveRule(BP[+rb.value])}});
const _addL=addL;window.addL=()=>{const n=LV.length;_addL();if(ONLINE&&LV.length>n){const l=LV[LV.length-1];api('/leaves',{method:'POST',body:JSON.stringify({employee_id:l.e,date:l.d,type:l.t})}).catch(()=>setDb('⚠ Save failed'))}};
window.setM=v=>{ym=v;IMP=null;loadMonth()};
async function resetAll(){if(!confirm('Reset the database to the sample data?'))return;try{await api('/reset',{method:'POST'})}catch(e){alert('Reset needs the backend to be running.');return}location.reload()}
loadMonth();
