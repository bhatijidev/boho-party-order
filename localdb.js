/* Boho Farms Party Order — web version.
   All data lives in this browser's localStorage (no server, no database).
   Each device/browser keeps its own copy; dummy data loads on first open. */
(function(){
'use strict';
var KEY='boho_party_db_v1';
function hash(s){var h1=0xdeadbeef,h2=0x41c6ce57;for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);
 h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}
 h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
 h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
 return (h2>>>0).toString(16).padStart(8,'0')+(h1>>>0).toString(16).padStart(8,'0');}
function pinHash(p){return 'h$'+hash('boho-pin-salt$'+p);}
var DB=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB));}catch(e){}}
function load(){try{DB=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){DB=null;}
 if(!DB||!DB.parties){DB=fresh();seed(true);save();}}
function fresh(){return {seq:{party:0,dept:0,menu:0,order:0,item:0,pay:0,audit:0},
 parties:[],departments:[],menu:[],orders:[],order_items:[],payments:[],audit_log:[],
 settings:{admin_pin:pinHash('2468'),manager_pin:pinHash('1357'),manager_pin_reveal:'1357'},
 sessions:{},login_fails:{count:0,until:0}};}
function nid(k){return ++DB.seq[k];}
function audit(pid,oid,actor,action,details,amount,reason){
 var last=DB.audit_log[DB.audit_log.length-1],prev=last?last.hash:'GENESIS';
 var created=Date.now();
 var h=hash([prev,pid,oid,actor,action,details||'',amount||0,reason||'',created].join('|'));
 DB.audit_log.push({id:nid('audit'),party_id:pid,order_id:oid,actor:actor,action:action,
  details:details||'',amount:amount||0,reason:reason||'',created:created,prev_hash:prev,hash:h});}
