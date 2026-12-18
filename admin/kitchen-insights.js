/* Saigon Dish admin: Employees, Waste, Best dishes and Customers. Every staff, waste, sales and customer figure here is SAMPLE data seeded from the real menu; real demo orders are folded in. */
(function(){
'use strict';
var X=null,C={};
var DOWF=[0,0.92,0.86,0.9,0.97,1.16,1.32],WK=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var HW={10:.25,11:1.1,12:1.6,13:1.25,14:.6,15:.45,16:.55,17:1.05,18:1.35,19:1.0,20:.4};
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hstr(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
var r2=function(x){return Math.round(x*100)/100};
var clamp=function(x,a,b){return Math.max(a,Math.min(b,x))};
var pc=function(x,d){return (x*100).toFixed(d==null?0:d)+'%'};
var mf=function(x){var a=Math.abs(x);return (x<0?'−':'')+'$'+a.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})};
var m0=function(x){return (x<0?'−':'')+'$'+Math.round(Math.abs(x)).toLocaleString('en-US')};
var sum=function(a,f){return a.reduce(function(s,x){return s+(f?f(x):x)},0)};
var shortD=function(d){return X.St.parseD(d).toLocaleDateString('en-US',{month:'short',day:'numeric'})};
var P={
 users:'<path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19"/><circle cx="10" cy="8" r="3.2"/><path d="M20 19v-1.2a3.2 3.2 0 0 0-2.4-3.1M15.5 5a3.2 3.2 0 0 1 0 6"/>',
 user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 dollar:'<path d="M12 4v16M16 8c0-1.7-1.8-3-4-3s-4 1.3-4 3 1.8 2.6 4 3 4 1.3 4 3-1.8 3-4 3-4-1.3-4-3"/>',
 trend:'<path d="M3 17l6-6 4 4 7-8"/><path d="M15 7h5v5"/>',
 trash:'<path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 repeat:'<path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 0 1 3-3h13"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H4"/>',
 bolt:'<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
 alert:'<path d="M12 4l9 16H3z"/><path d="M12 10v5M12 17.5v.5"/>',
 percent:'<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
 bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
 cal:'<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/>',
 scale:'<path d="M12 4v16M6 20h12M5 8h14"/><path d="M5 8l-2.5 6a3 3 0 0 0 5 0zM19 8l-2.5 6a3 3 0 0 0 5 0z"/>',
 bowl:'<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M8 20h8"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 heart:'<path d="M12 20s-7.5-4.6-9-9.5C2 7.5 4.2 5 7 5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 2.8 0 5 2.5 4 5.5-1.5 4.9-9 9.5-9 9.5z"/>',
 info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.5"/>'
};
function ic(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+P[n]+'</svg>'}
function icard(n,l,v,d,c,dc){return '<div class="icard"><span class="ico '+(c||'')+'">'+ic(n)+'</span><div style="min-width:0"><div class="v">'+v+'</div><div class="l">'+l+'</div>'+(d?'<div class="d '+(dc||'')+'">'+d+'</div>':'')+'</div></div>'}
function stag(t){return ''}
function tip(n,t,c){return '<div class="tip'+(c?' '+c:'')+'" style="display:flex;gap:10px;align-items:flex-start;background:'+(c==='a'?'var(--ambert)':'var(--bluet)')+';color:'+(c==='a'?'#7a4b00':'#1e40af')+';border-radius:16px;padding:12px 14px;font-size:13.5px;line-height:1.4;margin-top:12px"><span style="width:20px;height:20px;flex:none;margin-top:1px">'+ic(n)+'</span><div>'+t+'</div></div>'}
function dname(it,n){var s=(it.num?it.num+' ':'')+(it.vi||it.en);return n&&s.length>n?s.slice(0,n-1)+'…':s}
function items(){return X.St.ITEMS.filter(function(i){return X.St.minPrice(i)})}
function rowBars(rows,fmt,cls){var mx=Math.max.apply(null,rows.map(function(r){return r.v}).concat([1e-9]));
 return '<div class="lr">'+rows.map(function(r,i){return '<div class="row"><div class="n">'+X.esc(r.n)+(r.s?'<small>'+X.esc(r.s)+'</small>':'')+'</div><div class="v">'+fmt(r)+'</div><div class="b"><i class="'+(cls||'')+'" style="width:'+Math.max(3,r.v/mx*100)+'%;animation-delay:'+(i*.05)+'s"></i></div></div>'}).join('')+'</div>'}
function ring(score){var c=2*Math.PI*18,o=c*(1-score/100);var col=score>=85?'var(--green)':score>=72?'var(--amber)':'var(--red)';
 return '<div class="score"><svg viewBox="0 0 46 46"><circle class="bg" cx="23" cy="23" r="18"/><circle class="fg" cx="23" cy="23" r="18" style="stroke:'+col+';--c:'+c.toFixed(1)+';--o:'+o.toFixed(1)+'"/></svg><b>'+Math.round(score)+'</b></div>'}
function initials(n){var p=n.replace(/[^A-Za-z& ]/g,'').split(' ').filter(Boolean);return ((p[0]||'?')[0]+((p[1]||'')[0]||'')).toUpperCase()}
function shell(title,sub,h){X.setSub(sub);return h}

/* ====================== DISHES (menu engineering) ====================== */
function dishModel(){
 var St=X.St,S=St.S,BY=St.BY;
 var key=S.seededFor+'|'+S.orders.length+'|'+S.orders.reduce(function(a,o){return a+o.lines.length},0);
 if(C.dish&&C.dish.key===key)return C.dish;
 var base={},its=items();
 its.forEach(function(it){var sel=St.defaultSel(it);base[it.id]={p:St.unitPrice(it,sel),c:St.recipeCost(it,sel)}});
 var agg={};
 function add(id,n,p,c){var a=agg[id]||(agg[id]={id:id,n:0,rev:0,cost:0});a.n+=n;a.rev+=n*p;a.cost+=n*c}
 S.hist.forEach(function(h){Object.keys(h.c).forEach(function(id){if(base[id])add(id,h.c[id],base[id].p,base[id].c)})});
 var live=0,todayCost=0,todayUnits=0;
 S.orders.forEach(function(o){o.lines.forEach(function(l){var it=BY[l.id];if(!it||!base[l.id])return;var c=St.recipeCost(it,l.sel);add(l.id,l.qty,St.unitPrice(it,l.sel),c);todayCost+=c*l.qty;todayUnits+=l.qty;if(!o.sample)live+=l.qty})});
 var rows=Object.keys(agg).map(function(id){var a=agg[id];a.it=BY[id];a.cm=(a.rev-a.cost)/a.n;a.profit=a.rev-a.cost;return a}).filter(function(a){return a.n>0});
 var totN=sum(rows,function(a){return a.n}),totRev=sum(rows,function(a){return a.rev}),totProfit=sum(rows,function(a){return a.profit});
 var srt=rows.map(function(a){return a.n}).sort(function(a,b){return a-b}),popTh=srt[Math.floor(srt.length/2)],cmTh=totProfit/totN;
 rows.forEach(function(a){var hp=a.n>=popTh,hm=a.cm>=cmTh;a.q=hp&&hm?'Stars':hp?'Plowhorses':hm?'Puzzles':'Dogs'});
 // by weekday and category (28 days), hour curve
 var occ=[0,0,0,0,0,0,0],byCat={};
 S.hist.forEach(function(h){var d=St.parseD(h.d).getDay();if(!h.items)return;occ[d]++;Object.keys(h.c).forEach(function(id){var it=BY[id];if(!it)return;var a=byCat[it.cat]||(byCat[it.cat]=[0,0,0,0,0,0,0]);a[d]+=h.c[id]})});
 Object.keys(byCat).forEach(function(k){byCat[k]=byCat[k].map(function(x,d){return occ[d]?x/occ[d]:0})});
 var openDays=sum(occ),avgDay=sum(S.hist,function(h){return h.items})/Math.max(1,openDays);
 // cogs per hist day
 var dayCost=S.hist.map(function(h){return sum(Object.keys(h.c),function(id){return base[id]?h.c[id]*base[id].c:0})});
 // combos: baskets and add-ons
 var drinks=its.filter(function(i){return /drink|beverage|uống/i.test(i.cat+' '+((SD.cats.filter(function(c){return c.key===i.cat})[0]||{}).en||''))}),apps=its.filter(function(i){return /app|starter|khai/i.test(i.cat+' '+((SD.cats.filter(function(c){return c.key===i.cat})[0]||{}).en||''))}),mains=its.filter(function(i){return i.cat!=='drinks'&&i.cat!=='app'&&i.cat!=='dessert'});
 var tw=function(a){return sum(a,function(i){return i.w||1})};var twM=tw(mains),twD=tw(drinks),twA=tw(apps);
 function pickW(arr,t,R){if(!arr.length)return null;var x=R()*t;for(var i=0;i<arr.length;i++){x-=(arr[i].w||1);if(x<=0)return arr[i]}return arr[arr.length-1]}
 var pairs={},N=0;
 function basket(ids){N++;ids.sort();for(var i=0;i<ids.length;i++)for(var j=i+1;j<ids.length;j++){var k=ids[i]+'|'+ids[j];pairs[k]=(pairs[k]||0)+1}}
 S.hist.forEach(function(h){var T=h.tickets||0;if(!T)return;var R=rng(hstr('b'+h.d));
  for(var t=0;t<T;t++){var ids={},n=1+Math.floor(R()*R()*3);for(var k=0;k<n;k++)var pm=pickW(mains,twM,R);if(pm)ids[pm.id]=1;if(R()<.45)var pd=pickW(drinks,twD,R);if(pd)ids[pd.id]=1;if(R()<.25)var pa=pickW(apps,twA,R);if(pa)ids[pa.id]=1;basket(Object.keys(ids))}});
 S.orders.forEach(function(o){var ids={};o.lines.forEach(function(l){if(BY[l.id])ids[l.id]=1});basket(Object.keys(ids))});
 var pl=Object.keys(pairs).map(function(k){var p=k.split('|');return {a:BY[p[0]],b:BY[p[1]],n:pairs[k]}}).filter(function(x){return x.a&&x.b&&x.a.id!==x.b.id}).sort(function(x,y){return y.n-x.n}).slice(0,7);
 var AD={};function bump(n,p,c){var a=AD[n]||(AD[n]={n:n,c:0,rev:0});a.c+=c||1;a.rev+=p*(c||1)}
 S.hist.forEach(function(h){var R=rng(hstr('a'+h.d));Object.keys(h.c).forEach(function(id){var it=BY[id];if(!it)return;var gs=(it.g||[]).filter(function(g){return g.t!=='size'&&!g.req&&g.opts.some(function(o){return o.p>0})});if(!gs.length)return;
  for(var u=0;u<h.c[id];u++)gs.forEach(function(g){if(R()<0.12){var cand=g.opts.filter(function(o){return o.p>0});var t2=0;cand.forEach(function(o,i){t2+=1/(i+1)});var x=R()*t2,o=cand[0];for(var i=0;i<cand.length;i++){x-=1/(i+1);if(x<=0){o=cand[i];break}}bump(o.n,o.p)}})})});
 S.orders.forEach(function(o){if(o.sample)return;o.lines.forEach(function(l){var it=BY[l.id];if(!it)return;(it.g||[]).forEach(function(g,gi){if(g.t==='size'||g.req)return;((l.sel&&l.sel[gi])||[]).forEach(function(oi){var op=g.opts[oi];if(op&&op.p>0)bump(op.n,op.p,l.qty)})})})});
 var ads=Object.keys(AD).map(function(k){return AD[k]}).sort(function(a,b){return b.c-a.c}).slice(0,8);
 return C.dish={key:key,base:base,rows:rows,totN:totN,totRev:totRev,totProfit:totProfit,popTh:popTh,cmTh:cmTh,byCat:byCat,occ:occ,avgDay:avgDay,dayCost:dayCost,todayCost:todayCost,pairs:pl,N:N,adds:ads,live:live,units:totN};
}
var dishCat='all';
function vDishes(v){
 var St=X.St,M=dishModel(),SD=X.SD;
 X.setSub('Last 28 days on '+X.SD.restaurant.name+'’s menu, including orders rung in on the POS.');
 var Q={Stars:[],Plowhorses:[],Puzzles:[],Dogs:[]};M.rows.forEach(function(a){Q[a.q].push(a)});
 Object.keys(Q).forEach(function(k){Q[k].sort(function(a,b){return b.n-a.n})});
 var stars=Q.Stars.length;
 var h='<div class="icards">'+icard('bowl','Dishes sold · 28 days',M.totN.toLocaleString(),M.live?M.live+' from POS & online orders':'','')+icard('dollar','Sales',m0(M.totRev),'','g')+icard('trend','Gross profit',m0(M.totProfit),pc(M.totProfit/M.totRev)+' margin','g')+icard('star','Stars',stars,'Popular and profitable','b')+icard('alert','Dogs',Q.Dogs.length,'Slow and thin margin','a')+'</div>';
 h+='<div class="panel sp"><div class="sechd"><h2>Menu engineering '+stag()+'</h2><span class="sm2" style="font-size:12.5px;color:var(--mut)">Popularity vs. profit per dish</span></div><div class="chartbox tall"><canvas id="chQ"></canvas></div></div>';
 var meta={Stars:['s','Keep and feature'],Plowhorses:['p','Raise price or trim cost'],Puzzles:['z','Promote and reposition'],Dogs:['d','Rework or retire']};
 h+='<div class="quads">'+Object.keys(Q).map(function(k,i){return '<div class="qd '+meta[k][0]+'" style="animation-delay:'+(i*.06)+'s"><h3>'+k+'<b>'+Q[k].length+'</b></h3><div class="act">'+meta[k][1]+'</div><ul>'+(Q[k].slice(0,3).map(function(a){return '<li>'+X.esc(dname(a.it,28))+'</li>'}).join('')||'<li>None</li>')+'</ul></div>'}).join('')+'</div>';
 var byRev=M.rows.slice().sort(function(a,b){return b.rev-a.rev}).slice(0,8),byProf=M.rows.slice().sort(function(a,b){return b.profit-a.profit}).slice(0,8);
 h+='<div class="g2e"><div class="panel"><h2>Top sellers by revenue <small>28 days</small></h2><div class="chartbox"><canvas id="chRev"></canvas></div></div><div class="panel"><h2>Top sellers by profit <small>After recipe cost</small></h2><div class="chartbox"><canvas id="chProf"></canvas></div></div></div>';
 var cats=SD.cats.filter(function(c){return M.byCat[c.key]});
 h+='<div class="g2e"><div class="panel"><div class="sechd"><h2>Busiest days '+stag()+'</h2></div><div class="chips"><button class="chip'+(dishCat==='all'?' on':'')+'" data-dc="all">All</button>'+cats.slice(0,7).map(function(c){return '<button class="chip'+(dishCat===c.key?' on':'')+'" data-dc="'+c.key+'">'+X.esc(c.en)+'</button>'}).join('')+'</div><div class="chartbox"><canvas id="chDow"></canvas></div></div>'+
  '<div class="panel"><div class="sechd"><h2>Busiest hours '+stag()+'</h2></div><div class="chartbox" style="height:296px"><canvas id="chHr"></canvas></div></div></div>';
 h+='<div class="g2e"><div class="panel"><h2>Common add-ons <small>Per 100 dishes</small></h2>'+rowBars(M.adds.map(function(a){return {n:a.n,v:a.c,c:a.c,rev:a.rev}}),function(r){return (r.c/M.totN*100).toFixed(1)+' · '+m0(r.rev)},'a')+'</div>'+
  '<div class="panel"><h2>Ordered together <small>28 days</small></h2>'+rowBars(M.pairs.map(function(p){return {n:dname(p.a,22),s:'+ '+dname(p.b,22),v:p.n}}),function(r){return r.v+' orders'},'bl')+'</div></div>';
 v.innerHTML=h;
 v.querySelectorAll('[data-dc]').forEach(function(b){b.addEventListener('click',function(){dishCat=b.dataset.dc;X.render()})});
 var COL={Stars:'#1f9d55',Plowhorses:'#c27803',Puzzles:'#2563eb',Dogs:'#ad1a1f'};
 var th={id:'qth',afterDatasetsDraw:function(ch){var xs=ch.scales.x,ys=ch.scales.y,c=ch.ctx;c.save();c.setLineDash([5,4]);c.strokeStyle='#c9c9ce';c.lineWidth=1;var x=xs.getPixelForValue(M.popTh);c.beginPath();c.moveTo(x,ys.top);c.lineTo(x,ys.bottom);c.stroke();var y=ys.getPixelForValue(M.cmTh);c.beginPath();c.moveTo(xs.left,y);c.lineTo(xs.right,y);c.stroke();c.setLineDash([]);c.font='700 12px Inter,sans-serif';c.fillStyle='rgba(0,0,0,.22)';c.textAlign='right';c.fillText('STARS',xs.right-8,ys.top+16);c.fillText('PLOWHORSES',xs.right-8,ys.bottom-8);c.textAlign='left';c.fillText('PUZZLES',xs.left+8,ys.top+16);c.fillText('DOGS',xs.left+8,ys.bottom-8);c.restore()}};
 X.chart('chQ',{type:'scatter',data:{datasets:Object.keys(Q).map(function(k){return {label:k,data:Q[k].map(function(a){return {x:a.n,y:r2(a.cm),l:dname(a.it,30)}}),backgroundColor:COL[k]+'cc',borderColor:COL[k],pointRadius:5,pointHoverRadius:8}})},options:{plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:function(c){return c.raw.l+' · '+c.raw.x+' sold · '+mf(c.raw.y)+' profit each'}}}},scales:{x:{beginAtZero:true,title:{display:true,text:'Sold in 28 days'},grid:{color:'#f0f0f2'}},y:{title:{display:true,text:'Profit per dish ($)'},grid:{color:'#f0f0f2'},ticks:{callback:function(x){return '$'+x}}}}},plugins:[th]});
 function hbar(id,rows,key,col){X.chart(id,{type:'bar',data:{labels:rows.map(function(a){return dname(a.it,22)}),datasets:[{data:rows.map(function(a){return Math.round(a[key])}),backgroundColor:col,borderRadius:6,maxBarThickness:20}]},options:{indexAxis:'y',plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){return mf(c.raw)}}}},scales:{x:{beginAtZero:true,grid:{color:'#f0f0f2'},ticks:{callback:function(x){return '$'+x}}},y:{grid:{display:false}}}}})}
 hbar('chRev',byRev,'rev',X.RED);hbar('chProf',byProf,'profit','#1f9d55');
 var arr=dishCat==='all'?[1,2,3,4,5,6].map(function(d){return sum(Object.keys(M.byCat),function(k){return M.byCat[k][d]})}):[1,2,3,4,5,6].map(function(d){return (M.byCat[dishCat]||[])[d]||0});
 var mx=Math.max.apply(null,arr);
 X.chart('chDow',{type:'bar',data:{labels:[1,2,3,4,5,6].map(function(d){return WK[d]}),datasets:[{label:'Avg dishes per day',data:arr.map(function(x){return Math.round(x*10)/10}),backgroundColor:arr.map(function(x){return x===mx?X.RED:'rgba(173,26,31,.35)'}),borderRadius:8,maxBarThickness:42}]},options:{plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:'#f0f0f2'}},x:{grid:{display:false}}}}});
 var hrs=[10,11,12,13,14,15,16,17,18,19,20],sw=sum(hrs,function(x){return HW[x]});
 X.chart('chHr',{type:'line',data:{labels:hrs.map(function(x){return (x%12||12)+(x<12?'a':'p')}),datasets:[{label:'Avg dishes per hour',data:hrs.map(function(x){return Math.round(M.avgDay*HW[x]/sw)}),borderColor:X.RED,backgroundColor:X.RED2,fill:true,tension:.4,pointRadius:3}]},options:{plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:'#f0f0f2'}},x:{grid:{display:false}}}}});
}

