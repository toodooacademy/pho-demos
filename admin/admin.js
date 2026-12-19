(function(){'use strict';
var SITES=[['pho-house','Pho House'],['pho-south-bay','Pho South Bay'],['pho-daisy','Pho Daisy'],['pho-hue-oi','Pho Hue Oi Redondo'],['pho-so-1','Phở Số 1'],['pho-daily','Pho Daily']];
var CREDS={email:'admin@example.com',pass:'demo'};
var qs=new URLSearchParams(location.search);var SLUG=qs.get('site');if(!SITES.some(function(s){return s[0]===SLUG;}))SLUG=localStorage.getItem('phoDemo:lastSite')||'pho-house';
var KEY='phoDemo:'+SLUG, AKEY=KEY+':admin', BASE='../'+SLUG+'/';
var D=null,O={},A={},TAB='dashboard',CUR=0;
function $(s,r){return (r||document).querySelector(s);}function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function clone(x){return JSON.parse(JSON.stringify(x));}
function img(src){if(!src)return '';return /^(data:|https?:)/.test(src)?src:BASE+src;}
function itemImg(it){return img(it.photo||('img/d/'+it.img+'-s.webp'));}
function money(n){return '$'+(Math.round(n*100)/100).toFixed(2);}
function price(p){var m=String(p||'').match(/[\d.]+/);return m?parseFloat(m[0]):0;}
function toast(t){var el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){el.classList.remove('on');},2200);}
function save(msg){try{localStorage.setItem(KEY,JSON.stringify(O));localStorage.setItem(AKEY,JSON.stringify(A));}catch(e){toast('Storage is full — try a smaller photo');return;}
  $('#saved').textContent='Saved · live on your site';clearTimeout(save.t);save.t=setTimeout(function(){$('#saved').textContent='';},2500);if(msg)toast(msg);}
function S(){return Object.assign({},D.settings,O.settings||{});}
function M(){if(!O.menu)O.menu=clone(D.menu);return O.menu;}
function H(){if(!O.hours)O.hours=clone(D.hours);return O.hours;}
function G(){if(!O.gallery)O.gallery=clone(D.gallery);return O.gallery;}
function P(){return O.promo||D.promo||{on:false,text:''};}
// ---------- sample data (clearly labeled)
function seed(){
  var items=[];D.menu.forEach(function(c){c.items.forEach(function(it){if(price(it.p))items.push(it);});});
  function pick(k){return items[(k*7+3)%items.length];}
  var names=['Linh N.','Marcus T.','Tina P.','David L.','Ana H.','Jenny V.','Chris D.'];var st=['new','new','preparing','preparing','ready','done','done'];var ty=['Pickup','Dine-in','Pickup','Pickup','Dine-in','Pickup','Pickup'];
  var now=Date.now();
  A.orders=names.map(function(n,k){var l=[[pick(k),1+(k%2)],[pick(k+5),1]];return {id:'S-'+(1041+k),name:n,type:ty[k],status:st[k],t:now-(k*11+3)*60000,lines:l.map(function(x){return {n:x[0].n,p:price(x[0].p),q:x[1]};})};});
  A.gift=[{code:'GC-4821-PSB',to:'Gift card guest',amount:50,balance:32.5,issued:'2026-11-28'},{code:'GC-7703-PSB',to:'Gift card guest',amount:25,balance:25,issued:'2026-12-06'},{code:'GC-1190-PSB',to:'Gift card guest',amount:100,balance:0,issued:'2026-10-14'}];
  A.seeded=true;}
