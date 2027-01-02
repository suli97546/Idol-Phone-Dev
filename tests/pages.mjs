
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

const ids=['weibo','ins','xhs','reddit','bilibili','youtube','tiktok','douyin','theqoo','douban','pann','naver','twitter','instiz','weverse'];
ctx.chat[0].mes+='\n<kpop_ui>\n[APP: secret_forest]\nMSG: 小林 | 밤【中译】夜 | 23:33\n'+ids.map(id=>'[APP: '+id+']\nPOST: HOT | '+id+'动态 | 888 | 1\nBODY: [配图: 海边]\nREPLY: 灯塔 | 测试评论'+id).join('\n')+'\n</kpop_ui>';
const db=scan(),html=()=>nodes.get('kp-body-container').innerHTML;
assert.match(view('secret_forest'),/kp-msg-sender">小林/);
assert.match(html(),/<time>23:33/);
for(const id of ids){
 view(id);api.openPostDetail(0);
 assert.match(html(),/ip-detail /,id);
 assert.match(html(),/收藏存证/);
 if(id==='naver')assert.match(html(),/评论区已关闭/);
 else assert.match(html(),/灯塔<\/b> 测试评论/,id);
 api.closePostDetail();assert.doesNotMatch(html(),/ip-detail /);
}
db.forums.ins.push({ownerKey:'privateIns',title:'private_only',body:'secret',replies:[]});
assert.doesNotMatch(view('ins'),/private_only/);
api.openPostDetail(db.forums.ins.length-1);assert.doesNotMatch(html(),/private_only/);
api.toggleInsMode();assert.match(html(),/private_only/);
const css=await (await import('node:fs/promises')).readFile(new URL('../style.css',import.meta.url),'utf8');
const lum=h=>h.match(/../g).reduce((a,c,i)=>a+[.2126,.7152,.0722][i]*((parseInt(c,16)/255+.055)/1.055)**2.4,0);
for(const [fg,bg] of [['93f5d4','102527'],['bbd8d5','102527'],['f4fffe','213e42'],['c4eaf6','213e42']]){
 const ratio=(lum(fg)+.05)/(lum(bg)+.05);assert(css.includes('#'+fg)&&css.includes('#'+bg)&&ratio>7);console.log(fg,ratio.toFixed(1))
}
console.log('PASS',ids.length,'platforms');
