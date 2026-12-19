(function(){
const BRAND=(window.SD.restaurant.theme&&window.SD.restaurant.theme.primary)||'#ad1a1f';
const St=window.SDStore,SD=window.SD,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ING=St.ING,BY=St.BY,money=St.money,PIN='1212';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmtQ=(q,u)=>{const a=Math.abs(q);const d=a>=100?0:a>=10?1:2;return (+q).toFixed(d).replace(/\.0+$/,'').replace(/(\.\d*?)0+$/,'$1')+(u?' '+u:'')};
const today=()=>St.dkey(new Date());
const daysBetween=(a,b)=>Math.round((St.parseD(b)-St.parseD(a))/864e5);
const tLabel=iso=>new Date(iso).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
const dLabel=s=>!s?'':St.parseD(s).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const SUP=SD.suppliers;
const wName=w=>w.id?(BY[w.id]?(BY[w.id].vi||BY[w.id].en):'Dish'):ING[w.ing].name.split(' (')[0];
const wCost=w=>w.cost!=null?w.cost:w.q*ING[w.ing].cost;
const wQty=w=>w.id?(w.q+' ×'):fmtQ(w.q,ING[w.ing].unit);
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2200)}
if(window.Chart){Chart.defaults.font.family='Inter, -apple-system, sans-serif';Chart.defaults.font.size=12;Chart.defaults.color='#6e6e73';Chart.defaults.plugins.legend.labels.boxWidth=10;Chart.defaults.plugins.legend.labels.boxHeight=10;Chart.defaults.maintainAspectRatio=false}
const RED=BRAND,RED2=BRAND+'24',GRAY='#c9c9ce',AMBER='#c27803',GREEN='#1f9d55';
let charts=[];function chart(id,cfg){const el=document.getElementById(id);if(!el||!window.Chart)return;const c=new Chart(el,cfg);charts.push(c);return c}
function killCharts(){charts.forEach(c=>c.destroy());charts=[]}

/* login handled by the owner dashboard shell */

/* ---------- routing ---------- */
let cur='orders';const TITLES={orders:'Orders',inventory:'Inventory',prep:'Broth & recipes',purchasing:'Purchasing',analytics:'Forecast & analytics'};
const VIEWS={orders:vOrders,inventory:vInventory,prep:vPrep,purchasing:vPurchasing,analytics:vAnalytics};
TITLES.settings='Settings';VIEWS.settings=vSettings;
if(window.SDInsights)window.SDInsights.attach({St,SD,$,$$,esc,money,fmtQ,chart,RED,RED2,GRAY,AMBER,GREEN,dLabel,daysBetween,today,toast,modal,closeModal,render:()=>render(),setSub:t=>{$('#pgSub').textContent=t}},VIEWS,TITLES);
const MORE=['prep','staff','waste','dishes','customers','settings'];
(function(){const more=$('#navMore'),sheet=$('#moreSheet');if(!more||!sheet)return;
 more.addEventListener('click',e=>{e.stopPropagation();sheet.classList.toggle('on')});
 document.addEventListener('click',e=>{if(!e.target.closest('#moreSheet'))sheet.classList.remove('on')});
 sheet.addEventListener('click',()=>sheet.classList.remove('on'))})();