// ---------- boot
function boot(){
  var fill=function(sel){sel.innerHTML=SITES.map(function(s){return '<option value="'+s[0]+'"'+(s[0]===SLUG?' selected':'')+'>'+esc(s[1])+'</option>';}).join('');sel.onchange=function(){location.search='?site='+sel.value;};};
  fill($('#lg-site'));fill($('#site-switch'));
  fetch(BASE+'data.json',{cache:'no-cache'}).then(function(r){return r.json();}).then(function(d){D=d;
    try{O=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){O={};}try{A=JSON.parse(localStorage.getItem(AKEY)||'{}')||{};}catch(e){A={};}
    if(!A.seeded){seed();localStorage.setItem(AKEY,JSON.stringify(A));}
    localStorage.setItem('phoDemo:lastSite',SLUG);
    var r=document.documentElement.style;r.setProperty('--p',d.theme.primary);r.setProperty('--pd',d.theme.primary);r.setProperty('--pt',d.theme.primary+'1a');
    var nm=S().name;$('#login-name').textContent=nm;$('#side-name').textContent=nm;document.title='Owner dashboard · '+nm; if(window.RB)RB.init();
    $$('.logo-dot').forEach(function(el){if(d.logo){el.style.backgroundImage='url('+BASE+d.logo+')';el.classList.add('has-img');}else{el.textContent='';}});
    $('#view-site').href=BASE;
    start();
  }).catch(function(){document.body.innerHTML='<p style="padding:40px">Could not load restaurant data.</p>';});}
function login(){$('#login').hidden=false;$('#app').hidden=true;
  if(window.DEMO_AUTOFILL){$('#lg-email').value=CREDS.email;$('#lg-pass').value=CREDS.pass;}
  $('#login-form').onsubmit=function(e){e.preventDefault();if($('#lg-email').value.trim().toLowerCase()===CREDS.email&&$('#lg-pass').value===CREDS.pass){sessionStorage.setItem('phoDemo:auth','1');start();}else{$('#lg-err').hidden=false;}};}
function start(){$('#login').hidden=true;$('#app').hidden=false;
  if($('#logout'))$('#logout').onclick=function(){sessionStorage.removeItem('phoDemo:auth');location.reload();};
  $('#reset').onclick=function(){if(confirm('Reset all changes for '+S().name+'? This restores the original menu, hours and settings.')){localStorage.removeItem(KEY);localStorage.removeItem(AKEY);location.reload();}};
  $('#burger').onclick=function(){$('#side').classList.toggle('open');};
  window.addEventListener('hashchange',route);route();}
var TITLES={dashboard:'Dashboard',orders:'Orders',menu:'Menu editor',hours:'Hours & closures',specials:'Specials & promo banner',gallery:'Gallery',gift:'Gift cards',settings:'Settings'};
function route(){var t=(location.hash||'#dashboard').slice(1);if(window.RB&&RB.TITLES[t])TITLES[t]=RB.TITLES[t];if(!TITLES[t])t='dashboard';TAB=t;$('#side').classList.remove('open');
  $$('#tabs a').forEach(function(a){a.classList.toggle('on',a.getAttribute('data-tab')===t);if(a.getAttribute('data-tab')===t)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  $('#page-title').textContent=TITLES[t];if(!(window.RB&&RB.route(t)))VIEWS[t]();if(window.RB)RB.afterRoute(t);window.scrollTo(0,0);}
// ---------- open status (mirrors public site)
function fmt(m){m=m%1440;var h=Math.floor(m/60),mm=m%60,ap=h>=12?'PM':'AM';h=h%12||12;return h+(mm?':'+(mm<10?'0':'')+mm:'')+' '+ap;}
function nowLA(){var o={};new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'short',hour:'numeric',minute:'numeric',hour12:false,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).forEach(function(p){o[p.type]=p.value;});return {d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday),m:(parseInt(o.hour,10)%24)*60+parseInt(o.minute,10),iso:o.year+'-'+o.month+'-'+o.day};}
function isOpen(){var n=nowLA(),hs=H();if(O.tempClosed)return [false,'Temporarily closed'];if((O.holidays||[]).some(function(h){return h.date===n.iso;}))return [false,'Holiday closure'];
  var t=hs[n.d],y=hs[(n.d+6)%7];if(t&&n.m>=t[0]&&n.m<t[1])return [true,'Open until '+fmt(t[1])];if(y&&y[1]>1440&&n.m<y[1]-1440)return [true,'Open until '+fmt(y[1])];return [false,'Closed now'];}
