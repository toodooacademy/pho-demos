/* Saigon Dish demo store: shared by the ordering site and the admin. Everything lives in this browser (localStorage). Stock, history, suppliers and waste are SAMPLE data. */
(function(){
const SD=window.SD, KEY='phoKitchen:'+((window.PHO_SITE&&window.PHO_SITE.slug)||'site')+':v1';
const ING=SD.ing, ITEMS=SD.items, BY={}; ITEMS.forEach(i=>BY[i.id]=i);
const SIZE_F={'Small':0.85,'Regular':1,'Large':1.25,'Extra Large':1.6};
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const parseD=s=>{const [y,m,dd]=s.split('-').map(Number);return new Date(y,m-1,dd)};
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const r2=x=>Math.round(x*100)/100, r3=x=>Math.round(x*1000)/1000;
const money=x=>'$'+(Math.round(x*100)/100).toFixed(2);

/* ---------- pricing ---------- */
function basePrice(item,sel){
  let p=item.price||0;
  (item.g||[]).forEach((g,gi)=>{const s=sel&&sel[gi];if(!s)return;
    if(g.t==='size'){const o=g.opts[s[0]];if(o)p=o.p}
  });
  return p;
}
function unitPrice(item,sel){
  let p=basePrice(item,sel);
  (item.g||[]).forEach((g,gi)=>{if(g.t==='size')return;const s=(sel&&sel[gi])||[];s.forEach(oi=>{const o=g.opts[oi];if(o)p+=o.p})});
  return r2(p);
}
function minPrice(item){const sz=(item.g||[]).find(g=>g.t==='size');if(sz)return Math.min(...sz.opts.map(o=>o.p));return item.price}
function selLabels(item,sel){const out=[];(item.g||[]).forEach((g,gi)=>{const s=(sel&&sel[gi])||[];s.forEach(oi=>{const o=g.opts[oi];if(!o)return;out.push((g.t==='size'?'':(g.name==='Swap broth'?'Sub ':''))+o.n+(o.p&&g.t!=='size'?' +'+money(o.p):''))})});return out}
function defaultSel(item){const sel={};(item.g||[]).forEach((g,gi)=>{if(g.t==='size'){const r=g.opts.findIndex(o=>o.n==='Regular');sel[gi]=[r<0?0:r]}else if(g.req)sel[gi]=[0];else sel[gi]=[]});return sel}

/* ---------- recipe usage incl. modifiers ---------- */
const KW=[['filet',['filet',.2]],['lean steak',['lean_steak',.15]],['steak',['lean_steak',.15]],['brisket',['brisket',.15]],['tendon',['tendon',.1]],['tripe',['tripe',.1]],['beef meatball',['beef_meatballs',.12]],
['fish meatball',['fish_meatballs',.1]],['pork & mushroom',['pork_meatballs',.1]],['pork meatball',['pork_meatballs',.1]],['meatball',['beef_meatballs',.12]],['bbq pork',['bbq_pork',.12]],['wonton',['wonton',4]],
['squid',['squid',.1]],['crab',['crab',.1]],['ham hock',['ham_hock',.35]],['vietnamese ham',['viet_ham',.06]],['stew',['stew_beef',.3]],['grilled pork',['pork_shoulder',.25]],['grilled beef',['grilled_beef',.25]],
['grilled chicken',['chicken',.25]],['lemongrass chicken',['chicken',.25]],['white meat chicken',['chicken',.25]],['chicken',['chicken',.25]],['boiled shrimp',['shrimp',.12]],['grilled shrimp',['shrimp',.12]],['shrimp',['shrimp',.12]],
['fish filet',['fish_filet',.2]],['chinese sausage',['viet_ham',.1]],['tofu',['tofu',.3]],['beef',['grilled_beef',.25]],['avocado',['avocado',.5]],['egg',['eggs',1]],
['rice noodles',['rice_noodle',.4]],['saigon',['egg_noodle',.4]],['egg noodles',['egg_noodle',.4]],['spaghetti',['bbh_noodle',.4]],['udon',['udon',.4]],['vermicelli cake',['banh_hoi',.25]],['vermicelli',['vermicelli',.3]],
['fried rice',['rice',.4]],['white rice',['rice',.3]],['steamed rice',['rice',.3]],['yellow rice',['rice',.3]],['basil',['basil',.06]],['bean sprouts',['sprouts',.08]],['cilantro',['cilantro',.04]],['green onion',['green_onion',.04]],
['jalapeno',['jalapeno',.02]],['lime',['lime',1]],['mixed veg',['mixed_veg',.25]],['bok choy',['mixed_veg',.2]],['broccoli',['mixed_veg',.2]],['cabbage',['cabbage',.15]],['carrot',['mixed_veg',.1]],['napa',['mixed_veg',.2]],
['mushroom',['mixed_veg',.15]],['onion',['onion',.06]],['ginger',['ginger',.03]],['pickled',['pickled',.05]],['lettuce',['lettuce',.08]],['mint',['mint',.04]],['peanut sauce',['peanut_sauce',1.5]],['peanut',['peanuts',.02]],['cucumber',['cucumber',.05]]];
function kwIng(name){const n=name.toLowerCase();for(const [k,v] of KW){if(n.includes(k))return v}return null}
const BROTH={'Chicken Broth':'broth_chicken','Beef Broth':'broth_beef','Pork Broth':'broth_pork','Spicy Broth':'broth_beef','Veggie Broth':'broth_veg'};
const FLAVOR={'Avocado':['avocado',.5],'Strawberry':['strawberry',.3],'Mango':['mango',.4]};
function lineUsage(item,sel,qty){
  const u={};let f=1;
  (item.g||[]).forEach((g,gi)=>{if(g.t==='size'){const s=sel&&sel[gi];if(s&&g.opts[s[0]])f=SIZE_F[g.opts[s[0]].n]||1}});
  Object.entries(item.r||{}).forEach(([k,q])=>u[k]=q*f);
  (item.g||[]).forEach((g,gi)=>{if(g.t==='size')return;const s=(sel&&sel[gi])||[];
    s.forEach(oi=>{const o=g.opts[oi];if(!o)return;const n=o.n;
      if(g.name==='Swap broth'){const b=BROTH[n];if(b){let have=Object.keys(u).find(k=>k.startsWith('broth_'));if(have){u[b]=(u[b]||0)+u[have];if(have!==b)delete u[have]}}return}
      if(g.name==='Flavor'&&FLAVOR[n]){delete u.mango;const [k,q]=FLAVOR[n];u[k]=(u[k]||0)+q;return}
      if(/^No /.test(n)){const m=kwIng(n.slice(3));if(m&&u[m[0]]!==undefined)delete u[m[0]];return}
      if(g.name==='Utensils'||g.name==='Cook'||g.name==='Sweetness & ice'||g.name==='Drink'||g.name==='Hot Tea')return;
      const m=kwIng(n.replace(/^Extra /,'').replace(/^w\/ /,''));if(!m)return;
      if(g.name==='Noodle'||g.name.startsWith('Substitute')){ // swap the starch/protein
        if(m[0].includes('noodle')||['vermicelli','udon','rice','banh_hoi'].includes(m[0])){const cur=Object.keys(u).find(k=>/noodle|vermicelli|udon|^rice$/.test(k));if(cur&&cur!==m[0]){u[m[0]]=(u[m[0]]||0)+u[cur];delete u[cur]}}
        return}
      const mult=n.endsWith('×3')?3:1;
      u[m[0]]=(u[m[0]]||0)+m[1]*mult;
    })});
  Object.keys(u).forEach(k=>u[k]=r3(u[k]*qty));
  return u;
}
function recipeCost(item,sel){const u=lineUsage(item,sel||defaultSel(item),1);return Object.entries(u).reduce((s,[k,q])=>s+(ING[k]?ING[k].cost*q:0),0)}

/* ---------- state ---------- */
let S=null;
function load(){
  try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){S=null}
  const today=dkey(new Date());
  if(!S||S.seededFor!==today){S=seed(new Date())}
  return S;
}
function save(){localStorage.setItem(KEY,JSON.stringify(S));try{window.dispatchEvent(new CustomEvent('sd:change'))}catch(e){}}
function reset(){localStorage.removeItem(KEY);S=seed(new Date());return S}
const DOWF=[0,0.92,0.86,0.9,0.97,1.16,1.32].map((f,i)=>((SD.restaurant.hours||[])[i]===null?0:(f||0.95)));
const OPENH=(()=>{const h=(SD.restaurant.hours||[]).filter(Boolean);const o=h.length?Math.min(...h.map(x=>parseInt(x[0],10))):10;return o})();
const CLOSEH=(()=>{const h=(SD.restaurant.hours||[]).filter(Boolean);const c=h.length?Math.max(...h.map(x=>{let v=parseInt(x[1],10);return v===0?24:v})):21;return Math.min(c,23)})();
const HOUR_W={10:.25,11:1.1,12:1.6,13:1.25,14:.6,15:.45,16:.55,17:1.05,18:1.35,19:1.0,20:.4};
function itemsPerDay(d,R){const dow=d.getDay();if(!DOWF[dow])return 0;const weeksAgo=(new Date()-d)/6048e5;return Math.round(320*DOWF[dow]*(1-0.015*weeksAgo)*(0.9+R()*0.2))}
function pickItem(R,tot){let x=R()*tot;for(const it of ITEMS){if(it.price===null&&!(it.g||[]).some(g=>g.t==='size'))continue;x-=it.w;if(x<=0)return it}return ITEMS[0]}
function randomSel(it,R){const sel=defaultSel(it);(it.g||[]).forEach((g,gi)=>{
  if(g.t==='size'){const p=R();const idx=n=>Math.max(0,g.opts.findIndex(o=>o.n===n));sel[gi]=[p<.12?idx('Small'):p<.7?idx('Regular'):p<.95?idx('Large'):idx('Extra Large')]}
  else if(g.req)sel[gi]=[Math.floor(R()*g.opts.length)];
  else if(g.name==='Modifications'&&R()<.18)sel[gi]=[Math.floor(R()*g.opts.length)];
  else if(/Extra Meat|Extra Protein/.test(g.name)&&R()<.1)sel[gi]=[Math.floor(R()*Math.min(g.opts.length,12))];
});return sel}
const FIRST=['Linh','Marcus','Tina','David','Ana','Kevin','Jenny','Chris','Vy','Daniel','Maria','Tony','Kim','Brian','Sofia','Huy','Emily','Jason','Mai','Ryan','Lauren','Minh','Carlos','Thao','Nicole','Peter','Hana','Eric','Grace','Duc'];
const LAST='N. T. P. L. H. V. D. M. R. G. S. K. B. C. W.'.split(' ');
function makeOrder(R,when,num,status){
  const tot=ITEMS.reduce((s,i)=>s+i.w,0);const n=1+Math.floor(R()*R()*4);const lines=[];
  for(let k=0;k<n;k++){const it=pickItem(R,tot);const sel=randomSel(it,R);lines.push({id:it.id,sel,qty:R()<.15?2:1,note:''})}
  if(R()<.45){const isDrink=i=>/drink|beverage|uống/i.test(i.cat+' '+(((SD.cats||[]).filter(c=>c.key===i.cat)[0]||{}).en||''));const dr=ITEMS.filter(i=>isDrink(i)&&i.price);const it=dr[Math.floor(R()*R()*dr.length)];if(it)lines.push({id:it.id,sel:randomSel(it,R),qty:1,note:''})}
  const sub=lines.reduce((s,l)=>s+unitPrice(BY[l.id],l.sel)*l.qty,0);
  return {no:num,name:FIRST[Math.floor(R()*FIRST.length)]+' '+LAST[Math.floor(R()*LAST.length)],phone:'(310) 555-01'+pad(Math.floor(R()*100)),
    placed:when.toISOString(),pickup:new Date(when.getTime()+(18+Math.floor(R()*12))*60000).toISOString(),lines,sub:r2(sub),tax:r2(sub*0.1025),total:r2(sub*1.1025),status,src:'online',sample:true};
}
function seed(now){
  const R=rng(Number(dkey(now).replace(/-/g,'')));const st={v:2,seededFor:dkey(now),hist:[],orders:[],inv:{},waste:[],pos:[],batchLog:[],seq:1000+Math.floor(R()*200),settings:{autoAccept:true,ticketLang:'vi'}};
  const tot=ITEMS.reduce((s,i)=>s+i.w,0);
  for(let i=28;i>=1;i--){const d=addDays(now,-i);d.setHours(12,0,0,0);const n=itemsPerDay(d,R);const c={};let rev=0;
    for(let k=0;k<n;k++){const it=pickItem(R,tot);c[it.id]=(c[it.id]||0)+1;rev+=unitPrice(it,defaultSel(it))*1.06}
    const online=Math.round(n/2.3*0.32);st.hist.push({d:dkey(d),c,rev:r2(rev),items:n,tickets:Math.round(n/2.3),online,onlineRev:r2(rev*0.32)})}
  // today's online orders so far
  const open=new Date(now);open.setHours(OPENH,0,0,0);const close=new Date(now);close.setHours(CLOSEH,0,0,0);
  if(DOWF[now.getDay()]&&now>open){const end=now<close?now:close;const hrs=Math.max(0,(end-open)/36e5);
    let t=new Date(open);while(t<end){const h=t.getHours();const lam=(HOUR_W[h]||.3)*5.2;const gap=60/lam*(0.5+R());t=new Date(t.getTime()+gap*60000);if(t>=end)break;
      const age=(now-t)/60000;const status=age>45?'picked':age>25?'ready':age>8?'preparing':'new';st.seq++;st.orders.push(makeOrder(R,t,st.seq,status))}}
  // usage for stock levels
  const usage=avgDailyUsageFrom(st.hist,14);
  Object.entries(ING).forEach(([k,g])=>{const u=usage[k]||0;
    const days=g.shelf<=3?1.6:g.shelf<=7?3:g.shelf<=30?6:10;
    let par=Math.max(g.par&&u===0?g.par:0,u*days);
    if(g.pack)par=Math.ceil(par/Math.max(1,g.pack/4))*Math.max(1,g.pack/4);
    par=r2(Math.max(par,u>0?u:0)); if(g.unit==='ea'||g.unit==='sheet'||g.unit==='slice'||g.unit==='can'||g.unit==='bottle'||g.unit==='head'||g.unit==='bunch'||g.unit==='block'||g.unit==='stalk')par=Math.ceil(par);
    let f=0.55+R()*0.75; if(['basil','sprouts','mint','filet','rice_paper','condensed'].includes(k))f=0.18+R()*0.2; if(['cilantro','lime','pork_chop'].includes(k))f=0.6;
    const qty=r2(par*f);const lots=[];
    if(qty>0){const old=r2(qty*(0.25+R()*0.3));const fresh=r2(qty-old);
      const oldRec=addDays(now,-Math.min(g.shelf-1,Math.max(1,Math.round(g.shelf*0.7))));
      lots.push({q:old,rec:dkey(oldRec),exp:dkey(addDays(oldRec,g.shelf))});
      lots.push({q:fresh,rec:dkey(addDays(now,-1)),exp:dkey(addDays(now,g.shelf-1))})}
    st.inv[k]={lots,par};
  });
  // waste log (sample): ingredients and dishes, so waste lands around 3% of food cost
  const W=[['basil','Expired'],['sprouts','Expired'],['broth_beef','Overcooked'],['cilantro','Expired'],['mint','Expired'],['lettuce','Expired'],['rice','Overcooked'],['broth_chicken','Overcooked'],['lime','Expired'],['brisket','Dropped'],['shrimp','Expired'],['avocado','Expired'],['eggs','Dropped']].filter(w=>ING[w[0]]);
  const WD=[['Returned',.4],['Dropped',.3],['Overcooked',.3]];
  for(let i=14;i>=0;i--){const d=addDays(now,-i);if(!DOWF[d.getDay()])continue;
    const n=2+Math.floor(R()*3);for(let k=0;k<n;k++){const [ing,why]=W[Math.floor(R()*W.length)];const u=usage[ing]||1;st.waste.push({d:dkey(d),ing,q:r2(u*(0.1+R()*0.3)),why})}
    const m=3+Math.floor(R()*4);for(let k=0;k<m;k++){const it=pickItem(R,tot);let x=R(),why=WD[0][0];for(const [w,p] of WD){x-=p;if(x<=0){why=w;break}}
      st.waste.push({d:dkey(d),id:it.id,q:1,why,cost:r2(recipeCost(it,defaultSel(it)))})}}
  // purchase orders (sample)
  const mk=(sup,status,daysAgo,lines)=>({id:'PO-'+(2300+st.pos.length+1),sup,status,created:dkey(addDays(now,-daysAgo)),sent:status!=='draft'?dkey(addDays(now,-daysAgo)):null,received:status==='received'?dkey(addDays(now,-daysAgo+1)):null,lines});
  st.pos.push(mk('produce','received',2,[{ing:'basil',q:20},{ing:'cilantro',q:30},{ing:'sprouts',q:30},{ing:'lime',q:200}]));
  st.pos.push(mk('meat','received',3,[{ing:'beef_bones',q:120},{ing:'lean_steak',q:30},{ing:'brisket',q:30},{ing:'pork_shoulder',q:40}]));
  st.pos.push(mk('dry','sent',0,[{ing:'rice_noodle',q:40},{ing:'vermicelli',q:40},{ing:'hoisin',q:200}]));
  st.batchLog.push({d:dkey(addDays(now,-1)),k:'broth_beef',n:2},{d:dkey(now),k:'broth_beef',n:1},{d:dkey(addDays(now,-1)),k:'broth_chicken',n:1},{d:dkey(addDays(now,-2)),k:'egg_roll',n:3});
  S=st;localStorage.setItem(KEY,JSON.stringify(st));return st;
}
function usageOfCounts(c){const u={};Object.entries(c).forEach(([id,n])=>{const it=BY[id];if(!it)return;const ln=lineUsage(it,defaultSel(it),n);Object.entries(ln).forEach(([k,q])=>u[k]=(u[k]||0)+q)});
  // broth batches pull raw ingredients
  return u}
function avgDailyUsageFrom(hist,days){const h=hist.filter(x=>x.items>0).slice(-days);const u={};h.forEach(x=>{const d=usageOfCounts(x.c);Object.entries(d).forEach(([k,q])=>u[k]=(u[k]||0)+q)});
  // raw ingredients used by house batches, proportional to batch output use
  Object.entries(SD.batches).forEach(([bk,b])=>{const out=u[bk]||0;const pots=out/b.yield;Object.entries(b.uses).forEach(([k,q])=>u[k]=(u[k]||0)+q*pots)});
  Object.keys(u).forEach(k=>u[k]=u[k]/Math.max(1,h.length));return u}
function stock(k){const v=S.inv[k];return v?r3(v.lots.reduce((s,l)=>s+l.q,0)):0}
function nextExp(k){const v=S.inv[k];if(!v)return null;const l=v.lots.filter(l=>l.q>0).sort((a,b)=>a.exp<b.exp?-1:1)[0];return l?l.exp:null}
function consume(u){Object.entries(u).forEach(([k,q])=>{const v=S.inv[k];if(!v)return;let left=q;v.lots.sort((a,b)=>a.exp<b.exp?-1:1);for(const l of v.lots){if(left<=0)break;const t=Math.min(l.q,left);l.q=r3(l.q-t);left=r3(left-t)}
  if(left>0){v.lots.push({q:-left,rec:dkey(new Date()),exp:dkey(new Date())})} v.lots=v.lots.filter(l=>Math.abs(l.q)>1e-6)})}
function receive(k,q,cost){const g=ING[k];const v=S.inv[k]||(S.inv[k]={lots:[],par:g.par});const now=new Date();
  // net off negatives first
  let add=q;v.lots.forEach(l=>{if(l.q<0&&add>0){const t=Math.min(-l.q,add);l.q=r3(l.q+t);add=r3(add-t)}});v.lots=v.lots.filter(l=>Math.abs(l.q)>1e-6);
  if(add>0)v.lots.push({q:r3(add),rec:dkey(now),exp:dkey(addDays(now,g.shelf))});}
function placeOrder(cart,cust){
  load();S.seq++;const now=new Date();
  const lines=cart.map(l=>({id:l.id,sel:l.sel,qty:l.qty,note:l.note||''}));
  const sub=r2(lines.reduce((s,l)=>s+unitPrice(BY[l.id],l.sel)*l.qty,0));
  const o={no:S.seq,name:cust.name,phone:cust.phone,placed:now.toISOString(),pickup:cust.pickup,lines,sub,tax:r2(sub*0.1025),total:r2(sub*1.1025),status:'new',src:'online',notes:cust.notes||'',pay:cust.pay||'store'};
  const u={};lines.forEach(l=>{const x=lineUsage(BY[l.id],l.sel,l.qty);Object.entries(x).forEach(([k,q])=>u[k]=(u[k]||0)+q)});
  o.usage=u;consume(u);S.orders.push(o);save();return o;
}
function setStatus(no,st){load();const o=S.orders.find(x=>x.no===no);if(o){o.status=st;o['t_'+st]=new Date().toISOString();save()}return o}
function getOrder(no){load();return S.orders.find(x=>x.no===no)}
function runBatch(k,n){load();const b=SD.batches[k];n=n||1;const u={};Object.entries(b.uses).forEach(([i,q])=>u[i]=q*n);consume(u);receive(k,b.yield*n);S.batchLog.push({d:dkey(new Date()),k,n});save()}
function logWaste(k,q,why,cost){load();consume({[k]:q});const w={d:dkey(new Date()),ing:k,q:r2(q),why};if(cost!=null&&!isNaN(cost))w.cost=r2(cost);S.waste.push(w);save()}
function logDishWaste(id,q,why,cost){load();const it=BY[id];if(!it)return;consume(lineUsage(it,defaultSel(it),q));S.waste.push({d:dkey(new Date()),id,q:r2(q),why,cost:r2(cost!=null&&!isNaN(cost)?cost:recipeCost(it,defaultSel(it))*q)});save()}
function setCount(k,q){load();const cur=stock(k);if(q<cur){consume({[k]:cur-q});S.waste.push({d:dkey(new Date()),ing:k,q:r2(cur-q),why:'Count variance'})}else if(q>cur)receive(k,q-cur);save()}

/* ---------- forecasting ---------- */
function forecastCounts(days){ // per day item counts using same-weekday average over last 4 weeks with trend
  const now=new Date();const out=[];
  const wk=[0,1,2,3].map(w=>S.hist.slice(-(w+1)*7,S.hist.length-w*7));
  const tot=w=>w.reduce((s,x)=>s+x.items,0);const trend=tot(wk[0])&&tot(wk[3])?Math.pow(tot(wk[0])/tot(wk[3]),1/3):1;
  for(let i=1;i<=days;i++){const d=addDays(now,i);const dow=d.getDay();const c={};
    const same=S.hist.filter(x=>parseD(x.d).getDay()===dow);
    if(same.length){same.forEach(x=>Object.entries(x.c).forEach(([id,n])=>c[id]=(c[id]||0)+n/same.length));Object.keys(c).forEach(id=>c[id]=c[id]*trend)}
    out.push({d:dkey(d),c,items:Object.values(c).reduce((s,n)=>s+n,0)})}
  return {days:out,trend};
}
function forecastNeed(days){const f=forecastCounts(days);const u={};f.days.forEach(x=>{const d=usageOfCounts(x.c);Object.entries(d).forEach(([k,q])=>u[k]=(u[k]||0)+q)});
  Object.entries(SD.batches).forEach(([bk,b])=>{const out=Math.max(0,(u[bk]||0)-stock(bk));const pots=out/b.yield;Object.entries(b.uses).forEach(([k,q])=>u[k]=(u[k]||0)+q*pots)});
  return u}
function addExternalOrder(o){load();S.seq++;const sub=o.lines.reduce((s,l)=>s+l.price*l.qty,0);const ord={no:S.seq,name:o.name||'Counter',phone:'',placed:new Date().toISOString(),pickup:new Date(Date.now()+15*60000).toISOString(),lines:o.lines.map(l=>({id:l.id,sel:defaultSel(BY[l.id]||{g:[]}),qty:l.qty,note:l.note||'',mods:l.mods||[],price:l.price})),sub:r2(sub),tax:r2(o.tax||0),tip:r2(o.tip||0),total:r2(sub+(o.tax||0)+(o.tip||0)),status:S.settings.autoAccept===false?'new':'preparing',src:'pos',type:o.type||'Dine-in',pay:o.pay||'Card',staff:o.staff||''};S.orders.push(ord);ord.lines.forEach(l=>{const it=BY[l.id];if(it)consume(lineUsage(it,l.sel,l.qty))});save();return ord}
window.SDStore={addExternalOrder,KEY,load,save,reset,get S(){return S},BY,ITEMS,ING,unitPrice,minPrice,selLabels,defaultSel,lineUsage,recipeCost,placeOrder,setStatus,getOrder,stock,nextExp,consume,receive,runBatch,logWaste,logDishWaste,setCount,
  avgDailyUsage:d=>avgDailyUsageFrom(S.hist,d||14),forecastCounts,forecastNeed,usageOfCounts,money,dkey,addDays,parseD,r2,SIZE_F};
})();