function seed(force){
 if(force){DB.parties=[];DB.departments=[];DB.menu=[];DB.orders=[];DB.order_items=[];DB.payments=[];
  audit(0,0,'ADMIN','DUMMY_LOAD','Demo data loaded (web / localStorage)',0,'');}
 var now=Date.now();
 var parties=[['BOHO26','Boho Sundowner','boho','',1,1],['NEON26','Neon DJ Night','neon','',1,1],
  ['ROYAL26','Royal Wedding Reception','royal','',0,0],['BEACH26','Beach Resort Sunset Party','beach','',1,1]];
 var menus=[
  [['Poolside Bar','Beer 330ml',249,'Chilled lager, poolside'],['Poolside Bar','Sundowner Spritz',399,'House sunset special'],['Poolside Bar','Virgin Mint Cooler',199,'Fresh mint & lime'],['Kitchen','Paneer Tikka',299,'Smoky starter'],['Kitchen','Chicken Wings',349,'Spicy glaze'],['Kitchen','Veg Biryani',249,'Dum style'],['Sundowner Counter','Mint Hookah',599,'Fresh mint'],['Sundowner Counter','Masala Corn',149,'Lemon chilli']],
  [['DJ Bar','Neon Cocktail',449,'Signature DJ night drink'],['DJ Bar','Beer 330ml',299,'Chilled lager'],['DJ Bar','Energy Mocktail',249,'Zero proof, full energy'],['Kitchen','Peri Peri Fries',199,'Spicy dust'],['Kitchen','Paneer Tikka',349,'Smoky starter'],['Kitchen','Chicken Wings',399,'Glazed wings']],
  [['Live Counter','Chaat Platter',199,'Tangy mix'],['Live Counter','Pasta Live',299,'White sauce'],['Mocktail','Virgin Mojito',149,'Mint lime'],['Mocktail','Blue Lagoon',179,'Cool blue'],['Mithaas','Gulab Jamun',129,'Warm'],['Mithaas','Kulfi Falooda',199,'Royal']],
  [['Beach Bar','Beer Bucket',899,'4 chilled beers'],['Beach Bar','Coconut Cooler',199,'Fresh coconut'],['Grill','Fish Fry',449,'Coastal masala'],['Grill','Corn Chaat',149,'Lemon chilli'],['Grill','Prawns Starter',549,'Butter garlic']]];
 var names=['Rahul','Priya','Amit','Sneha','Vikram','Kavita','Arjun','Meera'];
 var seedN=42;function rnd(n){seedN=(Math.imul(seedN,1103515245)+12345)>>>0;return seedN%n;}
 parties.forEach(function(p,pi){
  var pid=nid('party');
  DB.parties.push({id:pid,code:p[0],name:p[1],theme:p[2],banner:p[3],pay_first:p[4],self_service:p[5],status:'OPEN',created:now});
  var depts={},menuIds=[];
  menus[pi].forEach(function(m){
   if(!depts[m[0]]){var did=nid('dept');depts[m[0]]=did;DB.departments.push({id:did,party_id:pid,name:m[0]});}
   var mid=nid('menu');menuIds.push(mid);
   DB.menu.push({id:mid,party_id:pid,dept_id:depts[m[0]],name:m[1],price:m[2],descr:m[3],available:1});});
  var orders=pi===0?8:5;
  for(var oi=0;oi<orders;oi++){
   var pickId=menuIds[rnd(menuIds.length)];
   var item=DB.menu.filter(function(x){return x.id===pickId;})[0];
   var dept=DB.departments.filter(function(x){return x.id===item.dept_id;})[0];
   var qty=1+rnd(3),total=item.price*qty;
   var paySt=oi%4===3?'PENDING':'PAID';
   var st=oi%4===0?'READY':oi%4===1?'PREPARING':oi%4===2?'DONE':'NEW';
   var oid=nid('order');
   DB.orders.push({id:oid,party_id:pid,token:oi+1,name:names[(oi+pi)%names.length],
    phone:'98'+(10000000+rnd(89999999)),table_no:'T'+(1+rnd(12)),total:total,
    pay_method:oi%2===0?'UPI':'CASH',pay_status:paySt,status:st,
    created:now-(orders-oi)*600000,client_key:'',pay_claim:0,pay_claim_method:'',pay_claim_at:0});
   DB.order_items.push({id:nid('item'),order_id:oid,menu_id:item.id,name:item.name,price:item.price,
    qty:qty,dept_id:dept.id,dept_name:dept.name,status:st});
   if(paySt==='PAID')DB.payments.push({id:nid('pay'),order_id:oid,party_id:pid,amount:total,
    method:oi%2===0?'UPI':'CASH',type:'PAY',reason:'',created:now-(orders-oi)*600000,actor:'MANAGER'});
  }});
 var o=DB.orders.filter(function(x){return x.pay_status==='PAID';})[0];
 if(o){DB.payments.push({id:nid('pay'),order_id:o.id,party_id:o.party_id,amount:100,method:'UPI',
   type:'REFUND',reason:'Item unavailable - partial refund',created:now,actor:'MANAGER'});
  audit(o.party_id,o.id,'MANAGER','REFUND','Token '+o.token+' '+o.name,100,'Item unavailable - partial refund');}
}
function ok(x){var r={ok:true};for(var k in x)r[k]=x[k];return r;}
function err(m){return {ok:false,error:m};}
function roleOf(tok){var s=tok&&DB.sessions[hash(tok)];if(!s)return null;
 if(s.expires<Date.now()){delete DB.sessions[hash(tok)];save();return null;}return s.role;}
function itemsOf(oid){return DB.order_items.filter(function(i){return i.order_id===oid;});}
function paysOf(oid){return DB.payments.filter(function(p){return p.order_id===oid;});}
function netPaid(oid){return paysOf(oid).reduce(function(s,p){return s+(p.type==='PAY'?p.amount:-p.amount);},0);}
function label(o){return 'Token '+o.token+' '+o.name+(o.table_no?' Table '+o.table_no:'');}
function syncStatus(oid){var items=itemsOf(oid);if(!items.length)return;
 var allDone=items.every(function(i){return i.status==='DONE';});
 var allReady=items.every(function(i){return i.status==='READY'||i.status==='DONE';});
 var anyPrep=items.some(function(i){return i.status==='PREPARING';});
 var o=DB.orders.filter(function(x){return x.id===oid;})[0];
 if(o&&o.status!=='CANCELLED')o.status=allDone?'DONE':allReady?'READY':anyPrep?'PREPARING':'NEW';}
