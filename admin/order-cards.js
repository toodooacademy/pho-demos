/* Rich order cards for the Dashboard "Recent orders" and the Orders queue. Loaded after admin.js. */
(function(){
'use strict';
var P=window.PhoAdmin; if(!P)return;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function money(n){return '$'+(Math.round((+n||0)*100)/100).toFixed(2);}
function r2(n){return Math.round((+n||0)*100)/100;}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
var BASE=P.base, TAX=0.095;
try{var RB=window.RB;if(RB&&RB.team){var tm=RB.team();if(tm.pos&&tm.pos.tax!=null)TAX=(+tm.pos.tax||0)/100;}}catch(e){}

var PHOTO_FIX={'img/bowl-pho.webp':'img/d/pho-shortrib-s.webp'};
function norm(s){return String(s||'').toLowerCase().replace(/\s*\([^)]*\)\s*$/,'').replace(/\s+/g,' ').trim();}
function findDish(n){var list=[];P.menu().forEach(function(c){c.items.forEach(function(it){list.push(it);});});
  var k=norm(n),i;for(i=0;i<list.length;i++){if(norm(list[i].n)===k)return list[i];}
  for(i=0;i<list.length;i++){var m=norm(list[i].n);if(m&&(k.indexOf(m)===0||m.indexOf(k)===0))return list[i];}
  return null;}
function dishPhoto(it){if(!it)return '';var p=it.photo||(it.img?'img/d/'+it.img+'-s.webp':'');p=PHOTO_FIX[p]||p;return p?(/^(data:|https?:)/.test(p)?p:BASE+p):'';}
function isMenuName(n){var f=false,k=String(n||'').toLowerCase().replace(/\s+/g,' ').trim();P.menu().forEach(function(c){c.items.forEach(function(it){if(String(it.n).toLowerCase().replace(/\s+/g,' ').trim()===k)f=true;});});return f;}
function priceOptions(p){var s=String(p||''),out=[],re=/([A-Za-z][A-Za-z ]*?)\s*\$(\d+(?:\.\d+)?)/g,m;
  while((m=re.exec(s)))out.push({label:m[1].replace(/^\s*\/\s*/,'').trim(),price:parseFloat(m[2])});
  var pc=s.match(/\$(\d+(?:\.\d+)?)\s*\((\d)\)\s*\/\s*\$(\d+(?:\.\d+)?)\s*\((\d)\)/);if(pc)out=[{label:pc[2]+' pieces',price:+pc[1]},{label:pc[4]+' pieces',price:+pc[3]}];
  return out;}

var PHONES=['(310) 555-0142','(424) 555-0187','(310) 555-0119','(562) 555-0163','(310) 555-0175','(424) 555-0128','(310) 555-0194'];
var PAYS=['Card · Paid','Apple Pay · Paid','Card · Paid','Cash · Pay at pickup','Apple Pay · Paid','Card · Paid','Cash · Paid'];
var NOTES=['','No onions, extra jalapeños & chili oil on the side','','Extra lime and bean sprouts, please','Sauce on the side','',''];
var MODS=[[],['Extra bean sprouts'],['Rare steak on the side'],[],['No cilantro'],[],['Extra broth']];

function enrich(){
  var os=P.orders(),changed=false;
  os.forEach(function(o,k){
    if(o.rich)return;
    var seed=/^S-\d+$/.test(o.id)&&!o.src&&o.name!=='Counter guest';
    var i=seed?Math.max(0,parseInt(o.id.slice(2),10)-1041)%7:0;
    if(seed){
      if(!o.phone)o.phone=PHONES[i];
      if(!o.pay)o.pay=PAYS[i];
      if(o.note==null&&NOTES[i])o.note=NOTES[i];
      if(o.type==='Dine-in'&&!o.table)o.table='Table '+(3+i);
      o.channel='Online';
    } else if(o.src==='pos'){o.channel='POS';if(!o.pay)o.pay='Card · Paid';}
    else {o.channel=o.channel||'Counter';if(!o.pay)o.pay='Cash · Paid';}
    (o.lines||[]).forEach(function(l,j){
      var it=findDish(l.n);
      if(it){
        if(!l.vi&&it.vi)l.vi=it.vi;
        if(!l.img)l.img=dishPhoto(it);
        if(seed&&!l.mods){var po=priceOptions(it.p),m=[];
          if(po.length){var op=po[(i+j)%po.length];m.push(op.label);l.p=op.price;}
          else if(MODS[(i+j)%MODS.length].length)m=MODS[(i+j)%MODS.length].slice();
          if(m.length)l.mods=m;}
      }
    });
    var sub=(o.lines||[]).reduce(function(a,l){return a+l.p*l.q;},0);
    if(o.sub==null)o.sub=r2(sub);
    if(o.tax==null)o.tax=r2(sub*TAX);
    if(o.tip==null)o.tip=(seed&&o.type==='Dine-in')?r2(sub*0.18):0;
    o.rich=true;changed=true;
  });
  if(changed)P.saveQuiet();
}

var STL={new:'New',preparing:'Preparing',ready:'Ready',done:'Picked up'};
var NEXT={new:['preparing','Start preparing'],preparing:['ready','Mark ready'],ready:['done','Mark picked up']};
function clock(t){return new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});}
function ago(t){var m=Math.max(0,Math.round((Date.now()-t)/60000));if(m<1)return 'just now';if(m<60)return m+'m ago';var h=Math.floor(m/60);if(h<24)return h+'h ago';return Math.floor(h/24)+'d ago';}
function chan(o){var ty=o.type||'Pickup';
  if(o.src==='pos'||o.channel==='POS')return 'POS · '+ty+(o.table?' '+o.table:'');
  if(o.channel==='Counter')return 'Counter · '+ty;
  if(o.table&&ty==='Dine-in')return 'Dine-in · '+o.table;
  return ty;}