// ---------- views
var VIEWS={};
VIEWS.dashboard=function(){var os=A.orders||[],act=os.filter(function(o){return o.status!=='done';}),rev=os.reduce(function(s,o){return s+o.lines.reduce(function(a,l){return a+l.p*l.q;},0);},0);
  var sold=0,feat=0,tot=0;M().forEach(function(c){c.items.forEach(function(i){tot++;if(i.soldout)sold++;if(i.pick)feat++;});});var st=isOpen();
  $('#view').innerHTML='<div class="kpis">'+
   kpi(os.length,'Orders today')+kpi(money(rev),'Sales today')+kpi(act.length,'Orders in progress')+kpi(tot,'Menu items · '+sold+' sold out')+'</div>'+
   '<div class="grid2"><div class="card"><div class="card__h"><h2>Recent orders</h2><a class="btn btn--sm" href="#orders">Open queue</a></div><table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>'+
   os.slice().sort(function(a,b){return b.t-a.t;}).slice(0,6).map(function(o){return '<tr><td>'+esc(o.id)+'</td><td>'+esc(o.name)+' · '+esc(o.type)+'</td><td>'+money(tot2(o))+'</td><td>'+stPill(o.status)+'</td></tr>';}).join('')+'</tbody></table></div>'+
   '<div class="card"><h2>Store status</h2><p class="row"><span class="pill '+(st[0]?'pill--ok':'pill--bad')+'">'+(st[0]?'● Open':'● Closed')+'</span><span class="muted">'+esc(st[1])+'</span></p>'+
   '<label class="row" style="margin:14px 0;display:flex"><span class="switch"><input type="checkbox" id="tc"'+(O.tempClosed?' checked':'')+'><i></i></span><span>Temporarily closed (shows on your website)</span></label>'+
   '<h2 style="margin-top:18px">Quick actions</h2><div class="qa"><a class="btn" href="#menu">Edit menu</a><a class="btn" href="#specials">Post a special</a><a class="btn" href="#hours">Add holiday closure</a><a class="btn" href="#gift">Issue gift card</a><a class="btn btn--p" href="'+BASE+'" target="_blank" rel="noopener">View website ↗</a></div>'+
   '<p class="muted" style="margin-top:14px;font-size:.88rem">'+feat+' featured dishes · changes you make here appear on your website right away in this browser.</p></div></div>';
  $('#tc').onchange=function(){O.tempClosed=this.checked;save(this.checked?'Website now shows “Temporarily closed”':'Website shows regular hours');VIEWS.dashboard();};};
function kpi(v,l){return '<div class="card kpi"><b>'+esc(v)+'</b><span>'+l+'</span></div>';}
function tot2(o){return o.lines.reduce(function(a,l){return a+l.p*l.q;},0);}
var STL={new:'New',preparing:'Preparing',ready:'Ready',done:'Done'};
function stPill(s){return '<span class="pill '+(s==='new'?'pill--bad':s==='ready'?'pill--ok':s==='preparing'?'pill--p':'')+'">'+STL[s]+'</span>';}
VIEWS.orders=function(){var os=A.orders||[];var cols=['new','preparing','ready','done'];
  $('#view').innerHTML='<div class="row"><p class="muted sp">Online, pickup and POS orders. Move tickets through the kitchen with one tap.</p><button class="btn btn--p" id="neword">+ Add counter order</button></div><div class="kanban">'+cols.map(function(c){var l=os.filter(function(o){return o.status===c;}).sort(function(a,b){return a.t-b.t;});
   return '<section class="col"><h3>'+STL[c]+'<span class="pill">'+l.length+'</span></h3>'+l.map(function(o){var mins=Math.max(1,Math.round((Date.now()-o.t)/60000));
    return '<article class="ord"><div class="ord__h"><span>'+esc(o.id)+'</span><span>'+money(tot2(o))+'</span></div><small>'+esc(o.name)+' · '+esc(o.type)+' · '+(mins>600?'earlier':mins+' min ago')+'</small><ul>'+o.lines.map(function(x){return '<li>'+x.q+'× '+esc(x.n)+'</li>';}).join('')+'</ul>'+
    (c!=='done'?'<button class="btn btn--sm btn--p" data-adv="'+esc(o.id)+'">'+(c==='new'?'Start preparing':c==='preparing'?'Mark ready':'Complete')+' →</button>':'')+'</article>';}).join('')+'</section>';}).join('')+'</div>';
  $$('[data-adv]').forEach(function(b){b.onclick=function(){var o=os.filter(function(x){return x.id===b.getAttribute('data-adv');})[0];o.status=cols[cols.indexOf(o.status)+1];save('Order '+o.id+' → '+STL[o.status]);VIEWS.orders();};});
  $('#neword').onclick=function(){var items=[];M().forEach(function(c){c.items.forEach(function(it){if(price(it.p)&&!it.soldout)items.push(it);});});var it=items[Math.floor(Math.random()*items.length)];
    var n=1050+os.length;os.push({id:'S-'+n,name:'Counter guest',type:'Pickup',status:'new',t:Date.now(),lines:[{n:it.n,p:price(it.p),q:1}]});A.orders=os;save('Counter order added');VIEWS.orders();};};