function report(pid){
 var pays=DB.payments.filter(function(p){return p.party_id===pid;});
 var collected=pays.filter(function(p){return p.type==='PAY';}).reduce(function(s,p){return s+p.amount;},0);
 var refunded=pays.filter(function(p){return p.type==='REFUND';}).reduce(function(s,p){return s+p.amount;},0);
 var byM={},byD={};
 pays.forEach(function(p){var k=p.method+'|'+p.type;byM[k]=byM[k]||{method:p.method,type:p.type,total:0,c:0};byM[k].total+=p.amount;byM[k].c++;});
 DB.order_items.forEach(function(i){var o=DB.orders.filter(function(x){return x.id===i.order_id;})[0];
  if(o&&o.party_id===pid&&o.status!=='CANCELLED'){byD[i.dept_name]=byD[i.dept_name]||{dept_name:i.dept_name,total:0,qty:0};
   byD[i.dept_name].total+=i.price*i.qty;byD[i.dept_name].qty+=i.qty;}});
 var os=DB.orders.filter(function(o){return o.party_id===pid;});
 return {collected:collected,refunded:refunded,net:collected-refunded,
  by_method:Object.values(byM),by_dept:Object.values(byD),
  orders_count:os.length,
  pending_count:os.filter(function(o){return o.pay_status==='PENDING';}).length,
  pending_amount:os.filter(function(o){return o.pay_status==='PENDING'&&o.status!=='CANCELLED';})
    .reduce(function(s,o){return s+o.total;},0),
  cancelled_count:os.filter(function(o){return o.status==='CANCELLED';}).length,
  refunded_count:os.filter(function(o){return o.pay_status==='REFUNDED';}).length};}
function persons(pid){
 var map={};
 DB.orders.filter(function(o){return o.party_id===pid;}).slice().reverse().forEach(function(o){
  var key=o.name.trim().toLowerCase()+'|'+(o.phone||'').trim();
  var per=map[key]=map[key]||{name:o.name,phone:o.phone,tables:[],orders:[],
   ordered_total:0,paid:0,refunded:0,pending_amount:0};
  var oo=JSON.parse(JSON.stringify(o));oo.items=itemsOf(o.id);oo.payments=paysOf(o.id);
  var paid=0,ref=0;oo.payments.forEach(function(p){if(p.type==='REFUND')ref+=p.amount;else paid+=p.amount;});
  oo.paid_amount=paid;oo.refunded_amount=ref;oo.net_paid=paid-ref;
  if(o.status!=='CANCELLED')per.ordered_total+=o.total;
  per.paid+=paid;per.refunded+=ref;
  if(o.pay_status==='PENDING'&&o.status!=='CANCELLED')per.pending_amount+=o.total;
  if(o.table_no&&per.tables.indexOf(o.table_no)<0)per.tables.push(o.table_no);
  per.orders.push(oo);});
 return Object.values(map).map(function(per){per.net_paid=per.paid-per.refunded;
  per.orders_count=per.orders.length;return per;});}
function state(params){
 var role=roleOf(params.token||''),isAdmin=role==='ADMIN',isStaff=isAdmin||role==='MANAGER';
 var parties=DB.parties.slice().reverse().map(function(p){return {id:p.id,code:p.code,name:p.name,
  theme:p.theme,banner:p.banner,pay_first:p.pay_first,self_service:p.self_service,status:p.status};});
 var code=(params.code||'').trim().toUpperCase();
 var party=DB.parties.filter(function(p){return p.code===code;})[0]||DB.parties[DB.parties.length-1]||null;
 var out={ok:true,parties:parties,is_admin:isAdmin,is_staff:isStaff};
 if(!party){out.party=null;return out;}
 out.party=JSON.parse(JSON.stringify(party));
 out.departments=DB.departments.filter(function(d){return d.party_id===party.id;});
 out.menu=DB.menu.filter(function(m){return m.party_id===party.id;});
 out.display_orders=DB.orders.filter(function(o){return o.party_id===party.id&&o.status!=='CANCELLED';})
  .slice().reverse().slice(0,60).map(function(o){return {token:o.token,table_no:o.table_no,
   status:o.status,pay_status:o.pay_status,first_name:(o.name||'').split(' ')[0]};});
 if(isStaff){
  out.orders=DB.orders.filter(function(o){return o.party_id===party.id;}).slice().reverse().slice(0,200)
   .map(function(o){var c=JSON.parse(JSON.stringify(o));c.items=itemsOf(o.id);return c;});
  out.payments=DB.payments.filter(function(p){return p.party_id===party.id;}).slice().reverse().slice(0,200);
  out.report=report(party.id);
  if(isAdmin){
   out.persons=persons(party.id);
   out.audit=DB.audit_log.filter(function(a){return a.party_id===party.id;}).slice().reverse().slice(0,300);
   out.refunds_cancels=DB.audit_log.filter(function(a){return a.party_id===party.id&&
     (a.action==='REFUND'||a.action==='CANCEL');}).slice().reverse().slice(0,100)
    .map(function(a){var o=DB.orders.filter(function(x){return x.id===a.order_id;})[0];
     var c=JSON.parse(JSON.stringify(a));c.token=o?o.token:null;c.guest=o?o.name:'';return c;});
   var prev='GENESIS',broken=0;
   for(var i=0;i<DB.audit_log.length;i++){var a=DB.audit_log[i];
    var want=hash([prev,a.party_id,a.order_id,a.actor,a.action,a.details,a.amount,a.reason,a.created].join('|'));
    if(want!==a.hash||prev!==a.prev_hash){broken=a.id;break;}prev=a.hash;}
   out.security={chain_ok:broken===0,chain_checked:DB.audit_log.length,chain_broken_id:broken,
    manager_pin:DB.settings.manager_pin_reveal||null,
    admin_pin_set_by_admin:!DB.settings.admin_pin_reveal,
    active_sessions:Object.keys(DB.sessions).length,
    security_events:DB.audit_log.filter(function(a){return a.party_id===0;}).slice().reverse().slice(0,50)};
  }}
 var mine=(params.mine||'').split(',').filter(Boolean).map(Number);
 out.my_orders=DB.orders.filter(function(o){return o.party_id===party.id&&mine.indexOf(o.id)>=0;})
  .map(function(o){var c=JSON.parse(JSON.stringify(o));c.items=itemsOf(o.id);return c;});
 return out;}