function subOf(o){return o.sub!=null?o.sub:(o.lines||[]).reduce(function(a,l){return a+l.p*l.q;},0);}
function total(o){return subOf(o)+(o.tax||0)+(o.tip||0);}
var expanded={};
function lineHtml(l){
  var imgp=l.img||''; if(imgp&&!/^(data:|https?:|\.\.\/|\/)/.test(imgp))imgp=BASE+imgp; if(!imgp){imgp=dishPhoto(findDish(l.n));}
  if(/bowl-pho\.webp/.test(imgp)){var fx=findDish(l.n);imgp=BASE+'img/d/'+((fx&&fx.img)||'pho-shortrib')+'-s.webp';}
  var nm=String(l.n||''), suffix=''; var mm=nm.match(/^(.*?)\s*\(([^)]*)\)\s*$/);
  var mods=(l.mods||[]).filter(Boolean).slice();
  if(mm&&!isMenuName(l.n)){nm=mm[1];if(mods.indexOf(mm[2])<0)mods.unshift(mm[2]);}
  var vi=l.vi; if(vi==null){var it=findDish(l.n);vi=it&&it.vi;}
  return '<li class="oc-line">'+(imgp?'<img class="oc-thumb" src="'+esc(imgp)+'" alt="'+esc(nm)+'" loading="lazy" decoding="async">':'<span class="oc-thumb oc-noimg" aria-hidden="true">🍜</span>')+
   '<div class="oc-li"><div class="oc-ln"><span class="oc-q">'+l.q+'×</span> <b>'+esc(nm)+'</b></div>'+(vi&&vi!==nm?'<div class="oc-vi">'+esc(vi)+'</div>':'')+
   (mods.length?'<div class="oc-mods">'+mods.map(function(m){return '<span>'+esc(m)+'</span>';}).join('')+'</div>':'')+'</div>'+
   '<div class="oc-lp">'+money(l.p*l.q)+(l.q>1?'<small>'+money(l.p)+' ea</small>':'')+'</div></li>';
}
function card(o){
  var lines=o.lines||[],many=lines.length>3,open=!!expanded[o.id]||!many,shown=open?lines:lines.slice(0,3),nx=NEXT[o.status];
  var h='<article class="ocard'+(o.status==='new'?' is-new':'')+'" data-oid="'+esc(o.id)+'">';
  h+='<header class="oc-h"><div class="oc-hl"><b class="oc-no">#'+esc(String(o.id).replace(/^S-/,''))+'</b><span class="oc-pill oc-'+o.status+'">'+esc(STL[o.status]||o.status)+'</span><span class="oc-chan">'+esc(chan(o))+'</span></div><div class="oc-hr"><span class="oc-time">'+clock(o.t)+' · '+ago(o.t)+'</span><b class="oc-total">'+money(total(o))+'</b></div></header>';
  h+='<div class="oc-meta"><span class="oc-cust">'+esc(o.name||'Guest')+'</span>'+(o.phone?'<a class="oc-phone" href="tel:'+esc(o.phone.replace(/[^\d+]/g,''))+'">'+esc(o.phone)+'</a>':'')+(o.pay?'<span class="oc-pay">'+esc(o.pay)+'</span>':'')+'</div>';
  h+='<ul class="oc-lines">'+shown.map(lineHtml).join('')+'</ul>';
  if(many)h+='<button type="button" class="oc-more" data-expand="'+esc(o.id)+'">'+(open?'Show fewer items':'Show all '+lines.length+' items')+'</button>';
  if(o.note)h+='<div class="oc-note"><span aria-hidden="true">📝</span><span>“'+esc(o.note)+'”</span></div>';
  h+='<div class="oc-sums"><span>Subtotal <b>'+money(subOf(o))+'</b></span><span>Tax <b>'+money(o.tax||0)+'</b></span>'+(o.tip?'<span>Tip <b>'+money(o.tip)+'</b></span>':'')+'<span class="oc-gt">Total <b>'+money(total(o))+'</b></span></div>';
  if(nx)h+='<div class="oc-act"><button type="button" class="btn btn--p btn--sm" data-oadv="'+esc(o.id)+'">'+nx[1]+' →</button></div>';
  return h+'</article>';
}
function bind(root,again){
  $$('[data-oadv]',root).forEach(function(b){b.onclick=function(){var id=b.getAttribute('data-oadv');var o=P.orders().filter(function(x){return x.id===id;})[0];if(!o||!NEXT[o.status])return;o.status=NEXT[o.status][0];P.save('Order #'+id.replace(/^S-/,'')+' → '+STL[o.status]);again();};});
  $$('[data-expand]',root).forEach(function(b){b.onclick=function(){var id=b.getAttribute('data-expand');expanded[id]=!expanded[id];again();};});
}

