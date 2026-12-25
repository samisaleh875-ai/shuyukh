/* Shuyukh Design System v3 — isolated palette + appearance controls. */
(function(){
  'use strict';
  var root=document.documentElement;
  var KEY='shuyukh.design.v3';
  var PALETTES=[
    {id:'midnight',name:'ليلي ذهبي',swatch:'#10283b',accent:'#c9a66b'},
    {id:'emerald',name:'زمردي هادئ',swatch:'#123b38',accent:'#b9a477'},
    {id:'slate',name:'أزرق أردوازي',swatch:'#26394c',accent:'#9bb8c8'},
    {id:'sand',name:'رملي تراثي',swatch:'#4b4032',accent:'#c5a77a'}
  ];
  var state={palette:'midnight',mode:'dark',scale:100};
  try{var saved=JSON.parse(localStorage.getItem(KEY)||'{}');if(saved&&typeof saved==='object'){if(PALETTES.some(function(p){return p.id===saved.palette;}))state.palette=saved.palette;if(saved.mode==='light'||saved.mode==='dark')state.mode=saved.mode;if(Number.isFinite(saved.scale))state.scale=Math.max(90,Math.min(125,saved.scale));}}catch(e){}
  function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
  function apply(){
    root.setAttribute('data-sh-palette',state.palette);
    root.setAttribute('data-sh-mode',state.mode);
    root.setAttribute('data-theme',state.mode);
    root.style.setProperty('--sh-scale',state.scale/100);
    persist();
    document.dispatchEvent(new CustomEvent('shuyukh:designchange',{detail:{palette:state.palette,mode:state.mode,scale:state.scale}}));
  }
  var icon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.2-3.6 1.6 1.6 0 0 1 1-2.9H17a4 4 0 0 0 4-4c0-4.1-4-7.5-9-7.5Z"/><path d="M7.5 10h.01M11 7.5h.01M15.5 9h.01"/></svg>';
  var modeIcon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.8 8.8 0 1 0 20.5 14.2Z"/></svg>';
  function mount(){
    var tools=document.getElementById('shTools')||document.querySelector('header.top .tools');
    if(!tools||document.getElementById('sc-colorbtn'))return;
    var share=document.getElementById('shareBtn');
    var paletteBtn=document.createElement('button');paletteBtn.type='button';paletteBtn.id='sc-colorbtn';paletteBtn.className='iconbtn sh-design-btn';paletteBtn.setAttribute('aria-label','هوية الألوان');paletteBtn.title='هوية الألوان';paletteBtn.innerHTML=icon;
    var modeBtn=document.createElement('button');modeBtn.type='button';modeBtn.id='themeBtn';modeBtn.className='iconbtn sh-design-btn';modeBtn.setAttribute('aria-label','تبديل الوضع الليلي والنهاري');modeBtn.title='تبديل الوضع';modeBtn.innerHTML=modeIcon;
    var panel=document.createElement('section');panel.className='sh-design-panel';panel.id='shDesignPanel';panel.hidden=true;panel.setAttribute('aria-label','إعدادات مظهر الموسوعة');
    var choices=PALETTES.map(function(p){return '<button type="button" class="sh-palette-choice" data-palette="'+p.id+'" aria-label="'+p.name+'"><i style="--swatch:'+p.swatch+';--accent:'+p.accent+'"></i><span>'+p.name+'</span><b aria-hidden="true">✓</b></button>';}).join('');
    panel.innerHTML='<div class="sh-design-head"><strong>هوية الموسوعة</strong><button type="button" class="sh-design-close" aria-label="إغلاق">×</button></div><p class="sh-design-label">اختر لوحة الألوان</p><div class="sh-palette-grid">'+choices+'</div><div class="sh-design-divider"></div><div class="sh-design-row"><span>الوضع</span><button type="button" class="sh-mode-toggle"></button></div><div class="sh-design-divider"></div><div class="sh-design-row sh-scale-row"><span>حجم الخط</span><div><button type="button" data-scale="-5" aria-label="تصغير الخط">أ−</button><output></output><button type="button" data-scale="5" aria-label="تكبير الخط">أ+</button></div></div>';
    tools.appendChild(paletteBtn);tools.appendChild(modeBtn);document.body.appendChild(panel);
    function sync(){
      panel.querySelectorAll('[data-palette]').forEach(function(b){var on=b.dataset.palette===state.palette;b.setAttribute('aria-pressed',String(on));});
      panel.querySelector('.sh-mode-toggle').textContent=state.mode==='dark'?'ليلي · التحويل للنهاري':'نهاري · التحويل لليلي';
      panel.querySelector('output').textContent=state.scale+'٪';
      modeBtn.setAttribute('aria-pressed',String(state.mode==='dark'));
    }
    function close(){panel.hidden=true;paletteBtn.setAttribute('aria-expanded','false');}
    paletteBtn.addEventListener('click',function(){panel.hidden=!panel.hidden;paletteBtn.setAttribute('aria-expanded',String(!panel.hidden));sync();});
    modeBtn.addEventListener('click',function(){state.mode=state.mode==='dark'?'light':'dark';apply();sync();});
    panel.querySelector('.sh-design-close').addEventListener('click',close);
    panel.addEventListener('click',function(e){var p=e.target.closest('[data-palette]');if(p){state.palette=p.dataset.palette;apply();sync();return;}var m=e.target.closest('.sh-mode-toggle');if(m){state.mode=state.mode==='dark'?'light':'dark';apply();sync();return;}var z=e.target.closest('[data-scale]');if(z){state.scale=Math.max(90,Math.min(125,state.scale+Number(z.dataset.scale)));apply();sync();}});
    document.addEventListener('pointerdown',function(e){if(!panel.hidden&&!panel.contains(e.target)&&e.target!==paletteBtn)close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
    sync();
  }
  apply();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