// ---------- menu editor
VIEWS.menu=function(){var m=M();if(CUR>=m.length)CUR=0;var c=m[CUR];
  $('#view').innerHTML='<div class="menu-ed"><div class="card"><div class="card__h"><h2>Categories</h2><button class="btn btn--sm" id="addcat">+ Add</button></div><div class="cats" id="cats">'+
   m.map(function(x,i){return '<div class="cat'+(i===CUR?' on':'')+'" draggable="true" data-i="'+i+'"><span class="handle" aria-hidden="true">⋮⋮</span><span>'+esc(x.name)+'</span><small>'+x.items.length+'</small></div>';}).join('')+'</div><p class="muted" style="font-size:.82rem;margin-top:10px">Drag to reorder.</p></div>'+
   '<div class="card"><div class="card__h"><h2>'+esc(c?c.name:'')+'</h2><div class="row"><button class="btn btn--sm" id="rencat">Rename</button><button class="btn btn--sm btn--danger" id="delcat">Delete category</button><button class="btn btn--sm btn--p" id="additem">+ Add item</button></div></div><div class="items" id="items">'+
   (c?c.items.map(function(it,i){return '<div class="item" draggable="true" data-i="'+i+'"><span class="handle" aria-hidden="true">⋮⋮</span><img src="'+esc(itemImg(it))+'" alt="" loading="lazy"><div><div class="item__n">'+esc(it.n)+'</div><div class="item__m">'+esc(it.p||'Price in store')+(it.vi?' · '+esc(it.vi):'')+'</div></div>'+
    '<div class="item__a"><label class="tgl"><input type="checkbox" data-sold="'+i+'"'+(it.soldout?' checked':'')+'>Sold out</label><label class="tgl"><input type="checkbox" data-feat="'+i+'"'+(it.pick?' checked':'')+'>Featured</label>'+
    '<button class="btn btn--sm" data-up="'+i+'" aria-label="Move up">↑</button><button class="btn btn--sm" data-edit="'+i+'">Edit</button></div></div>';}).join(''):'')+'</div></div></div>';
  $$('.cat').forEach(function(el){el.onclick=function(){CUR=+el.getAttribute('data-i');VIEWS.menu();};});
  dnd($('#cats'),'.cat',function(a,b){var x=m.splice(a,1)[0];m.splice(b,0,x);CUR=b;save('Category order saved');VIEWS.menu();});
  if(!c)return;
  dnd($('#items'),'.item',function(a,b){var x=c.items.splice(a,1)[0];c.items.splice(b,0,x);save('Item order saved');VIEWS.menu();});
  $$('[data-sold]').forEach(function(el){el.onchange=function(){c.items[+el.getAttribute('data-sold')].soldout=el.checked;save(el.checked?'Marked sold out':'Back on the menu');};});
  $$('[data-feat]').forEach(function(el){el.onchange=function(){c.items[+el.getAttribute('data-feat')].pick=el.checked;save(el.checked?'Added to featured dishes':'Removed from featured');};});
  $$('[data-up]').forEach(function(el){el.onclick=function(){var i=+el.getAttribute('data-up');if(i>0){var x=c.items.splice(i,1)[0];c.items.splice(i-1,0,x);save();VIEWS.menu();}};});
  $$('[data-edit]').forEach(function(el){el.onclick=function(){editItem(c,+el.getAttribute('data-edit'));};});
  $('#additem').onclick=function(){c.items.push({n:'New dish',p:'',img:(c.items[0]&&c.items[0].img)||'pho-tai'});save();editItem(c,c.items.length-1);};
  $('#addcat').onclick=function(){var n=prompt('Category name');if(n){m.push({id:'c'+Date.now(),name:n,items:[]});CUR=m.length-1;save('Category added');VIEWS.menu();}};
  $('#rencat').onclick=function(){var n=prompt('Rename category',c.name);if(n){c.name=n;save('Renamed');VIEWS.menu();}};
  $('#delcat').onclick=function(){if(confirm('Delete “'+c.name+'” and its '+c.items.length+' items?')){m.splice(CUR,1);CUR=0;save('Category deleted');VIEWS.menu();}};};