/* ====================== WASTE ====================== */
var WR=['Expired','Dropped','Overcooked','Returned','Count variance','Other'],WC=['#c27803','#2563eb','#ad1a1f','#7c3aed','#9ca3af','#d1d5db'];
function reasonOf(s){s=(s||'').toLowerCase();if(/count variance/.test(s))return 'Count variance';if(/expire|past quality|wilt|brown|dried|spoil/.test(s))return 'Expired';if(/drop|spill/.test(s))return 'Dropped';if(/over-?cook|left in pot|burn/.test(s))return 'Overcooked';if(/return/.test(s))return 'Returned';return 'Other'}
function wEntries(){var St=X.St,S=St.S,ING=St.ING,BY=St.BY;return S.waste.map(function(w,i){var dish=!!w.id;var nm=dish?(BY[w.id]?(BY[w.id].vi||BY[w.id].en):'Dish'):ING[w.ing].name.split(' (')[0];var cost=w.cost!=null?w.cost:w.q*ING[w.ing].cost;return {i:i,d:w.d,nm:nm,cost:cost,why:reasonOf(w.why),raw:w.why,q:w.q,dish:dish,unit:dish?'×':ING[w.ing].unit,k:w.ing}})}
var freshW=-1;
function countRows(){var St=X.St,S=St.S,ING=St.ING,SD=X.SD;
 if(!S.countAdj)S.countAdj={};var ch=false;
 var ks=Object.keys(S.inv).filter(function(k){return ING[k]&&!(k in SD.batches)&&St.stock(k)>0}).sort(function(a,b){return St.stock(b)*ING[b].cost-St.stock(a)*ING[a].cost}).slice(0,8);
 ks.forEach(function(k){if(S.countAdj[k]==null){var R=rng(hstr(k+S.seededFor));S.countAdj[k]=R()<.2?0:r2((.01+R()*.07)*(R()<.15?1.6:1));ch=true}});
 if(ch)St.save();
 return ks.map(function(k){var exp=St.stock(k),adj=S.countAdj[k]||0,cnt=r2(exp*(1-adj)),g=ING[k];return {k:k,g:g,exp:exp,cnt:cnt,vq:cnt-exp,vc:(cnt-exp)*g.cost,adj:adj}})}