/* hash routing handled by the owner dashboard shell */
function route(){if($('#app').hidden)return;const r=(location.hash.match(/^#\/(\w+)/)||[])[1];cur=TITLES[r]?r:'orders';$$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.r===cur));$$('#moreSheet a').forEach(a=>a.classList.toggle('on',a.dataset.r===cur));const mb=$('#navMore');if(mb)mb.classList.toggle('on',MORE.includes(cur));$('#pgTitle').textContent=TITLES[cur];render();window.scrollTo(0,0)}
function render(){if(!$('#pgSub'))return;St.load();killCharts();const v=$('#view');VIEWS[cur](v);badges()}
function badges(){if(!$('#nNew')||!$('#nAlert'))return;const S=St.S;$('#nNew').textContent=S.orders.filter(o=>o.status==='new').length||'';const a=invRows().filter(r=>r.state!=='ok'||r.exp<=1).length;$('#nAlert').textContent=a||''}
const dateSub=()=>new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+' · '+SD.restaurant.name+(SD.restaurant.city?', '+SD.restaurant.city:'');

/* ---------- live refresh ---------- */
let lastSig='';
function sig(){const S=St.S;return S.orders.length+':'+S.orders.map(o=>o.status[0]).join('')}
window.addEventListener('storage',e=>{if(e.key===St.KEY){St.load();onData()}});
setInterval(()=>{if($('#app').hidden)return;St.load();onData()},3000);
function onData(){const s=sig();if(s===lastSig)return;const prevN=+(lastSig.split(':')[0]||0);lastSig=s;
 if(prevN&&St.S.orders.length>prevN){const o=St.S.orders[St.S.orders.length-1];toast('New online order #'+o.no+' · '+o.name);freshNo=o.no}
 if(cur==='orders'||cur==='dishes'||cur==='customers')render();else badges()}

/* ---------- ORDERS ---------- */
let freshNo=null;
const COLS=[['new','New'],['preparing','Preparing'],['ready','Ready'],['picked','Picked up']];
const NEXT={new:['preparing','Start'],preparing:['ready','Mark ready'],ready:['picked','Picked up']};
function itemName(it){return St.S.settings.ticketLang==='vi'&&it.vi?it.vi:it.en}
function vOrders(v){
 const S=St.S;lastSig=sig();$('#pgSub').textContent=dateSub();
 const os=S.orders.filter(o=>o.placed.slice(0,10)===new Date().toISOString().slice(0,10)||St.dkey(new Date(o.placed))===today());
 const rev=os.reduce((s,o)=>s+o.sub,0);const n=os.length;const q=os.filter(o=>o.status!=='picked').length;
 const dow=new Date().getDay();const same=S.hist.filter(h=>St.parseD(h.d).getDay()===dow);
 const avgOnline=same.length?same.reduce((s,h)=>s+h.online,0)/same.length:0;
 const nowH=new Date().getHours()+new Date().getMinutes()/60;const frac=Math.min(1,Math.max(0,(nowH-10.5)/10));
 const pace=avgOnline*frac;
 const kp=[['Online orders today',n,(pace?((n/pace-1)*100>=0?'▲ ':'▼ ')+Math.abs(Math.round((n/pace-1)*100))+'% vs. usual by now':''),n>=pace],
  ['Online revenue',money(rev),'Before tax'],['Average ticket',n?money(rev/n):'—','Per online order'],['In the queue',q,S.orders.filter(o=>o.status==='new').length+' new · '+S.orders.filter(o=>o.status==='preparing').length+' cooking'],
  ['Kept vs. delivery apps',money(rev*0.25),'At a 25% app commission']];
 let h='<div class="kpis">'+kp.map(k=>'<div class="kpi"><div class="l">'+k[0]+'</div><div class="v">'+k[1]+'</div><div class="d'+(k[3]===true?' up':k[3]===false?' dn':'')+'">'+k[2]+'</div></div>').join('')+'</div>';
 h+='<div class="kan">'+COLS.map(([k,l])=>{let list=os.filter(o=>o.status===k).sort((a,b)=>k==='picked'?b.no-a.no:a.no-b.no);const tot=list.length;if(k==='picked')list=list.slice(0,6);
  return '<div class="col '+k+'"><h3>'+l+'<b>'+tot+'</b></h3>'+(list.length?list.map(tix).join(''):'<div class="empty">Nothing here</div>')+'</div>'}).join('')+'</div>';
 h+='<div class="g2"><div class="panel"><h2>Orders by hour <small>Today vs. average '+['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][dow]+'</small></h2><div class="chartbox"><canvas id="chHour"></canvas></div></div>'+
  '<div class="panel"><h2>Today’s online orders <small>'+n+' orders</small></h2><div class="tw" style="max-height:290px;overflow-y:auto"><table class="t"><thead><tr><th>#</th><th>Customer</th><th>Placed</th><th class="num">Total</th><th>Status</th></tr></thead><tbody>'+
  os.slice().reverse().map(o=>'<tr><td><b>'+o.no+'</b></td><td>'+esc(o.name)+'</td><td>'+tLabel(o.placed)+'</td><td class="num">'+money(o.total)+'</td><td>'+stPill(o.status)+'</td></tr>').join('')+'</tbody></table></div></div></div>';
 h+=mobSettings();
 v.innerHTML=h;bindMob();
 v.querySelectorAll('[data-adv]').forEach(b=>b.addEventListener('click',()=>{const [no,st]=b.dataset.adv.split('|');St.setStatus(+no,st);freshNo=null;lastSig='';render();toast('#'+no+' → '+COLS.find(c=>c[0]===st)[1])}));
 // hour chart
 const hours=[10,11,12,13,14,15,16,17,18,19,20];const todayC=hours.map(hh=>os.filter(o=>new Date(o.placed).getHours()===hh).length);
 const HW={10:.25,11:1.1,12:1.6,13:1.25,14:.6,15:.45,16:.55,17:1.05,18:1.35,19:1.0,20:.4};const sw=Object.values(HW).reduce((a,b)=>a+b,0);
 const avgC=hours.map(hh=>+(avgOnline*HW[hh]/sw).toFixed(1));
 chart('chHour',{type:'bar',data:{labels:hours.map(x=>(x%12||12)+(x<12?'a':'p')),datasets:[{label:'Today',data:todayC,backgroundColor:RED,borderRadius:6,maxBarThickness:28},{type:'line',label:'Typical',data:avgC,borderColor:GRAY,borderDash:[5,4],pointRadius:0,tension:.35}]},options:{plugins:{legend:{position:'bottom'}},scales:{y:{beginAtZero:true,ticks:{precision:0},grid:{color:'#f0f0f2'}},x:{grid:{display:false}}}}});
}
function stPill(s){return {new:'<span class="pill crit">New</span>',preparing:'<span class="pill low">Preparing</span>',ready:'<span class="pill ok">Ready</span>',picked:'<span class="pill mut">Picked up</span>'}[s]}
function tix(o){const mins=Math.round((Date.now()-new Date(o.placed))/60000);const late=o.status!=='picked'&&mins>25;
 return '<div class="tix'+(o.no===freshNo?' fresh':'')+'"><div class="h"><b>#'+o.no+'</b><span>'+(o.src==='pos'?esc(o.type||'Counter'):'Pickup '+tLabel(o.pickup))+'</span></div><div class="who">'+esc(o.name)+(o.sample?'':o.src==='pos'?' · <span class="pill info" style="padding:1px 7px">POS</span>':' · <span class="pill info" style="padding:1px 7px">web</span>')+'</div><ul>'+
  o.lines.map(l=>{const it=BY[l.id];if(!it)return '';const mods=(l.mods&&l.mods.length)?l.mods:St.selLabels(it,l.sel);return '<li><b>'+l.qty+'×</b> '+(it.num?'#'+esc(it.num)+' ':'')+esc(itemName(it))+(mods.length?'<small>'+esc(mods.join(' · '))+'</small>':'')+(l.note?'<small>“'+esc(l.note)+'”</small>':'')+'</li>'}).join('')+'</ul>'+
  (o.notes?'<div class="note">'+esc(o.notes)+'</div>':'')+
  '<div class="f"><span class="timer'+(late?' late':'')+'">'+(o.status==='picked'?tLabel(o.placed):mins+' min')+'</span>'+(NEXT[o.status]?'<button class="btn sm '+(o.status==='new'?'pri':'soft')+'" data-adv="'+o.no+'|'+NEXT[o.status][0]+'">'+NEXT[o.status][1]+'</button>':'<b>'+money(o.total)+'</b>')+'</div></div>'}
function mobSettings(){return '<div class="mobsettings"><label class="tog"><input type="checkbox" data-ms="auto" '+(St.S.settings.autoAccept!==false?'checked':'')+'><span></span>Auto-accept</label><label class="tog"><input type="checkbox" data-ms="vi" '+(St.S.settings.ticketLang==='vi'?'checked':'')+'><span></span>Vietnamese tickets</label><button class="link" data-ms="reset">Reset kitchen data</button></div>'}
function bindMob(){$$('[data-ms]').forEach(el=>{el.addEventListener(el.tagName==='BUTTON'?'click':'change',()=>{const k=el.dataset.ms;if(k==='reset'){if(confirm('Reset kitchen data for this restaurant?')){St.reset();render();toast('Kitchen data reset')}return;}St.load();if(k==='auto')St.S.settings.autoAccept=el.checked;if(k==='vi')St.S.settings.ticketLang=el.checked?'vi':'en';St.save();($('#autoAcc')||{}).checked=St.S.settings.autoAccept;($('#viTix')||{}).checked=St.S.settings.ticketLang==='vi';render()})})}

/* ---------- INVENTORY ---------- */
let invCat='All',invQ='';
function invRows(){const S=St.S;const use=St.avgDailyUsage(14);
 return Object.entries(ING).filter(([k,g])=>S.inv[k]&&(use[k]>0||k in SD.batches)).map(([k,g])=>{const st=St.stock(k);const par=S.inv[k].par||g.par;const u=use[k]||0;const days=u>0?st/u:99;const ne=St.nextExp(k);const exp=ne?daysBetween(today(),ne):99;
  const ratio=par?st/par:1;const state=ratio<0.35?'crit':ratio<0.75?'low':'ok';return {k,g,st,par,u,days,exp,ne,ratio,state}})}
function vInventory(v){
 $('#pgSub').textContent='Live stock by ingredient. Every online order draws down its recipe.';
 const rows=invRows();const expiring=rows.filter(r=>r.exp<=1&&r.st>0).sort((a,b)=>a.exp-b.exp);const crit=rows.filter(r=>r.state==='crit');const low=rows.filter(r=>r.state==='low');
 const cats=['All',...new Set(rows.map(r=>r.g.cat))];
 let h='<div class="alerts"><div class="alert r"><span class="ic">⏱</span><div><b>'+expiring.length+' expiring by tomorrow</b><p>'+(expiring.slice(0,4).map(r=>esc(r.g.name.split(' (')[0])+(r.exp<=0?' (today)':' (tomorrow)')).join(', ')||'Nothing close to expiry')+'</p></div></div>'+
  '<div class="alert a"><span class="ic">⚠️</span><div><b>'+crit.length+' critical · '+low.length+' below par</b><p>'+(crit.slice(0,4).map(r=>esc(r.g.name.split(' (')[0])).join(', ')||'All good')+'</p></div></div>'+
  '<div class="alert g"><span class="ic">✓</span><div><b>'+rows.filter(r=>r.state==='ok').length+' items at par</b><p>Stock value '+money(rows.reduce((s,r)=>s+Math.max(0,r.st)*(r.g.cost||0),0))+'</p></div></div></div>';
 h+='<div class="panel"><div class="filters">'+cats.map(c=>'<button class="chip'+(c===invCat?' on':'')+'" data-cat="'+esc(c)+'">'+esc(c)+'</button>').join('')+'<input class="srch" id="invQ" placeholder="Search ingredients" value="'+esc(invQ)+'"></div>';
 let list=rows.filter(r=>(invCat==='All'||r.g.cat===invCat)&&(!invQ||(r.g.name+' '+r.g.vi).toLowerCase().includes(invQ.toLowerCase())));
 list.sort((a,b)=>a.ratio-b.ratio);
 h+='<div class="tw"><table class="t"><thead><tr><th>Ingredient</th><th>On hand</th><th>Par level</th><th class="num">Daily use</th><th class="num">Days left</th><th>Next expiry</th><th>Supplier</th><th></th></tr></thead><tbody>'+
  list.map(r=>{const w=Math.max(3,Math.min(100,r.ratio*100));return '<tr><td class="nm"><b>'+esc(r.g.name)+'</b><small>'+esc(r.g.vi)+'</small></td><td><span class="bar"><i class="'+(r.state==='ok'?'':r.state)+'" style="width:'+w+'%"></i></span> &nbsp;<b>'+fmtQ(r.st,r.g.unit)+'</b></td><td>'+fmtQ(r.par,r.g.unit)+' '+(r.state==='ok'?'':'<span class="pill '+r.state+'">'+(r.state==='crit'?'Critical':'Low')+'</span>')+'</td><td class="num">'+fmtQ(r.u)+'</td><td class="num">'+(r.days>=99?'—':r.days.toFixed(1))+'</td><td>'+(r.ne?(r.exp<=0?'<span class="pill crit">Today</span>':r.exp===1?'<span class="pill low">Tomorrow</span>':dLabel(r.ne)):'—')+'</td><td>'+(r.g.sup==='house'?'<span class="pill info">House-made</span>':esc((SUP[r.g.sup]||[''])[0]))+'</td><td><button class="btn sm ghost" data-count="'+r.k+'">Count</button> <button class="btn sm ghost" data-waste="'+r.k+'">Waste</button></td></tr>'}).join('')+'</tbody></table></div></div>'+mobSettings();
 v.innerHTML=h;bindMob();
 v.querySelectorAll('[data-cat]').forEach(b=>b.addEventListener('click',()=>{invCat=b.dataset.cat;render()}));
 const qi=$('#invQ');qi.addEventListener('input',()=>{invQ=qi.value;clearTimeout(qi._t);qi._t=setTimeout(()=>{render();const n=$('#invQ');n.focus();n.setSelectionRange(n.value.length,n.value.length)},250)});
 v.querySelectorAll('[data-count]').forEach(b=>b.addEventListener('click',()=>countModal(b.dataset.count)));
 v.querySelectorAll('[data-waste]').forEach(b=>b.addEventListener('click',()=>wasteModal(b.dataset.waste)));
}
function modal(h){const mc=$('#mcard');mc.innerHTML=h;layoutModal(mc);$('#kmodal').classList.add('on')}
function layoutModal(mc){const kids=[...mc.children];if(!kids.length)return;const head=document.createElement('div'),body=document.createElement('div'),foot=document.createElement('div');head.className='mh';body.className='mbody';foot.className='mfoot';
 let i=0;while(i<kids.length&&(kids[i].tagName==='H3'||kids[i].classList.contains('sub'))){head.appendChild(kids[i]);i++}
 const rest=kids.slice(i);let f=rest.length;while(f>0&&(rest[f-1].classList.contains('mact')||(rest[f-1].tagName==='DIV'&&/^Total/.test(rest[f-1].textContent.trim())&&rest[f-1].querySelectorAll('table,input,select').length===0)))f--;
 rest.slice(0,f).forEach(n=>body.appendChild(n));rest.slice(f).forEach(n=>foot.appendChild(n));
 mc.innerHTML='';if(head.children.length)mc.appendChild(head);mc.appendChild(body);if(foot.children.length)mc.appendChild(foot);
 body.querySelectorAll('table.pol select').forEach(sl=>{if(sl.parentNode.classList.contains('selwrap'))return;const w=document.createElement('span');w.className='selwrap';sl.parentNode.insertBefore(w,sl);w.appendChild(sl);const nm=document.createElement('span');nm.className='selname';nm.setAttribute('aria-hidden','true');nm.textContent=sl.options[sl.selectedIndex]?sl.options[sl.selectedIndex].text:'';w.appendChild(nm);});
 body.querySelectorAll('table.pol tbody tr').forEach(tr=>{const tds=[...tr.children];tds.forEach((td,j)=>{td.classList.add('pc'+j)});if(tds[0])tds[0].classList.add('pc-item');const last=tds[tds.length-1];if(last&&last.querySelector('[data-rm]'))last.classList.add('pc-rm');const ths=[...tr.closest('table').querySelectorAll('thead th')];tds.forEach((td,j)=>{if(ths[j]&&ths[j].textContent.trim())td.setAttribute('data-lbl',ths[j].textContent.trim())});});}
function closeModal(){$('#kmodal').classList.remove('on')}
document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('#kmodal'))return;if(e.target.id==='kmodal'||e.target.closest('[data-close]'))closeModal()});
function countModal(k){const g=ING[k];modal('<h3>Count '+esc(g.name)+'</h3><div class="sub">System shows '+fmtQ(St.stock(k),g.unit)+'. Enter what is on the shelf; any difference is logged as count variance.</div><label class="fld"><span>Counted ('+g.unit+')</span><input id="cntV" type="number" step="0.1" min="0" value="'+St.r2(Math.max(0,St.stock(k)))+'"></label><div class="mact"><button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="cntOk">Save count</button></div>');
 $('#cntOk').onclick=()=>{St.setCount(k,Math.max(0,+$('#cntV').value||0));closeModal();render();toast('Count saved')}}
function wasteModal(k){const g=ING[k];modal('<h3>Log waste · '+esc(g.name)+'</h3><div class="sub">Removes it from stock and adds it to waste tracking.</div><label class="fld"><span>Amount ('+g.unit+')</span><input id="wQ" type="number" step="0.1" min="0" value="1"></label><label class="fld"><span>Reason</span><select id="wWhy"><option>Wilted, end of day</option><option>Past quality</option><option>Left in pot at close</option><option>Dropped or spilled</option><option>Expired</option><option>Trim waste</option></select></label><div class="mact"><button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="wOk">Log waste</button></div>');
 $('#wOk').onclick=()=>{const q=+$('#wQ').value||0;if(q>0)St.logWaste(k,q,$('#wWhy').value);closeModal();render();toast('Waste logged')}}

/* ---------- PREP / BROTH / RECIPES ---------- */
let recId=null;
function vPrep(v){
 $('#pgSub').textContent='Batch yields, cost per bowl and recipe costing from '+SD.restaurant.name+'’s menu.';
 const fc=St.forecastCounts(1).days[0];const tomorrowUse=St.usageOfCounts(fc.c);
 let h='<div class="batches">'+Object.entries(SD.batches).map(([k,b])=>{const g=ING[k];const st=St.stock(k);const potCost=Object.entries(b.uses).reduce((s,[i,q])=>s+ING[i].cost*q,0);const per=b.k==='egg_roll'?1:b.bowl;const unitsPerPot=k==='egg_roll'?b.yield:Math.round(b.yield/b.bowl);
  const onHandUnits=k==='egg_roll'?st:st/b.bowl;const need=tomorrowUse[k]||0;const needUnits=k==='egg_roll'?need:need/b.bowl;const pct=Math.min(100,needUnits?onHandUnits/needUnits*100:100);
  const unit=k==='egg_roll'?'rolls':'bowls';
  return '<div class="bc"><svg class="steamy" viewBox="0 0 40 40"><path d="M12 30c-4-6 4-8 0-16"/><path d="M20 30c-4-6 4-8 0-16"/><path d="M28 30c-4-6 4-8 0-16"/></svg><div><h3>'+esc(b.name)+'</h3><div class="pot">'+esc(b.pot)+' · '+b.hours+' hr</div></div>'+
   '<div class="big">'+Math.round(Math.max(0,onHandUnits))+'<small>'+unit+' on hand</small></div><div class="gauge"><i style="width:'+pct+'%"></i></div>'+
   '<div class="row"><span>One batch makes</span><b>'+unitsPerPot+' '+unit+(k==='egg_roll'?'':' ('+b.yield+' qt)')+'</b></div>'+
   '<div class="row"><span>Batch cost</span><b>'+money(potCost)+'</b></div><div class="row"><span>Cost per '+(k==='egg_roll'?'roll':'bowl')+'</span><b>'+money(potCost/unitsPerPot)+'</b></div>'+
   '<div class="row"><span>Tomorrow’s forecast</span><b>'+Math.round(needUnits)+' '+unit+'</b></div>'+
   '<button class="btn '+(pct<100?'pri':'ghost')+' sm" data-batch="'+k+'">'+(k==='egg_roll'?'Roll a batch':'Start a pot')+'</button></div>'}).join('')+'</div>';
 const log=St.S.batchLog.slice(-8).reverse();
 const dishes=St.ITEMS.filter(i=>St.minPrice(i));if(!recId)recId=(dishes.find(i=>i.num==='7')||dishes[0]).id;
 const it=BY[recId];const sel=St.defaultSel(it);const u=St.lineUsage(it,sel,1);const cost=St.recipeCost(it,sel);const price=St.unitPrice(it,sel);
 h+='<div class="g2"><div class="panel"><h2>Recipe costing <select id="recSel" style="max-width:60%;height:34px;border-radius:10px;border:1px solid var(--line);padding:0 8px;background:#fff">'+SD.cats.map(c=>'<optgroup label="'+esc(c.en)+'">'+dishes.filter(d=>d.cat===c.key).map(d=>'<option value="'+d.id+'"'+(d.id===recId?' selected':'')+'>'+(d.num?d.num+'. ':'')+esc(d.vi||d.en)+'</option>').join('')+'</optgroup>').join('')+'</select></h2>'+
  '<div class="kpis" style="grid-template-columns:repeat(3,1fr);margin-bottom:10px"><div class="kpi"><div class="l">Menu price'+((it.g||[]).some(g=>g.t==='size')?' (Regular)':'')+'</div><div class="v">'+money(price)+'</div></div><div class="kpi"><div class="l">Plate cost</div><div class="v">'+money(cost)+'</div></div><div class="kpi"><div class="l">Food cost</div><div class="v" style="color:'+(cost/price>.38?RED:cost/price>.32?AMBER:GREEN)+'">'+Math.round(cost/price*100)+'%</div></div></div>'+
  '<div class="tw"><table class="t"><thead><tr><th>Ingredient</th><th class="num">Portion</th><th class="num">Unit cost</th><th class="num">Cost</th></tr></thead><tbody>'+Object.entries(u).sort((a,b)=>ING[b[0]].cost*b[1]-ING[a[0]].cost*a[1]).map(([k,q])=>'<tr><td class="nm"><b>'+esc(ING[k].name)+'</b><small>'+esc(ING[k].vi)+'</small></td><td class="num">'+fmtQ(q,ING[k].unit)+'</td><td class="num">'+money(ING[k].cost)+'</td><td class="num">'+money(ING[k].cost*q)+'</td></tr>').join('')+'</tbody></table></div>'+
  ((it.g||[]).some(g=>g.t==='size')?'<p style="font-size:12.5px;color:var(--mut);margin-top:10px">Sizes scale portions: Small ×0.85 · Large ×1.25 · X-Large ×1.6. Extra-meat and swap options adjust usage automatically.</p>':'')+'</div>'+
  '<div class="panel"><h2>Batch log <small>Recent</small></h2><table class="t"><tbody>'+log.map(l=>'<tr><td>'+dLabel(l.d)+'</td><td>'+esc(SD.batches[l.k].name)+'</td><td class="num">×'+l.n+'</td></tr>').join('')+'</tbody></table><p style="font-size:12.5px;color:var(--mut);margin-top:12px">Starting a pot pulls bones, aromatics and fish sauce from stock and adds the broth to inventory, so cost per bowl stays exact.</p></div></div>'+mobSettings();
 v.innerHTML=h;bindMob();
 v.querySelectorAll('[data-batch]').forEach(b=>b.addEventListener('click',()=>{St.runBatch(b.dataset.batch,1);render();toast(SD.batches[b.dataset.batch].name+' batch added')}));
 $('#recSel').addEventListener('change',e=>{recId=e.target.value;render()});
}

/* ---------- PURCHASING ---------- */
function onOrder(){const m={};St.S.pos.filter(p=>p.status==='sent').forEach(p=>p.lines.forEach(l=>m[l.ing]=(m[l.ing]||0)+l.q));return m}
function suggestions(){const need7=St.forecastNeed(7);const oo=onOrder();const S=St.S;const out={};
 Object.entries(ING).forEach(([k,g])=>{if(g.sup==='house'||!S.inv[k])return;const days=g.shelf<=5?3:7;const need=(need7[k]||0)*days/7;const par=S.inv[k].par||0;const st=St.stock(k)+(oo[k]||0);
  const target=Math.max(need+par*0.25,par);let q=target-st;if(q<=0.01)return;if(g.pack){const step=Math.max(1,g.pack/4);q=Math.ceil(q/step)*step}else q=Math.ceil(q);
  (out[g.sup]=out[g.sup]||[]).push({ing:k,q:St.r2(q),why:'Covers '+days+'-day forecast'})});return out}
function poTotal(p){return p.lines.reduce((s,l)=>s+(l.cost!=null?l.cost:ING[l.ing].cost)*l.q,0)}
function vPurchasing(v){
 $('#pgSub').textContent='Suggested orders come from par levels plus the 7-day forecast, minus stock and open orders.';
 const sg=suggestions();const S=St.S;
 let h='<div class="g2"><div class="panel"><h2>Suggested purchase orders <small>'+Object.values(sg).reduce((s,a)=>s+a.length,0)+' items</small></h2>'+
  (Object.keys(sg).length?Object.entries(sg).map(([s,ls])=>'<div class="sugg"><div class="h"><div><b>'+esc(SUP[s][0])+'</b><div style="font-size:12px;color:var(--mut)">'+esc(SUP[s][2])+' · '+esc(SUP[s][3])+'</div></div><button class="btn sm pri" data-mkpo="'+s+'">Create PO · '+money(ls.reduce((a,l)=>a+ING[l.ing].cost*l.q,0))+'</button></div>'+ls.slice(0,6).map(l=>'<div class="ln"><span>'+esc(ING[l.ing].name)+'</span><span>'+fmtQ(l.q,ING[l.ing].unit)+'</span></div>').join('')+(ls.length>6?'<div class="ln" style="color:var(--mut)"><span>+ '+(ls.length-6)+' more</span><span></span></div>':'')+'</div>').join(''):'<div class="empty">Everything is covered.</div>')+'</div>'+
  '<div class="panel"><h2>Purchase orders <button class="btn sm ghost" data-newpo="1">+ New PO</button></h2><div class="tw"><table class="t"><thead><tr><th>PO</th><th>Supplier</th><th>Created</th><th class="num">Total</th><th>Status</th></tr></thead><tbody>'+
  S.pos.slice().reverse().map(p=>'<tr data-po="'+p.id+'" style="cursor:pointer"><td><b>'+p.id+'</b></td><td>'+esc(SUP[p.sup][0])+'</td><td>'+dLabel(p.created)+'</td><td class="num">'+money(poTotal(p))+'</td><td>'+({draft:'<span class="pill mut">Draft</span>',sent:'<span class="pill info">Sent</span>',received:'<span class="pill ok">Received</span>'})[p.status]+'</td></tr>').join('')+'</tbody></table></div></div></div>';
 h+='<div class="panel" style="margin-bottom:14px"><h2>Suppliers <small>Delivery days & lead times</small></h2><div class="sups">'+Object.entries(SUP).map(([k,s])=>{const n=Object.values(ING).filter(g=>g.sup===k).length;const spend=S.pos.filter(p=>p.sup===k).reduce((a,p)=>a+poTotal(p),0);return '<div class="sup"><b>'+esc(s[0])+'</b><div class="k">'+esc(s[1])+'</div><div class="m"><span>🚚 '+esc(s[2])+'</span><span>⏱ '+esc(s[3])+'</span><span>📦 '+n+' items · '+money(spend)+' on POs</span></div></div>'}).join('')+'</div></div>'+mobSettings();
 v.innerHTML=h;bindMob();
 v.querySelectorAll('[data-mkpo]').forEach(b=>b.addEventListener('click',()=>{const s=b.dataset.mkpo;const p=newPO(s,sg[s].map(l=>({ing:l.ing,q:l.q})));poModal(p.id)}));
 v.querySelectorAll('[data-po]').forEach(r=>r.addEventListener('click',()=>poModal(r.dataset.po)));
 v.querySelector('[data-newpo]').addEventListener('click',()=>{const p=newPO('produce',[]);poModal(p.id)});
}
function newPO(sup,lines){St.load();const S=St.S;const n=S.pos.reduce((m,p)=>Math.max(m,+p.id.split('-')[1]),2300)+1;const p={id:'PO-'+n,sup,status:'draft',created:today(),sent:null,received:null,lines};S.pos.push(p);St.save();return p}
function poModal(id){St.load();const p=St.S.pos.find(x=>x.id===id);if(!p)return;const ed=p.status==='draft';const rcv=p.status==='sent';
 const ingOpts=s=>Object.entries(ING).filter(([k,g])=>g.sup===s).map(([k,g])=>'<option value="'+k+'">'+esc(g.name)+'</option>').join('');
 modal('<h3>'+p.id+' · '+esc(SUP[p.sup][0])+'</h3><div class="sub">'+({draft:'Draft. Edit lines, then send to the supplier.',sent:'Sent '+dLabel(p.sent)+'. Enter what arrived to receive it into stock.',received:'Received '+dLabel(p.received)+'. Stock was updated.'})[p.status]+'</div>'+
  (ed?'<label class="fld"><span>Supplier</span><select id="poSup">'+Object.entries(SUP).map(([k,s])=>'<option value="'+k+'"'+(k===p.sup?' selected':'')+'>'+esc(s[0])+'</option>').join('')+'</select></label>':'')+
  '<table class="pol"><thead><tr><th>Item</th><th class="num" style="width:90px">'+(rcv?'Ordered':'Qty')+'</th>'+(rcv?'<th class="num" style="width:96px">Received</th>':'')+'<th class="num" style="width:80px">Unit $</th><th class="num" style="width:80px">Total</th>'+(ed?'<th></th>':'')+'</tr></thead><tbody>'+
  p.lines.map((l,i)=>{const g=ING[l.ing];return '<tr><td>'+(ed?'<select data-li="'+i+'" data-f="ing">'+ingOpts(p.sup).replace('value="'+l.ing+'"','value="'+l.ing+'" selected')+'</select>':esc(g.name))+'</td><td class="num">'+(ed?'<input type="number" min="0" step="0.5" data-li="'+i+'" data-f="q" value="'+l.q+'">':fmtQ(l.q,g.unit))+'</td>'+(rcv?'<td class="num"><input type="number" min="0" step="0.5" data-rcv="'+i+'" value="'+l.q+'"></td>':'')+'<td class="num">'+money(g.cost)+'</td><td class="num">'+money(g.cost*l.q)+'</td>'+(ed?'<td><button class="link" data-rm="'+i+'">✕</button></td>':'')+'</tr>'}).join('')+
  '</tbody></table>'+(ed?'<button class="link" id="poAdd" style="margin-top:10px;color:var(--red);font-weight:650">+ Add item</button>':'')+
  '<div style="text-align:right;font-weight:800;font-size:17px;margin-top:12px">Total '+money(poTotal(p))+'</div>'+
  '<div class="mact">'+(ed?'<button class="btn ghost" id="poDel">Delete draft</button><button class="btn ghost" data-close>Save draft</button><button class="btn pri" id="poSend"'+(p.lines.length?'':' disabled')+'>Mark as sent</button>':rcv?'<button class="btn ghost" data-close>Close</button><button class="btn pri" id="poRcv">Receive into stock</button>':'<button class="btn ghost" data-close>Close</button>')+'</div>');
 const mc=$('#mcard');
 const upd=()=>{St.save();poModal(id);if(cur==='purchasing')render()};
 if(ed){$('#poSup').onchange=e=>{p.sup=e.target.value;p.lines=[];upd()};
  mc.querySelectorAll('[data-li]').forEach(el=>el.onchange=()=>{const l=p.lines[+el.dataset.li];if(el.dataset.f==='ing')l.ing=el.value;else l.q=Math.max(0,+el.value||0);upd()});
  mc.querySelectorAll('[data-rm]').forEach(el=>el.onclick=()=>{p.lines.splice(+el.dataset.rm,1);upd()});
  $('#poAdd').onclick=()=>{const first=Object.keys(ING).find(k=>ING[k].sup===p.sup);if(first){p.lines.push({ing:first,q:ING[first].pack||1});upd()}};
  $('#poDel').onclick=()=>{St.S.pos=St.S.pos.filter(x=>x.id!==id);St.save();closeModal();render();toast(id+' deleted')};
  $('#poSend').onclick=()=>{p.status='sent';p.sent=today();St.save();closeModal();render();toast(id+' sent to '+SUP[p.sup][0])}}
 if(rcv){$('#poRcv').onclick=()=>{mc.querySelectorAll('[data-rcv]').forEach(el=>{const l=p.lines[+el.dataset.rcv];const q=Math.max(0,+el.value||0);l.rq=q;if(q>0)St.receive(l.ing,q)});p.status='received';p.received=today();St.save();closeModal();render();toast(id+' received · stock updated')}}
}

/* ---------- ANALYTICS ---------- */
let trendMode='items';
function vAnalytics(v){
 $('#pgSub').textContent='Four weeks of order history, a 7-day forecast, recipe costing and waste.';
 const S=St.S;const H=S.hist.filter(h=>h.items>0);const fc=St.forecastCounts(7);
 // per-dish totals
 const tot={},first={},second={};H.forEach((h,i)=>Object.entries(h.c).forEach(([id,n])=>{tot[id]=(tot[id]||0)+n;if(i<H.length/2)first[id]=(first[id]||0)+n;else second[id]=(second[id]||0)+n}));
 const top=Object.entries(tot).sort((a,b)=>b[1]-a[1]);
 const use=St.avgDailyUsage(14);const need=St.forecastNeed(7);
 const wasteRec=S.waste.filter(w=>daysBetween(w.d,today())<=13);const wasteCost=wasteRec.reduce((s,w)=>s+wCost(w),0);
 const rev28=H.reduce((s,h)=>s+h.rev,0),on28=H.reduce((s,h)=>s+h.onlineRev,0);
 const fcItems=fc.days.reduce((s,d)=>s+d.items,0);
 let h='<div class="kpis"><div class="kpi"><div class="l">Items sold · 28 days</div><div class="v">'+H.reduce((s,x)=>s+x.items,0).toLocaleString()+'</div><div class="d">'+H.length+' open days</div></div>'+
  '<div class="kpi"><div class="l">Sales · 28 days</div><div class="v">'+money(rev28).replace(/\.\d\d$/,'')+'</div><div class="d">All channels</div></div>'+
  '<div class="kpi"><div class="l">Next 7 days forecast</div><div class="v">'+Math.round(fcItems).toLocaleString()+'</div><div class="d '+(fc.trend>=1?'up':'dn')+'">'+(fc.trend>=1?'▲ ':'▼ ')+Math.abs((fc.trend-1)*100).toFixed(1)+'% weekly trend</div></div>'+
  '<div class="kpi"><div class="l">Waste · 14 days</div><div class="v">'+money(wasteCost)+'</div><div class="d">'+wasteRec.length+' entries</div></div>'+
  '<div class="kpi"><div class="l">Online sales · 28 days</div><div class="v">'+money(on28).replace(/\.\d\d$/,'')+'</div><div class="d up">'+money(on28*0.25).replace(/\.\d\d$/,'')+' kept vs. 25% app fees</div></div></div>';
 h+='<div class="panel" style="margin-bottom:14px"><h2>Daily orders & 7-day forecast <span class="seg"><button data-tm="items" class="'+(trendMode==='items'?'on':'')+'">Items</button><button data-tm="rev" class="'+(trendMode==='rev'?'on':'')+'">Sales</button></span></h2><div class="chartbox tall"><canvas id="chDaily"></canvas></div></div>';
 h+='<div class="g2e"><div class="panel"><h2>Top dishes by week <small>Last 4 weeks</small></h2><div class="chartbox tall"><canvas id="chDish"></canvas></div></div><div class="panel"><h2>Food cost by dish <small>Recipe cost ÷ price, top sellers</small></h2><div class="chartbox tall"><canvas id="chFC"></canvas></div></div></div>';
 h+='<div class="panel" style="margin-bottom:14px"><h2>Top sellers <small>28 days</small></h2><div class="tw"><table class="t"><thead><tr><th>#</th><th>Dish</th><th class="num">Sold</th><th class="num">Sales</th><th class="num">Plate cost</th><th class="num">Food cost</th><th class="num">Trend</th><th class="num">Next 7 days</th></tr></thead><tbody>'+
  top.slice(0,15).map(([id,n],i)=>{const it=BY[id];const sel=St.defaultSel(it);const p=St.unitPrice(it,sel);const c=St.recipeCost(it,sel);const fcp=c/p;const tr=first[id]?((second[id]||0)/first[id]-1)*100:0;const nx=fc.days.reduce((s,d)=>s+(d.c[id]||0),0);
   return '<tr><td>'+(i+1)+'</td><td class="nm"><b>'+(it.num?it.num+'. ':'')+esc(it.vi||it.en)+'</b><small>'+esc(it.vi?it.en:'')+'</small></td><td class="num">'+n+'</td><td class="num">'+money(n*p)+'</td><td class="num">'+money(c)+'</td><td class="num"><span class="pill '+(fcp>.38?'crit':fcp>.32?'low':'ok')+'">'+Math.round(fcp*100)+'%</span></td><td class="num" style="color:'+(tr>=0?GREEN:RED)+'">'+(tr>=0?'+':'')+tr.toFixed(0)+'%</td><td class="num">'+Math.round(nx)+'</td></tr>'}).join('')+'</tbody></table></div></div>';
 const rows=Object.entries(need).filter(([k])=>ING[k]&&S.inv[k]&&!(k in SD.batches)||k in SD.batches).map(([k,q])=>{const st=St.stock(k);const u=use[k]||q/7;return {k,q,st,days:u>0?st/u:99,short:Math.max(0,q-st)}}).sort((a,b)=>a.days-b.days);
 h+='<div class="g2"><div class="panel"><h2>Projected ingredient needs · next 7 days <small>Forecast × recipes</small></h2><div class="tw" style="max-height:420px;overflow-y:auto"><table class="t"><thead><tr><th>Ingredient</th><th class="num">On hand</th><th class="num">Need (7 days)</th><th class="num">Days of stock</th><th>Status</th></tr></thead><tbody>'+
  rows.map(r=>{const g=ING[r.k];const s=r.days<1?'crit':r.days<3?'low':'ok';return '<tr><td class="nm"><b>'+esc(g.name)+'</b><small>'+esc(g.vi)+'</small></td><td class="num">'+fmtQ(r.st,g.unit)+'</td><td class="num">'+fmtQ(r.q,g.unit)+'</td><td class="num">'+(r.days>=99?'—':r.days.toFixed(1))+'</td><td><span class="pill '+s+'">'+(s==='crit'?'Order now':s==='low'?'Order soon':'Covered')+'</span></td></tr>'}).join('')+'</tbody></table></div></div>'+
  '<div class="panel"><h2>Waste tracking <small>14 days · '+money(wasteCost)+'</small></h2><div class="chartbox"><canvas id="chWaste"></canvas></div><div class="tw" style="max-height:170px;overflow-y:auto;margin-top:10px"><table class="t"><tbody>'+wasteRec.slice().reverse().slice(0,20).map(w=>'<tr><td>'+dLabel(w.d)+'</td><td>'+esc(wName(w))+'</td><td class="num">'+wQty(w)+'</td><td style="color:var(--mut)">'+esc(w.why)+'</td></tr>').join('')+'</tbody></table></div></div></div>'+mobSettings();
 v.innerHTML=h;bindMob();
 v.querySelectorAll('[data-tm]').forEach(b=>b.addEventListener('click',()=>{trendMode=b.dataset.tm;render()}));
 const labels=H.map(x=>dLabel(x.d)).concat(fc.days.filter(d=>St.parseD(d.d).getDay()!==0).map(d=>dLabel(d.d)));
 const avgPrice=rev28/Math.max(1,H.reduce((s,x)=>s+x.items,0));
 const histV=H.map(x=>trendMode==='items'?x.items:Math.round(x.rev));const fcd=fc.days.filter(d=>St.parseD(d.d).getDay()!==0).map(d=>trendMode==='items'?Math.round(d.items):Math.round(d.items*avgPrice));
 chart('chDaily',{type:'bar',data:{labels,datasets:[{label:'Actual',data:histV.concat(fcd.map(()=>null)),backgroundColor:RED,borderRadius:5,maxBarThickness:22},{label:'Forecast',data:histV.map(()=>null).concat(fcd),backgroundColor:RED2,borderColor:RED,borderWidth:1.5,borderDash:[4,3],borderRadius:5,maxBarThickness:22}]},options:{plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:c=>c.dataset.label+': '+(trendMode==='rev'?money(c.raw):c.raw+' items')}}},scales:{y:{beginAtZero:true,grid:{color:'#f0f0f2'},ticks:{callback:v=>trendMode==='rev'?'$'+v.toLocaleString():v}},x:{grid:{display:false},ticks:{maxRotation:0,autoSkip:true,maxTicksLimit:12}}}}});
 const t6=top.slice(0,6).map(x=>x[0]);const weeks=[0,1,2,3].map(w=>H.slice(Math.max(0,H.length-(4-w)*6),H.length-(3-w)*6));
 const pal=[RED,'#e0573c','#f0a33b','#2f8f5b','#2563eb','#7c3aed'];
 chart('chDish',{type:'line',data:{labels:['4 wks ago','3 wks ago','2 wks ago','Last week'],datasets:t6.map((id,i)=>({label:(BY[id].vi||BY[id].en).slice(0,22),data:weeks.map(w=>w.reduce((s,h)=>s+(h.c[id]||0),0)),borderColor:pal[i],backgroundColor:pal[i],tension:.35,pointRadius:3}))},options:{plugins:{legend:{position:'bottom'}},scales:{y:{beginAtZero:false,grid:{color:'#f0f0f2'}},x:{grid:{display:false}}}}});
 const fcl=top.slice(0,12).map(([id])=>{const it=BY[id];const sel=St.defaultSel(it);return {n:(it.num?it.num+' ':'')+(it.vi||it.en).slice(0,20),v:Math.round(St.recipeCost(it,sel)/St.unitPrice(it,sel)*100)}});
 chart('chFC',{type:'bar',data:{labels:fcl.map(x=>x.n),datasets:[{label:'Food cost %',data:fcl.map(x=>x.v),backgroundColor:fcl.map(x=>x.v>38?RED:x.v>32?AMBER:GREEN),borderRadius:5,maxBarThickness:18}]},options:{indexAxis:'y',plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>c.raw+'% of price'}}},scales:{x:{beginAtZero:true,max:60,grid:{color:'#f0f0f2'},ticks:{callback:v=>v+'%'}},y:{grid:{display:false}}}}});
 const wb={};wasteRec.forEach(w=>{const n=wName(w);wb[n]=(wb[n]||0)+wCost(w)});const we=Object.entries(wb).sort((a,b)=>b[1]-a[1]);
 chart('chWaste',{type:'doughnut',data:{labels:we.map(x=>x[0]),datasets:[{data:we.map(x=>+x[1].toFixed(2)),backgroundColor:pal.concat(['#9ca3af','#d1d5db','#f9a8d4']),borderWidth:0}]},options:{cutout:'62%',plugins:{legend:{position:'right'},tooltip:{callbacks:{label:c=>c.label+': '+money(c.raw)}}}}});
}
/* ---------- settings: restaurant preferences + Clearline hosting plan ---------- */
function vSettings(v){const s=St.S.settings;$('#pgSub').textContent='Kitchen preferences';
 v.innerHTML='<div class="setgrid"><div class="panel"><h2>Kitchen <small>Preferences</small></h2><div class="setrows"><label class="tog"><input type="checkbox" id="setAuto" '+(s.autoAccept!==false?'checked':'')+'><span></span>Auto-accept orders</label><label class="tog"><input type="checkbox" id="setVi" '+(s.ticketLang==='vi'?'checked':'')+'><span></span>Tickets in Vietnamese</label></div></div></div>';
 $('#setAuto').addEventListener('change',e=>{St.load();St.S.settings.autoAccept=e.target.checked;St.save();($('#autoAcc')||{}).checked=e.target.checked});
 $('#setVi').addEventListener('change',e=>{St.load();St.S.settings.ticketLang=e.target.checked?'vi':'en';St.save();($('#viTix')||{}).checked=e.target.checked});
}

/* ---------- integration with the owner dashboard shell ---------- */
window.Kitchen={
  TITLES:TITLES, VIEWS:VIEWS, render:render, badges:badges, suggestions:suggestions, invRows:invRows,
  show:function(name,v){cur=name;St.load();killCharts();$('#pgSub').textContent='';VIEWS[name](v);},
  sub:function(){return $('#pgSub').textContent},
  counts:function(){St.load();const S=St.S;return {newOrders:S.orders.filter(o=>o.status==='new').length,alerts:invRows().filter(r=>r.state!=='ok'||r.exp<=1).length,reorder:Object.values(suggestions()).reduce((s,a)=>s+a.length,0),drafts:S.pos.filter(p=>p.status==='draft').length}},
  reset:function(){St.reset()},
  modal:modal, closeModal:closeModal, toast:toast
};
})();
