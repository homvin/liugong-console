/* 六宫观象台 · 全站统一顶栏 / 页脚组件（v7.3）
   用法：页面 <head> 引入本脚本；在页面中原顶栏/页脚位置放占位：
     <header id="siteHeader"></header>
     <footer id="siteFooter"></footer>
   六个页面（/ /liuren /jiangshi /ziwei /bazi /notes）共用同一套视觉与链接：
     主页 -> /          小六壬 -> /liuren     江氏 -> /jiangshi
     紫微 -> /ziwei     四柱 -> /bazi        记录 -> /notes（读取真实留言数）
   语言：读写 localStorage['liugong-lang']；点顶栏 EN/中文 按钮后调用页面注册的
   SiteChrome.onSwitch(lang)，页面据此切换自身内容语言；页面自身语言初始化完成后
   调用 SiteChrome.setLang(lang) 回写顶栏显示。 */
(function(){
  var KEY='liugong-lang';
  function norm(l){return l==='zh'?'zh':'en'}
  function detect(){
    try{var v=localStorage.getItem(KEY);if(v==='zh'||v==='en')return v}catch(e){}
    return ((navigator.language||'').toLowerCase().indexOf('zh')===0)?'zh':'en';
  }
  var state={lang:detect()};

  var api=window.SiteChrome={
    lang:state.lang,
    onSwitch:null,
    setLang:function(l){state.lang=norm(l);api.lang=state.lang;apply();},
    mount:mount
  };

  function apply(){
    var h=document.getElementById('siteHeader'),f=document.getElementById('siteFooter');
    if(h)h.setAttribute('data-lang',state.lang);
    if(f)f.setAttribute('data-lang',state.lang);
    var b=document.getElementById('scLangBtn');
    if(b)b.setAttribute('aria-label',state.lang==='zh'?'Switch to English':'切换为中文');
  }

  function fire(next,userInitiated){
    state.lang=norm(next);api.lang=state.lang;
    if(userInitiated){try{localStorage.setItem(KEY,state.lang)}catch(e){}}
    apply();
    if(typeof api.onSwitch==='function'){try{api.onSwitch(state.lang)}catch(e){}}
    try{window.dispatchEvent(new CustomEvent('site-lang',{detail:state.lang}))}catch(e){}
  }
  window.addEventListener('storage',function(e){
    if(e.key===KEY&&(e.newValue==='zh'||e.newValue==='en')&&e.newValue!==state.lang)fire(e.newValue,false);
  });

  function activeKey(){
    var p=location.pathname.replace(/\/+$/,'')||'/';
    if(/^\/(index\.html)?$/.test(p)){
      try{if(new URLSearchParams(location.search).get('view')==='jiang')return 'jiang'}catch(e){}
      return 'home';
    }
    if(/^\/liuren(\.html)?$/.test(p))return 'liuren';
    if(/^\/jiangshi(\.html)?$/.test(p))return 'jiang';
    if(/^\/ziwei(\.html)?$/.test(p))return 'ziwei';
    if(/^\/bazi(\.html)?$/.test(p))return 'bazi';
    if(/^\/notes(\.html)?$/.test(p))return 'notes';
    return '';
  }

  var NAV=[
    {k:'home',   href:'/',        kzh:'主页',     ken:'Home',          vzh:'主页',   ven:'Home'},
    {k:'liuren', href:'/liuren',  kzh:'小六壬',   ken:'Xiao Liu Ren',  vzh:'小六壬', ven:'Liu Ren'},
    {k:'jiang',  href:'/jiangshi',kzh:'江氏小六壬',ken:'Jiang School',  vzh:'江氏',   ven:'Jiang'},
    {k:'ziwei',  href:'/ziwei',   kzh:'紫微斗数', ken:'Zi Wei Dou Shu',vzh:'紫微',   ven:'Zi Wei'},
    {k:'bazi',   href:'/bazi',    kzh:'四柱八字', ken:'Four Pillars',  vzh:'四柱',   ven:'BaZi'}
  ];
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}

  function headerHTML(active){
    var s='<div class="brand"><h1 class="s"><span data-zh>六宫观象台</span><span lang="en">Six Palaces</span></h1>'+
          '<p class="sub"><span data-zh>SIX PALACES · 农历月日 → 六宫 → 状态脉冲</span><span lang="en">LUNAR DATE → SIX PALACES → STATE PULSE</span></p></div>'+
          '<nav aria-label="主导航">';
    NAV.forEach(function(it){
      var on=it.k===active;
      s+='<a class="nv'+(on?' on':'')+'" href="'+esc(it.href)+'"'+(on?' aria-current="page"':'')+'>'+
         '<span class="k">'+(on?'● ':'○ ')+'<span data-zh>'+esc(it.kzh)+'</span><span lang="en">'+esc(it.ken)+'</span></span>'+
         '<span class="v s"><span data-zh>'+esc(it.vzh)+'</span><span lang="en">'+esc(it.ven)+'</span></span></a>';
    });
    var onN=active==='notes';
    s+='<a class="nv'+(onN?' on':'')+'" href="/notes" id="recLink"'+(onN?' aria-current="page"':'')+'>'+
       '<span class="k"><span data-zh>记录</span><span lang="en">Records</span></span>'+
       '<span class="v s rec" id="scRecCount">00</span></a>';
    s+='</nav>'+
       '<button type="button" id="scLangBtn" class="hbtn" aria-label="Switch to English"><span data-zh>EN</span><span lang="en">中文</span></button>'+
       '<a class="hbtn pink" id="scAuthBtn" href="/notes"><span data-zh>登录 / 注册</span><span lang="en">Sign in / Register</span></a>';
    return s;
  }
  function footerHTML(){
    return '<div><span data-zh>六宫观象台是 Parapluie Group 旗下的传统文化可视化小站，仅作文化研究与娱乐参考。</span>'+
      '<span lang="en">Six Palaces is a traditional culture visualisation site by Parapluie Group, for cultural study and entertainment only.</span></div>'+
      '<div><span data-zh>紫微斗数、四柱八字页的出生信息只在浏览器本地计算，不上传。</span>'+
      '<span lang="en">Birth details on the Zi Wei and BaZi pages are calculated in your browser and never uploaded.</span></div>';
  }

  var CSS='';
  CSS+='header.sc-head{display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:flex-start;min-height:59px;padding:4px 11px;background:#0b0d10;border-bottom:1px solid #262b31;font-family:ui-monospace,Consolas,\'Noto Sans SC\',monospace;font-size:14px;font-weight:400;line-height:1.5;color:#ece6d8;text-align:left;box-sizing:border-box;width:100%;max-width:none;margin:0;position:relative;z-index:5;grid-column:1/-1!important;flex:none}';
  CSS+='header.sc-head *{box-sizing:border-box}';
  CSS+='header.sc-head .s{font-family:"Noto Serif SC","Songti SC",serif}';
  CSS+='header.sc-head .brand{flex:0 0 auto;min-width:0;max-width:none;text-transform:none;letter-spacing:normal;display:block}';
  CSS+='header.sc-head .brand h1{margin:0;padding:0;font-family:"Noto Serif SC","Songti SC",serif;font-size:22px;font-weight:900;line-height:1.5;letter-spacing:3px;color:#fff;text-transform:none}';
  /* 防各页旧样式（如 notes 的 .brand span{display:block;font-size:11px;text-transform:uppercase}）误伤品牌标题里的中英切换 span */
  CSS+='header.sc-head .brand h1 span{display:inline!important;margin:0!important;padding:0!important;font:inherit!important;font-size:inherit!important;font-weight:inherit!important;letter-spacing:inherit!important;line-height:inherit!important;color:inherit!important;text-transform:none!important;border:0!important;background:none!important}';
  CSS+='header.sc-head .brand .sub{margin:0!important;padding:0!important;font-family:inherit;font-size:11px;font-weight:400;font-style:normal;line-height:1.5;letter-spacing:1px;color:#8a929c;text-transform:none}';
  CSS+='header.sc-head nav{flex:1;display:flex;gap:16px;overflow-x:auto;margin:0;padding:0;border:0;background:none;min-width:0}';
  CSS+='header.sc-head .nv{flex:1;min-width:0;min-height:48px;text-decoration:none;white-space:nowrap;border-bottom:1px solid #262b31;color:inherit;display:block}';
  /* 防旧页通用类名污染（如 jiangshi 的 .k{background;border;border-radius;padding;text-align:center} 会把导航小标签套成方框）：对 .k/.v 做强制复位 */
  CSS+='header.sc-head .nv .k{display:block;font-family:inherit;font-size:11px;font-weight:400;font-style:normal;color:#8a929c;overflow:hidden;text-overflow:ellipsis;letter-spacing:normal;background:none!important;border:0!important;border-radius:0!important;padding:0!important;margin:0!important;box-shadow:none!important;cursor:inherit!important;text-align:left!important;text-transform:none!important;line-height:1.5!important;width:auto!important;height:auto!important;min-width:0!important;min-height:0!important}';
  CSS+='header.sc-head .nv .v{display:block;font-family:"Noto Serif SC","Songti SC",serif;font-size:17px;font-weight:700;font-style:normal;color:#a9788a;overflow:hidden;text-overflow:ellipsis;letter-spacing:normal;background:none!important;border:0!important;border-radius:0!important;padding:0!important;margin:0!important;box-shadow:none!important;cursor:inherit!important;text-align:left!important;text-transform:none!important;line-height:1.5!important;width:auto!important;height:auto!important;min-width:0!important;min-height:0!important}';
  CSS+='header.sc-head .nv.on .k{color:#98e0d0}';
  CSS+='header.sc-head .nv.on .v{color:#fff}';
  CSS+='header.sc-head .nv .rec{color:#fff}';
  CSS+='header.sc-head .hbtn{height:44px;min-width:44px;padding:0;background:#0b0d10;color:#98e0d0;border:1px solid #30363d;border-radius:0;font-family:inherit;font-size:14px;font-weight:700;line-height:1;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer;margin:0;box-sizing:border-box;white-space:nowrap;letter-spacing:normal;text-transform:none;box-shadow:none;text-align:center;flex:none}';
  CSS+='header.sc-head .hbtn.pink{color:#f0a8c0;padding:0 12px}';
  CSS+='header.sc-head[data-lang="zh"] [lang="en"],footer.sc-foot[data-lang="zh"] [lang="en"]{display:none!important}';
  CSS+='header.sc-head[data-lang="en"] [data-zh],footer.sc-foot[data-lang="en"] [data-zh]{display:none!important}';
  CSS+='footer.sc-foot{display:block;border-top:1px solid #262b31;background:#0b0d10;padding:4px 12px;text-align:center;font-family:ui-monospace,Consolas,\'Noto Sans SC\',monospace;font-size:11px;line-height:1.8;color:#8a929c;box-sizing:border-box;width:100%;max-width:none;margin:0;letter-spacing:normal;grid-column:1/-1;flex:none;position:relative;z-index:1}';
  CSS+='footer.sc-foot>div{margin:0;padding:0;border:0}';
  CSS+='footer.sc-foot [hidden]{display:none!important}';
  CSS+='footer.sc-foot .savehint{margin:0 auto 4px}';
  CSS+='@media(max-width:860px){';
  CSS+='header.sc-head{gap:8px 10px;padding:8px 12px}';
  CSS+='header.sc-head .brand{flex:1 1 0;min-width:0}';
  CSS+='header.sc-head .brand .sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
  CSS+='header.sc-head nav{order:3;flex:1 0 100%;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;overflow:visible}';
  CSS+='header.sc-head .nv{min-height:42px}';
  CSS+='header.sc-head .nv .k{font-size:9px;letter-spacing:0}';
  CSS+='header.sc-head .nv .v{font-size:15px;letter-spacing:0}';
  CSS+='header.sc-head .hbtn{height:38px;min-width:38px;font-size:12px}';
  CSS+='header.sc-head .hbtn.pink{padding:0 8px}';
  CSS+='}';
  CSS+='@media(max-width:520px){';
  CSS+='header.sc-head .nv .k{display:none}';
  CSS+='header.sc-head .nv{display:flex;align-items:center;min-height:40px}';
  CSS+='header.sc-head .nv .v{font-size:14px}';
  CSS+='}';

  function injectStyle(){
    if(document.getElementById('scStyle'))return;
    var st=document.createElement('style');st.id='scStyle';st.textContent=CSS;
    (document.head||document.documentElement).appendChild(st);
    if(!document.querySelector('link[href*="fonts.googleapis.com/css2?family=Cormorant"]')){
      var l=document.createElement('link');l.rel='stylesheet';
      l.href='https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Noto+Serif+SC:wght@400;600;900&display=swap';
      (document.head||document.documentElement).appendChild(l);
    }
  }

  var mounted=false;
  function mount(){
    if(mounted)return;mounted=true;
    injectStyle();
    var active=activeKey();
    var h=document.getElementById('siteHeader');
    if(!h){
      h=document.createElement('header');h.id='siteHeader';
      var root=document.getElementById('root');
      if(root&&root.firstChild)root.insertBefore(h,root.firstChild);
      else if(document.querySelector('.app'))document.querySelector('.app').insertBefore(h,document.querySelector('.app').firstChild);
      else document.body.insertBefore(h,document.body.firstChild);
    }
    h.className='sc-head';h.setAttribute('data-lang',state.lang);h.innerHTML=headerHTML(active);
    var f=document.getElementById('siteFooter');
    if(!f){
      f=document.createElement('footer');f.id='siteFooter';
      var app=document.querySelector('.app');
      if(app)app.appendChild(f);else document.body.appendChild(f);
    }
    f.className='sc-foot';f.setAttribute('data-lang',state.lang);
    if(!f.getAttribute('data-sc-ready')){f.insertAdjacentHTML('beforeend',footerHTML());f.setAttribute('data-sc-ready','1');}
    apply();
    var lb=document.getElementById('scLangBtn');
    if(lb)lb.addEventListener('click',function(){fire(state.lang==='zh'?'en':'zh',true)});
    var ab=document.getElementById('scAuthBtn');
    if(ab)ab.addEventListener('click',function(e){
      if(typeof window.openLogin==='function'){e.preventDefault();try{window.openLogin()}catch(x){}}
    });
    /* 记录格：读取真实留言数（与首页一致） */
    fetch('/api/comments?page=reading',{credentials:'same-origin'}).then(function(r){return r.json()}).then(function(d){
      if(d&&d.ok&&Array.isArray(d.comments)){
        var n=d.comments.filter(function(c){return c.status!=='hidden'}).length;
        var el=document.getElementById('scRecCount');if(el)el.textContent=(n<10?'0':'')+n;
      }
    }).catch(function(){});
    if(window.__scOnMount)try{window.__scOnMount()}catch(e){}
  }

  injectStyle();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);
  else mount();
})();
