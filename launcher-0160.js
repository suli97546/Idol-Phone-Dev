// The switch stays available even if the optional phone runtime fails to load.
(function () {
  'use strict';
  // The host may still request a previous manifest's entry point after an update.
  if(window.__idolPhoneDevLauncher)return;
  window.__idolPhoneDevLauncher=true;
  const byId=id=>document.getElementById(id);
  const key='idol_phone_controls_v1';
  let prefs={enabled:true,float:false};
  try{ const v=JSON.parse(localStorage.getItem(key)); if(v)prefs={enabled:v.enabled!==false,float:v.float===true}; }catch{}
  let status='',failed=false,api=null,pending=null;
  const setStatus=(s,error=false)=>{
    status=s;failed=error;
    const el=byId('idol-status');
    if(el)el.textContent=s;
  };
  function trouble(error){
    console.error('[Idol Phone 0.17.0]',error);
    const msg='小手机启动失败 · '+String(error?.message||error).slice(0,190);
    setStatus(msg,true);
    if(window.toastr?.error) window.toastr.error('请查看扩展设置中的「爱豆小手机 · 内测」');
  }
  function paint(){
    const version=byId('idol-runtime-version');
    if(version)version.textContent=api?'v'+api.runtimeVersion:'启动器 v0.17.0';
    const sw=byId('idol-enabled'), fl=byId('idol-floating');
    if(sw)sw.checked=prefs.enabled;
    if(fl){fl.checked=prefs.float;fl.disabled=!prefs.enabled;}
    const entry=byId('idol-open-chat');
    if(!prefs.enabled)entry?.remove();
    else if(!entry && byId('extensionsMenu')){
      const item=document.createElement('div');
      item.id='idol-open-chat';
      item.className='list-group-item flex-container flexGap5 interactable';
      item.setAttribute('role','button');
      item.tabIndex=0;
      item.innerHTML='<div class="fa-solid fa-mobile-screen-button extensionsMenuExtensionButton" aria-hidden="true"></div><span>打开小手机</span>';
      item.addEventListener('click',show);
      item.addEventListener('keydown',event=>{
        if(event.defaultPrevented||event.repeat)return;
        if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();item.click();}
      });
      byId('extensionsMenu').appendChild(item);
    }
    const open=byId('idol-open-settings');
    if(open)open.disabled=!prefs.enabled;
    const forest=byId('idol-forest-direct');if(forest)forest.disabled=!prefs.enabled;
    setStatus(status,failed);
  }
  async function load(){
    if(!prefs.enabled)return;
    if(api)return api;
    if(!pending){
      setStatus('正在载入小手机…');
      pending=import('./index.js?v=0.17.0').then(()=>{
        const instance=window.KPOP_PHONE_OS;
        // Check the compatible interface, not exact patch equality.
        const required=['configurePhone','openPhone','openForest','closePhone','feedOption'];
        if(!/^0\.(?:12|13|14|15|16|17)\.\d+$/.test(instance?.runtimeVersion||'') ||
            required.some(key=>typeof instance[key]!=='function')){
          throw Error('检测到不兼容的主程序 '+(instance?.runtimeVersion||'未知版本')+'，请仅启用内测版并刷新页面');
        }
        instance.configurePhone(prefs.enabled,prefs.float);
        api=instance;
        paint();
        setStatus(prefs.enabled?'已启用 · 独立正则不受开关影响':'已关闭');
        return api;
      }).finally(()=>{pending=null});
    }
    return pending;
  }
  async function show(){
    if(!prefs.enabled)return;
    try{
      const phone=await load();
      if(!prefs.enabled)return;
      if(!window.SillyTavern?.getContext?.())throw Error('酒馆接口尚未就绪，请等聊天加载后重试');
      phone.openPhone('home');
      const ov=byId('kpop-phone-overlay');
      if(!ov?.classList.contains('open')||!byId('kp-body-container')?.childElementCount)
        throw Error('没有生成桌面，请停用重复的小手机助手脚本后刷新');
      if(window.getComputedStyle && getComputedStyle(ov).display==='none')throw Error('界面样式未加载，请检查 style.css 并刷新');
      setStatus('已启用 · 运行正常');
    }catch(e){api?.closePhone();trouble(e);}
  }
  function update(){
    prefs.enabled=byId('idol-enabled').checked;
    prefs.float=byId('idol-floating').checked;
    let saved=true;try{localStorage.setItem(key,JSON.stringify(prefs));}catch{saved=false;}
    paint();
    try{
      if(api)api.configurePhone(prefs.enabled,prefs.float);
      setStatus(prefs.enabled?'已启用':'已关闭 · 聊天记录保留');
      if(prefs.enabled&&!api)load().catch(trouble);
      if(!saved)setStatus('浏览器未允许保存开关，仅本次生效',true);
    }catch(e){trouble(e);}
  }
  function mount(){
    const host=byId('extensions_settings2')||byId('extensions_settings');
    if(host&&!byId('idol-controls')){
      const wrap=document.createElement('div');
      wrap.id='idol-controls';
      wrap.innerHTML=`
        <div class="inline-drawer">
          <div class="inline-drawer-toggle inline-drawer-header">
            <b>爱豆小手机 · 内测</b>
            <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
          </div>
          <div class="inline-drawer-content">
            <label class="checkbox_label" for="idol-enabled"><input id="idol-enabled" type="checkbox"><span>启用小手机</span></label>
            <label class="checkbox_label" for="idol-floating"><input id="idol-floating" type="checkbox"><span>显示悬浮球</span></label>
            <button type="button" id="idol-open-settings" class="menu_button menu_button_icon"><i class="fa-solid fa-mobile-screen-button" aria-hidden="true"></i><span>打开小手机</span></button>
            <button type="button" id="idol-forest-direct" class="menu_button menu_button_icon">直接打开秘密森林</button>
            <small id="idol-runtime-version">启动器 v0.17.0</small> · <small role="status" id="idol-status"></small>
          </div>
        </div>`;
      host.appendChild(wrap);
      byId('idol-enabled').addEventListener('change',update);
      byId('idol-floating').addEventListener('change',update);
      byId('idol-open-settings').addEventListener('click',show);
      byId('idol-forest-direct').addEventListener('click',async()=>{
        if(!prefs.enabled)return;
        try{const phone=await load();if(prefs.enabled)phone.openForest()}catch(err){trouble(err)}
      });
    }
    paint();
  }
  function init(){
    mount();
    const watch='#extensions_settings,#extensions_settings2,#extensionsMenu,#idol-controls,#idol-open-chat';
    const observer=new MutationObserver(list=>{
      if(list.some(r=>[...r.addedNodes,...r.removedNodes].some(el=>el.nodeType===1&&(el.matches(watch)||el.querySelector(watch)))))mount();
    });
    observer.observe(document.body,{childList:true,subtree:true});
    if(prefs.enabled)load().catch(trouble);
    else setStatus('已关闭 · 聊天记录保留');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