function dnd(box,sel,cb){var from=null;$$(sel,box).forEach(function(el){
  el.addEventListener('dragstart',function(e){from=+el.getAttribute('data-i');el.classList.add('drag');e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',String(from));}catch(x){}});
  el.addEventListener('dragend',function(){el.classList.remove('drag');$$(sel,box).forEach(function(x){x.classList.remove('over');});});
  el.addEventListener('dragover',function(e){e.preventDefault();el.classList.add('over');});el.addEventListener('dragleave',function(){el.classList.remove('over');});
  el.addEventListener('drop',function(e){e.preventDefault();var to=+el.getAttribute('data-i');if(from!==null&&from!==to)cb(from,to);});});}
function modal(html,onok){var d=$('#modal');$('#modal-body').innerHTML=html;d.showModal();var f=$('#modal-form');f.onsubmit=function(e){var b=e.submitter;if(b&&b.value==='ok'){if(onok(d)===false){e.preventDefault();return;}}};}
function editItem(c,i){var it=c.items[i];var tmp=it.photo;
  modal('<div class="mb"><h2>Edit dish</h2><div class="photo-ed"><img id="ph" src="'+esc(itemImg(it))+'" alt=""><div class="form"><label class="btn btn--sm" style="display:inline-flex">Replace photo<input type="file" accept="image/*" id="phf" hidden></label><button type="button" class="btn btn--sm btn--link" id="phr">Use original photo</button></div></div>'+
   '<label>Name<input id="f-n" value="'+esc(it.n)+'" required></label><div class="form2"><label>Price<input id="f-p" value="'+esc(it.p)+'" placeholder="$0.00"></label><label>Vietnamese name<input id="f-vi" value="'+esc(it.vi||'')+'"></label></div>'+
   '<label>Description<textarea id="f-d">'+esc(it.d||'')+'</textarea></label><div class="row"><label class="tgl"><input type="checkbox" id="f-s"'+(it.soldout?' checked':'')+'>Sold out</label><label class="tgl"><input type="checkbox" id="f-f"'+(it.pick?' checked':'')+'>Featured</label></div></div>'+
   '<div class="mf"><button class="btn btn--danger" value="del" id="f-del">Delete</button><span class="sp"></span><button class="btn" value="cancel">Cancel</button><button class="btn btn--p" value="ok">Save dish</button></div>',function(){
    it.n=$('#f-n').value.trim()||it.n;it.p=$('#f-p').value.trim();it.vi=$('#f-vi').value.trim();it.d=$('#f-d').value.trim();it.soldout=$('#f-s').checked;it.pick=$('#f-f').checked;if(tmp)it.photo=tmp;else delete it.photo;save('Dish saved');VIEWS.menu();});
  $('#phf').onchange=function(){resize(this.files[0],900,function(u){tmp=u;$('#ph').src=u;});};
  $('#phr').onclick=function(){tmp=null;$('#ph').src=img('img/d/'+it.img+'-s.webp');};
  $('#f-del').onclick=function(e){e.preventDefault();if(confirm('Delete '+it.n+'?')){c.items.splice(i,1);save('Dish deleted');$('#modal').close();VIEWS.menu();}};}
function resize(file,max,cb){if(!file)return;var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var s=Math.min(1,max/Math.max(im.width,im.height));var cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cb(cv.toDataURL('image/jpeg',0.82));};im.src=fr.result;};fr.readAsDataURL(file);}
// ---------- hours
var DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function hhmm(m){m=m%1440;return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);}function mins(s){var p=s.split(':');return (+p[0])*60+(+p[1]);}
VIEWS.hours=function(){var hs=H(),hol=O.holidays||[];
  $('#view').innerHTML='<div class="grid2"><div class="card"><h2>Weekly hours</h2>'+[1,2,3,4,5,6,0].map(function(d){var h=hs[d];return '<div class="hrow"><strong>'+DN[d]+'</strong><label class="switch" aria-label="Open on '+DN[d]+'"><input type="checkbox" data-od="'+d+'"'+(h?' checked':'')+'><i></i></label>'+
   (h?'<input type="time" data-o="'+d+'" value="'+hhmm(h[0])+'" aria-label="'+DN[d]+' opens"><input class="t2" type="time" data-c="'+d+'" value="'+hhmm(h[1])+'" aria-label="'+DN[d]+' closes">':'<span class="muted">Closed</span><span></span>')+'</div>';}).join('')+
   '<p class="muted" style="font-size:.85rem;margin-top:10px">Closing after midnight? Just enter the time — it rolls over to the next day.</p></div>'+
   '<div class="card"><h2>Holiday closures</h2><div class="form2"><label>Date<input type="date" id="hd"></label><label>Note<input id="hn" placeholder="e.g. Closed for Tết"></label></div><p style="margin-top:12px"><button class="btn btn--p" id="addh">Add closure</button></p>'+
   '<table style="margin-top:12px"><tbody>'+(hol.length?hol.map(function(h,i){return '<tr><td>'+esc(h.date)+'</td><td>'+esc(h.note||'')+'</td><td style="text-align:right"><button class="btn btn--sm btn--danger" data-dh="'+i+'">Remove</button></td></tr>';}).join(''):'<tr><td class="muted">No upcoming closures.</td></tr>')+'</tbody></table></div></div>';
  $$('[data-od]').forEach(function(el){el.onchange=function(){var d=+el.getAttribute('data-od');hs[d]=el.checked?[660,1260]:null;save('Hours saved');VIEWS.hours();};});
  function upd(d){var o=mins($('[data-o="'+d+'"]').value),c=mins($('[data-c="'+d+'"]').value);if(c<=o)c+=1440;hs[d]=[o,c];save('Hours saved');}
  $$('[data-o],[data-c]').forEach(function(el){el.onchange=function(){upd(+(el.getAttribute('data-o')||el.getAttribute('data-c')));};});
  $('#addh').onclick=function(){var d=$('#hd').value;if(!d){toast('Pick a date');return;}hol.push({date:d,note:$('#hn').value.trim()});hol.sort(function(a,b){return a.date<b.date?-1:1;});O.holidays=hol;save('Closure added');VIEWS.hours();};
  $$('[data-dh]').forEach(function(b){b.onclick=function(){hol.splice(+b.getAttribute('data-dh'),1);O.holidays=hol;save('Closure removed');VIEWS.hours();};});};