function placeOrder(b){
 var ck=(b.client_key||'').trim().slice(0,80);
 if(ck){var old=DB.orders.filter(function(o){return o.client_key===ck;})[0];
  if(old){var op=DB.parties.filter(function(p){return p.id===old.party_id;})[0];
   return ok({order_id:old.id,token:old.token,total:old.total,duplicate:true,
    pay_status:old.pay_status,status:old.status,pay_first:op?op.pay_first:1,
    self_service:op?op.self_service:1});}}
 var party=DB.parties.filter(function(p){return p.code===(b.code||'').trim().toUpperCase();})[0];
 if(!party)return err('Invalid party code');
 if(party.status!=='OPEN')return err('This party is closed, ordering is not possible');
 if(!b.items||!b.items.length)return err('Please choose something from the menu');
 var name=(b.name||'').trim();if(!name)return err('Please enter your name');
 var total=0,lines=[];
 b.items.forEach(function(it){var m=DB.menu.filter(function(x){return x.id===it.menu_id&&
   x.party_id===party.id&&x.available===1;})[0];if(!m)return;
  var qty=Math.max(1,Math.min(50,it.qty||1));total+=m.price*qty;lines.push({m:m,qty:qty});});
 if(!lines.length)return err('Items are not available');
 var token=DB.orders.filter(function(o){return o.party_id===party.id;})
  .reduce(function(s,o){return Math.max(s,o.token);},0)+1;
 var oid=nid('order');
 DB.orders.push({id:oid,party_id:party.id,token:token,name:name,phone:(b.phone||'').trim(),
  table_no:b.table_no||'',total:total,pay_method:b.pay_method||'UPI',pay_status:'PENDING',
  status:'NEW',created:Date.now(),client_key:ck,pay_claim:0,pay_claim_method:'',pay_claim_at:0});
 lines.forEach(function(l){var dept=DB.departments.filter(function(d){return d.id===l.m.dept_id;})[0];
  DB.order_items.push({id:nid('item'),order_id:oid,menu_id:l.m.id,name:l.m.name,price:l.m.price,
   qty:l.qty,dept_id:l.m.dept_id,dept_name:dept?dept.name:'',status:'NEW'});});
 audit(party.id,oid,'GUEST','ORDER','Token '+token+' '+name+
  (b.table_no?' Table '+b.table_no:'')+' '+(b.pay_method||'UPI'),total,'');
 save();
 return ok({order_id:oid,token:token,total:total,pay_first:party.pay_first,self_service:party.self_service});}
