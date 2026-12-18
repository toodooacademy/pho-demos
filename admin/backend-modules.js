/* Restaurant backend · Marketing (Content building + Social media), Team & security, Secure POS setup. */
(function(){
'use strict';
var RB=window.RB,$=RB.$,$$=RB.$$,esc=RB.esc,money=RB.money;
RB.custom=RB.custom||{};

/* ================= Content building: dish journal pages ================= */
function findItem(name){var n=name.toLowerCase();return RB.SD.items.filter(function(it){return it.en.toLowerCase()===n;})[0]||RB.SD.items.filter(function(it){return it.en.toLowerCase().indexOf(n)>=0;})[0];}
function heroOf(it){return it?RB.itemImg(it,true):'';}
var PSB_JOURNAL=[
 {id:'pho-dac-biet',item:'Signature Pho',image:'img/d/pho-shortrib-l.webp',title:'Phở Đặc Biệt',sub:'Signature Phở · the house bowl',
  kicker:'Dish journal · Phở',
  intro:'Phở Đặc Biệt, the “special” phở, is the bowl that shows everything a phở kitchen can do: a clear, deeply savory beef broth, silky rice noodles, and a full spread of premium cuts in one steaming bowl.',
  sections:[
   {h:'A short history',p:'Phở was born in northern Vietnam in the early 1900s, where beef broth met flat rice noodles in the street stalls of Nam Định and Hà Nội. As families moved south, the bowl grew more generous: more herbs, bean sprouts, lime and chili on the side, and a wider choice of meats. The “đặc biệt” bowl became the way regulars ordered a little of everything.'},
   {h:'The broth',p:'The heart of the bowl is a beef broth simmered for hours with beef bones, charred onion and ginger, and warm spices like star anise, cinnamon and clove. It is skimmed patiently until it turns clear and amber, then seasoned with fish sauce so it tastes savory without ever feeling heavy.'},
   {h:'In the bowl',p:'Signature Phở brings together rare steak, beef meatball, tripe and brisket over fresh rice noodles, finished with aromatic herbs and fresh vegetables. The rare steak cooks gently in the hot broth at the table, so every spoonful is a little different.'},
   {h:'How to enjoy it',p:'Taste the broth first, then add Thai basil, bean sprouts, lime and jalapeño to your liking. A small spoon of hoisin or sriracha on the side is there if you want it.'}],
  facts:[['Broth','Beef, simmered for hours'],['Noodles','Flat rice noodles (bánh phở)'],['Cuts','Rare steak, meatball, tripe, brisket'],['On the side','Basil, sprouts, lime, jalapeño']]},
 {id:'bun-bo-hue',item:'Spicy Beef Soup',title:'Bún Bò Huế',sub:'Spicy Beef Soup · from the imperial city',
  kicker:'Dish journal · Huế',
  intro:'Bún Bò Huế is a bold, aromatic spicy beef noodle soup from Huế, the former imperial capital of Vietnam, known for layered, fragrant flavors and a gentle, building heat.',
  sections:[
   {h:'A short history',p:'Huế served as Vietnam’s imperial seat for more than a century, and its royal kitchens shaped a cuisine known for balance, color and spice. Bún Bò Huế grew out of that tradition: a beef and pork soup perfumed with lemongrass and colored with chili oil, served with thick, round rice noodles.'},
   {h:'The broth',p:'The broth starts with beef and pork simmered together, then is lifted with lemongrass and finished with chili and shrimp paste. The result is rich and savory with a fiery kick that warms rather than overwhelms.'},
   {h:'In the bowl',p:'Tender slices of beef and pork and thick rice vermicelli sit in the lemongrass-infused broth, served with bean sprouts, lime, banana blossom and fresh chilies. Every garnish adds crunch, brightness or heat.'},
   {h:'How to enjoy it',p:'Squeeze in lime, add bean sprouts and banana blossom for crunch, and stir in fresh chili if you like it hot.'}],
  facts:[['Broth','Beef & pork with lemongrass'],['Noodles','Thick rice vermicelli (bún bò)'],['Protein','Beef and pork'],['On the side','Sprouts, lime, banana blossom, chili']]},
 {id:'com-suon-nuong',item:'Rice with Pork Chop',title:'Cơm Sườn Nướng',sub:'Rice with Pork Chop · grilled over fire',
  kicker:'Dish journal · Cơm tấm',
  intro:'Cơm tấm, broken rice, is a beloved southern Vietnamese plate. A grilled pork chop glazed with a sweet-savory marinade is served over rice with fresh vegetables, pickles and fish sauce.',
  sections:[
   {h:'A short history',p:'Cơm tấm began in the Mekong Delta and around Sài Gòn, where broken rice grains, once considered less valuable, became the base of a comforting everyday meal. Grilled pork chop became its classic partner, and the plate is now a staple of Vietnamese kitchens everywhere.'},
   {h:'The grill',p:'Pork chops are marinated with fish sauce, sugar, garlic and shallot, then grilled until the edges caramelize and char lightly while the inside stays juicy.'},
   {h:'On the plate',p:'Rice with Pork Chop is served with crispy lettuce, juicy tomatoes, refreshing cucumber, vegetable pickles, and drizzled with fish sauce for the perfect balance.'},
   {h:'How to enjoy it',p:'Spoon the fish sauce over the rice and pork, and mix in the pickles and vegetables for a bite that is smoky, sweet, tangy and fresh all at once.'}],
  facts:[['Base','Steamed rice'],['Protein','Grilled pork chop (sườn nướng)'],['Marinade','Fish sauce, sugar, garlic, shallot'],['On the side','Lettuce, tomato, cucumber, pickles']]}
];
function defaultJournal(){
 var list=RB.load('journal',null); if(list)return list;
 var out=[];
 if(RB.slug==='pho-south-bay'){
  PSB_JOURNAL.forEach(function(j){var it=findItem(j.item);out.push(Object.assign({},j,{itemId:it?it.id:'',image:j.image?RB.img(j.image):(it?heroOf(it):''),price:it?it.priceLabel:'',published:true}));});
 } else {
  RB.SD.items.filter(function(it){return it.img;}).slice(0,3).forEach(function(it,k){
   out.push({id:'dish-'+(k+1),itemId:it.id,item:it.en,title:it.vi||it.en,sub:it.en,kicker:'Dish journal',image:heroOf(it),price:it.priceLabel,published:true,
    intro:it.desc||it.en+' at '+RB.site().name+'.',
    sections:[{h:'The dish',p:it.desc||it.en+' is prepared fresh to order.'},{h:'In the kitchen',p:'Each bowl is built to order with fresh noodles, herbs and a broth simmered in-house.'}],facts:[]});
  });
 }
 RB.save('journal',out);return out;
}
RB.journal=defaultJournal;
RB.journalUrl=function(id){return 'journal.html?site='+encodeURIComponent(RB.slug)+'&dish='+encodeURIComponent(id);};

RB.custom.content=function(v){
 var list=defaultJournal();
 var h='<div class="mkhead"><div><h2>Dish journal pages</h2><p>Story pages for the dishes on your menu, with photos attached.</p></div><button class="btn btn--p" id="jAdd">+ Add dish page</button></div>';
 h+='<div class="jgrid">'+list.map(function(j){return '<article class="jcard"><a class="jimg" href="'+RB.journalUrl(j.id)+'" target="_blank" rel="noopener">'+(j.image?'<img src="'+esc(j.image)+'" alt="'+esc(j.title)+'" loading="lazy">':'')+'<span class="pill '+(j.published?'pill--ok':'')+'">'+(j.published?'Published':'Draft')+'</span></a>'+
  '<div class="jb"><div class="jk">'+esc(j.kicker||'Dish journal')+'</div><h3>'+esc(j.title)+'</h3><div class="js">'+esc(j.sub||'')+(j.price?' · '+esc(j.price):'')+'</div><p>'+esc(j.intro||'')+'</p>'+
  '<div class="row ja"><a class="btn btn--sm btn--p" href="'+RB.journalUrl(j.id)+'" target="_blank" rel="noopener">Open page ↗</a><button class="btn btn--sm" data- jedit="'+esc(j.id)+'">Edit</button><button class="btn btn--sm btn--danger" data-jdel="'+esc(j.id)+'">Delete</button></div></div></article>';}).join('')+
  '<button class="jcard jnew" id="jAdd2"><span>+</span>Add dish page</button></div>';
 h=h.replace(/data- jedit/g,'data-jedit');
 v.innerHTML=h;
 $('#jAdd').onclick=$('#jAdd2').onclick=function(){editJournal(null);};
 $$('[data-jedit]',v).forEach(function(b){b.onclick=function(){editJournal(b.getAttribute('data-jedit'));};});
 $$('[data-jdel]',v).forEach(function(b){b.onclick=function(){if(!confirm('Delete this dish page?'))return;RB.save('journal',defaultJournal().filter(function(j){return j.id!==b.getAttribute('data-jdel');}));RB.toast('Dish page deleted');RB.custom.content(v);};});
};
function editJournal(id){
 var list=defaultJournal(), j=id?list.filter(function(x){return x.id===id;})[0]:null;
 var isNew=!j; if(!j)j={id:'dish-'+Date.now().toString(36),title:'',sub:'',kicker:'Dish journal',intro:'',sections:[{h:'The dish',p:''}],facts:[],image:'',published:false,itemId:''};
 var opts='<option value="">Choose a menu dish…</option>'+RB.SD.items.map(function(it){return '<option value="'+esc(it.id)+'"'+(it.id===j.itemId?' selected':'')+'>'+esc(it.en)+(it.priceLabel?' · '+esc(it.priceLabel):'')+'</option>';}).join('');
 var body='<div class="mb jform"><h2>'+(isNew?'Add dish page':'Edit dish page')+'</h2>'+
  '<label>Menu dish<select id="jf-item">'+opts+'</select></label>'+
  '<div class="jprev" id="jf-prev">'+(j.image?'<img src="'+esc(j.image)+'" alt="">':'<span>No photo yet</span>')+'</div>'+
  '<div class="form2"><label>Title<input id="jf-title" value="'+esc(j.title)+'"></label><label>Subtitle<input id="jf-sub" value="'+esc(j.sub||'')+'"></label></div>'+
  '<label>Intro<textarea id="jf-intro" rows="3">'+esc(j.intro||'')+'</textarea></label>'+
  '<div id="jf-secs">'+j.sections.map(function(s,i){return '<div class="jsec"><input data-sh="'+i+'" value="'+esc(s.h)+'" placeholder="Section heading"><textarea data-sp="'+i+'" rows="3" placeholder="Section text">'+esc(s.p)+'</textarea></div>';}).join('')+'</div>'+
  '<button type="button" class="btn btn--sm" id="jf-addsec">+ Add section</button>'+
  '<label class="row" style="display:flex;gap:8px"><input type="checkbox" id="jf-pub"'+(j.published?' checked':'')+'> Published</label>'+
  '<div class="mf"><button class="btn" value="cancel">Cancel</button>'+(isNew?'':'<a class="btn" href="'+RB.journalUrl(j.id)+'" target="_blank" rel="noopener">Preview ↗</a>')+'<button class="btn btn--p" value="ok">Save page</button></div></div>';
 var d=$('#modal');$('#modal-body').innerHTML=body;d.showModal();
 var cur=JSON.parse(JSON.stringify(j));
 $('#jf-item').onchange=function(){var it=RB.SD.BY?null:null;var id=this.value;var it2=RB.SD.items.filter(function(x){return x.id===id;})[0];if(!it2)return;cur.itemId=id;cur.image=heroOf(it2);cur.price=it2.priceLabel;cur.item=it2.en;
  if(!$('#jf-title').value)$('#jf-title').value=it2.vi||it2.en;if(!$('#jf-sub').value)$('#jf-sub').value=it2.en;if(!$('#jf-intro').value)$('#jf-intro').value=it2.desc||'';
  $('#jf-prev').innerHTML='<img src="'+esc(cur.image)+'" alt="">';};
 $('#jf-addsec').onclick=function(){var w=$('#jf-secs');var i=w.children.length;w.insertAdjacentHTML('beforeend','<div class="jsec"><input data-sh="'+i+'" placeholder="Section heading"><textarea data-sp="'+i+'" rows="3" placeholder="Section text"></textarea></div>');};
 $('#modal-form').onsubmit=function(e){var b=e.submitter;if(!(b&&b.value==='ok'))return;
  cur.title=$('#jf-title').value.trim()||'Untitled dish';cur.sub=$('#jf-sub').value.trim();cur.intro=$('#jf-intro').value.trim();cur.published=$('#jf-pub').checked;
  cur.sections=$$('#jf-secs .jsec').map(function(s){return {h:$('[data-sh]',s).value.trim(),p:$('[data-sp]',s).value.trim()};}).filter(function(s){return s.h||s.p;});
  var L=defaultJournal().filter(function(x){return x.id!==cur.id;});if(isNew)L.push(cur);else{var idx=defaultJournal().map(function(x){return x.id;}).indexOf(cur.id);L=defaultJournal();L[idx]=cur;}
  RB.save('journal',L);RB.toast('Dish page saved');RB.custom.content($('#view'));};
}

/* ================= Social media studio ================= */
var PLAT=[
 {k:'instagram',n:'Instagram',fmt:'Feed post · 4:5',limit:2200,tags:8},
 {k:'tiktok',n:'TikTok',fmt:'Vertical video · 9:16',limit:300,tags:5},
 {k:'facebook',n:'Facebook',fmt:'Page post · 1.91:1',limit:2000,tags:3},
 {k:'google',n:'Google Business Profile',fmt:'Update · 4:3',limit:1500,tags:0}
];
function tag(s){return '#'+String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-zA-Z0-9]/g,'');}
function caption(p,it,site){
 var nm=site.name, city=site.city||'', dish=it.en, vi=it.vi&&it.vi!==it.en?' ('+it.vi+')':'', price=it.priceLabel?' '+it.priceLabel:'';
 var desc=(it.desc||'').split('. ')[0];
 var tags=[tag(nm),'#VietnameseFood',tag(dish),'#Pho',city?tag(city):'', '#NoodleSoup','#Foodie','#'+tag(city||'LocalEats').slice(1)+'Eats'].filter(function(x,i,a){return x.length>1&&a.indexOf(x)===i;});
 var addr=site.address||'';
 var c;
 if(p.k==='instagram')c=dish+vi+' 🍜\n\n'+desc+'.\n\nStop by '+nm+(city?' in '+city:'')+' and enjoy it fresh from the kitchen.'+(price?'\n'+dish+' ·'+price:'')+'\n\n'+tags.slice(0,p.tags).join(' ');
 else if(p.k==='tiktok')c=dish+vi+' at '+nm+' 🔥 '+desc+'. '+tags.slice(0,p.tags).join(' ');
 else if(p.k==='facebook')c='Craving '+dish+vi+'?\n\n'+desc+'.\n\nVisit us at '+addr+(site.phone?' or call '+site.phone:'')+'.\n\n'+tags.slice(0,p.tags).join(' ');
 else c=dish+vi+(price?' ·'+price:'')+'\n\n'+desc+'. Fresh herbs and noodles prepared to order at '+nm+(addr?', '+addr:'')+'. Order ahead or stop in today.';
 return c;
}
function socialState(){var s=RB.load('social',null);if(!s){s={queue:[]};RB.save('social',s);}return s;}
RB.custom.social=function(v){
 var S=socialState(), site=RB.site();
 var media=RB.SD.items.filter(function(it){return it.img;});
 var cur=RB.socialCur||(RB.socialCur={item:media[0]&&media[0].id,plat:'instagram',caption:null,when:''});
 var it=media.filter(function(x){return x.id===cur.item;})[0]||media[0];
 var p=PLAT.filter(function(x){return x.k===cur.plat;})[0];
 var cap=cur.caption!=null?cur.caption:caption(p,it,site);
 var h='<div class="mkhead"><div><h2>Social media studio</h2><p>Create posts for each platform with your dish photos.</p></div></div>';
 h+='<div class="segplats">'+PLAT.map(function(x){return '<button type="button" class="btn btn--sm'+(x.k===p.k?' btn--p':'')+'" data-plat="'+x.k+'">'+x.n+'</button>';}).join('')+'</div>';
 h+='<div class="socialgrid"><div class="card"><div class="card__h"><h2>Dish media</h2><span class="muted">'+media.length+' photos</span></div><div class="mediagrid">'+media.map(function(m){return '<button type="button" class="media'+(m.id===it.id?' on':'')+'" data-media="'+esc(m.id)+'" title="'+esc(m.en)+'"><img src="'+esc(RB.itemImg(m))+'" alt="'+esc(m.en)+'" loading="lazy"><span>'+esc(m.en)+'</span></button>';}).join('')+'</div></div>';
 h+='<div class="card composer"><div class="card__h"><h2>'+p.n+'</h2><span class="pill pill--p">'+p.fmt+'</span></div>'+
  '<div class="postprev p-'+p.k+'"><div class="pp-head"><span class="logo-dot has-img" style="background-image:url('+esc(site.logo)+')"></span><b>'+esc(site.name)+'</b></div><div class="pp-img"><img src="'+esc(RB.itemImg(it,true))+'" alt="'+esc(it.en)+'"></div><div class="pp-cap">'+esc(cap).replace(/\n/g,'<br>')+'</div>'+(p.k==='google'?'<div class="pp-cta">Order online</div>':'')+'</div>'+
  '<label class="lbl">Caption<textarea id="so-cap" rows="8">'+esc(cap)+'</textarea></label><div class="row capmeta"><span class="muted" id="so-count">'+cap.length+' / '+p.limit+'</span><button type="button" class="btn btn--sm" id="so-reset">Rewrite for '+p.n+'</button><button type="button" class="btn btn--sm" id="so-copy">Copy caption</button></div>'+
  '<div class="form2"><label>Schedule<input type="datetime-local" id="so-when" value="'+esc(cur.when||'')+'"></label><label>Post type<select id="so-type"><option>Photo post</option><option>Story</option><option>Short video</option><option>Offer / special</option></select></label></div>'+
  '<div class="row"><button type="button" class="btn btn--p" id="so-queue">Add to queue</button></div></div></div>';
 h+='<div class="card" style="margin-top:16px"><div class="card__h"><h2>Post queue</h2><span class="muted">'+S.queue.length+' posts</span></div>'+(S.queue.length?'<div class="queue">'+S.queue.map(function(q){var pn=(PLAT.filter(function(x){return x.k===q.plat;})[0]||{}).n;
  return '<div class="qrow"><img src="'+esc(q.image)+'" alt=""><div class="grow"><b>'+esc(q.dish)+'</b><div class="muted">'+esc(pn)+' · '+esc(q.type)+(q.when?' · '+esc(new Date(q.when).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})):' · Not scheduled')+'</div></div><span class="pill '+(q.status==='posted'?'pill--ok':'pill--p')+'">'+(q.status==='posted'?'Posted':'Queued')+'</span>'+
  (q.status!=='posted'?'<button class="btn btn--sm" data-qdone="'+q.id+'">Mark posted</button>':'')+'<button class="btn btn--sm btn--danger" data-qdel="'+q.id+'">Remove</button></div>';}).join('')+'</div>':'<p class="muted">No posts in the queue yet.</p>')+'</div>';
 v.innerHTML=h;
 $$('[data-plat]',v).forEach(function(b){b.onclick=function(){cur.plat=b.getAttribute('data-plat');cur.caption=null;RB.custom.social(v);};});
 $$('[data-media]',v).forEach(function(b){b.onclick=function(){cur.item=b.getAttribute('data-media');cur.caption=null;RB.custom.social(v);};});
 $('#so-cap').oninput=function(){cur.caption=this.value;$('#so-count').textContent=this.value.length+' / '+p.limit;$('.pp-cap').innerHTML=esc(this.value).replace(/\n/g,'<br>');};
 $('#so-reset').onclick=function(){cur.caption=null;RB.custom.social(v);};
 $('#so-copy').onclick=function(){var t=$('#so-cap').value;if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){RB.toast('Caption copied');},function(){RB.toast('Copy not available');});else RB.toast('Copy not available');};
 $('#so-when').onchange=function(){cur.when=this.value;};
 $('#so-queue').onclick=function(){if(!RB.can('marketing')){RB.toast('Your tier cannot post marketing content');return;}var s=socialState();s.queue.unshift({id:'p'+Date.now().toString(36),plat:p.k,dish:it.en,image:RB.itemImg(it),caption:$('#so-cap').value,when:$('#so-when').value,type:$('#so-type').value,status:'queued'});RB.save('social',s);RB.toast('Added to the '+p.n+' queue');RB.custom.social(v);};
 $$('[data-qdone]',v).forEach(function(b){b.onclick=function(){var s=socialState();s.queue.forEach(function(q){if(q.id===b.getAttribute('data-qdone'))q.status='posted';});RB.save('social',s);RB.custom.social(v);};});
 $$('[data-qdel]',v).forEach(function(b){b.onclick=function(){var s=socialState();s.queue=s.queue.filter(function(q){return q.id!==b.getAttribute('data-qdel');});RB.save('social',s);RB.custom.social(v);};});
};