// ---------- specials
VIEWS.specials=function(){var p=P();
  $('#view').innerHTML='<div class="card form" style="max-width:760px"><h2>Promo banner</h2><p class="muted">Shows as a banner under the hero on your website.</p>'+
   '<label class="row" style="display:flex"><span class="switch"><input type="checkbox" id="pon"'+(p.on?' checked':'')+'><i></i></span><span>Show banner</span></label>'+
   '<label>Message<input id="ptx" maxlength="120" value="'+esc(p.text)+'" placeholder="e.g. Rainy-day special: free egg roll with any large phở"></label>'+
   '<div><span class="muted" style="font-size:.85rem">Preview</span><div class="preview-banner" id="pprev">'+esc(p.text||'Your message here')+'</div></div>'+
   '<div class="row"><button class="btn btn--p" id="psave">Publish</button><a class="btn" href="'+BASE+'" target="_blank" rel="noopener">View website ↗</a></div></div>';
  $('#ptx').oninput=function(){$('#pprev').textContent=this.value||'Your message here';};
  $('#psave').onclick=function(){O.promo={on:$('#pon').checked,text:$('#ptx').value.trim()};save(O.promo.on?'Banner is live':'Banner hidden');};};
// ---------- gallery
VIEWS.gallery=function(){var g=G();
  $('#view').innerHTML='<div class="card"><div class="card__h"><h2>Gallery photos ('+g.length+')</h2><label class="btn btn--p">+ Upload photo<input type="file" accept="image/*" id="gup" hidden></label></div><div class="gal">'+
   g.map(function(x,i){return '<figure class="gi" style="margin:0"><img src="'+esc(img(x.src))+'" alt="'+esc(x.alt||'')+'" loading="lazy"><div><span><button class="btn btn--sm" data-gl="'+i+'" aria-label="Move left">←</button> <button class="btn btn--sm" data-gr="'+i+'" aria-label="Move right">→</button></span><button class="btn btn--sm btn--danger" data-gd="'+i+'">Remove</button></div></figure>';}).join('')+'</div></div>';
  $('#gup').onchange=function(){resize(this.files[0],1400,function(u){g.unshift({src:u,alt:'Photo'});O.gallery=g;save('Photo added');VIEWS.gallery();});};
  $$('[data-gd]').forEach(function(b){b.onclick=function(){g.splice(+b.getAttribute('data-gd'),1);save('Photo removed');VIEWS.gallery();};});
  $$('[data-gl]').forEach(function(b){b.onclick=function(){var i=+b.getAttribute('data-gl');if(i>0){g.splice(i-1,0,g.splice(i,1)[0]);save();VIEWS.gallery();}};});
  $$('[data-gr]').forEach(function(b){b.onclick=function(){var i=+b.getAttribute('data-gr');if(i<g.length-1){g.splice(i+1,0,g.splice(i,1)[0]);save();VIEWS.gallery();}};});};