function vWaste(v){
 var St=X.St,S=St.S,ING=St.ING,BY=St.BY,SD=X.SD,M=dishModel();
 X.setSub('Log what gets thrown out and compare it to what the system expected on the shelf.');
 var all=wEntries().filter(function(w){return X.daysBetween(w.d,X.today())<=13});
 var tot=sum(all,function(w){return w.cost});
 var cogs=sum(M.dayCost.slice(-13))+M.todayCost;
 var pctF=cogs?tot/cogs:0;
 var wk1=all.filter(function(w){return X.daysBetween(w.d,X.today())<=6}),wk0=all.filter(function(w){return X.daysBetween(w.d,X.today())>6});
 var c1=sum(M.dayCost.slice(-6))+M.todayCost,c0=sum(M.dayCost.slice(-13,-6));
 var p1=c1?sum(wk1,function(w){return w.cost})/c1:0,p0=c0?sum(wk0,function(w){return w.cost})/c0:0;
 var byR={};all.forEach(function(w){byR[w.why]=(byR[w.why]||0)+w.cost});var topR=Object.keys(byR).sort(function(a,b){return byR[b]-byR[a]})[0]||'—';
 var cr=countRows(),gap=sum(cr,function(r){return Math.abs(r.vc)}),gapPct=sum(cr,function(r){return r.exp*r.g.cost})?gap/sum(cr,function(r){return r.exp*r.g.cost}):0;
 var h='<div class="icards">'+icard('trash','Waste · 14 days',mf(tot),all.length+' entries','')+icard('percent','Of food cost',pc(pctF,1),(p1<=p0?'▼ ':'▲ ')+Math.abs((p1-p0)*100).toFixed(1)+' pts vs. last week',p1<=p0?'g':'a',p1<=p0?'up':'dn')+icard('alert','Biggest cause',topR,m0(byR[topR]||0),'a')+icard('scale','Count gap',mf(gap),pc(gapPct,1)+' of counted stock','b')+icard('bolt','Today',mf(sum(all.filter(function(w){return w.d===X.today()}),function(w){return w.cost})),'Logged so far','g')+'</div>';
 var ingOpts=Object.keys(S.inv).filter(function(k){return ING[k]&&!(k in SD.batches)}).sort(function(a,b){return ING[a].name<ING[b].name?-1:1});
 var dOpts=items().slice().sort(function(a,b){return dname(a)<dname(b)?-1:1});
 h+='<div class="g2"><div class="panel"><div class="sechd"><h2>Log waste '+stag()+'</h2></div><div class="wform" id="wForm">'+
  '<label class="fld itm"><span>Item</span><select id="wfItem"><optgroup label="Ingredients">'+ingOpts.map(function(k){return '<option value="i:'+k+'">'+X.esc(ING[k].name)+'</option>'}).join('')+'</optgroup><optgroup label="Menu dishes">'+dOpts.map(function(it){return '<option value="d:'+it.id+'">'+X.esc(dname(it,48))+'</option>'}).join('')+'</optgroup></select></label>'+
  '<label class="fld"><span>Amount <em id="wfUnit"></em></span><input id="wfQ" type="number" min="0" step="0.1" value="1" inputmode="decimal"></label>'+
  '<label class="fld"><span>Reason</span><select id="wfWhy"><option>Expired</option><option>Dropped</option><option>Overcooked</option><option>Returned</option><option>Other</option></select></label>'+
  '<label class="fld"><span>Cost ($)</span><input id="wfCost" type="number" min="0" step="0.01" inputmode="decimal"></label>'+
  '<button class="btn pri" id="wfGo" type="button">Log waste</button></div>'+
  '<div class="rec" id="wRec">'+all.slice().sort(function(a,b){return b.i-a.i}).slice(0,6).map(function(w){return '<div class="r'+(w.i===freshW?' fresh':'')+'"><div class="n">'+X.esc(w.nm)+'<small>'+(w.dish?(w.q+' ×'):X.fmtQ(w.q,w.unit))+'</small></div><span class="pill mut">'+w.why+'</span><b style="min-width:58px;text-align:right">'+mf(w.cost)+'</b></div>'}).join('')+'</div></div>'+
  '<div class="panel"><h2>Waste vs. food cost '+stag()+'</h2><div class="gauge2"><div class="dial"><svg viewBox="0 0 96 96"><circle class="bg" cx="48" cy="48" r="40"/><circle class="fg" cx="48" cy="48" r="40" style="stroke:'+(pctF>.05?'var(--red)':pctF>.035?'var(--amber)':'var(--green)')+';--c:'+(2*Math.PI*40).toFixed(1)+';--o:'+(2*Math.PI*40*(1-clamp(pctF/.08,0,1))).toFixed(1)+'"/></svg></div><div><div class="big">'+pc(pctF,1)+'</div><small>of '+m0(cogs)+' food cost</small></div></div>'+
  '<div style="margin-top:14px">'+rowBars(Object.keys(byR).sort(function(a,b){return byR[b]-byR[a]}).map(function(k){return {n:k,v:byR[k]}}),function(r){return mf(r.v)},'a')+'</div></div></div>';
 h+='<div class="g2e"><div class="panel"><h2>Waste by day <small>Cost, by reason</small></h2><div class="chartbox"><canvas id="chWd"></canvas></div></div><div class="panel"><h2>Top wasted items <small>14 days</small></h2><div class="chartbox"><canvas id="chWt"></canvas></div></div></div>';
 h+='<div class="panel sp"><div class="sechd"><h2>Expected vs. counted '+stag()+'</h2><button class="btn sm ghost" id="cntAll" type="button">Apply all counts</button></div><div class="tw"><table class="t"><thead><tr><th class="sticky">Ingredient</th><th class="num">Expected</th><th class="num">Counted</th><th class="num">Gap</th><th class="num">Gap $</th><th></th></tr></thead><tbody>'+
  cr.map(function(r){var p=r.exp?r.vq/r.exp:0;return '<tr><td class="nm sticky"><b>'+X.esc(r.g.name)+'</b><small>'+X.esc(r.g.vi)+'</small></td><td class="num">'+X.fmtQ(r.exp,r.g.unit)+'</td><td class="num"><input class="inp" type="number" min="0" step="0.1" data-cn="'+r.k+'" value="'+r.cnt+'" inputmode="decimal"></td><td class="num">'+(Math.abs(r.vq)<0.005?'<span class="pill ok">Match</span>':'<span class="pill '+(Math.abs(p)>.05?'crit':'low')+'">'+(p*100).toFixed(1)+'%</span>')+'</td><td class="num">'+(Math.abs(r.vc)<0.005?'—':mf(r.vc))+'</td><td class="num"><button class="btn sm soft" data-ap="'+r.k+'" type="button"'+(Math.abs(r.vq)<0.005?' disabled':'')+'>Apply</button></td></tr>'}).join('')+'</tbody></table></div></div>';
 v.innerHTML=h;
 // form
 var sel=X.$('#wfItem'),q=X.$('#wfQ'),cost=X.$('#wfCost'),why=X.$('#wfWhy'),unit=X.$('#wfUnit'),edited=false;
 function est(){var val=sel.value,k=val.slice(2);var qq=+q.value||0;if(val.charAt(0)==='i'){unit.textContent='('+ING[k].unit+')';return qq*ING[k].cost}var it=BY[k];unit.textContent='(plates)';return qq*M.base[k].c}
 function fill(){if(!edited)cost.value=r2(est()).toFixed(2)}
 sel.addEventListener('change',function(){edited=false;fill()});q.addEventListener('input',fill);cost.addEventListener('input',function(){edited=true});fill();
 X.$('#wfGo').addEventListener('click',function(){var qq=+q.value;if(!(qq>0)){X.toast('Enter an amount');return}var val=sel.value,k=val.slice(2),c=cost.value===''?null:+cost.value;
  if(val.charAt(0)==='i')St.logWaste(k,qq,why.value,c);else St.logDishWaste(k,qq,why.value,c);
  freshW=St.S.waste.length-1;X.render();X.toast('Waste logged · charts updated')});
 v.querySelectorAll('[data-cn]').forEach(function(el){el.addEventListener('change',function(){var k=el.dataset.cn,exp=St.stock(k);var val=Math.max(0,+el.value||0);St.load();St.S.countAdj[k]=exp>0?clamp(1-val/exp,-0.5,1):0;St.save();X.render()})});
 v.querySelectorAll('[data-ap]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.ap;var r=cr.filter(function(x){return x.k===k})[0];St.setCount(k,r.cnt);St.S.countAdj[k]=0;St.save();X.render();X.toast('Count applied · stock updated')})});
 X.$('#cntAll').addEventListener('click',function(){cr.forEach(function(r){if(Math.abs(r.vq)>=0.005){St.setCount(r.k,r.cnt);St.S.countAdj[r.k]=0}});St.save();X.render();X.toast('Counts applied · stock updated')});
 // charts
 var days=[];for(var i=13;i>=0;i--)days.push(St.dkey(St.addDays(new Date(),-i)));
 X.chart('chWd',{type:'bar',data:{labels:days.map(shortD),datasets:WR.map(function(r,i){return {label:r,data:days.map(function(d){return r2(sum(all.filter(function(w){return w.d===d&&w.why===r}),function(w){return w.cost}))}),backgroundColor:WC[i],borderRadius:3,maxBarThickness:26}})},options:{plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+mf(c.raw)}}}},scales:{x:{stacked:true,grid:{display:false}},y:{stacked:true,beginAtZero:true,grid:{color:'#f0f0f2'},ticks:{callback:function(x){return '$'+x}}}}}});
 var byN={};all.forEach(function(w){byN[w.nm]=(byN[w.nm]||0)+w.cost});var tn=Object.keys(byN).sort(function(a,b){return byN[b]-byN[a]}).slice(0,8);
 X.chart('chWt',{type:'bar',data:{labels:tn.map(function(n){return n.length>22?n.slice(0,21)+'…':n}),datasets:[{data:tn.map(function(n){return r2(byN[n])}),backgroundColor:X.RED,borderRadius:6,maxBarThickness:20}]},options:{indexAxis:'y',plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){return mf(c.raw)}}}},scales:{x:{beginAtZero:true,grid:{color:'#f0f0f2'},ticks:{callback:function(x){return '$'+x}}},y:{grid:{display:false}}}}});
}