var origDash=P.views.dashboard;
P.views.dashboard=function(){
  enrich();origDash();
  var view=document.getElementById('view'),box=view.querySelector('.grid2 .card');
  var os=P.orders().slice().sort(function(a,b){return b.t-a.t;});
  if(box){box.classList.add('recent-rich');box.innerHTML='<div class="card__h"><h2>Recent orders</h2><a class="btn btn--sm" href="#orders">Open queue</a></div><div class="ocards">'+(os.length?os.slice(0,6).map(card).join(''):'<div class="oc-empty">No orders yet</div>')+'</div>';}
  var kp=view.querySelector('.kpis');if(kp)kp.classList.add('kpis-compact');
  bind(view,P.views.dashboard);
};
P.views.orders=function(){
  enrich();
  var os=P.orders(),view=document.getElementById('view'),cols=['new','preparing','ready','done'];
  view.innerHTML='<div class="row oq-top"><p class="muted sp">Online, pickup and POS orders. Move tickets through the kitchen with one tap.</p><button class="btn btn--p" id="neword">+ Add counter order</button></div><div class="kanban okan">'+cols.map(function(c){
    var l=os.filter(function(o){return o.status===c;}).sort(function(a,b){return c==='done'?b.t-a.t:a.t-b.t;});
    return '<section class="col"><h3>'+STL[c]+'<span class="pill">'+l.length+'</span></h3>'+(l.length?l.map(card).join(''):'<div class="oc-empty">No orders</div>')+'</section>';}).join('')+'</div>';
  bind(view,P.views.orders);
  document.getElementById('neword').onclick=function(){
    var items=[];P.menu().forEach(function(c){c.items.forEach(function(it){if(/\d/.test(it.p||'')&&!it.soldout&&it.photo!=='img/bowl-pho.webp'||(/\d/.test(it.p||'')&&!it.soldout&&it.photo==='img/bowl-pho.webp'))items.push(it);});});
    if(!items.length)return;
    var a=items[Math.floor(Math.random()*items.length)],pick=[a];
    if(items.length>3&&Math.random()<0.7){var b=items[Math.floor(Math.random()*items.length)];if(b!==a)pick.push(b);}
    var lines=pick.map(function(it,j){var po=priceOptions(it.p),m=String(it.p||'').match(/[\d.]+/),pr=m?parseFloat(m[0]):0,mods=[];
      if(po.length){pr=po[0].price;mods=[po[0].label];}
      return {n:it.n,vi:it.vi||'',img:dishPhoto(it),p:pr,q:j===0&&Math.random()<0.4?2:1,mods:mods};});
    var n=1050+os.length;while(os.some(function(o){return o.id==='S-'+n;}))n++;
    var sub=lines.reduce(function(s,l){return s+l.p*l.q;},0);
    os.unshift({id:'S-'+n,name:'Counter guest',type:'Pickup',channel:'Counter',pay:'Cash · Paid',status:'new',t:Date.now(),lines:lines,sub:r2(sub),tax:r2(sub*TAX),tip:0,rich:true});
    P.save('Counter order added');P.views.orders();};
};
})();
