/* Restaurant backend · shell integration.
   Adds the kitchen modules (ported from the Saigon Dish backend), Marketing, Team & security and Secure POS
   to the shared owner dashboard. Everything is keyed by ?site=<slug>, so each restaurant keeps its own data. */
(function(){
'use strict';
window.RB=window.RB||{};
var RB=window.RB;
RB.$=function(s,r){return (r||document).querySelector(s);};
RB.$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
RB.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
RB.money=function(n){return '$'+(Math.round((+n||0)*100)/100).toFixed(2);};
RB.slug=(window.PHO_SITE&&window.PHO_SITE.slug)||'site';
RB.base=(window.PHO_SITE&&window.PHO_SITE.base)||('../'+RB.slug+'/');
RB.SD=window.SD; RB.St=window.SDStore;
RB.key=function(k){return 'phoBackend:'+RB.slug+':'+k;};
RB.load=function(k,def){try{var v=JSON.parse(localStorage.getItem(RB.key(k))||'null');return v==null?def:v;}catch(e){return def;}};
RB.save=function(k,v){try{localStorage.setItem(RB.key(k),JSON.stringify(v));}catch(e){RB.toast('Storage is full');}};
RB.toast=function(t){var el=RB.$('#toast');if(!el)return;el.textContent=t;el.classList.add('on');clearTimeout(RB.toast.t);RB.toast.t=setTimeout(function(){el.classList.remove('on');},2200);};
RB.img=function(src){if(!src)return '';return /^(data:|https?:|\.\.\/)/.test(src)?src:RB.base+src;};
RB.itemImg=function(it,big){return RB.img(big?(it.imgL||it.img):it.img);};
RB.site=function(){return (window.SD&&SD.restaurant)||{name:RB.slug};};
RB.price=function(p){var m=String(p||'').match(/\d+(?:\.\d+)?/);return m?parseFloat(m[0]):0;};
RB.hash=function(t){return '?site='+encodeURIComponent(RB.slug)+'#'+t;};

/* ---------- navigation ---------- */
var NAV=[
 {h:'Restaurant',items:[['dashboard','Dashboard'],['orders','Orders'],['menu','Menu'],['hours','Hours & closures'],['specials','Specials'],['gallery','Gallery'],['gift','Gift cards'],['settings','Settings']]},
 {h:'Kitchen',items:[['kitchen','Kitchen board'],['inventory','Inventory'],['waste','Waste'],['purchasing','Suppliers & reordering'],['prep','Broth & recipes'],['analytics','Forecast'],['dishes','Best dishes'],['customers','Customers'],['employees','Employees'],['kitchenprefs','Kitchen preferences']]},
 {h:'Marketing',items:[['content','Content building'],['social','Social media']]},
 {h:'Point of sale',items:[['pos','Secure POS']]},
 {h:'Team',items:[['team','Employee tiers & security']]}
];
RB.NAV=NAV;
var KMAP={kitchen:'orders',inventory:'inventory',waste:'waste',purchasing:'purchasing',prep:'prep',analytics:'analytics',dishes:'dishes',customers:'customers',employees:'staff',kitchenprefs:'settings'};
RB.KMAP=KMAP;
RB.TITLES={dashboard:'Dashboard',orders:'Orders',menu:'Menu editor',hours:'Hours & closures',specials:'Specials & promo banner',gallery:'Gallery',gift:'Gift cards',settings:'Settings',
 kitchen:'Kitchen board',inventory:'Inventory',waste:'Waste',purchasing:'Suppliers & reordering',prep:'Broth & recipes',analytics:'Forecast & analytics',dishes:'Best dishes',customers:'Customers',employees:'Employees',kitchenprefs:'Kitchen preferences',
 content:'Content building',social:'Social media',pos:'Secure POS',team:'Employee tiers & security'};

function buildNav(){
 var nav=RB.$('#tabs');if(!nav)return;
 nav.innerHTML=NAV.map(function(g){return '<div class="navh">'+g.h+'</div>'+g.items.map(function(it){
  var b='';if(it[0]==='kitchen')b='<b class="badge" data-badge="new"></b>';if(it[0]==='inventory')b='<b class="badge warn" data-badge="alert"></b>';if(it[0]==='purchasing')b='<b class="badge warn" data-badge="reorder"></b>';
  return '<a href="#'+it[0]+'" data-tab="'+it[0]+'">'+it[1]+b+'</a>';}).join('');}).join('');
 var top=RB.$('.top');
 if(top&&!RB.$('#kxchips')){var c=document.createElement('nav');c.className='kxchips';c.id='kxchips';c.setAttribute('aria-label','Sections');
  c.innerHTML=NAV.reduce(function(a,g){return a.concat(g.items);},[]).map(function(it){return '<a href="#'+it[0]+'" data-tab="'+it[0]+'">'+it[1]+'</a>';}).join('');
  top.parentNode.insertBefore(c,top.nextSibling);}
 if(!RB.$('#kmodal')){var m=document.createElement('div');m.className='modal kx kxmodal';m.id='kmodal';m.innerHTML='<div class="mcard" id="mcard"></div>';document.body.appendChild(m);}
}
RB.badges=function(){
 if(!window.Kitchen)return;var c=window.Kitchen.counts();
 RB.$$('[data-badge="new"]').forEach(function(b){b.textContent=c.newOrders||'';});
 RB.$$('[data-badge="alert"]').forEach(function(b){b.textContent=c.alerts||'';});
 RB.$$('[data-badge="reorder"]').forEach(function(b){b.textContent=c.reorder||'';});
};
RB.markTab=function(t){
 RB.$$('[data-tab]').forEach(function(a){var on=a.getAttribute('data-tab')===t;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 var ch=RB.$('#kxchips a.on');if(ch&&ch.scrollIntoView)ch.scrollIntoView({inline:'center',block:'nearest'});
};
RB.kxWrap=function(html,sub){return '<div class="kx">'+(sub?'<div class="sub" id="pgSub">'+RB.esc(sub)+'</div>':'<div class="sub" id="pgSub" hidden></div>')+html+'</div>';};

/* ---------- route hook, called by admin.js ---------- */
RB.route=function(t){
 var v=RB.$('#view');
 if(KMAP[t]&&window.Kitchen){
  v.classList.add('kx');v.innerHTML='<div class="sub" id="pgSub"></div><div id="kxbody"></div>';
  window.Kitchen.show(KMAP[t],RB.$('#kxbody'));
  var s=RB.$('#pgSub');if(s&&!s.textContent)s.hidden=true;
  RB.badges();RB.applyPerms(t);return true;
 }
 v.classList.remove('kx');
 if(RB.custom&&RB.custom[t]){RB.custom[t](v);RB.applyPerms(t);return true;}
 return false;
};
RB.afterRoute=function(t){RB.markTab(t);RB.badges();RB.applyPerms(t);RB.renderActor();};

/* ---------- team, tiers & permissions ---------- */
RB.PERMS=[['menu','Update menu'],['prices','Edit prices'],['inventory','Manage inventory & waste'],['reorders','Suppliers & reorders'],['marketing','Post marketing content'],['pos','Use POS']];
RB.TIERS={
 owner:{name:'Owner',perms:{menu:1,prices:1,inventory:1,reorders:1,marketing:1,pos:1}},
 manager:{name:'Manager',perms:{menu:1,prices:1,inventory:1,reorders:1,marketing:1,pos:1}},
 lead:{name:'Shift Lead',perms:{menu:1,prices:0,inventory:1,reorders:1,marketing:0,pos:1}},
 staff:{name:'Cashier / Staff',perms:{menu:0,prices:0,inventory:0,reorders:0,marketing:0,pos:1}}
};
RB.team=function(){
 var t=RB.load('team',null);
 if(!t){t={pin:'2468',requireLock:false,wifiEnforce:false,storeIp:'',actor:'owner',tiers:JSON.parse(JSON.stringify(RB.TIERS)),
   staff:[{id:'owner',name:'Owner',tier:'owner',status:'working'},{id:'mgr',name:'Manager',tier:'manager',status:'working'},{id:'lead',name:'Shift Lead',tier:'lead',status:'working'},{id:'cash',name:'Cashier',tier:'staff',status:'working'}],
   pos:{lock:false,tax:9.5,tips:[15,18,20]}};RB.save('team',t);}
 if(!t.pos)t.pos={lock:false,tax:9.5,tips:[15,18,20]};
 return t;
};
RB.saveTeam=function(t){RB.save('team',t);};
RB.actor=function(){var t=RB.team();return t.staff.filter(function(s){return s.id===t.actor;})[0]||t.staff[0];};
RB.can=function(perm){var t=RB.team(),a=RB.actor();if(!a)return false;if(a.status!=='working')return false;if(a.tier==='owner')return true;var tier=t.tiers[a.tier]||RB.TIERS[a.tier];return !!(tier&&tier.perms[perm]);};
RB.canStaff=function(s,perm){var t=RB.team();if(!s||s.status!=='working')return false;if(s.tier==='owner')return true;var tier=t.tiers[s.tier]||RB.TIERS[s.tier];return !!(tier&&tier.perms[perm]);};

var TABPERM={menu:'menu',inventory:'inventory',waste:'inventory',prep:'inventory',purchasing:'reorders',content:'marketing',social:'marketing'};
RB.applyPerms=function(t){
 var v=RB.$('#view');RB.$$('.permbar').forEach(function(x){x.remove();});
 var p=TABPERM[t];if(!p)return;
 var a=RB.actor();
 if(RB.can(p))return;
 var why=a.status!=='working'?'Access for '+a.name+' is revoked.':'The '+(RB.team().tiers[a.tier]||{}).name+' tier cannot '+({menu:'update the menu',inventory:'manage inventory',reorders:'manage suppliers and reorders',marketing:'post marketing content'}[p])+'.';
 var bar=document.createElement('div');bar.className='permbar';
 bar.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><div><b>View only</b><span>'+RB.esc(why)+' Switch to an authorized team member in Employee tiers &amp; security.</span></div><a class="btn btn--sm" href="#team">Team &amp; security</a>';
 v.parentNode.insertBefore(bar,v);
 v.classList.add('locked');
 RB.$$('input,select,textarea,button',v).forEach(function(el){if(el.closest('.filters,.seg,.chips')&&el.tagName!=='INPUT')return; if(el.type==='search')return; el.disabled=true;});
};
RB.renderActor=function(){
 var host=RB.$('.top');if(!host)return;var el=RB.$('#actorChip');
 if(!el){el=document.createElement('a');el.id='actorChip';el.className='actorchip';el.href='#team';var sv=RB.$('#saved');host.insertBefore(el,sv||null);}
 var a=RB.actor();el.innerHTML='<span class="adot'+(a.status!=='working'?' off':'')+'"></span>'+(function(){var tn=(RB.team().tiers[a.tier]||{}).name||a.tier;return RB.esc(a.name)+(tn!==a.name?' · '+RB.esc(tn):'');})();
};

RB.init=function(){buildNav();};
})();
