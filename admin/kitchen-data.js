/* Restaurant backend · site data builder.
   Builds window.SD (menu items with recipe costing, ingredients, suppliers, batches, restaurant info)
   from the selected site's own data.json, so every restaurant gets its own kitchen data.
   Site-specific overrides can live in ../<site>/backend.json (optional). */
(function(){
'use strict';
var SITES=['pho-house','pho-south-bay','pho-daisy','pho-hue-oi','pho-so-1','pho-daily'];
var qs=new URLSearchParams(location.search);var SLUG=qs.get('site');
if(SITES.indexOf(SLUG)<0){try{SLUG=localStorage.getItem('phoDemo:lastSite');}catch(e){}if(SITES.indexOf(SLUG)<0)SLUG='pho-house';}
function sync(url){try{var x=new XMLHttpRequest();x.open('GET',url,false);x.send(null);if(x.status>=200&&x.status<300||x.status===0)return JSON.parse(x.responseText);}catch(e){}return null;}
var BASE=(location.pathname.indexOf('/admin/pos')>=0?'../../':'../')+SLUG+'/';
var D=sync(BASE+'data.json')||{settings:{name:SLUG},menu:[],hours:[]};
var KB=sync((location.pathname.indexOf('/admin/pos')>=0?'../':'')+'kitchen-base.json')||{ing:{},batches:{}};
var OVR=(window.PHO_BACKEND||{});
try{var lo=JSON.parse(localStorage.getItem('phoDemo:'+SLUG)||'{}')||{};if(lo.menu)D.menu=lo.menu;if(lo.settings)D.settings=Object.assign({},D.settings,lo.settings);if(lo.hours)D.hours=lo.hours;}catch(e){}

var SUPPLIERS={
  house:['House kitchen','Broths, egg rolls & house-prepped items','Daily prep','Made in-house'],
  meat:['Meat & poultry supplier','Beef, pork & poultry','Mon–Sat, early morning','Order by 3 PM for next-day'],
  sea:['Seafood supplier','Shrimp, squid, fish & seafood','Tue / Thu / Sat','2-day lead time'],
  produce:['Produce & herbs supplier','Herbs, sprouts, limes & vegetables','Daily, 7 AM','Order by 8 PM for next-day'],
  dry:['Noodles & pantry supplier','Noodles, rice, sauces & pantry','Mon / Thu','2-day lead time'],
  bakery:['Bakery supplier','French rolls & bread','Daily, 6 AM','Same-day by 10 AM'],
  drinks:['Beverage supplier','Sodas, juices & bottled drinks','Wednesday','Weekly']
};
if(OVR.suppliers)Object.keys(OVR.suppliers).forEach(function(k){SUPPLIERS[k]=OVR.suppliers[k];});

function price(p){var m=String(p||'').match(/\d+(?:\.\d+)?/);return m?parseFloat(m[0]):null;}
function slug(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);}
function has(t,arr){for(var i=0;i<arr.length;i++){if(t.indexOf(arr[i])>=0)return true;}return false;}

var DRINKCAT=/drink|beverage|tea|uống|thức uống/i, DESSERT=/dessert|sweet|chè|tráng miệng/i, SIDE=/side|extra|thêm/i;
function recipe(name,vi,catName,catId){
  var t=(name+' '+(vi||'')).toLowerCase(), c=(catName+' '+(catId||'')).toLowerCase(), r={};
  function add(k,q){r[k]=(r[k]||0)+q;}
  var drink=DRINKCAT.test(c)||has(t,['smoothie','sinh tố','coffee','cà-phê','cà phê','soda','tea','trà','lemonade','juice','coca','coke','sprite','pepsi','fanta','water bottle','nước dừa','coconut water','latte']);
  if(drink&&!/noodle|phở|pho /.test(t)){
    if(has(t,['coffee','cà-phê','cà phê','cafe','latte'])){add('coffee',.045);if(has(t,['condensed','sữa','sua']))add('condensed',.1);return r;}
    if(has(t,['thai tea','trà thái','milk tea'])){add('thai_tea',.03);add('condensed',.08);return r;}
    if(has(t,['smoothie','sinh tố','ice-blended','shake'])){add(has(t,['avocado','bơ'])?'avocado':has(t,['strawberr'])?'strawberry':'mango',.4);add('condensed',.06);return r;}
    if(has(t,['coconut','dừa'])){add('coconut',1);return r;}
    if(has(t,['lemonade','chanh','lemon'])){add('lemon',2);if(/soda/.test(t))add('soda',1);return r;}
    if(has(t,['juice','cam vắt','orange juice'])){add('lemon',1);return r;}
    if(has(t,['tea','trà'])){add('jasmine_tea',.015);return r;}
    if(has(t,['soy','đậu nành'])){add('soy_milk',.4);return r;}
    add('soda',1);return r;
  }
  if(DESSERT.test(c)||has(t,['chè','sorbet','dessert'])){ if(has(t,['đậu','bean'])){add('red_beans',.15);} else add('fruit_mix',.3); add('coconut_milk',.18); return r; }
  var pho=/(^|\s)(phở|pho)(\s|$)/.test(t)||/phở/.test(c)&&!/bún bò huế|spicy/.test(t);
  var bbh=has(t,['bún bò huế','bun bo hue','spicy beef']);
  var bun=/^(bún|bun)\b/.test(t.trim())||/vermicelli/.test(t)||(/bún|vermicelli/.test(c)&&!/phở|pho/.test(t));
  var rice=/\bcơm\b|\brice\b/.test(t)||/^rice|cơm/.test(c);
  var friedrice=/fried rice|cơm chiên|cơm chiên/.test(t);
  var noodleSoup=/noodle|mì|hủ tiếu|hu tieu|bánh canh|miến/.test(t)&&/soup/.test(t+c);
  var stirfry=/stir|xào|chow|pad thai|pad siew|garlic butter noodle|shaken|lúc lắc|luc lac|wok/.test(t);
  var roll=/spring roll|gỏi cuốn|goi cuon|cuốn/.test(t);
  var eggroll=/egg roll|chả giò|cha gio/.test(t);
  var banhmi=/bánh mì|banh mi|sandwich/.test(t);
  var chao=/cháo|porridge/.test(t);
  var garnishPho=function(){add('basil',.03);add('sprouts',.08);add('lime',.5);add('jalapeno',.01);add('cilantro',.02);add('onion',.03);add('green_onion',.02);};
  if(bbh){add('broth_beef',.85);add('bbh_noodle',.4);add('lemongrass',.02);garnishPho();add('stew_beef',.15);add('pork_shoulder',.1);}
  else if(pho){var chicken=/gà|chicken/.test(t)&&!/beef broth/.test(t);add(chicken?'broth_chicken':'broth_beef',.8);add('rice_noodle',.4);garnishPho();}
  else if(chao){add('rice',.15);add('broth_chicken',.6);add('ginger',.02);add('green_onion',.04);}
  else if(bun){add('vermicelli',.3);add('lettuce',.08);add('cucumber',.05);add('sprouts',.06);add('mint',.03);add('peanuts',.02);add('fish_sauce',.6);if(/chả giò|egg roll/.test(t))add('egg_roll',2);}
  else if(friedrice){add('rice',.45);add('eggs',1);add('mixed_veg',.12);add('green_onion',.02);}
  else if(noodleSoup||/bánh canh/.test(t)){add(/bánh canh/.test(t)?'udon':'egg_noodle',.4);add('broth_pork',.75);add('green_onion',.02);add('cilantro',.02);}
  else if(banhmi){add('baguette',1);add('pickled',.05);add('cucumber',.04);add('cilantro',.02);add('jalapeno',.01);}
  else if(roll){add('rice_paper',3);add('vermicelli',.15);add('lettuce',.05);add('mint',.02);add('peanut_sauce',1.2);}
  else if(eggroll&&!rice){add('egg_roll',5);}
  else if(stirfry){ if(/rice noodle|hủ tiếu/.test(t))add('rice_noodle',.4); else if(/chow fun|bánh phở/.test(t))add('rice_noodle',.45); else add('egg_noodle',.4); add('mixed_veg',.2);add('onion',.04); if(/fries|khoai/.test(t)){delete r.egg_noodle;delete r.mixed_veg;} if(/macaroni|nui/.test(t)){delete r.egg_noodle;} }
  else if(rice){add('rice',.4);add('lettuce',.04);add('tomato',.05);add('cucumber',.04);add('pickled',.04);add('fish_sauce',.6);if(/chả giò|egg roll/.test(t))add('egg_roll',2);}
  else if(/fries/.test(t)){ return r; }
  else if(/tempura/.test(t)){ add('mixed_veg',.05); }
  else if(/wonton/.test(t)){ add('wonton',6); }
  else if(/salad|gỏi/.test(t)){ add('lettuce',.15);add('mixed_veg',.1); }
  // proteins
  var P=[[/oxtail|đuôi bò|duoi bo/,'oxtail',.45],[/short[- ]?rib|sườn bò|suon bo/,'short_rib',.45],[/ribeye|rib eye/,'lean_steak',.3],[/filet|fillet|mignon|lúc lắc|luc lac/,'filet',.3],
    [/meatball|bò viên|bo vien/,'beef_meatballs',.25],[/tri[pe]+\b|sách|sach/,'tripe',.15],[/tendon|gân|gan\b/,'tendon',.12],[/brisket|nạm|nam\b|chín|chin\b/,'brisket',.25],[/rare steak|tái|pho tai|\btai\b|steak/,'lean_steak',.25],
    [/stew|bò kho|bo kho/,'stew_beef',.35],[/bbq pork|xá xíu|char siu/,'bbq_pork',.2],[/pork chop|sườn nướng|sườn ram|sườn|suon/,'pork_chop',.45],[/grilled pork|thịt nướng|thit nuong|heo nướng|pork/,'pork_shoulder',.25],
    [/chicken|gà|ga\b/,'chicken',.3],[/shrimp|tôm|tom\b/,'shrimp',.2],[/squid|mực/,'squid',.12],[/seafood|đồ biển|hải sản/,'shrimp',.12],[/tofu|đậu hũ|chay|veggie|vegetarian/,'tofu',.3],
    [/giò heo|ham hock/,'ham_hock',.4],[/nem nướng/,'nem_nuong',.2],[/chạo tôm|sugar ?cane/,'sugarcane_shrimp',3],[/bì\b/,'pork_skin',.05],[/chả\b/,'meatloaf',2],[/duck|vịt/,'chicken',.35]];
  var any=false;
  P.forEach(function(p){ if(p[0].test(t)&&!r[p[1]]){ if(p[1]==='pork_chop'&&/sườn bò|short/.test(t))return; add(p[1],p[2]); any=true; } });
  if(/seafood|đồ biển/.test(t))add('squid',.1);
  if(/đặc biệt|dac biet|signature|combination|combo|thập cẩm|house special/.test(t)&&pho&&!bbh){['lean_steak','brisket','beef_meatballs','tendon','tripe'].forEach(function(k,i){if(!any||i<3)add(k,[.15,.12,.1,.06,.06][i]);});}
  if(/fried egg|trứng chiên|egg/.test(t)&&!drink)add('eggs',1);
  if(/broccoli|bông cải/.test(t))add('mixed_veg',.2);
  if(SIDE.test(c)&&!Object.keys(r).length){add('fish_sauce',.2);}
  if(!Object.keys(r).length){add('mixed_veg',.1);}
  return r;
}
var POP={'pho':3.2,'pho-noodle-soup':3};
var items=[], cats=[];
(D.menu||[]).forEach(function(c,ci){
  var key=c.id||slug(c.name)||('c'+ci);
  cats.push({key:key,vi:c.vi||'',en:c.name,desc:''});
  (c.items||[]).forEach(function(it,ii){
    var pr=price(it.p);
    var imgSrc=it.photo||(it.img?'img/d/'+it.img+'-s.webp':'');
    var big=it.photo||(it.img?'img/d/'+it.img+'-l.webp':'');
    items.push({id:key+'-'+(it.code?slug(it.code)+'-':'')+slug(it.n)+'-'+ii,num:it.code||'',en:it.n,vi:it.vi||'',desc:it.d||'',cat:key,
      price:pr,priceLabel:it.p||'',img:imgSrc,imgL:big,g:[],r:recipe(it.n,it.vi,c.name,c.id),w:(POP[key]||(/phở|pho/i.test(c.name)?3:1.2))*(ii<3?1.4:1),menuRef:{c:ci,i:ii}});
  });
});
var hours=(D.hours||[]).map(function(h){if(!h)return null;function f(m){m=m%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}return [f(h[0]),f(h[1])];});
var st=D.settings||{};
window.PHO_SITE={slug:SLUG,base:BASE,data:D,overrides:OVR,sites:SITES};
window.SD={
  restaurant:{name:st.name||D.name||SLUG,phone:st.phone||'',street:st.street||'',city:st.city||'',state:'CA',zip:st.zip||'',address:st.address||'',email:st.email||'',hours:hours,logo:D.logo?BASE+D.logo:'',theme:D.theme||{}},
  cats:cats,items:items,ing:KB.ing,batches:KB.batches,suppliers:SUPPLIERS
};
})();