/* ====================== EMPLOYEES ====================== */
var STAFF=[
 {id:'mgr',nm:'Manager',role:'Manager',g:'m',rate:28,base:42,kind:'mgr'},
 {id:'kl',nm:'Kitchen Lead',role:'Kitchen',g:'k',rate:25,base:43,kind:'cook',w:.9,t:10.2},
 {id:'ck1',nm:'Cook A',role:'Kitchen',g:'k',rate:21,base:39,kind:'cook',w:1,t:11.6},
 {id:'ck2',nm:'Cook B',role:'Kitchen',g:'k',rate:20,base:35,kind:'cook',w:.9,t:12.8},
 {id:'ck3',nm:'Cook C',role:'Kitchen',g:'k',rate:19.5,base:29,kind:'cook',w:.75,t:14.1},
 {id:'pr',nm:'Prep Cook A',role:'Prep',g:'p',rate:18.5,base:27,kind:'prep'},
 {id:'cs',nm:'Cashier A',role:'Front counter',g:'f',rate:18.5,base:30,kind:'foh',w:1,t:1.7,u:.37,tips:1},
 {id:'ph',nm:'Phone & Pickup A',role:'Front counter',g:'f',rate:18.5,base:21,kind:'foh',w:.6,t:2.9,u:.30,tips:1},
 {id:'sv1',nm:'Server A',role:'Server',g:'f',rate:18.5,base:31,kind:'foh',w:.8,t:2.2,u:.43,tips:1},
 {id:'sv2',nm:'Server B',role:'Server',g:'f',rate:18.5,base:25,kind:'foh',w:.6,t:2.6,u:.32,tips:1},
 {id:'dw',nm:'Dish A',role:'Dish',g:'p',rate:18,base:22,kind:'prep'}
];
var SCHED=[0,16,16,15.5,16.5,17.5,18.5];
function staffModel(){
 var St=X.St,S=St.S,H=S.hist;
 var key=S.seededFor+'|'+S.orders.length;if(C.staff&&C.staff.key===key)return C.staff;
 var wk=[0,1,2,3].map(function(i){var a=H.slice(i*7,i*7+7);return {rev:sum(a,function(h){return h.rev}),tk:sum(a,function(h){return h.tickets}),d0:a[0]&&a[0].d}});
 var avg=sum(wk,function(w){return w.rev})/4||1,R=rng(5521);
 var rows=STAFF.map(function(s){var hrs=wk.map(function(w){return Math.round(s.base*Math.pow((w.rev||avg)/avg,.55)*(.93+R()*.14)*2)/2});return {s:s,hrs:hrs}});
 var tk7=wk[3].tk+S.orders.length;
 ['cook','foh'].forEach(function(kind){var g=rows.filter(function(r){return r.s.kind===kind});var tw=sum(g,function(r){return r.hrs[3]*r.s.w});g.forEach(function(r){r.orders=Math.round(tk7*r.hrs[3]*r.s.w/tw);r.oph=r.orders/r.hrs[3];r.t=r.s.t*(.96+R()*.08)});
  var mo=sum(g,function(r){return r.oph})/g.length;g.forEach(function(r){r.thr=clamp(60+40*(r.oph/mo)-8,60,100)});
  if(kind==='foh')g.forEach(function(r){r.u=r.s.u+(R()-.5)*.04})});
 rows.forEach(function(r){var s=r.s;
  if(s.kind==='cook'){var sp=clamp(100*Math.pow(12/r.t,.8)*.9,55,100);r.score=.6*sp+.4*r.thr}
  else if(s.kind==='foh'){var sp2=clamp(100*Math.pow(2.5/r.t,.8)*.9,55,100),up=clamp(r.u/.40*100,40,100);r.score=.4*sp2+.35*up+.25*r.thr}
  else r.score=80+R()*14;
  r.score=clamp(r.score,58,98)});
 // pay per week
 var tipW=wk.map(function(w,i){var t=w.rev*.05,tw=sum(rows.filter(function(r){return r.s.tips}),function(r){return r.hrs[i]});return rows.map(function(r){return r.s.tips?t*r.hrs[i]/tw:0})});
 rows.forEach(function(r,ri){r.wk=r.hrs.map(function(h,i){var reg=Math.min(h,40),ot=Math.max(0,h-40);return {h:h,reg:reg,ot:ot,wages:reg*r.s.rate+ot*r.s.rate*1.5,tips:tipW[i][ri]}})});
 function period(p){var ws=p===0?[2,3]:[0,1];var out=rows.map(function(r){var a=ws.map(function(i){return r.wk[i]});return {r:r,reg:sum(a,function(x){return x.reg}),ot:sum(a,function(x){return x.ot}),wages:sum(a,function(x){return x.wages}),tips:sum(a,function(x){return x.tips})}});
  var rev=sum(ws,function(i){return wk[i].rev});var wages=sum(out,function(x){return x.wages}),tips=sum(out,function(x){return x.tips});
  return {rows:out,rev:rev,wages:wages,tips:tips,total:wages+tips,ot:sum(out,function(x){return x.ot}),hours:sum(out,function(x){return x.reg+x.ot}),from:wk[ws[0]].d0,to:H[ws[1]*7+6]?H[ws[1]*7+6].d:H[H.length-1].d}}
 var dowI=[0,0,0,0,0,0,0];H.forEach(function(h){dowI[St.parseD(h.d).getDay()]+=h.items});var ti=sum(dowI);
 return C.staff={key:key,wk:wk,rows:rows,tk7:tk7,per:[period(0),period(1)],traffic:dowI.map(function(x){return ti?x/ti*100:0})};
}
var staffTab='perf',payP=0;
function vStaff(v){
 var M=staffModel(),St=X.St;
 X.setSub('Roles, hours, labor cost and schedule against traffic.');
 var seg='<span class="seg"><button data-stab="perf" class="'+(staffTab==='perf'?'on':'')+'">Performance</button><button data-stab="pay" class="'+(staffTab==='pay'?'on':'')+'">Pay</button></span>';
 var h='';
 if(staffTab==='perf'){
  var cook=M.rows.filter(function(r){return r.s.kind==='cook'}),foh=M.rows.filter(function(r){return r.s.kind==='foh'});
  var hrs7=sum(M.rows,function(r){return r.hrs[3]}),avgT=sum(cook,function(r){return r.t*r.orders})/sum(cook,function(r){return r.orders}),avgU=sum(foh,function(r){return r.u*r.orders})/sum(foh,function(r){return r.orders}),sc=sum(M.rows,function(r){return r.score})/M.rows.length;
  h+='<div class="icards">'+icard('clock','Hours · last 7 days',Math.round(hrs7),M.rows.length+' people','')+icard('bag','Orders handled',M.tk7.toLocaleString(),'Last 7 days + today','b')+icard('bolt','Avg kitchen time',avgT.toFixed(1)+' min','Ticket to ready','a')+icard('plus','Add-on rate',pc(avgU),'Front counter and servers','g')+icard('star','Team score',Math.round(sc),'Out of 100','g')+'</div>';
  h+='<div class="sechd"><h2>Team '+stag()+'</h2>'+seg+'</div><div class="team">'+M.rows.map(function(r,i){var s=r.s,isO=s.kind==='cook'||s.kind==='foh';
   return '<div class="mem" style="animation-delay:'+(i*.04)+'s"><div class="hd"><div class="av '+s.g+'">'+initials(s.nm)+'</div><div class="nm"><b>'+X.esc(s.nm)+'</b><span>'+s.role+'</span></div>'+ring(r.score)+'</div>'+
    '<div class="mets"><div class="met"><b>'+r.hrs[3]+'</b><span>Hours</span></div><div class="met"><b>'+(isO?r.orders:'—')+'</b><span>Orders</span></div><div class="met"><b>'+(isO?r.t.toFixed(1)+'m':'—')+'</b><span>Ticket</span></div><div class="met"><b>'+(s.kind==='foh'?pc(r.u):'—')+'</b><span>Add-on</span></div></div></div>'}).join('')+'</div>';
 } else {
  var P0=M.per[payP];
  h+='<div class="sechd"><h2>Payroll '+stag()+'</h2><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="seg"><button data-pp="0" class="'+(payP===0?'on':'')+'">This period</button><button data-pp="1" class="'+(payP===1?'on':'')+'">Last period</button></span>'+seg+'</div></div>';
  h+='<div class="icards">'+icard('dollar','Payroll total',m0(P0.total),shortD(P0.from)+' – '+shortD(P0.to),'')+icard('users','Wages',m0(P0.wages),Math.round(P0.hours)+' hours','b')+icard('heart','Tips',m0(P0.tips),'Shared by hours','g')+icard('clock','Overtime',P0.ot.toFixed(1)+' h',m0(sum(P0.rows,function(x){return x.ot*x.r.s.rate*.5}))+' premium','a')+icard('percent','Labor of sales',pc(P0.wages/P0.rev,1),'Wages ÷ sales',P0.wages/P0.rev>.33?'a':'g')+'</div>';
  h+='<div class="panel sp"><div class="tw"><table class="t"><thead><tr><th class="sticky">Staff</th><th class="num">Rate</th><th class="num">Hours</th><th class="num">OT hrs</th><th class="num">Wages</th><th class="num">Tips</th><th class="num">Total</th></tr></thead><tbody>'+
   P0.rows.map(function(x){return '<tr><td class="nm sticky"><b>'+X.esc(x.r.s.nm)+'</b><small>'+x.r.s.role+'</small></td><td class="num">'+mf(x.r.s.rate)+'/h</td><td class="num">'+x.reg.toFixed(1)+'</td><td class="num">'+(x.ot?'<span class="pill low">'+x.ot.toFixed(1)+'</span>':'—')+'</td><td class="num">'+mf(x.wages)+'</td><td class="num">'+(x.tips?mf(x.tips):'—')+'</td><td class="num"><b>'+mf(x.wages+x.tips)+'</b></td></tr>'}).join('')+
   '<tr class="tot"><td class="sticky">Payroll total</td><td></td><td class="num">'+sum(P0.rows,function(x){return x.reg}).toFixed(1)+'</td><td class="num">'+P0.ot.toFixed(1)+'</td><td class="num">'+mf(P0.wages)+'</td><td class="num">'+mf(P0.tips)+'</td><td class="num">'+mf(P0.total)+'</td></tr></tbody></table></div></div>';
  h+='<div class="g2e"><div class="panel"><h2>Weekly labor cost <small>Wages and % of sales</small></h2><div class="chartbox"><canvas id="chLab"></canvas></div></div><div class="panel"><h2>Schedule vs. traffic <small>Share of week</small></h2><div class="chartbox"><canvas id="chSch"></canvas></div>'+schedHint(M)+'</div></div>';
 }
 v.innerHTML=h;
 v.querySelectorAll('[data-stab]').forEach(function(b){b.addEventListener('click',function(){staffTab=b.dataset.stab;X.render()})});
 v.querySelectorAll('[data-pp]').forEach(function(b){b.addEventListener('click',function(){payP=+b.dataset.pp;X.render()})});
 if(staffTab==='pay'){
  var lab=M.wk.map(function(w,i){return sum(M.rows,function(r){return r.wk[i].wages})});
  X.chart('chLab',{type:'bar',data:{labels:M.wk.map(function(w){return 'Wk of '+shortD(w.d0)}),datasets:[{type:'bar',label:'Wages',data:lab.map(Math.round),backgroundColor:X.RED,borderRadius:8,maxBarThickness:46,yAxisID:'y'},{type:'line',label:'Labor % of sales',data:lab.map(function(x,i){return +(x/M.wk[i].rev*100).toFixed(1)}),borderColor:'#2563eb',backgroundColor:'#2563eb',tension:.35,pointRadius:4,yAxisID:'y2'}]},options:{plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+(c.datasetIndex===0?mf(c.raw):c.raw+'%')}}}},scales:{y:{beginAtZero:true,grid:{color:'#f0f0f2'},ticks:{callback:function(x){return '$'+x}}},y2:{position:'right',min:0,max:50,grid:{display:false},ticks:{callback:function(x){return x+'%'}}},x:{grid:{display:false}}}}});
  var tot=sum(SCHED);
  X.chart('chSch',{type:'bar',data:{labels:[1,2,3,4,5,6].map(function(d){return WK[d]}),datasets:[{label:'Orders',data:[1,2,3,4,5,6].map(function(d){return +M.traffic[d].toFixed(1)}),backgroundColor:X.RED,borderRadius:6,maxBarThickness:26},{label:'Scheduled hours',data:[1,2,3,4,5,6].map(function(d){return +(SCHED[d]/tot*100).toFixed(1)}),backgroundColor:'rgba(37,99,235,.55)',borderRadius:6,maxBarThickness:26}]},options:{plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+c.raw+'%'}}}},scales:{y:{beginAtZero:true,grid:{color:'#f0f0f2'},ticks:{callback:function(x){return x+'%'}}},x:{grid:{display:false}}}}});
 }
}
function schedHint(M){
 var tot=sum(SCHED),gaps=[1,2,3,4,5,6].map(function(d){return {d:d,g:M.traffic[d]-SCHED[d]/tot*100}}).sort(function(a,b){return b.g-a.g});
 var up=gaps[0],dn=gaps[gaps.length-1],hrs=sum(M.rows,function(r){return r.hrs[3]});
 var hrsets=Object.keys(HW).map(Number).sort(function(a,b){return HW[b]-HW[a]});var p1=hrsets[0],p2=hrsets.filter(function(x){return Math.abs(x-p1)>1})[0];
 var f=function(x){return (x%12||12)+(x<12?'a':'p')};
 return tip('info',WK[up.d]+' brings '+M.traffic[up.d].toFixed(1)+'% of orders but gets '+(SCHED[up.d]/tot*100).toFixed(1)+'% of hours. Moving about '+Math.round(up.g/100*hrs)+' hours from '+WK[dn.d]+' would line staff up with traffic. Busiest hours: '+f(p1)+' and '+f(p2)+'.');
}