/* ================= Team & security ================= */
RB.custom.team=function(v){
 var t=RB.team(), a=RB.actor(), e=RB.esc;
 var tierKeys=Object.keys(t.tiers);
 var h='<div class="kpisec"><div class="card kpi"><b>'+t.staff.length+'</b><span>Team members</span></div><div class="card kpi"><b>'+t.staff.filter(function(s){return s.status==='working';}).length+'</b><span>Working access</span></div><div class="card kpi"><b>'+tierKeys.length+'</b><span>Tiers</span></div><div class="card kpi"><b>'+(t.pos.lock||t.requireLock?'On':'Off')+'</b><span>PIN lock</span></div></div>';
 h+='<div class="seccard"><h2>Signed in as</h2><p class="cs">Switch team members to see what each tier can open and change.</p><div class="row" style="gap:10px;flex-wrap:wrap"><select id="tm-actor" class="sel">'+t.staff.map(function(s){return '<option value="'+s.id+'"'+(s.id===a.id?' selected':'')+'>'+e(s.name)+' · '+e((t.tiers[s.tier]||{}).name||s.tier)+(s.status!=='working'?' (revoked)':'')+'</option>';}).join('')+'</select><span class="pill '+(a.status==='working'?'pill--ok':'pill--bad')+'">'+(a.status==='working'?'Working':'Revoked')+'</span></div>'+
  '<div class="permchips">'+RB.PERMS.map(function(p){var ok=RB.can(p[0]);return '<span class="pill '+(ok?'pill--ok':'pill--bad')+'">'+(ok?'✓ ':'✕ ')+p[1]+'</span>';}).join('')+'</div></div>';
 h+='<div class="secgrid"><div class="seccard"><div class="card__h" style="display:flex;justify-content:space-between;align-items:center"><div><h2>Layer 1 · Staff PIN</h2><p class="cs">4-digit code for the POS and locked screens.</p></div><span class="pill pill--p">Layer 1</span></div>'+
  '<div class="row" style="gap:10px;align-items:flex-end"><label class="lbl" style="flex:1">Staff PIN<input id="tm-pin" inputmode="numeric" maxlength="4" value="'+e(t.pin)+'"></label><button class="btn btn--p" id="tm-pinsave">Save PIN</button></div>'+
  '<div class="secrow"><div><div class="rn">Require PIN when the backend opens</div><div class="rs">Ask for the staff PIN on open</div></div><label class="switch"><input type="checkbox" id="tm-lock"'+(t.requireLock?' checked':'')+'><i></i></label></div></div>';
 h+='<div class="seccard"><div style="display:flex;justify-content:space-between;align-items:center"><div><h2>Layer 3 · Store WiFi IP whitelist</h2><p class="cs">Only allow access from the restaurant network.</p></div><span class="pill pill--p">Layer 3</span></div>'+
  '<div class="row" style="gap:10px;align-items:flex-end"><label class="lbl" style="flex:1">Store WiFi IP<input id="tm-ip" value="'+e(t.storeIp)+'" placeholder="e.g. 76.174.128.44"></label><button class="btn" id="tm-ipsave">Save IP</button></div>'+
  '<div class="secrow"><div><div class="rn">Enforce Store WiFi lock</div><div class="rs">Block devices outside the store network</div></div><label class="switch"><input type="checkbox" id="tm-wifi"'+(t.wifiEnforce?' checked':'')+'><i></i></label></div>'+
  '<button class="btn btn--sm" id="tm-preview">Preview outside-network block screen</button><div id="tm-block" hidden class="blockprev" style="margin-top:12px"><div style="font-size:28px">📵</div><h3>Outside store network — access locked</h3><p class="muted">Devices on cellular or another WiFi see this screen when the Store WiFi lock is on.</p><div class="muted mono">Store WiFi IP: '+e(t.storeIp||'Not set')+' · Network: Blocked</div></div></div></div>';
 h+='<div class="seccard"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div><h2>Layer 2 · Employee tiers & permissions</h2><p class="cs">Choose what each tier can do. Flip a team member to Revoked for instant lockout.</p></div><span class="pill pill--p">Layer 2</span></div>'+
  '<div class="tw" style="overflow-x:auto"><table class="tiertable"><thead><tr><th>Tier</th>'+RB.PERMS.map(function(p){return '<th>'+p[1]+'</th>';}).join('')+'</tr></thead><tbody>'+tierKeys.map(function(k){var tr=t.tiers[k];return '<tr><td><b>'+e(tr.name)+'</b></td>'+RB.PERMS.map(function(p){var on=k==='owner'||!!tr.perms[p[0]];return '<td><label class="switch"><input type="checkbox" data-tier="'+k+'" data-perm="'+p[0]+'"'+(on?' checked':'')+(k==='owner'?' disabled':'')+'><i></i></label></td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>';
 h+='<h3 style="margin:18px 0 10px">Team members</h3><div id="tm-staff">'+t.staff.map(function(s){return '<div class="staffrow"><div class="av">'+e(s.name.slice(0,1))+'</div><div class="grow"><div class="nm">'+e(s.name)+'</div><div class="rl">'+e((t.tiers[s.tier]||{}).name||s.tier)+'</div></div>'+
  '<select class="sel" data-stier="'+s.id+'"'+(s.id==='owner'?' disabled':'')+'>'+tierKeys.map(function(k){return '<option value="'+k+'"'+(k===s.tier?' selected':'')+'>'+e(t.tiers[k].name)+'</option>';}).join('')+'</select>'+
  '<button class="btn btn--sm '+(s.status==='working'?'':'btn--danger')+'" data-stoggle="'+s.id+'"'+(s.id==='owner'?' disabled':'')+'>'+(s.status==='working'?'Working':'Revoked')+'</button>'+(s.id==='owner'||['mgr','lead','cash'].indexOf(s.id)>=0?'':'<button class="btn btn--sm btn--link" data-sdel="'+s.id+'">Remove</button>')+'</div>';}).join('')+'</div>'+
  '<div class="row" style="gap:10px;flex-wrap:wrap;margin-top:10px"><input class="sel" id="tm-newname" placeholder="Team member name"><select class="sel" id="tm-newtier">'+tierKeys.map(function(k){return '<option value="'+k+'">'+e(t.tiers[k].name)+'</option>';}).join('')+'</select><button class="btn btn--p" id="tm-add">+ Add team member</button></div></div>';
 v.innerHTML=h;
 function refresh(){RB.custom.team(v);RB.renderActor();}
 $('#tm-actor').onchange=function(){t.actor=this.value;RB.saveTeam(t);refresh();};
 $('#tm-pinsave').onclick=function(){var p=$('#tm-pin').value.replace(/\D/g,'');if(p.length!==4){RB.toast('PIN must be 4 digits');return;}t.pin=p;RB.saveTeam(t);RB.toast('PIN saved');};
 $('#tm-lock').onchange=function(){t.requireLock=this.checked;RB.saveTeam(t);RB.toast(this.checked?'PIN required on open':'Opens without PIN');refresh();};
 $('#tm-ipsave').onclick=function(){t.storeIp=$('#tm-ip').value.trim();RB.saveTeam(t);RB.toast('Store IP saved');};
 $('#tm-wifi').onchange=function(){t.wifiEnforce=this.checked;RB.saveTeam(t);};
 $('#tm-preview').onclick=function(){var b=$('#tm-block');b.hidden=!b.hidden;};
 $$('[data-tier]',v).forEach(function(c){c.onchange=function(){t.tiers[c.getAttribute('data-tier')].perms[c.getAttribute('data-perm')]=c.checked?1:0;RB.saveTeam(t);RB.toast('Tier permissions updated');refresh();};});
 $$('[data-stier]',v).forEach(function(s){s.onchange=function(){t.staff.forEach(function(x){if(x.id===s.getAttribute('data-stier'))x.tier=s.value;});RB.saveTeam(t);refresh();};});
 $$('[data-stoggle]',v).forEach(function(b){b.onclick=function(){t.staff.forEach(function(x){if(x.id===b.getAttribute('data-stoggle'))x.status=x.status==='working'?'revoked':'working';});RB.saveTeam(t);refresh();};});
 $$('[data-sdel]',v).forEach(function(b){b.onclick=function(){t.staff=t.staff.filter(function(x){return x.id!==b.getAttribute('data-sdel');});if(t.actor===b.getAttribute('data-sdel'))t.actor='owner';RB.saveTeam(t);refresh();};});
 $('#tm-add').onclick=function(){var n=$('#tm-newname').value.trim();if(!n){RB.toast('Enter a name');return;}t.staff.push({id:'s'+Date.now().toString(36),name:n,tier:$('#tm-newtier').value,status:'working'});RB.saveTeam(t);refresh();};
};

/* ================= Secure POS (setup) ================= */
function liveMenu(){try{var o=JSON.parse(localStorage.getItem('phoDemo:'+RB.slug)||'{}')||{};if(o.menu)return o.menu;}catch(e){}return (window.PHO_SITE.data.menu||[]);}
RB.liveMenu=liveMenu;
RB.custom.pos=function(v){
 var t=RB.team(), St=RB.St; St.load();
 var today=St.dkey(new Date());
 var pos=St.S.orders.filter(function(o){return o.src==='pos'&&St.dkey(new Date(o.placed))===today;});
 var rev=pos.reduce(function(s,o){return s+o.sub;},0);
 var menu=liveMenu(), count=0; menu.forEach(function(c){count+=c.items.length;});
 var posUrl='pos/?site='+encodeURIComponent(RB.slug);
 var h='<div class="poshero card"><div><h2>Tablet POS</h2><p class="muted">Ring up counter, dine-in and to-go orders. Each order lands in the live Orders queue, counts toward revenue and draws down inventory.</p>'+
  '<div class="row" style="gap:10px;flex-wrap:wrap;margin-top:12px"><a class="btn btn--p" id="posLaunch" href="'+posUrl+'" target="_blank" rel="noopener">Launch Tablet POS ↗</a><a class="btn" href="#orders">Open Orders queue</a></div></div>'+
  '<div class="poslock"><div class="rn">POS lock</div><div class="rs">'+(t.pos.lock?'Staff enter the PIN to unlock the tablet':'Unlocked · opens straight to the register')+'</div><label class="switch"><input type="checkbox" id="posLock"'+(t.pos.lock?' checked':'')+'><i></i></label></div></div>';
 h+='<div class="kpisec"><div class="card kpi"><b>'+pos.length+'</b><span>POS orders today</span></div><div class="card kpi"><b>'+money(rev)+'</b><span>POS revenue today</span></div><div class="card kpi"><b>'+(pos.length?money(rev/pos.length):'$0.00')+'</b><span>Average POS ticket</span></div><div class="card kpi"><b>'+count+'</b><span>Items on the register</span></div></div>';
 h+='<div class="secgrid"><div class="seccard"><h2>Who can use the POS</h2><p class="cs">Access follows each team member’s tier and Working / Revoked status.</p>'+t.staff.map(function(s){var ok=RB.canStaff(s,'pos');return '<div class="staffrow"><div class="av">'+esc(s.name.slice(0,1))+'</div><div class="grow"><div class="nm">'+esc(s.name)+'</div><div class="rl">'+esc((t.tiers[s.tier]||{}).name||s.tier)+'</div></div><span class="pill '+(ok?'pill--ok':'pill--bad')+'">'+(ok?'Can use POS':'No POS access')+'</span></div>';}).join('')+'<a class="btn btn--sm" href="#team">Manage tiers</a></div>';
 h+='<div class="seccard"><h2>Register settings</h2><p class="cs">Sales tax and tip choices shown on the tablet.</p><div class="form2"><label>Sales tax (%)<input id="posTax" type="number" step="0.1" min="0" max="20" value="'+esc(t.pos.tax)+'"></label><label>Tip options (%)<input id="posTips" value="'+esc((t.pos.tips||[]).join(', '))+'"></label></div><div class="secrow"><div><div class="rn">Auto-accept orders</div><div class="rs">POS orders start in Preparing</div></div><label class="switch"><input type="checkbox" id="posAuto"'+(St.S.settings.autoAccept!==false?' checked':'')+'><i></i></label></div><button class="btn btn--p" id="posSave">Save register settings</button></div></div>';
 h+='<div class="card"><div class="card__h"><h2>Items & pricing</h2><span class="muted">Changes sync to the website and the tablet</span></div><div class="segplats" id="posCats">'+menu.map(function(c,i){return '<button type="button" class="btn btn--sm'+(i===(RB.posCat||0)?' btn--p':'')+'" data-pc="'+i+'">'+esc(c.name)+'</button>';}).join('')+'</div>'+
  '<div class="tw" style="overflow-x:auto"><table class="postable"><thead><tr><th></th><th>Item</th><th>Price</th><th>Food cost</th><th>Margin</th><th>Available</th></tr></thead><tbody>';
 var ci=RB.posCat||0; if(ci>=menu.length)ci=0;
 (menu[ci]?menu[ci].items:[]).forEach(function(it,ii){
  var sd=RB.SD.items.filter(function(x){return x.menuRef&&x.menuRef.c===ci&&x.menuRef.i===ii;})[0];
  var p=RB.price(it.p), cost=sd?St.recipeCost(sd):0, mg=p?Math.round((p-cost)/p*100):0;
  var im=it.photo||(it.img?'img/d/'+it.img+'-s.webp':'');
  h+='<tr><td>'+(im?'<img class="pthumb" src="'+esc(RB.img(im))+'" alt="" loading="lazy">':'')+'</td><td><b>'+esc(it.n)+'</b>'+(it.vi?'<div class="muted">'+esc(it.vi)+'</div>':'')+'</td><td><input class="pin-price" data-pi="'+ii+'" value="'+esc(it.p||'')+'" aria-label="Price for '+esc(it.n)+'"></td><td>'+money(cost)+'</td><td><span class="pill '+(mg>=65?'pill--ok':mg>=50?'pill--p':'pill--bad')+'">'+mg+'%</span></td><td><label class="switch"><input type="checkbox" data-pav="'+ii+'"'+(it.soldout?'':' checked')+'><i></i></label></td></tr>';
 });
 h+='</tbody></table></div></div>';
 h+='<div class="card" style="margin-top:16px"><div class="card__h"><h2>Recent POS orders</h2><a class="btn btn--sm" href="#kitchen">Kitchen board</a></div>'+(pos.length?'<table><thead><tr><th>#</th><th>Type</th><th>Items</th><th>Payment</th><th>Total</th><th>Status</th></tr></thead><tbody>'+pos.slice().reverse().map(function(o){return '<tr><td><b>'+o.no+'</b></td><td>'+esc(o.type||'')+(o.staff?' · '+esc(o.staff):'')+'</td><td>'+o.lines.map(function(l){var x=St.BY[l.id];return l.qty+'× '+esc(x?x.en:'Item');}).join(', ')+'</td><td>'+esc(o.pay||'')+'</td><td>'+money(o.total)+'</td><td>'+esc(o.status)+'</td></tr>';}).join('')+'</tbody></table>':'<p class="muted">No POS orders yet today. Launch the Tablet POS to ring one in.</p>')+'</div>';
 v.innerHTML=h;
 $('#posLock').onchange=function(){t.pos.lock=this.checked;RB.saveTeam(t);RB.toast(this.checked?'POS lock on':'POS unlocked');RB.custom.pos(v);};
 $('#posSave').onclick=function(){t.pos.tax=parseFloat($('#posTax').value)||0;t.pos.tips=$('#posTips').value.split(',').map(function(x){return parseFloat(x);}).filter(function(x){return x>0;});RB.saveTeam(t);St.load();St.S.settings.autoAccept=$('#posAuto').checked;St.save();RB.toast('Register settings saved');};
 $$('[data-pc]',v).forEach(function(b){b.onclick=function(){RB.posCat=+b.getAttribute('data-pc');RB.custom.pos(v);};});
 function saveMenu(menu){var o={};try{o=JSON.parse(localStorage.getItem('phoDemo:'+RB.slug)||'{}')||{};}catch(e){}o.menu=menu;localStorage.setItem('phoDemo:'+RB.slug,JSON.stringify(o));}
 $$('[data-pi]',v).forEach(function(inp){inp.onchange=function(){if(!RB.can('prices')){RB.toast('Your tier cannot edit prices');RB.custom.pos(v);return;}var m=liveMenu();m[ci].items[+inp.getAttribute('data-pi')].p=inp.value.trim();saveMenu(m);RB.toast('Price saved · live on your site and POS');RB.custom.pos(v);};});
 $$('[data-pav]',v).forEach(function(c){c.onchange=function(){if(!RB.can('menu')){RB.toast('Your tier cannot update the menu');RB.custom.pos(v);return;}var m=liveMenu();m[ci].items[+c.getAttribute('data-pav')].soldout=!c.checked;saveMenu(m);RB.toast(c.checked?'Item available':'Item marked sold out');};});
};
})();