function weakPin(p){return /^(.)\1+$/.test(p)||'0123456789'.indexOf(p)>=0||'9876543210'.indexOf(p)>=0;}
function api(route,params,b){
 load();
 var role=roleOf(b.token||params.token||'');
 var isAdmin=role==='ADMIN',isStaff=isAdmin||role==='MANAGER';
 var actor=role||'GUEST';
 function findOrder(id){return DB.orders.filter(function(o){return o.id===Number(id);})[0];}
 switch(route){
 case '/api/state':return state(params);
 case '/api/order':return placeOrder(b);
 case '/api/pay-claim':{var o=findOrder(b.order_id);if(!o)return err('Order not found');
  if(o.client_key&&o.client_key!==(b.client_key||'').trim())return err('This order does not belong to this phone');
  if(o.pay_status==='PAID')return ok({already_paid:true});
  if(o.status==='CANCELLED')return err('This order is cancelled');
  var mth=b.method||o.pay_method||'UPI';
  if(!o.pay_claim){o.pay_claim=1;o.pay_claim_method=mth;o.pay_claim_at=Date.now();
   audit(o.party_id,o.id,'GUEST','PAY_CLAIM',label(o)+' guest says paid via '+mth+' — verify',o.total,'');save();}
  return ok({});}
 case '/api/login':{var f=DB.login_fails;
  if(f.until>Date.now())return err('Too many wrong attempts — '+Math.ceil((f.until-Date.now())/1000)+' seconds, then try again');
  var r=null;
  if(pinHash(b.pin||'')===DB.settings.admin_pin)r='ADMIN';
  else if(pinHash(b.pin||'')===DB.settings.manager_pin)r='MANAGER';
  if(!r){f.count++;if(f.count>=5){f.until=Date.now()+60000;f.count=0;}
   audit(0,0,'GUEST','LOGIN_FAIL','Wrong PIN attempt (web)',0,'');save();return err('Wrong PIN');}
  DB.login_fails={count:0,until:0};
  var tok='t'+Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);
  DB.sessions[hash(tok)]={role:r,expires:Date.now()+12*3600*1000};
  audit(0,0,r,'LOGIN',r+' login (web)',0,'');save();
  return ok({token:tok,role:r});}
 case '/api/logout':{if(b.token)delete DB.sessions[hash(b.token)];
  if(role)audit(0,0,role,'LOGOUT',role+' logout (web)',0,'');save();return ok({});}
 case '/api/admin/pin':{if(!isAdmin)return err('Only Admin can change PINs');
  var target=b.target,action=b.action||'set';
  if(target!=='manager'&&target!=='admin')return err('Invalid target');
  if(target==='admin'&&pinHash(b.current_pin||'')!==DB.settings.admin_pin)
   return err('Current Admin PIN is wrong');
  var newPin;
  if(action==='reset'){do{newPin=String(1000+Math.floor(Math.random()*9000));}while(weakPin(newPin));}
  else{newPin=(b.new_pin||'').trim();
   if(!/^\d{4,8}$/.test(newPin))return err('PIN must be 4 to 8 digits');
   if(weakPin(newPin))return err('This PIN is too weak (avoid 1234/1111 style PINs)');
   var other=target==='manager'?'admin_pin':'manager_pin';
   if(pinHash(newPin)===DB.settings[other])return err('Admin and Manager PINs cannot be the same');}
  DB.settings[target+'_pin']=pinHash(newPin);
  if(action==='reset')DB.settings[target+'_pin_reveal']=newPin;
  else delete DB.settings[target+'_pin_reveal'];
  Object.keys(DB.sessions).forEach(function(k){
   if(target==='admin'||DB.sessions[k].role==='MANAGER')delete DB.sessions[k];});
  audit(0,0,'ADMIN','PIN_CHANGE',(target==='manager'?'Manager':'Admin')+' PIN '+
   (action==='reset'?'reset (new PIN generated)':'changed'),0,'');save();
  var res=ok({target:target});if(action==='reset')res.new_pin=newPin;return res;}
 case '/api/pay':{if(!isStaff)return err('Wrong PIN');
  var o2=findOrder(b.order_id);if(!o2)return err('Order not found');
  if(o2.pay_status==='PAID')return err('This order is already PAID — duplicate payment blocked');
  if(o2.status==='CANCELLED')return err('A cancelled order cannot be paid');
  var m2=b.method||'CASH';o2.pay_status='PAID';o2.pay_method=m2;o2.pay_claim=0;
  DB.payments.push({id:nid('pay'),order_id:o2.id,party_id:o2.party_id,amount:o2.total,method:m2,
   type:'PAY',reason:'',created:Date.now(),actor:actor});
  audit(o2.party_id,o2.id,actor,'PAY',label(o2)+' '+m2,o2.total,'');save();return ok({});}
 case '/api/refund':{if(!isStaff)return err('Wrong PIN');
  var o3=findOrder(b.order_id);if(!o3)return err('Order not found');
  var amt=Number(b.amount||o3.total),reason=(b.reason||'').trim();
  if(reason.length<3)return err('Refund reason is required (Admin will see it)');
  if(!(amt>0))return err('Enter a valid refund amount');
  var net=netPaid(o3.id);
  if(net<=0)return err('This order was never paid — refund not possible');
  if(amt>net)return err('Refund cannot exceed the amount paid ('+net+')');
  DB.payments.push({id:nid('pay'),order_id:o3.id,party_id:o3.party_id,amount:amt,
   method:b.method||'CASH',type:'REFUND',reason:reason,created:Date.now(),actor:actor});
  audit(o3.party_id,o3.id,actor,'REFUND',label(o3)+' '+(b.method||'CASH'),amt,reason);
  if(amt>=o3.total){o3.pay_status='REFUNDED';o3.status='CANCELLED';}
  save();return ok({});}
 case '/api/item-status':{if(!isStaff)return err('Wrong PIN');
  var it=DB.order_items.filter(function(i){return i.id===Number(b.item_id);})[0];
  if(it){it.status=b.status;syncStatus(it.order_id);
   var oo=findOrder(it.order_id);
   if(oo)audit(oo.party_id,oo.id,actor,'ITEM_STATUS','Token '+oo.token+' '+oo.name+' — '+it.name+' -> '+b.status,0,'');}
  save();return ok({});}
 case '/api/order-status':{if(!isStaff)return err('Wrong PIN');
  var o4=findOrder(b.order_id);if(!o4)return err('Order not found');
  var rsn=(b.reason||'').trim();
  if(b.status==='CANCELLED'){
   if(rsn.length<3)return err('Cancel reason is required (Admin will see it)');
   if(netPaid(o4.id)>0)return err('A paid order cannot be cancelled directly — refund first, with a reason');}
  o4.status=b.status;
  itemsOf(o4.id).forEach(function(i){i.status=b.status;});
  audit(o4.party_id,o4.id,actor,b.status==='CANCELLED'?'CANCEL':'ORDER_STATUS',
   label(o4)+' -> '+b.status,o4.total,rsn);save();return ok({});}
 case '/api/admin/party':{if(!isAdmin)return err('Wrong Admin PIN');
  var act=b.action;
  if(act==='create'){var code=(b.code||'').trim().toUpperCase()||('P'+(1000+Math.floor(Math.random()*9000)));
   if(DB.parties.some(function(p){return p.code===code;}))return err('This code already exists');
   var pid=nid('party');
   DB.parties.push({id:pid,code:code,name:b.name||'New Party',theme:b.theme||'boho',
    banner:b.banner||'',pay_first:b.pay_first==null?1:b.pay_first,
    self_service:b.self_service==null?1:b.self_service,status:'OPEN',created:Date.now()});
   audit(pid,0,'ADMIN','PARTY_CREATE',(b.name||'New Party')+' ['+code+']',0,'');save();
   return ok({id:pid,code:code});}
  var pp=DB.parties.filter(function(p){return p.id===Number(b.id);})[0];
  if(!pp)return err('Party not found');
  if(act==='update'){pp.name=b.name;pp.theme=b.theme;pp.banner=b.banner;
   pp.pay_first=b.pay_first==null?1:b.pay_first;pp.self_service=b.self_service==null?1:b.self_service;
   audit(pp.id,0,'ADMIN','PARTY_UPDATE',b.name,0,'');}
  else if(act==='close'||act==='open'){pp.status=act==='close'?'CLOSED':'OPEN';
   audit(pp.id,0,'ADMIN',act==='close'?'PARTY_CLOSE':'PARTY_OPEN','',0,'');}
  else if(act==='delete'){audit(0,0,'ADMIN','PARTY_DELETE',pp.name+' ['+pp.code+'] party deleted',0,'');
   var oids=DB.orders.filter(function(o){return o.party_id===pp.id;}).map(function(o){return o.id;});
   DB.order_items=DB.order_items.filter(function(i){return oids.indexOf(i.order_id)<0;});
   DB.payments=DB.payments.filter(function(p){return p.party_id!==pp.id;});
   DB.orders=DB.orders.filter(function(o){return o.party_id!==pp.id;});
   DB.menu=DB.menu.filter(function(m){return m.party_id!==pp.id;});
   DB.departments=DB.departments.filter(function(d){return d.party_id!==pp.id;});
   DB.parties=DB.parties.filter(function(p){return p.id!==pp.id;});}
  else return err('Unknown action');
  save();return ok({});}
 case '/api/admin/dept':{if(!isAdmin)return err('Wrong Admin PIN');
  if(b.action==='add'){var did=nid('dept');
   DB.departments.push({id:did,party_id:Number(b.party_id),name:b.name});
   audit(Number(b.party_id),0,'ADMIN','DEPT_ADD',b.name,0,'');save();return ok({id:did});}
  var dd=DB.departments.filter(function(d){return d.id===Number(b.id);})[0];
  DB.departments=DB.departments.filter(function(d){return d.id!==Number(b.id);});
  if(dd)audit(dd.party_id,0,'ADMIN','DEPT_DELETE',dd.name,0,'');
  save();return ok({});}
 case '/api/admin/menu':{if(!isAdmin)return err('Wrong Admin PIN');
  if(b.action==='add'){var mid=nid('menu');
   DB.menu.push({id:mid,party_id:Number(b.party_id),dept_id:Number(b.dept_id),name:b.name,
    price:Number(b.price),descr:b.descr||'',available:1});
   audit(Number(b.party_id),0,'ADMIN','MENU_ADD',b.name,Number(b.price),'');save();return ok({id:mid});}
  var mm=DB.menu.filter(function(m){return m.id===Number(b.id);})[0];
  if(b.action==='update'&&mm){mm.name=b.name;mm.price=Number(b.price);mm.descr=b.descr;
   mm.available=b.available==null?1:b.available;mm.dept_id=Number(b.dept_id);
   audit(mm.party_id,0,'ADMIN','MENU_UPDATE',b.name+(mm.available===0?' (turned off)':''),Number(b.price),'');}
  else{DB.menu=DB.menu.filter(function(m){return m.id!==Number(b.id);});
   if(mm)audit(mm.party_id,0,'ADMIN','MENU_DELETE',mm.name,mm.price,'');}
  save();return ok({});}
 case '/api/admin/dummy':{if(!isAdmin)return err('Wrong Admin PIN');
  seed(true);save();return ok({});}
 case '/api/invoice':{if(!isStaff)return err('Please log in with your PIN first');
  var o5=findOrder(params.order_id);if(!o5)return err('Order not found');
  var oc=JSON.parse(JSON.stringify(o5));oc.items=itemsOf(o5.id);oc.payments=paysOf(o5.id);
  var pty=DB.parties.filter(function(p){return p.id===o5.party_id;})[0];
  return ok({order:oc,party:pty});}
 default:return err('Unknown API');
 }}
