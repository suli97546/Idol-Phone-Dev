
import assert from 'node:assert/strict';
const nodes=new Map(),handlers={},prompts={},store=new Map();
const emit=(key,...args)=>handlers[key]?.forEach(f=>f(...args));
const eventTypes=Object.fromEntries(['GENERATION_AFTER_COMMANDS','GENERATION_ENDED','GENERATION_STOPPED','MESSAGE_RECEIVED','CHAT_CHANGED','MESSAGE_DELETED'].map(k=>[k,k]));
const ctx={chatId:'scope1',chat:[],eventTypes,eventSource:{on:(k,f)=>(handlers[k]??=[]).push(f)},setExtensionPrompt:(k,v)=>prompts[k]=v};
const state=(date,event='')=>({mes:'<kpop_state>\nTIME: '+date+' 12:33\n'+(event?'CYCLE: '+event:'')+'\n</kpop_state>'});
const node=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(el){nodes.set(el.id,el)},addEventListener(){},getAttribute(){},setAttribute(){},querySelector(){},value:''});
for(const id of ['kp-body-container','kp-queue-container','kp-device-root','kp-inmodal-mask','kp-inmodal-box','send_textarea'])nodes.set(id,node());
globalThis.document={createElement:node,documentElement:node(),head:node(),getElementById:id=>nodes.get(id)};
globalThis.window={document,SillyTavern:{getContext:()=>ctx},addEventListener(){}};
globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
await import('../index.js');
const api=window.KPOP_PHONE_OS;
ctx.chat=[state('2023年12月30日')];api.configurePhone(true,false);api.openPhone('home');
const scan=()=>api.scanAndSyncAll(true),view=id=>{api.openApp(id);return nodes.get('kp-body-container').innerHTML};

const db=scan();
db.checkedApps=['weibo','xhs','ins','pann','douban','reddit','wechat','work','secret_forest','weibo','me2day'];
db.level='C';
api.quantity('posts',2);api.quantity('xhs',3);api.quantity('comments',2);api.quantity('wechat',1);api.quantity('work',1);api.quantity('secret_forest',12);
const screen=view('refresh_center');
assert.match(screen,/预计 9 次 API/);
const calls=[];
db.forums.pann=[{title:'原帖',_floor:-1}];
let fail=true;
ctx.generateQuietPrompt=async({quietPrompt:s})=>{
 const id=s.match(/最新内容：\[APP: (.+?)\]/)[1];calls.push(id);
 const post=(n)=>Array.from({length:n},(_,i)=>'POST: HOT | '+id+i+' | 200 | 2\nAUTHOR: 小鱼\nBODY: [图片: 海边]\nREPLY: 甲 | 好\nREPLY: 乙 | 好棒').join('\n');
 return '[APP: '+id+']\n'+(id==='wechat'?'CHAT: 妈妈 | 在线\nMSG: 妈妈 | 吃饭 | 12:30':id==='work'?'WORK: 春日 | 舞台 | 2AP | 100 | 备注':id==='secret_forest'?Array.from({length:12},(_,i)=>'MSG: 昵称 | 你好'+i+' | 18:00').join('\n'):post(id==='xhs'?3:id==='pann'&&fail?1:2))
};
await api.refreshCheckedAppsNow();
assert.deepEqual(calls,db.checkedApps.slice(0,9));
assert.deepEqual(Object.keys(db.refreshReport).filter(k=>db.refreshReport[k].failed),['pann'],JSON.stringify(db.refreshReport));
assert.equal(db.forums.pann[0].title,'原帖');assert.equal(db.forums.xhs.length,3);
assert.equal(db.forums.xhs[0].replies.length,2);
const success=JSON.stringify(db.forums.ins);fail=false;
await api.refreshCheckedAppsNow('failed');
assert.equal(calls.length,10);assert.equal(calls.at(-1),'pann');assert.equal(db.forums.pann.length,2);assert.equal(JSON.stringify(db.forums.ins),success);
assert.match(view('xhs'),/ip-feed water/);assert.match(view('ins'),/小鱼/);
assert.match(view('wechat'),/妈妈/);api.enterChatRoom('wechat','妈妈');
assert.match(nodes.get('kp-body-container').innerHTML,/ip-thread/);
nodes.get('kp-inmodal-box').querySelectorAll=()=>[];
const tick=()=>new Promise(r=>setTimeout(r,10));
const edit=async(id,nick,npc=false)=>{
 api.editIdentity(id,npc);nodes.set('ip-nick',{value:nick});api.confirmInPhoneModal();await tick();
};
await edit('wechat','妈妈大人',true);assert.match(view('wechat'),/妈妈大人/);assert.equal(db.wechatChats['妈妈'].name,'妈妈');
await edit('common','小黎');assert.match(view('wechat'),/小黎/);
await edit('ins','suri♡');assert.match(view('ins'),/suri♡/);assert.match(view('wechat'),/小黎/);
await edit('weibo','<测试>');assert.match(view('weibo'),/&lt;测试&gt;/);assert.match(view('weibo'),/尚未确认开通/);
const mem=new Map();
globalThis.indexedDB={open(){let req={result:{transaction(){const tx={objectStore(){return {put(v,k){mem.set(k,v);return {}},get(k){return {result:mem.get(k)}},delete(k){mem.delete(k);return {}}}}};queueMicrotask(()=>tx.oncomplete());return tx}}};queueMicrotask(()=>req.onsuccess());return req}};
globalThis.createImageBitmap=async()=>({width:900,height:1200,close(){}});
document.createElement=()=>({...node(),getContext:()=>({drawImage(){},fillRect(){}}),toDataURL:()=> 'data:image/jpeg;base64,QUJD'});
for(const id of ['ip-photo','ip-wall','ip-info'])nodes.set(id,node());
api.editIdentity('wechat');nodes.set('ip-nick',{value:'微信昵称'});await api.pickPhoto('photo',{type:'image/png',size:15});await api.pickPhoto('wall',{type:'image/jpeg',size:10});api.confirmInPhoneModal();await tick();
assert.equal(mem.size,2);assert(!JSON.stringify(db).includes('QUJD'));assert.match(view('wechat'),/微信昵称/);
ctx.chatId='scope2';emit('CHAT_CHANGED');assert.doesNotMatch(view('wechat'),/微信昵称|妈妈大人/);
console.log('PASS: checked 9, retry 1, exact counts, per-app profiles, local pictures, contact aliases, isolated chats');