/* ====================== CUSTOMERS ====================== */
var FN=['Linh','Marcus','Tina','David','Ana','Kevin','Jenny','Chris','Vy','Daniel','Maria','Tony','Kim','Brian','Sofia','Huy','Emily','Jason','Mai','Ryan','Lauren','Minh','Carlos','Thao','Nicole','Peter','Hana','Eric','Grace','Duc','Amy','Leo','Nina','Sam','Tran','Joy'],LI='NTPLHVDMRGSKBCWAJ'.split('');
function custModel(){
 var St=X.St,S=St.S,BY=St.BY,H=S.hist,nH=H.length;
 var real=S.orders.filter(function(o){return !o.sample});
 var key=S.seededFor+'|'+S.orders.length+'|'+real.map(function(o){return o.no+o.phone}).join(',');
 if(C.cust&&C.cust.key===key)return C.cust;
 var R=rng(88123),its=items().filter(function(i){return i.cat!=='drinks'&&i.cat!=='dessert'&&i.cat!=='app'}),tw=sum(its,function(i){return i.w||1});
 function fav(){var x=R()*tw;for(var i=0;i<its.length;i++){x-=(its[i].w||1);if(x<=0)return its[i]}return its[0]}
 var cs=[];
 function mk(){var w=Math.min(2.4,0.03/Math.pow(R()+0.015,1.25));var it=fav(),p=R();return {name:FN[Math.floor(R()*FN.length)]+' '+LI[Math.floor(R()*LI.length)]+'.',w:w,fav:it,fsz:p<.2?'Small':p<.8?'Regular':'Large',pv:0,last:null,vis:0,spend:0,first:null}}
 for(var i=0;i<380;i++){var c=mk();c.pv=1+Math.floor(R()*5);c.last=-(1+Math.floor(R()*42));cs.push(c)}
 var days=[],avgT=sum(H.filter(function(h){return h.online}),function(h){return h.onlineRev})/Math.max(1,sum(H,function(h){return h.online}));
 function pick(d){var cum=[],t=0;for(var i=0;i<cs.length;i++){var c=cs[i],f=1;if(c.last!=null&&d-c.last>40)f=.3;if(c.last===d)f=.1;t+=c.w*f;cum.push(t)}var x=R()*t,lo=0,hi=cum.length-1;while(lo<hi){var m=(lo+hi)>>1;if(cum[m]>=x)hi=m;else lo=m+1}return cs[lo]}
 function visit(c,d,spend,isNew){c.vis++;c.spend+=spend;c.last=d;if(isNew)c.first=d}
 for(var d=0;d<nH;d++){var h=H[d],nw=0,rt=0;var tick=h.online?h.onlineRev/h.online:avgT;var pNew=.22+.04*Math.sin(d/3);
  for(var k=0;k<h.online;k++){var isNew=R()<pNew,c;if(isNew){c=mk();cs.push(c);nw++}else{c=pick(d);rt++}
   visit(c,d,tick*(isNew?.9:1.1)*(.75+R()*.5),isNew)}
  days.push({d:h.d,nw:nw,rt:rt})}
 // today: real and sample demo orders
 var nw2=0,rt2=0,seen={};
 S.orders.forEach(function(o){var c,isNew;
  if(!o.sample){var pk=String(o.phone||'').replace(/\D/g,'')||o.name;c=seen[pk];if(c){isNew=false;rt2++}else{c=mk();c.name=o.name;c.demo=true;c.w=0;c.pv=0;c.fav=null;c.lines=[];cs.push(c);seen[pk]=c;isNew=true;nw2++}
   o.lines.forEach(function(l){if(BY[l.id])c.lines.push(l.id)});var top={};c.lines.forEach(function(id){top[id]=(top[id]||0)+1});var best=Object.keys(top).sort(function(a,b){return top[b]-top[a]})[0];c.fav=best?BY[best]:null}
  else{var R2=rng(hstr('t'+o.no));isNew=R2()<.3;if(isNew){c=mk();cs.push(c);nw2++}else{c=pick(nH);rt2++}}
  visit(c,nH,o.total,isNew)});
 days.push({d:St.dkey(new Date()),nw:nw2,rt:rt2,today:true});
 var act=cs.filter(function(c){return c.first!=null||(c.last!=null&&c.last>=0)});
 var win=cs.filter(function(c){return c.last!=null&&c.last>=0}); // visited in window
 // visits in window per customer
 win.forEach(function(c){c.wv=c.vis});
 var newC=win.filter(function(c){return c.first!=null}),retC=win.filter(function(c){return c.first==null});
 var rep=win.filter(function(c){return c.wv>=2}).length;
 var fq=[0,0,0,0];win.forEach(function(c){fq[c.wv>=5?3:c.wv>=3?2:c.wv-1]++});
 var nS=sum(newC,function(c){return c.spend}),nV=sum(newC,function(c){return c.vis});
 var allV=sum(win,function(c){return c.vis}),allS=sum(win,function(c){return c.spend});
 // new-customer visits only counted on first window visit? use spend per visit by class
 var visNew=0,spNew=0,visRet=0,spRet=0;
 // classify visits by whether customer was new at that visit: first visit of new customers = new, everything else returning
 newC.forEach(function(c){visNew++;spNew+=c.spend/c.vis;visRet+=c.vis-1;spRet+=c.spend-c.spend/c.vis});
 retC.forEach(function(c){visRet+=c.vis;spRet+=c.spend});
 var regs=win.slice().sort(function(a,b){return b.wv-a.wv||b.spend-a.spend}).slice(0,8);
 var lap=cs.filter(function(c){return c.last!=null&&(nH-c.last)>=30&&(c.pv+c.vis)>=2}).sort(function(a,b){return (b.pv+b.vis)-(a.pv+a.vis)||b.w-a.w});
 return C.cust={key:key,days:days,active:win.length,newN:newC.length,retN:retC.length,rep:rep,repRate:win.length?rep/win.length:0,fq:fq,spendNew:visNew?spNew/visNew:0,spendRet:visRet?spRet/visRet:0,regs:regs,demoC:cs.filter(function(c){return c.demo}).slice(-3).reverse(),lapsed:lap,lapN:lap.length,real:real.length,nH:nH,dayDate:function(i){return St.dkey(St.addDays(St.parseD(H[0].d),i))}};
}
function usual(c){if(!c.fav)return '—';var sz=(c.fav.g||[]).some(function(g){return g.t==='size'});return dname(c.fav,34)+(sz&&!c.demo?' · '+c.fsz:'')}
function vCustomers(v){
 var M=custModel(),St=X.St;
 X.setSub('Online, pickup and counter customers by phone number.');
 var tn=M.newN+M.retN,share=M.days.length?sum(M.days,function(d){return d.rt})/Math.max(1,sum(M.days,function(d){return d.rt+d.nw})):0;
 var h='<div class="icards">'+icard('user','Customers · 28 days',M.active.toLocaleString(),M.real?M.real+' from POS & online orders':'','')+icard('plus','New',M.newN.toLocaleString(),pc(M.newN/Math.max(1,M.active))+' of customers','g')+icard('repeat','Returning',M.retN.toLocaleString(),pc(share)+' of orders','b')+icard('heart','Repeat rate',pc(M.repRate),'2+ visits in 28 days','g')+icard('alert','Lapsed 30+ days',M.lapN.toLocaleString(),'Visited twice or more before','a')+'</div>';
 h+='<div class="panel sp"><div class="sechd"><h2>New vs. returning '+stag()+'</h2><span style="font-size:12.5px;color:var(--mut)">Orders per day</span></div><div class="chartbox tall"><canvas id="chNR"></canvas></div></div>';
 h+='<div class="g2e"><div class="panel"><h2>Visit frequency <small>Last 28 days</small></h2><div class="chartbox" style="height:210px"><canvas id="chFq"></canvas></div></div>'+
  '<div class="panel"><h2>Average spend per order '+stag()+'</h2><div class="cmp"><div class="c"><div class="l">New customers</div><div class="v">'+mf(M.spendNew)+'</div></div><div class="c hi"><div class="l">Returning</div><div class="v">'+mf(M.spendRet)+'</div></div></div>'+
  tip('trend','Returning customers spend '+Math.abs((M.spendRet/M.spendNew-1)*100).toFixed(0)+'% '+(M.spendRet>=M.spendNew?'more':'less')+' per order than first-timers.')+'</div></div>';
 h+='<div class="g2e"><div class="panel"><h2>Top regulars '+stag()+'</h2><div class="regs">'+M.regs.map(function(c){return '<div class="reg"><div class="av '+(c.demo?'p':'')+'">'+initials(c.name)+'</div><div class="w"><b>'+X.esc(c.name)+(c.demo?' <span class="pill info" style="padding:1px 7px">new order</span>':'')+'</b><span>Usual: '+X.esc(usual(c))+'</span></div><div class="r">'+c.wv+' visits<span>'+mf(c.spend)+'</span></div></div>'}).join('')+'</div>'+(M.demoC.length?'<div class="regs" style="margin-top:6px;border-top:2px solid var(--line)">'+M.demoC.map(function(c){return '<div class="reg"><div class="av p">'+initials(c.name)+'</div><div class="w"><b>'+X.esc(c.name)+' <span class="pill info" style="padding:1px 7px">new order</span></b><span>Usual: '+X.esc(usual(c))+'</span></div><div class="r">'+c.wv+(c.wv===1?' visit':' visits')+'<span>'+mf(c.spend)+'</span></div></div>'}).join('')+'</div>':'')+'</div>'+
  '<div class="panel"><h2>Lapsed <small>No order in 30+ days</small></h2><div class="regs">'+M.lapsed.slice(0,8).map(function(c){var dd=St.dkey(St.addDays(St.parseD(M.dayDate(0)),c.last));return '<div class="reg"><div class="av m">'+initials(c.name)+'</div><div class="w"><b>'+X.esc(c.name)+'</b><span>Usual: '+X.esc(usual(c))+'</span></div><div class="r">'+(c.pv+c.vis)+' visits<span>Last '+shortD(dd)+'</span></div></div>'}).join('')+'</div></div></div>';
 v.innerHTML=h;
 X.chart('chNR',{type:'bar',data:{labels:M.days.map(function(d){return d.today?'Today':shortD(d.d)}),datasets:[{label:'Returning',data:M.days.map(function(d){return d.rt}),backgroundColor:X.RED,borderRadius:3,maxBarThickness:24},{label:'New',data:M.days.map(function(d){return d.nw}),backgroundColor:'#f0a33b',borderRadius:3,maxBarThickness:24}]},options:{plugins:{legend:{position:'bottom'}},scales:{x:{stacked:true,grid:{display:false},ticks:{maxRotation:0,autoSkip:true,maxTicksLimit:10}},y:{stacked:true,beginAtZero:true,grid:{color:'#f0f0f2'}}}}});
 X.chart('chFq',{type:'bar',data:{labels:['1 visit','2 visits','3–4','5+'],datasets:[{data:M.fq,backgroundColor:['#d1d5db','#f0a33b','#e0573c',X.RED],borderRadius:8,maxBarThickness:48}]},options:{plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){return c.raw+' customers'}}}},scales:{y:{beginAtZero:true,grid:{color:'#f0f0f2'}},x:{grid:{display:false}}}}});
}

window.SDInsights={
 attach:function(ctx,views,titles){X=ctx;views.staff=vStaff;views.waste=vWaste;views.dishes=vDishes;views.customers=vCustomers;titles.staff='Employees';titles.waste='Waste';titles.dishes='Best dishes';titles.customers='Customers'},
 _m:{dishModel:dishModel,staffModel:staffModel,custModel:custModel,setX:function(x){X=x}}
};
})();