var realFetch=window.fetch.bind(window);
window.fetch=function(url,opts){
 var u=String(url);
 var m=u.match(/\/api\/[a-z\-\/]+/);
 if(m){
  var route=m[0];
  var params={};
  var qi=u.indexOf('?');
  if(qi>=0)new URLSearchParams(u.slice(qi+1)).forEach(function(v,k){params[k]=v;});
  var body={};
  try{if(opts&&opts.body)body=JSON.parse(opts.body);}catch(e){}
  var res;
  try{res=api(route,params,body);}catch(e){res={ok:false,error:String(e&&e.message||e)};}
  return Promise.resolve(new Response(JSON.stringify(res),
   {status:200,headers:{'Content-Type':'application/json'}}));
 }
 return realFetch(url,opts);
};
load();
/* Honest note: this web version saves data in this browser only. */
document.addEventListener('DOMContentLoaded',function(){
 var d=document.createElement('div');
 d.textContent='🌐 Web version — data is saved in this browser only (localStorage). For live multi-phone party use, open the Boho Farms Host app on the host phone.';
 d.style.cssText='max-width:900px;margin:0 auto;padding:8px 18px;font-size:13px;opacity:.75;text-align:center';
 var main=document.querySelector('main');
 if(main&&main.parentNode)main.parentNode.insertBefore(d,main);
});
})();