// ---------- gift cards
VIEWS.gift=function(){var gc=A.gift||[];
  $('#view').innerHTML='<div class="grid2"><div class="card"><div class="card__h"><h2></h2></div><table><thead><tr><th>Code</th><th>Issued</th><th>Value</th><th>Balance</th></tr></thead><tbody>'+
   gc.map(function(g){return '<tr><td><code>'+esc(g.code)+'</code></td><td>'+esc(g.issued)+'</td><td>'+money(g.amount)+'</td><td>'+(g.balance>0?money(g.balance):'<span class="pill">Used</span>')+'</td></tr>';}).join('')+'</tbody></table></div>'+
   '<div class="grid" style="display:grid;gap:20px"><div class="card form"><h2>Issue a gift card</h2><div class="form2"><label>Amount<select id="ga"><option>25</option><option selected>50</option><option>75</option><option>100</option></select></label><label>Recipient<input id="gt" placeholder="Name"></label></div><button class="btn btn--p" id="gissue">Issue card</button><p class="muted" style="font-size:.85rem;margin:0">No payment is taken here.</p></div>'+
   '<div class="card form"><h2>Check or redeem</h2><label>Code<input id="gcode" placeholder="GC-XXXX-PSB"></label><div class="row"><button class="btn" id="gchk">Check balance</button><input id="gamt" type="number" min="0" step="0.01" placeholder="Amount" style="width:120px"><button class="btn" id="gred">Redeem</button></div><p id="gres" class="muted" style="margin:0"></p></div></div></div>';
  $('#gissue').onclick=function(){var a=+$('#ga').value,code='GC-'+Math.floor(1000+Math.random()*9000)+'-PSB';gc.unshift({code:code,to:$('#gt').value||'Guest',amount:a,balance:a,issued:nowLA().iso});A.gift=gc;save('Issued '+code);VIEWS.gift();};
  function find(){var c=$('#gcode').value.trim().toUpperCase();return gc.filter(function(g){return g.code===c;})[0];}
  $('#gchk').onclick=function(){var g=find();$('#gres').textContent=g?'Balance: '+money(g.balance)+' of '+money(g.amount):'No card with that code.';};
  $('#gred').onclick=function(){var g=find(),a=parseFloat($('#gamt').value)||0;if(!g){$('#gres').textContent='No card with that code.';return;}if(a<=0||a>g.balance){$('#gres').textContent='Enter an amount up to '+money(g.balance)+'.';return;}g.balance=Math.round((g.balance-a)*100)/100;save('Redeemed '+money(a));VIEWS.gift();};};
// ---------- settings
VIEWS.settings=function(){var s=S();var ol=(s.order||[]).concat([{label:'',url:''}]),so=(s.social||[]).concat([{label:'',url:''}]);
  function rows(l,p){return l.map(function(x,i){return '<div class="form2"><input data-'+p+'l="'+i+'" value="'+esc(x.label)+'" placeholder="Label" aria-label="Label"><input data-'+p+'u="'+i+'" value="'+esc(x.url)+'" placeholder="https://" aria-label="Link"></div>';}).join('');}
  $('#view').innerHTML='<div class="card form" style="max-width:860px"><h2>Restaurant details</h2><div class="form2"><label>Name<input id="s-name" value="'+esc(s.name)+'"></label><label>Phone<input id="s-phone" value="'+esc(s.phone)+'"></label></div>'+
   '<label>Street<input id="s-street" value="'+esc(s.street)+'"></label><div class="form2"><label>City<input id="s-city" value="'+esc(s.city)+'"></label><label>ZIP<input id="s-zip" value="'+esc(s.zip)+'"></label></div>'+
   '<h2 style="margin-top:10px">Online ordering links</h2>'+rows(ol,'o')+'<h2 style="margin-top:10px">Social links</h2>'+rows(so,'s')+
   '<div class="row"><button class="btn btn--p" id="ssave">Save settings</button></div></div>';
  $('#ssave').onclick=function(){var ph=$('#s-phone').value.trim(),dg=ph.replace(/\D/g,'');
    function col(p,n){var out=[];for(var i=0;i<n;i++){var l=$('[data-'+p+'l="'+i+'"]').value.trim(),u=$('[data-'+p+'u="'+i+'"]').value.trim();if(u)out.push({label:l||'Link',url:u});}return out;}
    O.settings={name:$('#s-name').value.trim(),phone:ph,tel:dg.length===10?'+1'+dg:(dg?'+'+dg:''),street:$('#s-street').value.trim(),city:$('#s-city').value.trim(),zip:$('#s-zip').value.trim(),order:col('o',ol.length),social:col('s',so.length)};
    O.settings.address=O.settings.street+', '+O.settings.city+', CA '+O.settings.zip;save('Settings saved');$('#side-name').textContent=O.settings.name;VIEWS.settings();};};
window.PhoAdmin={views:VIEWS,menu:M,orders:function(){A.orders=A.orders||[];return A.orders;},save:save,saveQuiet:function(){try{localStorage.setItem(AKEY,JSON.stringify(A));}catch(e){}},base:BASE,slug:SLUG};
boot();
})();