/* Service Worker intentionally disabled: static site does not need offline caching. */
/* ==== episode-availability.js ==== */
window.__EPISODE_AVAILABILITY__={"1b0N7nIoFU0":"private","1ywUv9LTX-M":"private","3MWJKxI64-M":"private","4iSsgFPQmJw":"private","7gRocx0b4hc":"private","7h5hakdut-Q":"private","9ciWAkUyG3I":"private","AsspHHVR4_k":"private","Bd1cRlh9Bbg":"private","E0ZJktQEjCI":"private","Hq-Mcr-LrdQ":"private","J1J26ycxHy8":"private","JsiQ_Legmio":"private","KUOR_cV1lQE":"private","KzOyTn86qT0":"private","N9kzhLF7UUs":"private","Od76Yl4Oi5w":"private","Oy28dgPzhmw":"private","P-Lr4mKGFVA":"private","PkL5z_sHdAI":"private","Q7ywZc5jfQ8":"private","Rr8iKinHVuU":"private","YsDgic85sho":"private","b2Ppqv8bJg8":"private","d9IlEQEx7k4":"recording","dgvjEWU-rAk":"private","dqttNM6lUKI":"private","kA_thqiEkq4":"private","mQDGRGZh3NY":"private","oFTxSwE7crM":"private","prWTmPYX_H4":"private","rccRurzbOyY":"private","seiWzjYNDQ8":"private","taxPrgk6GC8":"private","uNKN-suyw4c":"private","wAy45q-OEQg":"private"};window.__EPISODE_CHECK_DATE__="2026-12-18";
;
/* ==== sami-color-icon.js ==== */
/* أيقونة الألوان الموحّدة — سامي. عجلة ألوان + ١٦ سمة + حجم الخط. */
(function(){
  var THEMES = [{"k": "night", "n": "أزرق ليلي", "bg": "#070d15", "a": "#4ec3ff", "g": "غامق"}, {"k": "graphite", "n": "رصاصي غامق", "bg": "#14181c", "a": "#7dc8ff", "g": "غامق"}, {"k": "plum", "n": "بنفسجي غامق", "bg": "#120d1f", "a": "#b89cff", "g": "غامق"}, {"k": "forest", "n": "أخضر غامق", "bg": "#08150f", "a": "#61d6a1", "g": "غامق"}, {"k": "sky", "n": "سماوي", "bg": "#eaf4fb", "a": "#0b5d89", "g": "فاتح"}, {"k": "cream", "n": "كريمي", "bg": "#f7f5f0", "a": "#1d5e89", "g": "فاتح"}, {"k": "mint", "n": "نعناعي", "bg": "#e9f7f1", "a": "#0e7955", "g": "فاتح"}, {"k": "rose", "n": "وردي فاتح", "bg": "#fdf0f2", "a": "#9a2a4c", "g": "فاتح"}, {"k": "ocean", "n": "محيطي", "bg": "#0b3a53", "a": "#80e3ff", "g": "ملوّن"}, {"k": "sand", "n": "رملي", "bg": "#fdf3e0", "a": "#895900", "g": "ملوّن"}, {"k": "lavender", "n": "لافندر", "bg": "#f3f0ff", "a": "#5a3eb6", "g": "ملوّن"}, {"k": "peach", "n": "خوخي", "bg": "#fff1e8", "a": "#a64912", "g": "ملوّن"}, {"k": "slate", "n": "أردوازي", "bg": "#eef1f4", "a": "#2a5a79", "g": "محايد"}, {"k": "warmgray", "n": "رمادي دافئ", "bg": "#f2f0ec", "a": "#395e79", "g": "محايد"}, {"k": "coolgray", "n": "رمادي بارد", "bg": "#eceff2", "a": "#26556e", "g": "محايد"}, {"k": "paper", "n": "ورقي", "bg": "#fbfaf7", "a": "#2f5e6a", "g": "محايد"}];
  var TICK = '<span class="sc-tick"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.6l3.1 3.1L13 4.9"/></svg></span>';

  function get(){ try{ return localStorage.getItem("sami:theme") || "sky"; }catch(e){ return "sky"; } }
  function set(t){ try{ localStorage.setItem("sami:theme", t); }catch(e){} }

  function build(wrap){
    var btn = wrap.querySelector(".sc-btn");
    if (btn.dataset.built) { sync(wrap); return; }
    btn.innerHTML = '<span class="sc-wheel"></span>';
    var menu = document.createElement("div");
    menu.className = "sc-menu"; menu.hidden = true;
    var grid = document.createElement("div"); grid.className = "sc-grid";
    THEMES.forEach(function(t){
      var b = document.createElement("button");
      b.type = "button"; b.className = "sc-sw"; b.dataset.k = t.k;
      b.title = t.n; b.setAttribute("aria-label", t.n); b.setAttribute("role","menuitemradio");
      b.style.background = t.bg;
      b.innerHTML = '<i style="background:' + t.a + '"></i>' + TICK;
      b.addEventListener("click", function(e){
        e.stopPropagation();
        set(t.k); sync(wrap); close(wrap);
        document.dispatchEvent(new CustomEvent("sami:theme", {detail:{theme:t.k, name:t.n}}));
      });
      grid.appendChild(b);
    });
    menu.appendChild(grid);

    var foot = document.createElement("div"); foot.className = "sc-foot";
    foot.innerHTML = '<button class="sc-fsbtn" data-fs="down" aria-label="تصغير الخط">أ−</button>' +
                     '<span class="sc-fsval" data-fsval>١٠٠٪</span>' +
                     '<button class="sc-fsbtn" data-fs="up" aria-label="تكبير الخط">أ+</button>';
    menu.appendChild(foot);
    wrap.appendChild(menu); wrap.__scMenu = menu;
    var anchor = document.querySelector('img.shuyukh-brand-mark');
    if (anchor) {
      wrap.__anchor = anchor;
      var btnEl = wrap.querySelector('.sc-btn');
      if (btnEl) btnEl.style.display = 'none';
      anchor.style.cursor = 'pointer';
      anchor.setAttribute('role','button');
      anchor.setAttribute('tabindex','0');
      anchor.setAttribute('aria-label','تغيير الألوان');
      anchor.addEventListener('click', function(e){ e.stopPropagation(); e.preventDefault();
        if (wrap.dataset.open === '1') close(wrap); else open(wrap); });
      anchor.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); anchor.click(); } });
    }
    btn.dataset.built = "1";

    var pct = 100;
    try{ var f = localStorage.getItem("sami.font"); if (f) pct = parseInt(f,10) || 100; }catch(e){}
    var AR = "٠١٢٣٤٥٦٧٨٩";
    var ar = function(n){ return String(n).replace(/[0-9]/g, function(d){ return AR[+d]; }); };
    var label = foot.querySelector("[data-fsval]");
    function applyPct(){
      pct = Math.max(85, Math.min(140, pct));
      document.documentElement.style.fontSize = pct + "%";
      label.textContent = ar(pct) + "٪";
      try{ localStorage.setItem("sami.font", String(pct)); }catch(e){}
    }
    applyPct();
    foot.addEventListener("click", function(e){
      var b = e.target.closest("[data-fs]"); if (!b) return;
      e.stopPropagation();
      pct += (b.dataset.fs === "up" ? 10 : -10);
      applyPct();
    });

    btn.addEventListener("click", function(e){
      e.stopPropagation();
      if (wrap.dataset.open === "1") close(wrap); else open(wrap);
    });
    document.addEventListener("click", function(e){
      if (wrap.dataset.open === "1" && !wrap.contains(e.target) && !(wrap.__scMenu && wrap.__scMenu.contains(e.target))) close(wrap);
    });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape") close(wrap); });
    sync(wrap);
  }
  function place(w){
    var menu = w.__scMenu || w.querySelector(".sc-menu");
    var btn = w.__anchor || w.querySelector(".sc-btn");
    if (!menu || !btn) return;
    var b = btn.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var vw = window.innerWidth || document.documentElement.clientWidth;
    menu.style.position = "fixed";
    menu.style.width = Math.min(236, vw - 16) + "px";
    menu.style.right = "auto";
    var h = menu.offsetHeight || 400;
    var wd = menu.offsetWidth || 236;
    var below = vh - b.bottom - 8, above = b.top - 8;
    var top = (below >= h || below >= above) ? (b.bottom + 8) : (b.top - h - 8);
    top = Math.max(8, Math.min(vh - h - 8, top));
    var left = Math.min(Math.max(8, b.right - wd), vw - wd - 8);
    menu.style.top = Math.round(top) + "px";
    menu.style.bottom = "auto";
    menu.style.left = Math.round(left) + "px";
  }
  function open(w){
    var menu = w.querySelector(".sc-menu");
    w.dataset.open = "1";
    if (menu.parentElement !== document.body) { w.__scHome = w; document.body.appendChild(menu); }
    menu.hidden = false;
    w.querySelector(".sc-btn").setAttribute("aria-expanded","true");
    place(w);
    if (!window.__scPlaceBound) {
      window.__scPlaceBound = 1;
      window.addEventListener("resize", function(){ document.querySelectorAll('.sc-wrap[data-open="1"]').forEach(place); });
      window.addEventListener("scroll", function(){ document.querySelectorAll('.sc-wrap[data-open="1"]').forEach(place); }, {passive:true});
    }
  }
  function close(w){
    var menu = w.__scMenu || w.querySelector(".sc-menu");
    w.dataset.open = "0";
    if (menu) { menu.hidden = true; if (menu.parentElement === document.body) w.appendChild(menu); }
    w.querySelector(".sc-btn").setAttribute("aria-expanded","false");
  }
  function sync(w){
    var cur = get();
    w.querySelectorAll(".sc-sw").forEach(function(b){ b.setAttribute("aria-checked", b.dataset.k === cur ? "true":"false"); });
  }
  function init(){ document.querySelectorAll(".sc-wrap").forEach(build); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.SamiColors = {
    themes: THEMES,
    current: get,
    set: function(t){ set(t); document.querySelectorAll(".sc-wrap").forEach(sync);
      document.dispatchEvent(new CustomEvent("sami:theme",{detail:{theme:t}})); }
  };
})();

;
/* ==== sh-app.js ==== */

(function(){
  "use strict";
  var FAV_KEY="sh_favs_v2", REC_KEY="sh_recent_v2", TH_KEY="sh_theme", LG_KEY="sh_lang";
  var IWAUD = {};
  var S = SHEIKHS;
  var TEXTS = [];
  var MANIFEST = {"abdulhakim":{"f":["e933.json"],"s":2,"e":30},"abdulbasit":{"f":["e932.json"],"s":4,"e":108},"hamza_yusuf":{"f":["e933.json"],"s":7,"e":89},"samir":{"f":["e1.json"],"s":8,"e":105},"huwaini":{"f":["e1.json"],"s":8,"e":162},"badr":{"f":["e1.json"],"s":11,"e":114},"shouman":{"f":["e1.json"],"s":14,"e":224},"saydah":{"f":["e1.json"],"s":1,"e":430},"sharawi":{"f":["e1.json"],"s":8,"e":193},"hassan":{"f":["e1.json"],"s":6,"e":173},"uthaymeen":{"f":["e1.json","e2.json","e3.json"],"s":8,"e":1944},"kamali":{"f":["e3.json"],"s":8,"e":365},"abdelkafy":{"f":["e3.json"],"s":9,"e":213},"ibnbaz":{"f":["e3.json","e4.json"],"s":8,"e":1472},"fawzan":{"f":["e4.json"],"s":8,"e":229},"munajjid":{"f":["e4.json"],"s":8,"e":169},"yaqoub":{"f":["e4.json"],"s":8,"e":177},"masry":{"f":["e20.json","e4.json","e5.json"],"s":23,"e":732},"adwy":{"f":["e5.json"],"s":8,"e":592},"badr_abdulrazzaq":{"f":["e5.json","e6.json"],"s":8,"e":1760},"khudair":{"f":["e6.json"],"s":8,"e":126},"jibrin":{"f":["e6.json"],"s":8,"e":167},"shathri":{"f":["e6.json"],"s":7,"e":164},"shinqiti":{"f":["e6.json"],"s":8,"e":255},"deddo":{"f":["e6.json","e7.json"],"s":8,"e":627},"nabuls":{"f":["e7.json"],"s":12,"e":252},"ahmad_sayyed":{"f":["e7.json"],"s":12,"e":141},"ruhaily":{"f":["e28.json","e7.json"],"s":12,"e":50},"salih_alalsheikh":{"f":["e7.json","e8.json"],"s":12,"e":757},"khathlan":{"f":["e8.json"],"s":12,"e":550},"masaed_tayyar":{"f":["e8.json"],"s":12,"e":293},"bazmool":{"f":["e8.json"],"s":7,"e":54},"osaimi":{"f":["e8.json"],"s":12,"e":173},"sudais":{"f":["e8.json"],"s":4,"e":168},"bin_mesfr":{"f":["e8.json"],"s":9,"e":66},"khaled_rashed":{"f":["e28.json","e8.json","e9.json"],"s":4,"e":1799},"abdallah_kamel":{"f":["e9.json"],"s":12,"e":197},"alnaqeb":{"f":["e9.json"],"s":12,"e":145},"turki_ghamdi":{"f":["e9.json"],"s":7,"e":151},"ali_gomaa":{"f":["e10.json","e9.json"],"s":20,"e":452},"osama_azhari":{"f":["e10.json"],"s":11,"e":103},"muaiqly":{"f":["e10.json"],"s":11,"e":278},"mosleh":{"f":["e10.json"],"s":13,"e":178},"saad_ghamdi":{"f":["e10.json"],"s":17,"e":304},"afasy":{"f":["e10.json","e11.json"],"s":17,"e":1610},"sergany":{"f":["e11.json"],"s":15,"e":432},"kishk":{"f":["e11.json","e12.json"],"s":8,"e":5210},"qaradawi":{"f":["e14.json"],"s":21,"e":69},"haitham_talaat":{"f":["e14.json"],"s":13,"e":127},"awadi":{"f":["e14.json","e15.json"],"s":12,"e":351},"barrak":{"f":["e15.json"],"s":16,"e":625},"ghafis":{"f":["e15.json"],"s":21,"e":284},"sadhan":{"f":["e15.json","e16.json"],"s":19,"e":748},"ghunaiman":{"f":["e16.json"],"s":21,"e":579},"shanqiti_ali":{"f":["e16.json","e17.json","e28.json"],"s":22,"e":1081},"muqaddam":{"f":["e17.json"],"s":19,"e":486},"yousri":{"f":["e17.json","e28.json"],"s":17,"e":343},"hotaybah":{"f":["e17.json"],"s":12,"e":173},"mashhour":{"f":["e17.json","e18.json"],"s":21,"e":405},"hazmi":{"f":["e18.json"],"s":16,"e":135},"hosny":{"f":["e18.json"],"s":19,"e":622},"amr_khaled":{"f":["e18.json"],"s":17,"e":427},"habib_omar":{"f":["e18.json"],"s":14,"e":337},"bin_bayyah":{"f":["e18.json","e19.json"],"s":19,"e":277},"jifri":{"f":["e19.json"],"s":12,"e":206},"salem":{"f":["e19.json"],"s":19,"e":745},"hashim":{"f":["e19.json"],"s":15,"e":147},"khaled_aljalil":{"f":["e22.json"],"s":12,"e":442},"yasser_dosari":{"f":["e23.json"],"s":12,"e":149},"ayed_qarni":{"f":["e23.json"],"s":12,"e":287},"alarefi":{"f":["e21.json"],"s":12,"e":756},"shuraim":{"f":["e23.json"],"s":12,"e":250},"juhani":{"f":["e22.json"],"s":12,"e":481},"kandari":{"f":["e23.json"],"s":12,"e":222},"abdelmaqsoud":{"f":["e24.json"],"s":12,"e":129},"zakir_naik":{"f":["e23.json"],"s":12,"e":253},"abu_shady":{"f":["e23.json"],"s":12,"e":275},"muqbil":{"f":["e23.json"],"s":12,"e":172},"imam_mohammed":{"f":["e21.json"],"s":12,"e":719},"shams_alddin":{"f":["e24.json"],"s":12,"e":105},"elsawy":{"f":["e22.json"],"s":12,"e":331},"maghamsi":{"f":["e25.json","e4.json"],"s":19,"e":997},"alawdah":{"f":["e26.json"],"s":12,"e":358},"filakawy":{"f":["e25.json"],"s":7,"e":363},"al_saad":{"f":["e8.json"],"s":12,"e":290},"al_qusayr":{"f":["e25.json"],"s":12,"e":270},"alkhamees":{"f":["e29.json"],"s":4,"e":130},"alawadhy":{"f":["e29.json"],"s":4,"e":88},"ghaleez":{"f":["e29.json"],"s":4,"e":100},"hazimi":{"f":["e29.json"],"s":4,"e":73},"elamri":{"f":["e29.json"],"s":4,"e":123},"shaal":{"f":["e29.json"],"s":3,"e":62},"nufais":{"f":["e29.json"],"s":4,"e":66},"yaqoubi":{"f":["e29.json"],"s":4,"e":96},"swaid":{"f":["e29.json"],"s":4,"e":106},"rifat":{"f":["e29.json"],"s":4,"e":153},"karima":{"f":["e29.json"],"s":2,"e":30},"masrawi":{"f":["e29.json"],"s":4,"e":106},"ramadan":{"f":["e29.json"],"s":4,"e":68},"hosari":{"f":["e900.json"],"s":8,"e":178},"minshawi":{"f":["e900.json"],"s":9,"e":184},"mustafa_ismail":{"f":["e900.json"],"s":9,"e":172},"samarrai":{"f":["e900.json"],"s":10,"e":111},"hulaibi":{"f":["e900.json"],"s":5,"e":78},"bouti":{"f":["e901.json"],"s":7,"e":70},"sabouni":{"f":["e901.json"],"s":8,"e":214},"hawali":{"f":["e901.json"],"s":1,"e":23},"tantawi":{"f":["e901.json"],"s":8,"e":27},"said_abdulazim":{"f":["e901.json"],"s":1,"e":30},"jasem":{"f":["e910.json"],"s":7,"e":140},"laheedan":{"f":["e911.json"],"s":30,"e":1185},"abbad":{"f":["e911.json"],"s":30,"e":969},"mutlaq":{"f":["e920.json"],"s":75,"e":1535},"khaderi":{"f":["e921.json"],"s":16,"e":235},"rushdy":{"f":["e930.json"],"s":19,"e":788},"abuzayd":{"f":["e931.json"],"s":98,"e":1930},"elbeialy":{"f":["e-new1.json"],"s":29,"e":828},"amgad_samir":{"f":["e-new1.json"],"s":15,"e":127},"saeed_foudah":{"f":["e-new1.json"],"s":14,"e":77},"jami":{"f":["e-jami.json"],"s":23,"e":505}};
  var EPCACHE = {};
  (function loadTexts(){
    try{
      fetch("texts.json?v=2&t="+Date.now(),{cache:"reload"}).then(function(r){ return r.json(); }).then(function(d){
        if(d && d.length){ TEXTS = d; var p0=parse()[0]; if(p0==="texts"||p0==="text"||p0===undefined||p0===null) render(); }
      }).catch(function(){});
    }catch(e){}
  })();
  var byId = {};
  var SERIES = [];
  S.forEach(function(sh){
    byId[sh.id]=sh;
    Object.keys(sh.groups).forEach(function(g){
      sh.groups[g].forEach(function(it){
        SERIES.push({sid:sh.id, sname:sh.name, grad:sh.grad, g:g, title:it[0], pid:it[1]});
      });
    });
  });
  var START = [["ghunaiman", "PL_djo6pqIN8XdT88FA5QZwRB5rX8O8XXA", 19],["ghafis", "PLcm8QRf2RVexn6FZXeHVnujBiVfXnPK_d", 14],["haitham_talaat", "PLN2jADncOIAL_826zvO8X9o02-iMt-FpO", 21],["mashhour", "PLlSEDIHaODT8rfmfx65nRTLillgGTs15g", 22],["salem", "PLd0FYTQn8z5QxKCpdyIOPsLXTy0P6C31-", 22],["ali_gomaa", "PLxQnfwkf6kshnAKDutYxRFoaSz7XvapnK", 21],["masaed_tayyar", "PLX0-DYnnqJiY", 16],["saad", "PLboI_eyU3PoAZObR2DV45ooq2uS8W9TsX", 18],["badr", "PL8UwzNzHw2CKocnWv4tPiM-yhCn5jToxk", 21],["bin_bayyah", "PLkf1udXg9xYrUxcI0xb1smCClMjyrixBY", 21],["habib_omar", "PLOADiPB0WF8s", 19],["jifri", "PLoIHYx0vytqi2isoVOLEkK3DL4cltGx7C", 18],["samir", "PLSUcSqxe9RhwE4iBpmeZWX1seiWpRG76T", 20],["hashim", "PLh0FnfXb7wwBj6GVkE_q_yuC_9_NTTmhJ", 19],["ahmad_sayyed", "PLZmiPrHYOIsR8BQzb8IVbFthVbJzZxaQh", 14],["huwaini", "PLDB02248FB45AF4BE", 20],["uthaymeen", "PLP0d2ugMIBds", 19]];
  var shTopic = "";
  var shQuery = "";
  var ENX = {n:{},t:{},b:{}};
  var FACTS_EN = {v:{},l:{},s:{},src:{}};
  function loadI18n(){
    try{
      fetch("i18n_en.json?v=2").then(function(r){ return r.json(); }).then(function(d){
        if(d && d.n){ ENX = d; try{ localizeSeries(); }catch(e){} if(L!=="ar"){ render(); } }
      fetch("facts_en.json?v=1").then(function(r){ return r.json(); }).then(function(f){ if(f && f.v){ FACTS_EN = f; if(L!=="ar"){ render(); } } }).catch(function(){});
      }).catch(function(){});
    }catch(e){}
  }
  var BOOKS_LOADED = false;
  function loadBooks(){
    if(BOOKS_LOADED) return;
    BOOKS_LOADED = true;
    try{
      fetch("books2.json?v=4&t="+Date.now()).then(function(r){ return r.json(); }).then(function(d){
        var n = 0;
        Object.keys(d).forEach(function(sid){
          var sh = byId[sid];
          if(!sh) return;
          var page = (d[sid].p||"").replace(/ /g,"_");
          var u = d[sid].u || "";
          var add = (d[sid].b||[]).map(function(x){ return {t:x[0], c:x[1], u:u}; });
          sh.books = (sh.books||[]).concat(add);
          n += add.length;
        });
        if(n) render();
      }).catch(function(){});
    }catch(e){}
  }
  function shLatin(sh){ return (L!=="ar" && ENX.n && ENX.n[sh.id]) ? ENX.n[sh.id] : ""; }
  function shFacts(sh){ return (L!=="ar" && sh.facts_en && sh.facts_en.length) ? sh.facts_en : (sh.facts||[]); }
  function txMeta(x){
    if(L==="ar"||!TXT_EN[x.id]) return {t:x.t, c:x.c, a:x.a};
    var e=TXT_EN[x.id]; return {t:e.t||x.t, c:e.c||x.c, a:e.a||x.a};
  }
  function eraEn(v){
    if(L==="ar"||!v) return v;
    var t=String(v);
    t=t.split("نحو").join("c. ").split("معاصر").join("Contemporary").split("ولد").join("b. ").split("ق.هـ").join("BH");
    t=t.split("هـ").join(" AH");
    t=t.replace(/(\d)\s*م(?![A-Za-z])/g,"$1 CE");
    t=t.replace(/(^|\s)ت\s+/g,"$1d. ");
    return t.replace(/\s+/g," ").trim();
  }
  function shBio(sh){ return (L!=="ar" && ENX.b && ENX.b[sh.id]) ? ENX.b[sh.id] : sh.bio; }
  /* في الإنجليزية: عناوين السلاسل وأسماء الشيوخ جوه البيانات نفسها */
  function localizeSeries(){
    SERIES.forEach(function(it){
      if(it.title_ar===undefined) it.title_ar = it.title;
      if(it.sname_ar===undefined) it.sname_ar = it.sname;
      it.title = (L!=="ar" && ENX.t && ENX.t[it.title_ar]) ? ENX.t[it.title_ar] : it.title_ar;
      it.sname = (L!=="ar" && ENX.n && ENX.n[it.sid]) ? ENX.n[it.sid] : it.sname_ar;
    });
  }
  function shTag(sh){ if(L==="ar") return sh.tag; return TAG_EN[sh.tag] || (ENX.t && ENX.t[sh.tag]) || sh.tag; }
  function nameHtml(sh){
    var lat = shLatin(sh);
    return esc(sh.name) + (lat ? '<span class="lat">'+esc(lat)+'</span>' : '');
  }
  var LAST_KEY="sh_last_v3", SHF_KEY="sh_shfav_v1";
  function shFavs(){ return load(SHF_KEY,[]); }
  function isShFav(id){ return shFavs().indexOf(id)>=0; }
  function toggleShFav(id){
    var list=shFavs(), i=list.indexOf(id);
    if(i>=0){ list.splice(i,1); toast(t("shfav_removed")); }
    else { list.unshift(id); toast(t("shfav_added")); }
    store(SHF_KEY,list); return i<0;
  }
  function setLast(o){ store(LAST_KEY,o); }
  function getLast(){ var v=load(LAST_KEY,null); return (v && v.pid) ? v : null; }
  function qiblaBearing(lat,lon){
    var p1=lat*Math.PI/180, p2=21.4225*Math.PI/180, dl=(39.8262-lon)*Math.PI/180;
    var y=Math.sin(dl), x=Math.cos(p1)*Math.tan(p2)-Math.sin(p1)*Math.cos(dl);
    var th=Math.atan2(y,x)*180/Math.PI;
    return (th+360)%360;
  }
  function pad2b(n){ return (n<10?"0":"")+n; }
  var TOPICS = [];
  SERIES.forEach(function(x){ if(TOPICS.indexOf(x.g)<0) TOPICS.push(x.g); });
  var app = document.getElementById("app");
  var STATIC_HOME_HTML = app ? app.innerHTML : "";
  var qEl = document.getElementById("q");
  var toastEl = document.getElementById("toast");
  var deferredPrompt = null;

  /* ---------------- languages ---------------- */
  var LANGS = [["ar","العربية"],["en","English"]];
  var T = {
    ar:{tagline:"خطب ودروس وسلاسل على يوتيوب",search:"ابحث باسم شيخ أو عنوان سلسلة أو موضوع…",hero_h:"خطب ودروس وسلاسل علمية",hero_p:"مكتبة مرتبة لأبرز الدعاة، تُعرض عبر يوتيوب. اختر شيخًا أو موضوعًا وابدأ الاستماع.",bio_src_h:"السيرة بمصادرها",sheikhs:"شيخ",series:"سلسلة",topics:"موضوع",daily:"ابدأ بسلسلة النهارده",by_topic:"تصفح بالموضوع",sheikhs_h:"الشيوخ",recent:"آخر ما استمعت",favs:"مفضلتي",fav_added:"اتضافت لمفضلتك ★",fav_removed:"اتشالت من مفضلتك",home:"→ الرئيسية",all_sheikhs:"→ كل الشيوخ",channel:"القناة الرسمية",share:"مشاركة",play:"تشغيل",yt:"افتح على يوتيوب",cover:"اضغط للتشغيل — القائمة كاملة من القناة الرسمية",more:"سلاسل أخرى لنفس الشيخ",note_sheikh:"الشيخ",note_group:"القسم",note_rights:"المادة تُشغَّل من قناة الشيخ الرسمية على يوتيوب، والحقوق لأصحابها.",rights:"<b>حقوق المحتوى:</b> الموسوعة لا تستضيف ولا تعيد رفع أي مادة مرئية أو مسموعة. كل المشغلات تعرض المحتوى مباشرة من القنوات الرسمية لأصحابه على يوتيوب، والحقوق تعود لهم. الموسوعة مجانية وبلا إعلانات، وتحتاج اتصالًا بالإنترنت للتشغيل.",results:"نتائج البحث عن",nores_t:"لا توجد نتائج",nores_p:"جرّب كلمة أخرى مثل «السيرة» أو «التوبة» أو اسم شيخ.",favs_empty_t:"مفضلتك فاضية",favs_empty_p:"دوس على النجمة ★ جنب أي سلسلة وهتلاقيها هنا على طول، حتى لو قفلت الموقع.",inst_t:"ثبّت الموسوعة على شاشتك",inst_p:"زي أي تطبيق، تفتح بضغطة من غير ما تدور على الرابط.",inst_1:"أندرويد: من قائمة المتصفح ⋮ اختار «إضافة إلى الشاشة الرئيسية».",inst_2:"آيفون: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».",inst_3:"كمبيوتر (كروم): أيقونة التثبيت ⊕ في شريط العنوان.",inst_btn:"ثبّت التطبيق",visitors:"زائر",installs:"تثبيت",foot1:"موسوعة الشيوخ — صدقة جارية",all_links:"كل روابطي",foot2:"© ٢٠٢٦ سامي صالح — جميع الحقوق محفوظة",inst_guide_t:"طريقة التثبيت على جهازك",inst_done:"التطبيق متثبت عندك بالفعل، افتحه من أيقونته على الشاشة الرئيسية.",inst_guide_android:"١) افتح قائمة كروم ⋮ فوق على اليمين.<br>٢) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».<br>٣) أكّد «إضافة».",inst_guide_ios:"١) دوس زر المشاركة تحت.<br>٢) اختار «إضافة إلى الشاشة الرئيسية».<br>٣) دوس «إضافة».",inst_guide_desktop:"دوس أيقونة التثبيت في شريط العنوان، أو من قائمة كروم ⋮ اختار «تثبيت».",close:"تمام",fs_t:"حجم الخط",app_t:"التطبيق",app_p:"ثبّت الموسوعة على شاشتك تفتحها بضغطة، من غير ما تدور على الرابط كل مرة.",app_note:"مجاني بالكامل، بلا إعلانات، ومن غير أي تتبع شخصي. التثبيت بيتم من المتصفح نفسه.",books_h:"مؤلفاته",books_src:"المصدر",books_note:"الكتب هنا للتعريف فقط — مفيش أي ملف مرفوع على الموقع. المصدر: ويكيبيديا العربية.",tools_t:"أدوات نافعة",tools_p:"أدوات بسيطة تشتغل على طول من غير تسجيل ولا تتبع: مواقيت الصلاة، التاريخ الهجري، حاسبة الزكاة، وعداد التسبيح.",prayer_t:"مواقيت الصلاة النهارده",prayer_city:"المدينة",prayer_loc:"حدد موقعي",prayer_here:"موقعك الحالي",prayer_loading:"بنجيب المواقيت…",prayer_err:"مش قادر أجيب المواقيت دلوقتي، جرّب تاني.",retry:"جرّب تاني",prayer_next:"الصلاة الجاية:",fajr:"الفجر",sunrise:"الشروق",dhuhr:"الظهر",asr:"العصر",maghrib:"المغرب",isha:"العشاء",hijri_t:"التاريخ الهجري",zakat_t:"حاسبة الزكاة",zakat_amount:"المبلغ",zakat_calc:"احسب",zakat_res:"زكاة واجبة (2.5%)",zakat_note:"زكاة المال 2.5% من المال اللي بلغ النصاب وحال عليه الحول. النصاب يعادل 85 جرام ذهب تقريبًا.",tasbih_t:"عداد التسبيح",tasbih_hint:"اضغط للتسبيح",tasbih_reset:"تصفير العداد",tools_note:"كل الأدوات بتشتغل جوه المتصفح، ومفيش أي بيانات بتطلع من جهازك — المواقيت بس بتيجي من خدمة Aladhan المفتوحة.",texts_t:"مكتبة المتون",texts_p:"متون علمية كاملة تقراها من الموقع من غير تحميل: أصول الدين والعقيدة، بنصها الأصلي ومصدرها.",texts_all:"→ كل المتون",texts_src:"المصدر الأصلي",texts_paras:"فقرة",texts_lic:"الحقوق: المؤلفات دي قديمة وحقوق مؤلفيها منتهية (ملكية عامة)، والنسخة الرقمية مأخوذة من ويكي مصدر تحت رخصة المشاع الإبداعي — نسبة المصنف والمشاركة بالمثل 4.0 (CC BY-SA 4.0)، وكل متن في صفحته لينك مصدره.",site_name:"موسوعة الشيوخ",lessons:"الدروس والسلاسل",tools_short:"أدوات",lang:"اللغة",notfound_t:"الصفحة مش موجودة",notfound_b:"ارجع للرئيسية",content_note:"مواد الشيوخ صوتية بالعربية.",lang_note:"واجهة الموقع بالعربية فقط للمحتوى، والترجمة للواجهة."},
    en:{bio_src_h:"Biography with its sources",tagline:"Sermons, lessons and series from official channels",search:"Search a scholar, a series or a topic…",hero_h:"Sermons, lessons and study series",hero_p:"A curated library of leading preachers, played directly from their official YouTube channels. Pick a scholar or a topic and start listening.",sheikhs:"scholars",series:"series",topics:"topics",daily:"Start with today's series",by_topic:"Browse by topic",sheikhs_h:"Scholars",recent:"Recently played",favs:"My favourites",fav_added:"Added to favourites ★",fav_removed:"Removed from favourites",home:"→ Home",all_sheikhs:"→ All scholars",channel:"Official channel",share:"Share",play:"Play",yt:"Open on YouTube",cover:"Tap to play — the full playlist from the official channel",more:"More series by this scholar",note_sheikh:"Scholar",note_group:"Section",note_rights:"The material plays from the scholar's official YouTube channel; all rights belong to its owners.",rights:"<b>Content rights:</b> this library hosts nothing. Every player streams directly from the owner's official YouTube channel. The site is free, has no ads, and needs an internet connection to play.",results:"Results for",nores_t:"No results",nores_p:"Try another word such as “Seerah”, “Repentance”, or a scholar's name.",favs_empty_t:"Your favourites are empty",favs_empty_p:"Tap the ★ next to any series and it will stay here, even after you close the site.",inst_t:"Install the library on your screen",inst_p:"Like an app: one tap to open, no searching for the link.",inst_1:"Android: browser menu ⋮ → “Add to Home screen”.",inst_2:"iPhone: Share → “Add to Home Screen”.",inst_3:"Desktop Chrome: the install icon ⊕ in the address bar.",inst_btn:"Install the app",visitors:"visitors",installs:"installs",foot1:"Encyclopedia of Scholars — a ongoing charity • All material plays from the owners' official channels",all_links:"All my links",foot2:"© 2026 Sami Saleh — All rights reserved",inst_guide_t:"Install on your device",inst_done:"The app is already installed — open it from its icon on your home screen.",inst_guide_android:"1) Open Chrome's menu (top right).<br>2) Choose Install app or Add to Home screen.<br>3) Confirm Add.",inst_guide_ios:"1) Tap Share.<br>2) Choose Add to Home Screen.<br>3) Tap Add.",inst_guide_desktop:"Click the install icon in the address bar, or Chrome menu then Install.",close:"Got it",fs_t:"Text size",app_t:"The app",app_p:"Install the library on your screen and open it with one tap, without hunting for the link.",app_note:"Completely free, no ads, no personal tracking. Installation is done by the browser itself.",books_h:"His works",books_src:"Source",books_note:"Listed for reference only — no files are hosted here. Source: Arabic Wikipedia.",tools_t:"Useful tools",tools_p:"Simple tools that work instantly, no sign-up and no tracking: prayer times, the Hijri date, a zakat calculator and a dhikr counter.",prayer_t:"Prayer times today",prayer_city:"City",prayer_loc:"Use my location",prayer_here:"Your location",prayer_loading:"Loading prayer times…",prayer_err:"Could not load prayer times right now, try again.",retry:"Try again",prayer_next:"Next prayer:",fajr:"Fajr",sunrise:"Sunrise",dhuhr:"Dhuhr",asr:"Asr",maghrib:"Maghrib",isha:"Isha",hijri_t:"Hijri date",zakat_t:"Zakat calculator",zakat_amount:"Amount",zakat_calc:"Calculate",zakat_res:"zakat due (2.5%)",zakat_note:"Zakat on money is 2.5% of wealth that reached the nisab and was held for a full lunar year. The nisab is about 85 grams of gold.",tasbih_t:"Dhikr counter",tasbih_hint:"Tap to count",tasbih_reset:"Reset",tools_note:"All tools run inside your browser and nothing leaves your device — only prayer times come from the open Aladhan service.",texts_t:"Text library",texts_p:"Complete classical texts you can read right here without downloading: creed and foundations, in their original wording with their source.",texts_all:"→ All texts",texts_src:"Original source",texts_paras:"paragraphs",texts_lic:"Rights: these works are old and out of copyright (public domain); the digital text comes from Wikisource under the Creative Commons Attribution-ShareAlike 4.0 licence (CC BY-SA 4.0), and every text links to its source.",site_name:"Encyclopedia of Scholars",lessons:"Lessons & series",tools_short:"Tools",lang:"Language",notfound_t:"Page not found",notfound_b:"Back to home",content_note:"The scholars' audio material is in Arabic.",lang_note:"Interface translated; the content itself is Arabic audio."},
    fr:{tagline:"Prêches, cours et séries des chaînes officielles",search:"Rechercher un savant, une série ou un thème…",hero_h:"Prêches, cours et séries",hero_p:"Une bibliothèque des grands prédicateurs, lue directement depuis leurs chaînes YouTube officielles. Choisissez un savant ou un thème et écoutez.",sheikhs:"savants",series:"séries",topics:"thèmes",daily:"Commencez par la série du jour",by_topic:"Parcourir par thème",sheikhs_h:"Les savants",recent:"Écoutés récemment",favs:"Mes favoris",fav_added:"Ajouté aux favoris ★",fav_removed:"Retiré des favoris",home:"→ Accueil",all_sheikhs:"→ Tous les savants",channel:"Chaîne officielle",share:"Partager",play:"Lire",yt:"Ouvrir sur YouTube",cover:"Touchez pour lire — la liste complète de la chaîne officielle",more:"Autres séries de ce savant",note_sheikh:"Savant",note_group:"Section",note_rights:"La vidéo est lue depuis la chaîne YouTube officielle du savant ; les droits appartiennent à leurs auteurs.",rights:"<b>Droits :</b> cette bibliothèque n'héberge rien. Chaque lecteur diffuse directement depuis la chaîne officielle. Site gratuit, sans publicité, connexion internet requise.",results:"Résultats pour",nores_t:"Aucun résultat",nores_p:"Essayez un autre mot : « Sira », « Repentir », ou le nom d'un savant.",favs_empty_t:"Vos favoris sont vides",favs_empty_p:"Touchez ★ à côté d'une série et elle restera ici.",inst_t:"Installer la bibliothèque",inst_p:"Comme une application : un geste pour ouvrir.",inst_1:"Android : menu du navigateur ⋮ → « Ajouter à l'écran d'accueil ».",inst_2:"iPhone : Partager → « Sur l'écran d'accueil ».",inst_3:"Chrome bureau : icône ⊕ dans la barre d'adresse.",inst_btn:"Installer",visitors:"visiteurs",installs:"installations",foot1:"Encyclopédie des savants — une charité continue • Tout est diffusé depuis les chaînes officielles",foot2:"© Sami Saleh 2026 — Tous droits réservés",lang:"Langue",notfound_t:"Page introuvable",notfound_b:"Retour à l'accueil",content_note:"Les cours des savants sont en arabe.",lang_note:"Interface traduite ; le contenu est en arabe."},
    es:{tagline:"Jutbas, lecciones y series de los canales oficiales",search:"Buscar un sabio, una serie o un tema…",hero_h:"Jutbas, lecciones y series",hero_p:"Una biblioteca de los principales predicadores, reproducida directamente desde sus canales oficiales de YouTube. Elige un sabio o un tema y escucha.",sheikhs:"sabios",series:"series",topics:"temas",daily:"Empieza con la serie de hoy",by_topic:"Explorar por tema",sheikhs_h:"Los sabios",recent:"Escuchado hace poco",favs:"Mis favoritos",fav_added:"Añadido a favoritos ★",fav_removed:"Eliminado de favoritos",home:"→ Inicio",all_sheikhs:"→ Todos los sabios",channel:"Canal oficial",share:"Compartir",play:"Reproducir",yt:"Abrir en YouTube",cover:"Toca para reproducir — la lista completa del canal oficial",more:"Más series de este sabio",note_sheikh:"Sabio",note_group:"Sección",note_rights:"El material se reproduce desde el canal oficial del sabio; los derechos son de sus dueños.",rights:"<b>Derechos:</b> esta biblioteca no aloja nada. Cada reproductor emite directamente desde el canal oficial. Gratis, sin anuncios, requiere internet.",results:"Resultados de",nores_t:"Sin resultados",nores_p:"Prueba otra palabra: «Sira», «Arrepentimiento» o el nombre de un sabio.",favs_empty_t:"Tus favoritos están vacíos",favs_empty_p:"Toca la ★ junto a cualquier serie y se quedará aquí.",inst_t:"Instala la biblioteca",inst_p:"Como una app: se abre con un toque.",inst_1:"Android: menú del navegador ⋮ → «Añadir a pantalla de inicio».",inst_2:"iPhone: Compartir → «Añadir a pantalla de inicio».",inst_3:"Chrome de escritorio: icono ⊕ en la barra de direcciones.",inst_btn:"Instalar",visitors:"visitantes",installs:"instalaciones",foot1:"Enciclopedia de los sabios — caridad continua • Todo se reproduce desde los canales oficiales",foot2:"© Sami Saleh 2026 — Todos los derechos reservados",lang:"Idioma",notfound_t:"Página no encontrada",notfound_b:"Volver al inicio",content_note:"El material de los sabios es en árabe.",lang_note:"Interfaz traducida; el contenido es en árabe."},
    tr:{tagline:"Resmî kanallardan hutbeler, dersler ve seriler",search:"Hoca, seri veya konu ara…",hero_h:"Hutbeler, dersler ve ilim serileri",hero_p:"Önde gelen davetçilerin kütüphanesi; doğrudan resmî YouTube kanallarından oynatılır. Bir hoca veya konu seçin ve dinlemeye başlayın.",sheikhs:"hoca",series:"seri",topics:"konu",daily:"Bugünün serisiyle başla",by_topic:"Konuya göre göz at",sheikhs_h:"Hocalar",recent:"Son dinlenenler",favs:"Favorilerim",fav_added:"Favorilere eklendi ★",fav_removed:"Favorilerden çıkarıldı",home:"→ Ana sayfa",all_sheikhs:"→ Tüm hocalar",channel:"Resmî kanal",share:"Paylaş",play:"Oynat",yt:"YouTube'da aç",cover:"Oynatmak için dokunun — resmî kanaldan tam liste",more:"Bu hocanın diğer serileri",note_sheikh:"Hoca",note_group:"Bölüm",note_rights:"İçerik hocanın resmî YouTube kanalından oynatılır; haklar sahiplerine aittir.",rights:"<b>Telif:</b> bu kütüphane hiçbir içerik barındırmaz. Her oynatıcı doğrudan resmî kanaldan yayın yapar. Ücretsizdir, reklam yoktur, internet gerekir.",results:"Arama sonuçları",nores_t:"Sonuç yok",nores_p:"Başka bir kelime deneyin: «Siyer», «Tevbe» veya bir hoca adı.",favs_empty_t:"Favorileriniz boş",favs_empty_p:"Herhangi bir serinin yanındaki ★ simgesine dokunun.",inst_t:"Kütüphaneyi yükle",inst_p:"Bir uygulama gibi: tek dokunuşla açılır.",inst_1:"Android: tarayıcı menüsü ⋮ → «Ana ekrana ekle».",inst_2:"iPhone: Paylaş → «Ana Ekrana Ekle».",inst_3:"Masaüstü Chrome: adres çubuğundaki ⊕ simgesi.",inst_btn:"Uygulamayı yükle",visitors:"ziyaretçi",installs:"yükleme",foot1:"Âlimler Ansiklopedisi — sadaka-i cariye • Tüm içerik resmî kanallardan oynatılır",foot2:"© Sami Saleh 2026 — Tüm hakları saklıdır",lang:"Dil",notfound_t:"Sayfa bulunamadı",notfound_b:"Ana sayfaya dön",content_note:"Hocaların içeriği Arapçadır.",lang_note:"Arayüz çevrildi; içerik Arapçadır."},
    id:{tagline:"Khotbah, kajian dan serial dari kanal resmi",search:"Cari ulama, serial atau tema…",hero_h:"Khotbah, kajian dan serial ilmu",hero_p:"Perpustakaan para dai terkemuka, diputar langsung dari kanal YouTube resmi mereka. Pilih ulama atau tema lalu mulai mendengarkan.",sheikhs:"ulama",series:"serial",topics:"tema",daily:"Mulai dengan serial hari ini",by_topic:"Jelajahi menurut tema",sheikhs_h:"Para ulama",recent:"Terakhir didengar",favs:"Favorit saya",fav_added:"Ditambahkan ke favorit ★",fav_removed:"Dihapus dari favorit",home:"→ Beranda",all_sheikhs:"→ Semua ulama",channel:"Kanal resmi",share:"Bagikan",play:"Putar",yt:"Buka di YouTube",cover:"Ketuk untuk memutar — daftar lengkap dari kanal resmi",more:"Serial lain dari ulama ini",note_sheikh:"Ulama",note_group:"Bagian",note_rights:"Materi diputar dari kanal YouTube resmi ulama; hak milik pemiliknya.",rights:"<b>Hak konten:</b> perpustakaan ini tidak menyimpan apa pun. Semua pemutar menyiarkan langsung dari kanal resmi. Gratis, tanpa iklan, perlu internet.",results:"Hasil pencarian",nores_t:"Tidak ada hasil",nores_p:"Coba kata lain: «Sirah», «Taubat», atau nama ulama.",favs_empty_t:"Favorit Anda kosong",favs_empty_p:"Ketuk ★ di samping serial mana pun dan akan tersimpan di sini.",inst_t:"Pasang perpustakaan ini",inst_p:"Seperti aplikasi: sekali ketuk langsung terbuka.",inst_1:"Android: menu peramban ⋮ → «Tambahkan ke layar utama».",inst_2:"iPhone: Bagikan → «Tambahkan ke Layar Utama».",inst_3:"Chrome desktop: ikon ⊕ di bilah alamat.",inst_btn:"Pasang aplikasi",visitors:"pengunjung",installs:"pemasangan",foot1:"Ensiklopedia Ulama — sedekah jariyah • Semua materi diputar dari kanal resmi",foot2:"© Sami Saleh 2026 — Hak cipta dilindungi",lang:"Bahasa",notfound_t:"Halaman tidak ditemukan",notfound_b:"Kembali ke beranda",content_note:"Materi para ulama berbahasa Arab.",lang_note:"Antarmuka diterjemahkan; isinya berbahasa Arab."},
    ur:{tagline:"سرکاری چینلوں سے خطبات، دروس اور سلسلے",search:"عالم، سلسلہ یا موضوع تلاش کریں…",hero_h:"خطبات، دروس اور علمی سلسلے",hero_p:"معروف داعیوں کی لائبریری، براہِ راست اُن کے سرکاری یوٹیوب چینل سے چلتی ہے۔ عالم یا موضوع منتخب کریں اور سننا شروع کریں۔",sheikhs:"عالم",series:"سلسلے",topics:"موضوعات",daily:"آج کا سلسلہ شروع کریں",by_topic:"موضوع کے مطابق دیکھیں",sheikhs_h:"علماء",recent:"حال ہی میں سنا",favs:"میرے پسندیدہ",fav_added:"پسندیدہ میں شامل ★",fav_removed:"پسندیدہ سے ہٹا دیا",home:"→ ہوم",all_sheikhs:"→ تمام علماء",channel:"سرکاری چینل",share:"شیئر",play:"چلائیں",yt:"یوٹیوب پر کھولیں",cover:"چلانے کے لیے دبائیں — سرکاری چینل سے مکمل فہرست",more:"اسی عالم کے دیگر سلسلے",note_sheikh:"عالم",note_group:"حصہ",note_rights:"مواد عالم کے سرکاری یوٹیوب چینل سے چلتا ہے؛ حقوق اہلِ حق کے ہیں۔",rights:"<b>حقوق:</b> یہ لائبریری کوئی مواد محفوظ نہیں کرتی۔ ہر پلیئر براہِ راست سرکاری چینل سے نشر کرتا ہے۔ مفت، اشتہارات کے بغیر، انٹرنیٹ ضروری ہے۔",results:"نتائج برائے",nores_t:"کوئی نتیجہ نہیں",nores_p:"دوسرا لفظ آزمائیں: «سیرت»، «توبہ» یا کسی عالم کا نام۔",favs_empty_t:"آپ کی پسندیدہ فہرست خالی ہے",favs_empty_p:"کسی سلسلے کے ساتھ ★ دبائیں، یہ یہیں محفوظ رہے گا۔",inst_t:"لائبریری انسٹال کریں",inst_p:"ایک ایپ کی طرح: ایک ٹیپ اور کھل جائے۔",inst_1:"اینڈرائیڈ: براؤزر مینو ⋮ → «ہوم اسکرین میں شامل کریں»۔",inst_2:"آئی فون: شیئر → «ہوم اسکرین میں شامل کریں»۔",inst_3:"ڈیسک ٹاپ کروم: ایڈریس بار میں ⊕ آئیکن۔",inst_btn:"ایپ انسٹال کریں",visitors:"زائرین",installs:"انسٹال",foot1:"موسوعۃ الشیوخ — صدقۂ جاریہ • تمام مواد اصل سرکاری چینلوں سے پیش کیا جاتا ہے",foot2:"© سامی صالح 2026 — جملہ حقوق محفوظ ہیں",lang:"زبان",notfound_t:"صفحہ موجود نہیں",notfound_b:"ہوم پر واپس",content_note:"علماء کا مواد عربی میں ہے۔",lang_note:"انٹرفیس ترجمہ شدہ؛ مواد عربی میں ہے۔"},
    ru:{"tagline": "Проповеди, уроки и циклы с официальных каналов", "search": "Поиск учёного, цикла или темы…", "hero_h": "Проповеди, уроки и научные циклы", "hero_p": "Библиотека ведущих проповедников; материал воспроизводится прямо с их официальных каналов YouTube. Выберите учёного или тему и слушайте.", "sheikhs": "учёных", "series": "циклов", "topics": "тем", "daily": "Начните с цикла дня", "by_topic": "По темам", "sheikhs_h": "Учёные", "recent": "Недавно прослушано", "favs": "Избранное", "fav_added": "Добавлено в избранное ★", "fav_removed": "Удалено из избранного", "home": "→ Главная", "all_sheikhs": "→ Все учёные", "channel": "Официальный канал", "share": "Поделиться", "play": "Слушать", "yt": "Открыть на YouTube", "cover": "Нажмите, чтобы слушать — весь плейлист с официального канала", "more": "Другие циклы этого учёного", "note_sheikh": "Учёный", "note_group": "Раздел", "note_rights": "Материал воспроизводится с официального канала учёного на YouTube; права принадлежат их владельцам.", "rights": "<b>Права:</b> библиотека ничего не хранит. Каждый плеер транслирует напрямую с официального канала. Бесплатно, без рекламы, нужен интернет.", "results": "Результаты по запросу", "nores_t": "Ничего не найдено", "nores_p": "Попробуйте другое слово: «Сира», «Покаяние» или имя учёного.", "favs_empty_t": "Избранное пусто", "favs_empty_p": "Нажмите ★ рядом с любым циклом — он останется здесь.", "inst_t": "Установите библиотеку на экран", "inst_p": "Как приложение: открывается одним нажатием.", "inst_1": "Android: меню браузера ⋮ → «Добавить на главный экран».", "inst_2": "iPhone: «Поделиться» → «На экран «Домой»».", "inst_3": "Chrome на компьютере: значок установки ⊕ в адресной строке.", "inst_btn": "Установить приложение", "visitors": "посетителей", "installs": "установок", "foot1": "Энциклопедия учёных — непрерывная милостыня • Все материалы с официальных каналов", "foot2": "© Сами Салих 2026 — Все права защищены", "inst_guide_t": "Как установить на вашем устройстве", "inst_done": "Приложение уже установлено — откройте его с иконки на главном экране.", "inst_guide_android": "1) Откройте меню Chrome (вверху справа).<br>2) Выберите «Установить приложение» или «Добавить на главный экран».<br>3) Подтвердите.", "inst_guide_ios": "1) Нажмите «Поделиться».<br>2) Выберите «На экран «Домой»».<br>3) Нажмите «Добавить».", "inst_guide_desktop": "Нажмите значок установки в адресной строке или меню Chrome → «Установить».", "close": "Понятно", "fs_t": "Размер текста", "books_h": "Его труды", "books_src": "Источник", "books_note": "Книги приведены только для справки — файлы здесь не размещены. Источник: арабская Википедия.", "lang": "Язык", "notfound_t": "Страница не найдена", "notfound_b": "На главную", "content_note": "Аудиоматериалы учёных — на арабском.", "lang_note": "Интерфейс переведён; сам материал на арабском."},
    de:{"tagline": "Predigten, Lektionen und Reihen von offiziellen Kanälen", "search": "Gelehrten, Reihe oder Thema suchen…", "hero_h": "Predigten, Lektionen und Wissensreihen", "hero_p": "Eine Bibliothek führender Prediger; alles läuft direkt von ihren offiziellen YouTube-Kanälen. Wählen Sie einen Gelehrten oder ein Thema.", "sheikhs": "Gelehrte", "series": "Reihen", "topics": "Themen", "daily": "Mit der Reihe des Tages beginnen", "by_topic": "Nach Thema", "sheikhs_h": "Die Gelehrten", "recent": "Zuletzt gehört", "favs": "Meine Favoriten", "fav_added": "Zu Favoriten hinzugefügt ★", "fav_removed": "Aus Favoriten entfernt", "home": "→ Startseite", "all_sheikhs": "→ Alle Gelehrten", "channel": "Offizieller Kanal", "share": "Teilen", "play": "Abspielen", "yt": "Auf YouTube öffnen", "cover": "Tippen zum Abspielen — die ganze Playlist vom offiziellen Kanal", "more": "Weitere Reihen dieses Gelehrten", "note_sheikh": "Gelehrter", "note_group": "Abschnitt", "note_rights": "Das Material läuft vom offiziellen YouTube-Kanal des Gelehrten; alle Rechte liegen bei den Eigentümern.", "rights": "<b>Rechte:</b> Diese Bibliothek speichert nichts. Jeder Player streamt direkt vom offiziellen Kanal. Kostenlos, ohne Werbung, Internet nötig.", "results": "Ergebnisse für", "nores_t": "Keine Ergebnisse", "nores_p": "Versuchen Sie ein anderes Wort: „Sira“, „Reue“ oder den Namen eines Gelehrten.", "favs_empty_t": "Ihre Favoriten sind leer", "favs_empty_p": "Tippen Sie auf ★ neben einer Reihe, sie bleibt hier gespeichert.", "inst_t": "Bibliothek auf dem Bildschirm installieren", "inst_p": "Wie eine App: mit einem Tippen öffnen.", "inst_1": "Android: Browsermenü ⋮ → „Zum Startbildschirm hinzufügen“.", "inst_2": "iPhone: Teilen → „Zum Home-Bildschirm“.", "inst_3": "Chrome am Computer: Installationssymbol ⊕ in der Adressleiste.", "inst_btn": "App installieren", "visitors": "Besucher", "installs": "Installationen", "foot1": "Enzyklopädie der Gelehrten — ein fortlaufendes Almosen • Alles von den offiziellen Kanälen", "foot2": "© Sami Saleh 2026 — Alle Rechte vorbehalten", "inst_guide_t": "Installation auf Ihrem Gerät", "inst_done": "Die App ist bereits installiert — öffnen Sie sie über ihr Symbol.", "inst_guide_android": "1) Chrome-Menü öffnen (oben rechts).<br>2) „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.<br>3) Bestätigen.", "inst_guide_ios": "1) Auf „Teilen“ tippen.<br>2) „Zum Home-Bildschirm“ wählen.<br>3) Auf „Hinzufügen“ tippen.", "inst_guide_desktop": "Klicken Sie auf das Installationssymbol in der Adressleiste oder Chrome-Menü → „Installieren“.", "close": "Verstanden", "fs_t": "Textgröße", "books_h": "Seine Werke", "books_src": "Quelle", "books_note": "Die Bücher dienen nur zur Information — hier werden keine Dateien gehostet. Quelle: arabische Wikipedia.", "lang": "Sprache", "notfound_t": "Seite nicht gefunden", "notfound_b": "Zur Startseite", "content_note": "Die Audiomaterialien sind auf Arabisch.", "lang_note": "Oberfläche übersetzt; der Inhalt ist arabisch."},
    fa:{"tagline": "خطبه‌ها، درس‌ها و مجموعه‌ها از کانال‌های رسمی", "search": "جست‌وجوی عالم، مجموعه یا موضوع…", "hero_h": "خطبه‌ها، درس‌ها و مجموعه‌های علمی", "hero_p": "کتابخانه‌ای از بزرگان دعوت، مستقیم از کانال‌های رسمی یوتیوب آنان پخش می‌شود. یک عالم یا موضوع را انتخاب کنید.", "sheikhs": "عالم", "series": "مجموعه", "topics": "موضوع", "daily": "با مجموعهٔ امروز شروع کنید", "by_topic": "مرور بر اساس موضوع", "sheikhs_h": "عالمان", "recent": "اخیراً شنیده‌شده", "favs": "موردعلاقه‌های من", "fav_added": "به موردعلاقه‌ها افزوده شد ★", "fav_removed": "از موردعلاقه‌ها حذف شد", "home": "→ خانه", "all_sheikhs": "→ همهٔ عالمان", "channel": "کانال رسمی", "share": "اشتراک‌گذاری", "play": "پخش", "yt": "باز کردن در یوتیوب", "cover": "برای پخش لمس کنید — فهرست کامل از کانال رسمی", "more": "مجموعه‌های دیگر این عالم", "note_sheikh": "عالم", "note_group": "بخش", "note_rights": "محتوا از کانال رسمی یوتیوب عالم پخش می‌شود و حقوق آن از صاحبانش است.", "rights": "<b>حقوق:</b> این کتابخانه هیچ محتوایی نگه نمی‌دارد. هر پخش‌کننده مستقیم از کانال رسمی پخش می‌کند. رایگان، بدون تبلیغ، نیازمند اینترنت.", "results": "نتایج برای", "nores_t": "نتیجه‌ای نیست", "nores_p": "واژهٔ دیگری را امتحان کنید: «سیره»، «توبه» یا نام یک عالم.", "favs_empty_t": "موردعلاقه‌ها خالی است", "favs_empty_p": "کنار هر مجموعه ★ را بزنید تا همین‌جا بماند.", "inst_t": "کتابخانه را روی صفحه نصب کنید", "inst_p": "مانند یک برنامه: با یک لمس باز می‌شود.", "inst_1": "اندروید: منوی مرورگر ⋮ → «افزودن به صفحهٔ اصلی».", "inst_2": "آیفون: اشتراک‌گذاری → «افزودن به صفحهٔ خانه».", "inst_3": "کروم رایانه: نماد نصب ⊕ در نوار نشانی.", "inst_btn": "نصب برنامه", "visitors": "بازدیدکننده", "installs": "نصب", "foot1": "دانشنامهٔ عالمان — صدقهٔ جاریه • همهٔ محتوا از کانال‌های رسمی", "foot2": "© سامی صالح ۲۰۲۶ — همهٔ حقوق محفوظ است", "inst_guide_t": "روش نصب روی دستگاه شما", "inst_done": "برنامه از قبل نصب شده است — آن را از نمادش باز کنید.", "inst_guide_android": "۱) منوی کروم را باز کنید (بالا سمت راست).<br>۲) «نصب برنامه» یا «افزودن به صفحهٔ اصلی» را انتخاب کنید.<br>۳) تأیید کنید.", "inst_guide_ios": "۱) دکمهٔ اشتراک‌گذاری را بزنید.<br>۲) «افزودن به صفحهٔ خانه» را انتخاب کنید.<br>۳) «افزودن» را بزنید.", "inst_guide_desktop": "نماد نصب در نوار نشانی را بزنید یا از منوی کروم «نصب» را انتخاب کنید.", "close": "باشه", "fs_t": "اندازهٔ متن", "books_h": "آثار او", "books_src": "منبع", "books_note": "کتاب‌ها فقط برای معرفی است — هیچ فایلی اینجا میزبانی نمی‌شود. منبع: ویکی‌پدیای عربی.", "lang": "زبان", "notfound_t": "صفحه پیدا نشد", "notfound_b": "بازگشت به خانه", "content_note": "محتوای صوتی عالمان به عربی است.", "lang_note": "رابط ترجمه شده؛ محتوا عربی است."},
    bn:{"tagline": "অফিসিয়াল চ্যানেল থেকে খুতবা, দরস ও সিরিজ", "search": "আলিম, সিরিজ বা বিষয় খুঁজুন…", "hero_h": "খুতবা, দরস ও ইলমি সিরিজ", "hero_p": "প্রখ্যাত দাঈদের পাঠাগার; সবকিছু তাঁদের অফিসিয়াল ইউটিউব চ্যানেল থেকে সরাসরি চলে। একজন আলিম বা একটি বিষয় বেছে নিন।", "sheikhs": "আলিম", "series": "সিরিজ", "topics": "বিষয়", "daily": "আজকের সিরিজ দিয়ে শুরু করুন", "by_topic": "বিষয় অনুযায়ী দেখুন", "sheikhs_h": "আলিমগণ", "recent": "সাম্প্রতিক শোনা", "favs": "আমার পছন্দ", "fav_added": "পছন্দে যোগ হয়েছে ★", "fav_removed": "পছন্দ থেকে সরানো হয়েছে", "home": "→ হোম", "all_sheikhs": "→ সব আলিম", "channel": "অফিসিয়াল চ্যানেল", "share": "শেয়ার", "play": "চালান", "yt": "ইউটিউবে খুলুন", "cover": "চালাতে চাপুন — অফিসিয়াল চ্যানেলের সম্পূর্ণ প্লেলিস্ট", "more": "এই আলিমের অন্য সিরিজ", "note_sheikh": "আলিম", "note_group": "বিভাগ", "note_rights": "বিষয়বস্তু আলিমের অফিসিয়াল ইউটিউব চ্যানেল থেকে চলে; স্বত্ব তাদেরই।", "rights": "<b>স্বত্ব:</b> এই পাঠাগার কিছু সংরক্ষণ করে না। প্রতিটি প্লেয়ার সরাসরি অফিসিয়াল চ্যানেল থেকে সম্প্রচার করে। ফ্রি, বিজ্ঞাপনমুক্ত, ইন্টারনেট লাগবে।", "results": "ফলাফল", "nores_t": "কিছু পাওয়া যায়নি", "nores_p": "অন্য শব্দ চেষ্টা করুন: «সিরাহ», «তাওবা» বা কোনো আলিমের নাম।", "favs_empty_t": "পছন্দের তালিকা খালি", "favs_empty_p": "যেকোনো সিরিজের পাশে ★ চাপুন, এটাই থাকবে।", "inst_t": "পাঠাগারটি স্ক্রিনে ইনস্টল করুন", "inst_p": "অ্যাপের মতো: এক চাপে খুলবে।", "inst_1": "অ্যান্ড্রয়েড: ব্রাউজার মেনু ⋮ → «হোম স্ক্রিনে যোগ করুন»।", "inst_2": "আইফোন: শেয়ার → «হোম স্ক্রিনে যোগ করুন»।", "inst_3": "কম্পিউটার ক্রোম: অ্যাড্রেস বারে ইনস্টল আইকন ⊕।", "inst_btn": "অ্যাপ ইনস্টল করুন", "visitors": "দর্শক", "installs": "ইনস্টল", "foot1": "আলিমদের বিশ্বকোষ — সদকায়ে জারিয়া • সবকিছু অফিসিয়াল চ্যানেল থেকে", "foot2": "© সামি সালেহ ২০২৬ — সর্বস্বত্ব সংরক্ষিত", "inst_guide_t": "আপনার ডিভাইসে ইনস্টলের নিয়ম", "inst_done": "অ্যাপটি আগেই ইনস্টল করা আছে — আইকন থেকে খুলুন।", "inst_guide_android": "১) ক্রোম মেনু খুলুন (উপরে ডানে)।<br>২) «অ্যাপ ইনস্টল করুন» বা «হোম স্ক্রিনে যোগ করুন» বেছে নিন।<br>৩) নিশ্চিত করুন।", "inst_guide_ios": "১) শেয়ার বাটনে চাপুন।<br>২) «হোম স্ক্রিনে যোগ করুন» বেছে নিন।<br>৩) «যোগ করুন» চাপুন।", "inst_guide_desktop": "অ্যাড্রেস বারের ইনস্টল আইকনে চাপুন, বা ক্রোম মেনু → «ইনস্টল»।", "close": "ঠিক আছে", "fs_t": "লেখার আকার", "books_h": "তাঁর রচনাবলি", "books_src": "সূত্র", "books_note": "বইগুলো শুধু পরিচিতির জন্য — এখানে কোনো ফাইল রাখা হয় না। সূত্র: আরবি উইকিপিডিয়া।", "lang": "ভাষা", "notfound_t": "পৃষ্ঠা পাওয়া যায়নি", "notfound_b": "হোমে ফিরুন", "content_note": "আলিমদের অডিও আরবিতে।", "lang_note": "ইন্টারফেস অনূদিত; বিষয়বস্তু আরবিতে।"}
  };
  var L = "ar";
  Object.assign(T.ar,{qibla_t:"اتجاه القبلة",qibla_btn:"احسب اتجاه القبلة",qibla_hint:"اضغط الزرار وسمح بالموقع، وهنحسب اتجاه الكعبة من مكانك.",qibla_from_north:"درجة من الشمال الحقيقي",qibla_note:"الاتجاه محسوب من إحداثياتك إلى الكعبة (٢١٫٤٢٢٥ شمالًا، ٣٩٫٨٢٦٢ شرقًا). لو جهازك فيه بوصلة، المؤشر بيلفّ مع حركتك.",qibla_err:"مش قادر أحدد موقعك. اتأكد إنك سمحت بالموقع وجرّب تاني.",qibla_compass:"بوصلة الجهاز",prayer_countdown:"باقي",resume_t:"كمّل من حيث وقفت",resume_ep:"آخر حلقة فتحتها",resume_series:"آخر سلسلة فتحتها",shfav_added:"الشيخ اتضاف لمفضلتك ★",shfav_removed:"الشيخ اتشال من مفضلتك",fav_sheikhs:"شيوخ في مفضلتك",start_h:"ابدأ من هنا",start_sub:"سلاسل قصيرة كاملة تقدر تخلصها",start_note:"الصفحة دي لكل الناس: فيها سلاسل قصيرة كاملة من مواضيع أساسية، عشان أي حد يقدر يبدأ ويخلص. مش فتوى شخصية ولا ترشيح شيخ على شيخ، ولو عندك سؤال في دينك ارجع لأهل العلم في بلدك.",start_rule:"طريقة الاختيار: سلسلة كاملة الحلقات من القناة الرسمية، من مواضيع أساسية (عقيدة، تفسير، تدبر، سيرة، رقائق)، وعدد حلقاتها من ٨ لـ٢٢ حلقة.",start_count:"سلسلة مختارة",filter_topic:"فلتر بالموضوع",all_topics:"كل المواضيع",topic:"الموضوع",ep:"حلقة",eps:"حلقة",eps_unavail:"الحلقات مش متاحة دلوقتي",copy_link:"نسخ الرابط",copied:"✓ تم نسخ الرابط",whatsapp:"واتساب",search_eps:"ابحث في حلقات",all_eps:"كل الحلقات",series_results:"سلسلة فيها نتائج",prompt_copy:"انسخ الرابط:"});
  Object.assign(T.en,{qibla_t:"Qibla direction",qibla_btn:"Find the qibla",qibla_hint:"Tap the button and allow location; the direction to the Kaaba is computed from where you are.",qibla_from_north:"degrees from true north",qibla_note:"The bearing is computed from your coordinates to the Kaaba (21.4225 N, 39.8262 E). If your device has a compass, the needle turns with you.",qibla_err:"Could not get your location. Allow location access and try again.",qibla_compass:"Device compass",prayer_countdown:"in",resume_t:"Continue where you left off",resume_ep:"Last episode you opened",resume_series:"Last series you opened",shfav_added:"Scholar added to your favourites ★",shfav_removed:"Scholar removed from favourites",fav_sheikhs:"Favourite scholars",start_h:"Start here",start_sub:"Short, complete series you can finish",start_note:"This page is for everyone: short, complete series from core subjects, so anyone can start and finish. It is not a personal fatwa and not a ranking of one scholar over another. For a question about your own religion, ask the scholars of your country.",start_rule:"How these were chosen: a series that is complete on the official channel, from a core subject (creed, tafsir, reflection, seerah, heart-softeners), with 8 to 22 episodes.",start_count:"selected series",filter_topic:"Filter by topic",all_topics:"All topics",topic:"Topic",ep:"episode",eps:"episodes",eps_unavail:"Episodes unavailable right now",copy_link:"Copy link",copied:"✓ Link copied",whatsapp:"WhatsApp",search_eps:"Search episodes of",all_eps:"All episodes",series_results:"series with matches",prompt_copy:"Copy this link:"});
Object.assign(T.ar,{books_h:"الكتب",nav_sections:"الأقسام",fl_sheikhs:"فهرس الشيوخ",fl_privacy:"سياسة الخصوصية",fl_terms:"الشروط والأحكام",fl_rights:"حقوق المحتوى والمصادر",fl_contact:"تواصل معي",dedline:"صدقة جارية عن سامي صالح ووالديه وإخوته، تقبل الله منهم",mysites:"مواقعي",pickhelp_t:"كيف تختار شيخًا؟",pickhelp_1:"ابدأ بالباب اللي تريده: تفسير، حديث، فقه، أو تزكية.",pickhelp_2:"اسمع حلقة واحدة قبل ما تبدأ سلسلة كاملة، وشوف الأسلوب يناسبك ولا لأ.",pickhelp_3:"السلسلة المكتملة أسهل في المتابعة من المتقطعة.",embed_note:"الفيديوهات تُشغَّل بالتضمين من قنوات أصحابها على يوتيوب؛ الموسوعة لا تستضيف التسجيلات ولا تعيد رفعها.",ruhala_h:"شيوخنا الراحلون",arch_label:"أرشيف المحاضرات على يوتيوب",arch_note:"أرشيف محاضراته، مش قناته الرسمية.",src_note:"المصدر: "});
  Object.assign(T.ar,{watch_h:"مشاهدة",watch_open:"افتح المصدر"});
  Object.assign(T.en,{watch_h:"Watch",watch_open:"Open the source"});
  Object.assign(T.en,{books_h:"Books",nav_sections:"Sections",fl_sheikhs:"Scholars index",fl_privacy:"Privacy",fl_terms:"Terms",fl_rights:"Content rights",fl_contact:"Contact me",dedline:"An ongoing charity on behalf of Sami Saleh, his parents and his siblings — may Allah accept it from them",mysites:"My sites",pickhelp_t:"How to choose a scholar",pickhelp_1:"Start with the subject you want: tafsir, hadith, fiqh or spirituality.",pickhelp_2:"Listen to one episode before committing to a full series, and see whether the style suits you.",pickhelp_3:"A complete series is easier to follow than a scattered one.",embed_note:"Videos play embedded from their owners’ YouTube channels; the library hosts no recordings and re-uploads none.",ruhala_h:"Scholars who have passed away",arch_label:"Lecture archive on YouTube",arch_note:"An archive of his lectures, not his official channel.",src_note:"Source: "});
    var TOPIC_EN = {"سلاسل علمية":"Study series","سيرة وتاريخ":"Seerah & history","رقائق وتزكية":"Heart-softeners","خطب الجمعة":"Friday sermons","فتاوى":"Fatwas","تدبر وقرآن":"Qur'an reflection","سلاسل وبرامج":"Series & programmes","برامج إيمانية":"Faith programmes","المكتبة الكاملة":"Complete library","تفسير وقرآن":"Tafsir & Qur'an","عقيدة ورد الشبهات":"Creed & refutations","دروس ومحاضرات":"Lessons & lectures"};
  Object.assign(TOPIC_EN,{"دروس ومحاضرات": "Lessons & lectures", "سلاسل علمية": "Study series", "تفسير وقرآن": "Tafsir & Qur'an", "رقائق وتزكية": "Heart-softeners", "محاضرات ودروس": "Lectures & lessons", "عقيدة ورد الشبهات": "Creed & refuting doubts", "برامج إيمانية": "Faith programmes", "سيرة وتاريخ": "Seerah & history", "شروح ودروس": "Explanations & lessons", "فتاوى": "Fatwas", "خطب الجمعة": "Friday sermons", "تفسير وتدبر": "Tafsir & reflection", "تلاوات وتسجيلات": "Recitations & recordings", "برامج ودورات": "Programmes & courses", "تفسير وعلوم القرآن": "Tafsir & Qur'anic sciences", "المصحف المجود": "Mujawwad Mushaf", "سور مفصلة": "Selected surahs", "المصحف المرتل": "Murattal Mushaf", "تسجيلات وحفلات": "Recordings & events", "مهارات وخواطر": "Skills & reflections", "الأسرة والتربية": "Family & upbringing", "برامج": "Programmes", "سلاسل وبرامج": "Series & programmes", "لمسات بيانية": "Rhetorical touches", "فقه ومعاملات": "Fiqh & transactions", "فقه": "Fiqh", "خطب ومقالات": "Sermons & articles", "تفسير السور": "Surah commentary", "تربية وأخلاق": "Upbringing & ethics", "تدبر وقرآن": "Reflection & Qur'an", "محاضرات ولقاءات": "Lectures & meetings", "فتاوى وأسئلة": "Fatwas & questions", "المكتبة الكاملة": "The complete library", "فقه وفتوى": "Fiqh & fatwa", "سلاسل": "Series", "سيرة": "Seerah"});
  var TAG_EN={"أديب ومؤرخ": "Writer and historian", "أصول الفقه واللغة": "Usul al-fiqh and Arabic", "أصولي مالكي": "Maliki legal theorist", "إصلاح القلوب والآخرة": "Purifying the heart and the Hereafter", "إمام الدعاة وتفسير القرآن": "Imam of preachers; Qur'an commentary", "الأسرة والاستشارات": "Family and counselling", "الأسرة والتربية": "Family and upbringing", "البلاغة وعلوم القرآن": "Rhetoric and Qur'anic sciences", "التجويد والقراءات": "Tajwid and qira'at", "التربية والأدب": "Upbringing and literature", "التربية والسلوك": "Upbringing and conduct", "التربية والعلاقات الأسرية": "Upbringing and family relations", "التزكية والأسرة والأخلاق": "Spirituality, family and ethics", "التزكية والرقائق": "Spirituality and heart-softeners", "التفسير والإعجاز العلمي": "Tafsir and scientific miracles", "التفسير والتدبر": "Tafsir and reflection", "التفسير والحديث": "Tafsir and hadith", "التفسير والخطابة": "Tafsir and oratory", "التفسير والرقائق": "Tafsir and heart-softeners", "التفسير والفقه": "Tafsir and fiqh", "التفسير وعلوم القرآن": "Tafsir and Qur'anic sciences", "الحديث والعلوم": "Hadith and its sciences", "الحديث والفقه": "Hadith and fiqh", "الدعوة والأخلاق": "Da'wah and ethics", "الدعوة والتربية": "Da'wah and upbringing", "الدعوة والتزكية": "Da'wah and spirituality", "الدعوة والرقائق": "Da'wah and heart-softeners", "الدعوة والسلوك": "Da'wah and conduct", "الرقائق والتزكية": "Heart-softeners and spirituality", "الرقائق والخطابة": "Heart-softeners and oratory", "السنة والسيرة والتفسير": "Sunnah, Seerah and tafsir", "السيرة والتدبر والرقائق": "Seerah, reflection and heart-softeners", "السيرة والرقائق": "Seerah and heart-softeners", "السيرة والقصص والرقائق": "Seerah, stories and heart-softeners", "العقيدة": "Creed", "العقيدة وأصول الفقه": "Creed and usul al-fiqh", "العقيدة والتوحيد": "Creed and tawhid", "العقيدة والحديث": "Creed and hadith", "العقيدة والفتوى": "Creed and fatwa", "العقيدة والفقه": "Creed and fiqh", "العقيدة والفكر": "Creed and thought", "العلوم الشرعية": "Islamic sciences", "العلوم الشرعية والتربية": "Islamic sciences and upbringing", "العلوم الشرعية والمنهج": "Islamic sciences and methodology", "الفتوى والعقيدة والفقه": "Fatwa, creed and fiqh", "الفقه المالكي وعلوم الحديث": "Maliki fiqh and hadith sciences", "الفقه المقارن والفتوى": "Comparative fiqh and fatwa", "الفقه وأصوله": "Fiqh and its usul", "الفقه وأصوله والفتوى": "Fiqh, usul and fatwa", "الفقه والأصول": "Fiqh and usul", "الفقه والتزكية": "Fiqh and spirituality", "الفقه والحديث": "Fiqh and hadith", "الفقه والحديث والأصول": "Fiqh, hadith and usul", "الفقه والحديث والفتوى": "Fiqh, hadith and fatwa", "الفقه والدعوة": "Fiqh and da'wah", "الفقه والسلوك": "Fiqh and conduct", "الفقه والعقيدة": "Fiqh and creed", "الفقه والفتوى": "Fiqh and fatwa", "الفقه والمعاملات": "Fiqh and transactions", "القرآن والخطابة": "Qur'an and oratory", "باحث في السيرة والوثائق": "Researcher in Seerah and documents", "تدبر القرآن وأعمال القلوب": "Qur'anic reflection and works of the heart", "تربية النفس وإصلاح القلوب": "Self-discipline and purifying the heart", "تلاوات وقرآن": "Recitations and Qur'an", "توجيه الشباب والتوبة": "Guiding the young and repentance", "خطب الجمعة": "Friday sermons", "داعية ومفكر": "Preacher and thinker", "رحالة وفقيه": "Traveller and jurist", "سيرة وتاريخ": "Seerah and history", "شرح الأحاديث والفقه": "Explaining hadith and fiqh", "صحابية راوية": "Companion and narrator", "عالم وأديب": "Scholar and writer", "عقيدة ورد الشبهات": "Creed and refuting doubts", "علوم الحديث": "Hadith sciences", "علوم الحديث والسيرة": "Hadith sciences and Seerah", "فقيه حنفي معاصر": "Contemporary Hanafi jurist", "فقيه حنفي وباحث": "Hanafi jurist and researcher", "فقيه حنفي ومحدث": "Hanafi jurist and hadith scholar", "فقيه حنفي ومفتٍ": "Hanafi jurist and mufti", "فقيه شافعي وأصولي": "Shafi'i jurist and legal theorist", "فقيه شافعي وأصولي ومفسر": "Shafi'i jurist, legal theorist and commentator", "فقيه شافعي ومحدث": "Shafi'i jurist and hadith scholar", "فقيه ظاهري ومحدث": "Zahiri jurist and hadith scholar", "فقيه مالكي": "Maliki jurist", "فقيه مالكي وأصولي": "Maliki jurist and legal theorist", "فقيه مالكي وعارف": "Maliki jurist and gnostic", "فقيه مالكي وفيلسوف": "Maliki jurist and philosopher", "فقيه مالكي ومؤرخ": "Maliki jurist and historian", "فقيه مالكي ومفسر": "Maliki jurist and commentator", "فقيه وأصولي ومتكلم": "Jurist, legal theorist and theologian", "فقيه وأصولي ومحدث": "Jurist, legal theorist and hadith scholar", "فقيه وأصولي ومفسر": "Jurist, legal theorist and commentator", "فقيه وعالم عقيدة مالكي": "Maliki jurist and theologian", "فقيه ولغوي": "Jurist and linguist", "فقيه ومجدد": "Jurist and renewer", "فقيه ومحدث": "Jurist and hadith scholar", "فقيه ومحدث مالكي": "Maliki jurist and hadith scholar", "فقيه ومفسر وداعية": "Jurist, commentator and preacher", "فقيهة ومحدثة": "Woman jurist and hadith scholar", "لغوي": "Linguist", "لغوي وأديب": "Linguist and writer", "لغوي وفقيه، شيخ الأزهر": "Linguist and jurist, Sheikh of al-Azhar", "لغوي ونحوي": "Linguist and grammarian", "مؤرخ وأديب": "Historian and writer", "مؤرخ وأديب وفقيه": "Historian, writer and jurist", "مؤرخ وفقيه": "Historian and jurist", "محدث": "Hadith scholar", "محدث حنفي": "Hanafi hadith scholar", "محدث وفقيه شافعي": "Hadith scholar and Shafi'i jurist", "محدث وقاضٍ": "Hadith scholar and judge", "محدث ومصلح": "Hadith scholar and reformer", "محدث ومفسر": "Hadith scholar and commentator", "محدثة": "Woman hadith scholar", "محدثة وشاعرة": "Woman hadith scholar and poet", "محدثة وعابدة": "Woman hadith scholar and worshipper", "محدثة وفقيهة": "Woman hadith scholar and jurist", "محدثة وفقيهة ومفسرة": "Woman hadith scholar, jurist and commentator", "محدثة وكاتبة": "Woman hadith scholar and writer", "مصلح ومفسر ومجدد": "Reformer, commentator and renewer", "مفسر": "Qur'an commentator", "مفسر وأصولي مالكي": "Commentator and Maliki legal theorist", "مفسر وفقيه": "Commentator and jurist", "مفسر وفقيه حنفي": "Commentator and Hanafi jurist", "مفسر وفقيه حنفي، شيخ إسلام الدولة العثمانية": "Commentator and Hanafi jurist, Shaykh al-Islam of the Ottoman state", "مفسر وفقيه شافعي": "Commentator and Shafi'i jurist", "مفسر وفقيه مالكي": "Commentator and Maliki jurist", "مفسر وفقيه مجتهد": "Commentator and mujtahid jurist", "مفسر ولغوي": "Commentator and linguist", "مفسر ومؤرخ وفقيه": "Commentator, historian and jurist", "مفسر ومتكلم وأصولي شافعي": "Commentator, theologian and Shafi'i legal theorist", "مفسر ومحدث شافعي": "Commentator and Shafi'i hadith scholar", "مفسر ومحدث ومؤرخ": "Commentator, hadith scholar and historian", "مفسر ومحدث ومؤرخ حنبلي": "Hanbali commentator, hadith scholar and historian", "مفسر ومصلح تربوي": "Commentator and educational reformer", "مفسر ونحوي": "Commentator and grammarian", "مقارنة الأديان": "Comparative religion", "مقرئ": "Qur'an reciter", "مقرئ أندلسي": "Andalusian reciter", "مقرئ من التابعين": "Reciter of the Successors", "مقرئ ومحدث ومؤرخ": "Reciter, hadith scholar and historian", "مقرئ ومحدث ومفسر": "Reciter, hadith scholar and commentator", "نحوي": "Grammarian", "نحوي ولغوي": "Grammarian and linguist", "واقفة وعالمة": "Woman endower and scholar"};
  var SEC_EN={"aqeedah": "Creed", "fiqh": "Fiqh", "hadith": "Hadith", "tafsir": "Tafsir", "tazkiya": "Spirituality", "lugha": "Arabic language", "fatwa": "Fatwas", "qiraat": "Qur'an recitation", "usra": "Family", "sira": "Seerah & da'wah", "ifriqiya": "African scholars", "asia": "Asian & Indian scholars", "andalus": "Andalus & Maghrib", "alimat": "Women scholars"};
  var CITY_EN={"القاهرة": "Cairo", "الجيزة": "Giza", "الإسكندرية": "Alexandria", "المنصورة": "Mansoura", "أسيوط": "Asyut", "الرياض": "Riyadh", "جدة": "Jeddah", "مكة المكرمة": "Makkah", "المدينة المنورة": "Madinah", "الكويت": "Kuwait City", "الدوحة": "Doha", "دبي": "Dubai", "عمان": "Amman", "بيروت": "Beirut", "بغداد": "Baghdad", "الخرطوم": "Khartoum", "الجزائر": "Algiers", "تونس": "Tunis", "الرباط": "Rabat", "إستانبول": "Istanbul", "لندن": "London", "باريس": "Paris", "برلين": "Berlin", "نيويورك": "New York", "دسوق": "Desouk"};
  var TXT_EN={"usul3": {"t": "The Three Foundations", "a": "Imam Muhammad ibn Abd al-Wahhab (d. 1206 AH)", "c": "Creed"}, "tahawiya": {"t": "Al-Tahawi's Creed", "a": "Imam Abu Ja'far al-Tahawi (d. 321 AH)", "c": "Creed"}, "kashf": {"t": "Removing the Doubts", "a": "Imam Muhammad ibn Abd al-Wahhab (d. 1206 AH)", "c": "Creed"}, "wasitiya": {"t": "al-Aqidah al-Wasitiyyah", "a": "Sheikh al-Islam Ibn Taymiyyah (d. 728 AH)", "c": "Creed"}};
  function topicName(x){ return (L!=="ar" && TOPIC_EN[x]) ? TOPIC_EN[x] : x; }
  function t(k){ var d=T[L]||T.ar;
    if(k==="tagline") return d.hero_h + (L==="ar" ? " على يوتيوب" : " · YouTube");
    if(k==="hero_p" || k==="note_rights" || k==="rights") return L==="ar" ? "تُعرض التسجيلات من مصادرها الخارجية على يوتيوب دون إعادة رفعها، والحقوق محفوظة لأصحابها." : "Recordings are shown from their sources on YouTube without re-uploading them. Rights remain with their owners.";
    if(k==="foot1") return d.site_name || T.en.site_name;
    if(k==="cover") return d.play || T.en.play;
     if(d[k]!==undefined) return d[k]; if(T.en[k]!==undefined) return T.en[k]; return T.ar[k]; }

  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c]; }); }
  function toast(msg){ toastEl.textContent=msg; toastEl.classList.add("show"); clearTimeout(toast._t); toast._t=setTimeout(function(){toastEl.classList.remove("show");},2200); }
  function store(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function load(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)); return v||d; }catch(e){ return d; } }
  function favs(){ return load(FAV_KEY,[]); }
  function isFav(pid){ return favs().some(function(f){ return f.pid===pid; }); }
  function toggleFav(item){
    var list=favs(), i=-1;
    list.forEach(function(f,ix){ if(f.pid===item.pid) i=ix; });
    if(i>=0){ list.splice(i,1); toast(t("fav_removed")); }
    else { list.unshift({pid:item.pid, title:item.title, sname:item.sname, sid:item.sid, g:item.g}); toast(t("fav_added")); }
    store(FAV_KEY,list); paintFavCount(); return i<0;
  }
  function paintFavCount(){
    var n=favs().length, b=document.getElementById("favCount");
    if(!b) return;
    b.textContent=n; b.classList.toggle("on", n>0);
    b.style.display = n ? "" : "none";   /* نجمة من غير رقم وهي فاضية أوضح */
  }
  function addRecent(item){
    var r=load(REC_KEY,[]).filter(function(x){return x.pid!==item.pid;});
    r.unshift({pid:item.pid,title:item.title,sname:item.sname,sid:item.sid,g:item.g,ts:Date.now()});
    store(REC_KEY, r.slice(0,12));
  }
  function playIcon(){ return '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'; }
  function ytIcon(){ return '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 12s0-3.9-.5-5.7a3 3 0 0 0-2.1-2.1C18.6 3.7 12 3.7 12 3.7s-6.6 0-8.4.5A3 3 0 0 0 1.5 6.3C1 8.1 1 12 1 12s0 3.9.5 5.7a3 3 0 0 0 2.1 2.1c1.8.5 8.4.5 8.4.5s6.6 0 8.4-.5a3 3 0 0 0 2.1-2.1C23 15.9 23 12 23 12zM9.8 15.6V8.4l6.2 3.6-6.2 3.6z"/></svg>'; }
  function shareIcon(){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>'; }
  function secChips(sh, plain){
    var map = (window.__SEC_SHEIKH__ || {});
    var names = (window.__SEC_NAMES__ || {});
    var ids = map[sh.id] || [];
    if(!ids.length) return '';
    var h = '<div class="secrow">';
    ids.forEach(function(id){ var nm=(L!=="ar"&&SEC_EN[id])?SEC_EN[id]:names[id]; if(nm) h += (plain ? '<span class="secchip">'+esc(nm)+'</span>' : '<a class="secchip" href="/section/'+id+'/">'+esc(nm)+'</a>'); });
    return h + '</div>';
  }
  /* ===== نظام أيقونات مرسوم (24×24، خط واحد) ===== */
  var ICONS = {
    quran:'<path d="M12 6.6C10.2 5.4 7.6 4.9 4.5 5.1v12c3.1-.2 5.7.3 7.5 1.5 1.8-1.2 4.4-1.7 7.5-1.5v-12c-3.1-.2-5.7.3-7.5 1.5z"/><path d="M12 6.6v12"/><path d="M6.8 9.3c1.1-.1 2 .1 2.7.4"/><path d="M6.8 12.5c1.1-.1 2 .1 2.7.4"/><path d="M15.3 9.3c1.1-.1 2 .1 2.7.4"/>',
    hadith:'<path d="M5 5.6A2.6 2.6 0 0 1 7.6 3H19v14.6H7.6A2.6 2.6 0 0 0 5 20.2z"/><path d="M5 20.2V5.6"/><path d="M15.2 3v6.2l-2.2-1.6-2.2 1.6V3"/>',
    aqeedah:'<path d="M12 3.2 5.6 6v6.1c0 4 2.6 6.9 6.4 8.7 3.8-1.8 6.4-4.7 6.4-8.7V6z"/><path d="m12 9.3 1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z"/>',
    fiqh:'<path d="M12 4.2v15.6"/><path d="M6.4 7.2h11.2"/><path d="M6.4 7.2 3.9 13.1a2.6 2.6 0 0 0 5 0z"/><path d="M17.6 7.2l-2.5 5.9a2.6 2.6 0 0 0 5 0z"/><path d="M8.8 20.2h6.4"/>',
    seerah:'<path d="M4.2 20V11a7.8 7.8 0 0 1 15.6 0v9"/><path d="M4.2 20h15.6"/><path d="M12 3.2v1.8"/><path d="M9.6 20v-4.4a2.4 2.4 0 0 1 4.8 0V20"/>',
    tazkiya:'<path d="M12 19.8s-6.8-4.2-6.8-9A3.9 3.9 0 0 1 12 8.2a3.9 3.9 0 0 1 6.8 2.6c0 4.8-6.8 9-6.8 9z"/><path d="M12 3.2v2"/><path d="m6.6 4.8 1.4 1.5"/><path d="m17.4 4.8-1.4 1.5"/>',
    khutba:'<path d="M4.6 20.2h14.8"/><path d="M6.2 20.2v-3.8h11.6v3.8"/><path d="M8.4 16.4v-3.2h7.2v3.2"/><path d="M10.4 13.2V9.4h3.2v3.8"/><path d="M12 9.4V5.6"/><path d="M12 3.4v.8"/>',
    tilawa:'<path d="M4.2 6.8c2.6-.3 5 .2 7 1.4 2-1.2 4.4-1.7 7-1.4v10.6c-2.6-.3-5 .2-7 1.4-2-1.2-4.4-1.7-7-1.4z"/><path d="M11.2 8.2v10.6"/><path d="M17 11.4c.9.6.9 2 0 2.6"/>',
    family:'<path d="m3.6 10.6 8.4-6.9 8.4 6.9"/><path d="M5.8 9.3V20h12.4V9.3"/><path d="M12 17c-2-1.3-3.2-2.4-3.2-3.7a1.9 1.9 0 0 1 3.2-1.3 1.9 1.9 0 0 1 3.2 1.3c0 1.3-1.2 2.4-3.2 3.7z"/>',
    science:'<path d="M4.6 8.4 12 5l7.4 3.4L12 11.8z"/><path d="M4.6 12.4 12 15.8l7.4-3.4"/><path d="M4.6 16.4 12 19.8l7.4-3.4"/>',
    tools:'<circle cx="12" cy="12" r="8.6"/><path d="m15.3 8.7-2 4.6-4.6 2 2-4.6z"/>',
    mosque:'<path d="M3 20.4h18"/><path d="M6.2 20.4v-6a5.8 5.8 0 0 1 11.6 0v6"/><path d="M12 8.6V5.4"/><path d="M9.6 20.4v-3.4a2.4 2.4 0 0 1 4.8 0v3.4"/><path d="M2.6 20.4v-4.2"/><path d="M21.4 20.4v-4.2"/>',
    lantern:'<path d="M12 2.6v2.2"/><path d="M8.6 6.4h6.8l1 2.6v6l-1 2.6H8.6l-1-2.6v-6z"/><path d="M10.3 9.4h3.4v5.2h-3.4z"/><path d="M10 19.8h4"/>',
    play:'<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
    arrow:'<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
    spark:'<path d="M12 3.4l1.8 4.6 4.6 1.8-4.6 1.8L12 16.2l-1.8-4.6L5.6 9.8l4.6-1.8z"/>'
  };
  function icon(name, cls){
    var d = ICONS[name] || ICONS.spark;
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  }
  /* ===== تصنيفات المواضيع (تجميع التسميات المتشابهة) ===== */
  var CATS = [
    { id:'core',    name:'الدروس والسلاسل العلمية', icon:'science', col:'#14532D', desc:'دروس ومحاضرات وسلاسل علمية كاملة',
      labels:['دروس ومحاضرات','محاضرات ودروس','شروح ودروس','محاضرات ولقاءات','سلاسل علمية','سلاسل','سلاسل وبرامج','المكتبة الكاملة'] },
    { id:'quran',   name:'القرآن والتفسير',          icon:'quran',   col:'#0F766E', desc:'تفسير السور وعلوم القرآن والتدبر',
      labels:['تفسير وقرآن','تفسير وتدبر','تفسير وعلوم القرآن','لمسات بيانية','تفسير السور','تدبر وقرآن','سور مفصلة'] },
    { id:'programs',name:'الخطب والبرامج',           icon:'khutba',  col:'#B07D12', desc:'خطب الجمعة والبرامج الإيمانية والدورات',
      labels:['خطب الجمعة','خطب ومقالات','برامج إيمانية','برامج','برامج ودورات'] },
    { id:'tazkiya', name:'الرقائق والتزكية',          icon:'tazkiya', col:'#9B3F63', desc:'رقائق وتزكية وتربية وأخلاق',
      labels:['رقائق وتزكية','مهارات وخواطر','تربية وأخلاق'] },
    { id:'aqeedah', name:'العقيدة والرد على الشبهات', icon:'aqeedah', col:'#1D4ED8', desc:'مسائل العقيدة والرد على الشبهات',
      labels:['عقيدة ورد الشبهات'] },
    { id:'fiqh',    name:'الفقه والفتاوى',            icon:'fiqh',    col:'#8A5A30', desc:'فقه وفتاوى ومعاملات',
      labels:['فتاوى','فتاوى وأسئلة','فقه','فقه ومعاملات','فقه وفتوى'] },
    { id:'seerah',  name:'السيرة والتاريخ',           icon:'seerah',  col:'#0D4463', desc:'السيرة النبوية والتاريخ الإسلامي',
      labels:['سيرة وتاريخ','سيرة'] },
    { id:'tilawa',  name:'التلاوات والتسجيلات',       icon:'tilawa',  col:'#0B6B5A', desc:'تلاوات وتسجيلات وحفلات قرآنية',
      labels:['تلاوات وتسجيلات','المصحف المجود','المصحف المرتل','تسجيلات وحفلات'] },
    { id:'family',  name:'الأسرة والتربية',           icon:'family',  col:'#6B4E8E', desc:'الأسرة والتربية',
      labels:['الأسرة والتربية'] }
  ];
  var CAT_BY_LABEL = {};
  CATS.forEach(function(c){ c.labels.forEach(function(l){ CAT_BY_LABEL[l] = c.id; }); });
  var CAT_BY_ID = {};
  CATS.forEach(function(c){ CAT_BY_ID[c.id] = c; });
  function catOf(label){ return CAT_BY_LABEL[label] || 'core'; }
  function catName(id){ return (CAT_BY_ID[id]||CAT_BY_ID.core).name; }

  function starBtn(pid){
    return '<button class="star'+(isFav(pid)?" on":"")+'" data-fav="'+esc(pid)+'" aria-label="fav">★</button>';
  }
  function rowHtml(item){
    var meta = [item.sname, topicName(item.g)].filter(Boolean).join(" • ");
    return '<div class="row"><a class="play" href="#/series/'+item.sid+'/'+item.pid+'" aria-label="'+esc(t("play"))+'">'+playIcon()+'</a>'
      + '<a class="t" href="#/series/'+item.sid+'/'+item.pid+'"><b>'+esc(item.title)+'</b><small>'+esc(meta)+'</small></a>'
      + starBtn(item.pid)+'</div>';
  }

  /* ---------------- views ---------------- */
  var WEEK_FEATURE = {sid:"ahmad_sayyed", pid:"PLZmiPrHYOIsR8BQzb8IVbFthVbJzZxaQh", first:"Rxj8eZ89c3A", count:14};
  var NO_PHOTO = {qurtubi:1,ibnkathir:1,baghawi:1,baydawi:1,ibnjawzi:1,razi:1,nasafi:1,abusuud:1,tirmidhi:1,abudawud:1,darimi:1,ibnhuban:1,hakim:1,bayhaqi:1,ibnjazari:1,dani:1,ibnkathir_makki:1,warsh:1,hafs:1,asim:1,hamza_zayyat:1,sibawayh:1,khalil:1,ibnjinni:1,askari:1,zamakhshari:1,zarkashi:1,suyuti:1,ibnhisham:1,abuhayyan:1,ibnmalik:1,ibnhazm:1,ghazali:1,ibnrushd:1,ibnabdulbarr:1,qarafi:1,shatibi_faqih:1,ibnqayyim:1,izz:1,fodio:1,ahmadbaba:1,laqani:1,ibndaqiq:1,sanusi:1,ibnata:1,zarruq:1,nasiri:1,khidr:1,ibnashur:1,dardir:1,walyullah:1,abdulhaq:1,qari:1,thanawi:1,farahi:1,kashmiri:1,shafi:1,hamidullah:1,nadwi:1,taqi:1,mubarakfuri:1,sirhindi:1,lakhnawi:1,ibnatia:1,ibnarabi_b:1,ibnsida:1,ibnabdrabbih:1,ibnmada:1,khatib:1,battuta:1,thaalibi:1,yusi:1,maqqari:1,ibnashir:1,aisha:1,ummsalama:1,asma:1,ummdarda:1,nafisa:1,karima_marwaziyya:1,shuhda:1,zaynab_kamal:1,bauniyya:1,hafsa_sirin:1,amra:1,ibntaymiyya:1,ibnarabi_muhyi:1,abduh:1,rashid_rida:1,albani:1,ibnhajar:1,abdulbasit:1,abdulhakim:1,hamza_yusuf:1,samir:1,huwaini:1,munajjid:1,khudair:1,shinqiti:1,ruhaily:1,masaed_tayyar:1,osaimi:1,mosleh:1,barrak:1,ghafis:1,sadhan:1,ghunaiman:1,muqaddam:1,hotaybah:1,mashhour:1,hazmi:1,muqbil:1,imam_mohammed:1,al_saad:1,al_qusayr:1,shaal:1,hawali:1,abbad:1,qaradawi:1,yasser_dosari:1,juhani:1,zakir_naik:1,shams_alldin:1,haitham_talaat:1,alawadhy:1,swaid:1};
  /* بديل الصورة: علامة القبة بتاعتنا — مقصودة وهادية، مش أيقونة مكتبة */
  var MEDAL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M3 20.4h18"/><path d="M6.2 20.4v-6a5.8 5.8 0 0 1 11.6 0v6"/><path d="M12 8.6V5.4"/>'
    + '<path d="M9.6 20.4v-3.4a2.4 2.4 0 0 1 4.8 0v3.4"/><path d="M2.6 20.4v-4.2"/><path d="M21.4 20.4v-4.2"/></svg>';
  function hueOf(str){
    var h=0, t=String(str||'');
    for(var i=0;i<t.length;i++){ h=(h*31 + t.charCodeAt(i)) % 360; }
    return h;
  }
  function initialOf(sh){
    var nm=String(sh.name||'').replace(/^(الشيخ|الشيخة|الدكتور|الدكتورة|فضيلة|د\.)\s+/,'').trim();
    return nm.charAt(0) || 'ش';
  }
  function avatar(sh){
    if(NO_PHOTO[sh.id]) {
      var hh=hueOf(sh.id || sh.name);
      return '<div class="ph medal init" style="--ih:'+hh+'"><span>'+esc(initialOf(sh))+'</span></div>';
    }
    return '<div class="ph"><img src="/shuyukh/brand/shuyukh-v1/scholars/' + esc(sh.id) + '.jpg" alt="" loading="lazy" decoding="async" onerror="this.style.display=\'none\'"></div>';
  }
  function statCard(href, n, label){
    return '<a class="hstat" href="' + href + '"><b data-count="' + n + '">' + arN(n) + '</b><span>' + esc(label) + '</span></a>';
  }
  function vHome(){
    var weekly = startSeries(WEEK_FEATURE.sid, WEEK_FEATURE.pid);
    if(unavailableNote(WEEK_FEATURE.first)) weekly = null;
    var daily = weekly || dailyPick();
    var totalEps = (window.__SITE_COUNTS__ && +window.__SITE_COUNTS__.episodes) || 0;
    var counts = {};
    SERIES.forEach(function(x){ var c = catOf(x.g); counts[c] = (counts[c] || 0) + 1; });
    var cats = CATS.filter(function(c){ return counts[c.id]; })
                   .sort(function(a, b){ return counts[b.id] - counts[a.id]; });
    var h = '';
    /* ---- الهيرو ---- */
    h += '<section class="hero rise">'
      + '<div class="hero-media"><img src="/shuyukh/brand/shuyukh-v1/photos/interior-h1.jpg" alt="" fetchpriority="high" decoding="async"></div>'
      + '<div class="hero-veil"></div>'
      + '<div class="hero-in">'
      + '<span class="hero-arch">' + icon('mosque') + '</span>'
      + '<p class="hero-verse">' + (L === "ar" ? '﴿يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ﴾' : '“Allah will raise those who have believed among you and those who were given knowledge, by degrees.”') + '</p>'
      + '<h1 class="hh">' + esc(t("site_name")) + '</h1>'
      + '<p class="hero-sub">' + esc(t("hero_p")) + '</p>'
      + '<div class="hstats">'
      + statCard('#/sheikhs', S.length, L==="ar" ? countNoun(S.length,'شيخ','شيخان','شيوخ','شيخًا') : t("sheikhs_h"))
      + statCard('#/lessons', SERIES.length, L==="ar" ? countNoun(SERIES.length,'سلسلة','سلسلتان','سلاسل','سلسلة') : t("lessons"))
      + (totalEps > 0 ? statCard('#/latest', totalEps, L==="ar" ? countNoun(totalEps,'حلقة','حلقتان','حلقات','حلقة') : t("eps")) : '')
      + statCard('#/texts', TEXTS.length || 0, L==="ar" ? countNoun(TEXTS.length||0,'متن','متنان','متون','متنًا') : t("texts_t"))
      + '<a class="hstat" href="#/topic/core"><span>' + (L === "ar" ? 'موضوعات' : 'topics') + '</span></a>'
      + '</div>'
      + '<div class="hero-acts">'
      + '<a class="hero-cta" href="#/start">' + esc(t("start_h")) + icon('arrow', 'ic-sm') + '</a>'
      + '<a class="hero-cta2" href="#/sheikhs">' + esc(t("all_sheikhs")) + '</a>'
      + '</div>'
      + '</div></section>';
    /* ---- المواضيع ---- */
    h += '<h3 class="sec rise rise-1">' + icon('spark') + esc(t("by_topic")) + '</h3><div class="tgrid rise rise-2">';
    cats.filter(function(c){ return (counts[c.id]||0) > 0; }).forEach(function(c){
      h += '<a class="tcard" href="#/topic/' + c.id + '">'
        + '<span class="ticon">' + icon(c.icon) + '</span>'
        + '<b>' + esc(c.name) + '</b>'
        + '<i class="tcard-desc">' + esc(c.desc || '') + '</i>'
        + '<small>' + plSeriesBadge(counts[c.id]) + '</small></a>';
    });
    h += '</div>';
    /* ---- سلسلة الأسبوع / اقتراح اليوم ---- */
    if(weekly){
      var firstHref = '#/series/' + encodeURIComponent(weekly.sid) + '/' + encodeURIComponent(weekly.pid) + '/' + encodeURIComponent(WEEK_FEATURE.first);
      var thumbA = 'https://i.ytimg.com/vi/' + encodeURIComponent(WEEK_FEATURE.first) + '/maxresdefault.jpg';
      var thumbB = 'https://i.ytimg.com/vi/' + encodeURIComponent(WEEK_FEATURE.first) + '/hqdefault.jpg';
      var nEp = WEEK_FEATURE.count || 0;
      var nf = new Intl.NumberFormat(L === "ar" ? "ar-EG-u-nu-arab" : "en", {useGrouping: false});
      h += '<h3 class="sec">' + icon('play') + (L === "ar" ? 'سلسلة الأسبوع' : 'Series of the week') + '</h3>';
      h += '<a class="wkcard" id="featured-series" href="' + esc(firstHref) + '">'
        + '<span class="wk-media"><img src="' + thumbA + '" data-fb="' + thumbB + '" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=this.getAttribute(&quot;data-fb&quot;)"><span class="wk-play">' + playIcon() + '</span></span>'
        + '<span class="wk-body">'
        + '<span class="wk-kick">' + (L === "ar" ? 'مختارة هذا الأسبوع' : 'Featured') + '</span>'
        + '<span class="wk-title">' + esc(weekly.title) + '</span>'
        + '<span class="wk-meta"><b>' + esc(weekly.sname) + '</b><i>·</i><span>' + esc(topicName(weekly.g)) + '</span>' + (nEp ? '<i>·</i><span>' + (L === "ar" ? nf.format(nEp) + ' حلقة' : nEp + ' episodes') + '</span>' : '') + '</span>'
        + '<span class="wk-btn">' + (L === "ar" ? 'ابدأ السلسلة' : 'Start the series') + '</span>'
        + '</span></a>';
    } else if(daily){
      h += '<h3 class="sec">' + icon('play') + esc(t("daily")) + '</h3>';
      h += '<a class="row" href="#/series/' + daily.sid + '/' + daily.pid + '"><span class="play">' + playIcon() + '</span>'
        + '<span class="t"><b>' + esc(daily.title) + '</b><small>' + esc(daily.sname) + ' · ' + esc(topicName(daily.g)) + '</small></span></a>';
    }
    /* ---- استكمال آخر موضع ---- */
    var last = getLast();
    if(last){
      h += '<a class="startcard resume" href="#/series/' + esc(last.sid) + '/' + esc(last.pid) + (last.vid ? ('/' + esc(last.vid)) : '') + '">'
        + '<div><b>' + esc(t("resume_t")) + '</b><small>' + esc(last.vid ? t("resume_ep") : t("resume_series")) + ' • ' + esc(last.title) + ' — ' + esc(last.sname) + '</small></div>'
        + '<span class="sc">' + playIcon() + '</span></a>';
    }
    /* ---- الشيوخ ---- */
    h += '<h3 class="sec">' + icon('seerah') + esc(t("sheikhs_h")) + ' <small>(' + arD(S.length) + ')</small></h3><div class="grid">';
    S.slice(0, 12).forEach(function(sh){
      var n = SERIES.filter(function(x){ return x.sid === sh.id; }).length;
      h += '<a class="sheikh" href="#/sheikh/' + sh.id + '">' + avatar(sh)
        + '<div class="info"><h4>' + nameHtml(sh) + '</h4>'
        + '<div class="tag">' + esc(shTag(sh)) + '</div>' + arcBadge(sh)
        + '<div class="cnt">' + ((sh.kind === "alim") ? esc(eraEn(sh.era) || "") : esc(plSeries(n))) + '</div></div></a>';
    });
    h += '</div><a class="btn wide" href="#/sheikhs">' + (L === "ar" ? 'كل الشيوخ' : 'All scholars') + '</a>';
    /* ---- الأدوات والمتون ---- */
    h += toolsHome();
    h += textsHome();
    /* ---- آخر ما استمعت ---- */
    var rec = load(REC_KEY, []);
    if(rec.length){
      h += '<h3 class="sec">' + icon('tilawa') + esc(t("recent")) + '</h3><div class="rows">';
      rec.slice(0, 4).forEach(function(r){ h += rowHtml(r); });
      h += '</div>';
    }
    h += '<div class="note">' + t("rights") + '</div>';
    return h;
  }

  var SERIES_CATALOG_ITEMS=[], SERIES_CATALOG_SHOWN=60;
  function seriesCatalogMarkup(){
    var items=SERIES_CATALOG_ITEMS, shown=items.slice(0,SERIES_CATALOG_SHOWN), h='<div class="rows">';
    shown.forEach(function(x){h+=rowHtml(x);});
    h+='</div>';
    if(items.length>SERIES_CATALOG_SHOWN){
      h+='<div class="books-catalog-more"><span>'+(L==="ar"?'عرض '+arN(SERIES_CATALOG_SHOWN)+' من '+arN(items.length):'Showing '+SERIES_CATALOG_SHOWN+' of '+items.length)+'</span><button class="btn" id="seriesMore" type="button">'+(L==="ar"?'عرض المزيد':'Show more')+'</button></div>';
    }
    return h;
  }
  function vTopic(catId){
    var cat = CAT_BY_ID[catId];
    var list = cat ? SERIES.filter(function(x){ return catOf(x.g) === catId; }) : SERIES.filter(function(x){ return x.g === catId; });
    var counts = {};
    SERIES.forEach(function(x){ var c = catOf(x.g); counts[c] = (counts[c] || 0) + 1; });
    var title = cat ? cat.name : topicName(catId);
    var h = '<a class="crumb" href="#/">'+esc(t("home"))+'</a>';
    h += '<h3 class="sec">'+icon(cat ? cat.icon : 'spark')+esc(title)+' <small>('+arD(list.length)+')</small></h3>';
    h += '<div class="topics" style="margin-bottom:18px">';
    CATS.forEach(function(c){
      if(!counts[c.id]) return;
      h += '<a class="chip'+(c.id===catId?" on":"")+'" href="#/topic/'+c.id+'">'+esc(c.name)+'<span class="n">'+arN(counts[c.id])+'</span></a>';
    });
    h += '</div>';
    SERIES_CATALOG_ITEMS=list; SERIES_CATALOG_SHOWN=60;
    h += '<div id="seriesCatalogResults">'+seriesCatalogMarkup()+'</div>';
    return h;
  }

  function vSheikh(id){
    var sh = byId[id];
    if(!sh) return vNotFound();
    var n = SERIES.filter(function(x){return x.sid===sh.id;}).length;
    var h = '<a class="crumb" href="#/">'+esc(t("all_sheikhs"))+'</a>';
    h += '<section class="sheikhhead"><div class="top">'+avatar(sh)+'<div><h2>'+esc(sh.name)+'</h2><div class="tag">'+esc(sh.tag)+' • '+esc(plSeries(n))+'</div>'+arcBadge(sh)+'</div></div>';
    h += '<h4 class="group-h">'+(L==="ar"?"السيرة":"Biography")+'</h4><div class="bio">'+esc(sh.bio)+'</div>';
    if(L!=="ar") h += '<div class="lnote">'+esc(t("lang_note"))+'</div>';
    h += '<div class="links">'+(sh.ch?('<a class="btn primary" href="'+esc(sh.ch)+'" target="_blank" rel="noopener">'+ytIcon()+' '+esc(sh.src==="archive"?"أرشيف المحاضرات على يوتيوب":t("channel"))+'</a>'):'');
    h += shareBtns(sh.name, location.origin+location.pathname+'#/sheikh/'+sh.id) + '</div>';
    if(sh.src==="archive") h += '<div class="note">المصدر: '+esc(sh.srcName||'أرشيف')+' — أرشيف محاضراته، مش قناته الرسمية.</div>';
    h += '</section>';
    if(sh.books && sh.books.length){
      h += '<div class="group books"><h4>'+esc(t("books_h"))+' <span class="n">('+sh.books.length+')</span></h4><div class="rows">';
      sh.books.forEach(function(b){
        h += '<div class="row book"><div class="ri"><div class="rt">'+esc((L!=="ar"&&ENX.bk&&ENX.bk[b.t])?(ENX.bk[b.t]+" ("+b.t+")"):b.t)+'</div><div class="rmeta"><span class="chip small">'+esc(b.c)+'</span>'+(b.u? ' <a class="bsrc" href="'+esc(b.u)+'" target="_blank" rel="noopener">'+esc(t("books_src"))+'</a>':'')+'</div></div></div>';
      });
      h += '</div><div class="note">'+esc(t("books_note"))+'</div></div>';
    }
    Object.keys(sh.groups).forEach(function(g){
      h += '<div class="group"><h4>'+esc(g)+' <span class="n">('+sh.groups[g].length+')</span></h4><div class="rows">';
      sh.groups[g].forEach(function(it){
        h += rowHtml({sid:sh.id, sname:"", g:g, title:it[0], pid:it[1]});
      });
      h += '</div></div>';
    });
    if(sh.ch){
      var srcName = (sh.src==="archive") ? (sh.srcName||(L==="ar"?"أرشيف المحاضرات":"Lecture archive")) : (L==="ar"?"القناة الرسمية على يوتيوب":"Official YouTube channel");
      h += '<div class="group sources"><h4>'+(L==="ar"?"المصادر":"Sources")+'</h4><div class="rows"><div class="row"><div class="ri"><a href="'+esc(sh.ch)+'" target="_blank" rel="noopener">'+esc(srcName)+'</a>'+(sh.books&&sh.books.length?' <span class="chip small">'+(L==="ar"?"الكتب: ويكيبيديا العربية":"Books: Arabic Wikipedia")+'</span>':'')+'</div></div></div></div>';
    }
    return h;
  }

  function vSeries(sid, pid){
    var item = null;
    SERIES.forEach(function(x){ if(x.pid===pid && x.sid===sid) item=x; });
    if(!item) return vNotFound();
    addRecent(item);
    var url = item.pid.indexOf("iw:")===0 ? (location.origin+location.pathname+"#/series/"+sid+"/"+encodeURIComponent(pid)) : "https://www.youtube.com/playlist?list="+item.pid;
    var h = '<a class="crumb" href="#/sheikh/'+sid+'">'+esc("→ "+item.sname)+'</a>';
    h += '<header class="serhead"><h1 class="sertitle">'+esc(item.title)+'</h1>'
      + '<div class="sermeta"><span id="serCountWrap" hidden><span class="nbadge" id="serCount"></span><span id="serCountL"></span><i class="sepdot" aria-hidden="true"></i></span>'
      + '<a class="sermeta-l" href="#/sheikh/'+sid+'">'+esc(item.sname)+'</a>'
      + '<i class="sepdot" aria-hidden="true"></i><a class="chip small" href="#/topic/'+encodeURIComponent(item.g)+'">'+esc(topicName(item.g))+'</a></div></header>';
    h += '<div class="playerbox"><div class="frame" id="frame" data-pid="'+esc(item.pid)+'">'
      + '<div class="cover" id="cover"><div class="big">'+playIcon()+'</div><p>'+esc(t("cover"))+'</p></div></div></div>';
    h += '<div class="links" style="margin-top:14px">';
    h += '<button class="btn primary" id="playNow">'+playIcon()+' '+esc(t("play"))+'</button>';
    h += '<a class="btn" href="'+url+'" target="_blank" rel="noopener">'+ytIcon()+' '+esc(t("yt"))+'</a>';
    h += shareBtns(item.title+' — '+item.sname, location.origin+location.pathname+'#/series/'+sid+'/'+pid);
    h += '</div>';
    h += '<div class="note">'+esc(t("note_sheikh"))+': <b>'+esc(item.sname)+'</b>'+((L!=="ar"&&ENX.n&&ENX.n[item.sid])?' <span class="lat inline">'+esc(ENX.n[item.sid])+'</span>':'')+' • '+esc(t("note_group"))+': '+esc(topicName(item.g))+'<br>'+esc(t("note_rights"))+'</div>';
    var others = SERIES.filter(function(x){ return x.sid===sid && x.pid!==pid; }).slice(0,6);
    if(others.length){
      h += '<h3 class="sec">'+esc(t("more"))+'</h3><div class="rows">';
      others.forEach(function(x){ h += rowHtml(x); });
      h += '</div>';
    }
    return h;
  }

  var START_PATHS = [
    {sid:"mashhour", pid:"PLlSEDIHaODT9kOwbKZM_y5ZlWm4z54emK", ar:"فهم القرآن", en:"Understand the Quran"},
    {sid:"ahmad_sayyed", pid:"PLZmiPrHYOIsSbCcEKVOxPFy7GjwN3nGd4", ar:"تعلّم الحديث", en:"Learn hadith"},
    {sid:"samir", pid:"PLSUcSqxe9RhwE4iBpmeZWX1seiWpRG76T", ar:"تزكية النفس", en:"Spiritual growth"},
    {sid:"hazmi", pid:"PLS4Urq5_pzn0m4_E4A7jTzOHsqKdC_jZ3", ar:"طالب علم", en:"Begin as a student"}
  ];
  function startSeries(sid,pid){ return SERIES.find(function(x){return x.sid===sid && x.pid===pid;}); }
  function availableStartPaths(){return START_PATHS.filter(function(x){return !!startSeries(x.sid,x.pid);});}
  function startDate(){
    var iso=window.__EPISODE_CHECK_DATE__;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||"")) return "";
    var d=new Date(iso+"T00:00:00Z");
    if(!Number.isFinite(+d)) return "";
    return '<p class="scan-date">'+(L==="ar"?'آخر فحص لتوفّر روابط يوتيوب: ':'Last YouTube availability check: ')+'<time datetime="'+esc(iso)+'">'+esc(new Intl.DateTimeFormat(L==="ar"?"ar-EG-u-nu-arab":"en",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(d))+'</time></p>';
  }
  function vStart(){
    var paths=availableStartPaths();
    var old=START.map(function(i){return {item:startSeries(i[0],i[1]), count:i[2]};}).filter(function(x){return !!x.item;});
    var h='<a class="crumb" href="#/">'+esc(t("home"))+'</a><h2 class="sec">'+esc(t("start_h"))+'</h2>';
    h+='<p class="lead">'+(L==="ar"?'اختر ما تريد أن تبدأ به. لكل مسار سلسلة مقترحة.':'Choose a learning path. Each starts with one suggested series.')+'</p>';
    h+='<div class="starter-paths">';
    h+='<a class="startcard starter-path" href="/ruhala/"><div><b>'+(L==="ar"?'الراحلون أولًا':'The departed first')+'</b><small>'+(L==="ar"?'تراث من رحلوا — دروسهم باقية':'Legacy of scholars who passed')+'</small></div><span class="sc" aria-hidden="true">›</span></a>';
    paths.forEach(function(path){
      var x=startSeries(path.sid,path.pid);
      h+='<a class="startcard starter-path" href="#/series/'+encodeURIComponent(x.sid)+'/'+encodeURIComponent(x.pid)+'"><div><b>'+esc(L==="ar"?path.ar:path.en)+'</b><small>'+esc(x.title)+' · '+esc(x.sname)+'</small></div><span class="sc" aria-hidden="true">›</span></a>';
    });
    h+='</div><p><a class="btn" href="https://samisaleh875-ai.github.io/tafsir.html">'+(L==="ar"?'اقرأ القرآن والتفسير في جنة القرءان':'Read Quran commentary at Jannat Al-Quran')+'</a></p>';
    h+=startDate();
    h+='<h3 class="sec">'+(L==="ar"?'المزيد من السلاسل المختارة':'More selected series')+' ('+arN(old.length)+')</h3><div class="rows" id="start-more">';
    old.forEach(function(o){
      var x=o.item;
      h+='<div class="row"><a class="play" href="#/series/'+esc(x.sid)+'/'+esc(x.pid)+'" aria-label="'+esc(t("play"))+'">'+playIcon()+'</a>'
        +'<a class="t" href="#/series/'+esc(x.sid)+'/'+esc(x.pid)+'"><b>'+esc(x.title)+'</b><small>'+esc(x.sname)+' • '+esc(topicName(x.g))+'</small></a>'
        +'<span class="epbadge">'+esc(plEps(o.count))+'</span></div>';
    });
    return h+'</div>';
  }

  function vFavs(){
    var list = favs(), shl = shFavs();
    var hs = '';
    if(shl.length){
      hs = '<h3 class="sec">'+esc(t("fav_sheikhs"))+' <span style="font-size:.8rem;color:var(--mut);font-weight:700">('+shl.length+')</span></h3><div class="grid">';
      shl.forEach(function(id){
        var sh = byId[id]; if(!sh) return;
        var n = SERIES.filter(function(x){return x.sid===sh.id;}).length;
        hs += '<a class="sheikh" href="#/sheikh/'+sh.id+'">'+avatar(sh)+'<div class="info"><h4>'+nameHtml(sh)+'</h4><div class="tag">'+esc(shTag(sh))+'</div>'+arcBadge(sh)+secChips(sh,true)+'<div class="cnt">'+((sh.kind==="alim")?esc(eraEn(sh.era)||""):esc(plSeries(n)))+'</div></div></a>';
      });
      hs += '</div>';
    }
    var h = '<a class="crumb" href="#/">'+esc(t("home"))+'</a><h3 class="sec">'+esc(t("favs"))+' <span style="font-size:.8rem;color:var(--mut);font-weight:700">('+list.length+')</span></h3>';
    if(!list.length){
      return h + hs + (shl.length ? '' : '<div class="empty"><b>'+esc(t("favs_empty_t"))+'</b>'+esc(t("favs_empty_p"))+'</div>');
    }
    h += hs;
    h += '<div class="rows">';
    list.forEach(function(f){
      h += '<div class="row"><a class="play" href="#/series/'+f.sid+'/'+f.pid+'">'+playIcon()+'</a><a class="t" href="#/series/'+f.sid+'/'+f.pid+'"><b>'+esc(f.title)+'</b><small>'+esc([f.sname,f.g].filter(Boolean).join(" • "))+'</small></a>'+starBtn(f.pid)+'</div>';
    });
    h += '</div>';
    return h;
  }

  var EP_CACHE={}, EP_PARTS=0, EP_RUN=0;
  function epNorm(s){return String(s||"").replace(/[\u064B-\u0652]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").toLowerCase();}
  var EP_SHOWN = 80;
  var EP_CACHE = {};
  function epLoad(i){ if(EP_CACHE[i]) return Promise.resolve(EP_CACHE[i]); return fetch("search/v2/s"+i+".json").then(function(r){return r.json();}).then(function(d){ EP_CACHE[i]=d; return d; }); }
  function epRender(term, results, state, more){
    var box=document.getElementById("epres"); if(!box) return;
    var h="";
    if(results.length){
      var e0=document.getElementById("searchempty"); if(e0 && e0.parentNode) e0.parentNode.removeChild(e0);
      h+='<h3 class="sec">'+esc(t("eps"))+' ('+results.length+')</h3><div class="rows">';
      results.slice(0,EP_SHOWN).forEach(function(r){
        var nm=(byId[r[1]]||{}).name||"";
        h+='<a class="row" href="#/series/'+encodeURIComponent(r[1])+'/'+encodeURIComponent(r[2])+'/'+encodeURIComponent(r[0])+'"><div class="ri"><div class="rt">'+esc(r[3])+availabilityMarkup(r[0])+'</div><div class="rmeta"><span class="chip small">'+esc(nm)+'</span></div></div></a>';
      });
      h+='</div>';
      if(results.length>EP_SHOWN){ h+='<button class="btn" id="epMore" type="button">المزيد ('+(results.length-EP_SHOWN)+')</button>'; }
      if(more){ h+='<button class="btn" id="epAll" type="button">ابحث في كل الحلقات</button>'; }
      if(state){ h+='<p class="muted" id="epState">'+state+'</p>'; }
    } else {
      h='<p class="muted" id="epState">'+(state||'بيدوّر…')+'</p>';
      if(more){ h+='<button class="btn" id="epAll" type="button">ابحث في كل الحلقات</button>'; }
    }
    box.innerHTML=h;
    var m=document.getElementById("epMore"); if(m) m.onclick=function(){ EP_SHOWN+=80; epRender(term,results,state,more); };
    var a=document.getElementById("epAll"); if(a) a.onclick=function(){ epSearchAll(term); };
  }
  function epSearch(term){
    var my=++EP_RUN; EP_SHOWN=80;
    var nterm=epNorm(term), all=[];
    var box=document.getElementById("epres");
    if(box) box.innerHTML='<p class="muted">بيدوّر…</p>';
    Promise.all([epLoad(1),epLoad(2)]).then(function(parts){
      if(my!==EP_RUN) return;
      parts.forEach(function(d){ (d.e||[]).forEach(function(e){ if(epNorm(e[3]).indexOf(nterm)>=0) all.push(e); }); });
      epRender(term, all, all.length ? '' : 'بندوّر في باقي الحلقات…', true);
    }).catch(function(){ if(my===EP_RUN) epRender(term, all, 'بيدوّر…', true); });
  }
  function epSearchAll(term){
    var my=EP_RUN, nterm=epNorm(term), all=[], got=0;
    function next(i){
      if(my!==EP_RUN) return;
      if(i>EP_PARTS){ epRender(term, all, all.length?'':'لا توجد نتائج'); return; }
      epLoad(i).then(function(d){
        if(my!==EP_RUN) return;
        (d.e||[]).forEach(function(e){ if(epNorm(e[3]).indexOf(nterm)>=0) all.push(e); });
        got++;
        epRender(term, all, 'بندوّر… ('+got+'/'+EP_PARTS+')', true);
        next(i+1);
      }).catch(function(){ next(i+1); });
    }
    if(!EP_PARTS){
      fetch("search/v2/index.json").then(function(r){return r.json();}).then(function(d){ EP_PARTS=d.parts||9; next(1); }).catch(function(){ EP_PARTS=9; next(1); });
    } else { next(1); }
  }
  function vSearch(q){
    var term = q.trim().toLowerCase();
    var h = '<h1 class="sec page-h1">'+esc(t("results"))+' «'+esc(q.trim())+'»</h1>';
    var shs = S.map(function(sh){ return {sh:sh, r:shRank2(sh, term)}; }).filter(function(o){ return o.r>0; })
      .sort(function(a,b){ return b.r-a.r; }).map(function(o){ return o.sh; });
    var srs = SERIES.filter(function(x){ return shMatch(x.title+" "+x.g+" "+x.sname, term); });
    var bks = allBooks().filter(function(b){ return epNorm(b.title+" "+b.category+" "+b.scholar).indexOf(epNorm(q.trim()))>=0; });
    if(shs.length){
      h += '<h3 class="sec">'+esc(t("sheikhs_h"))+'</h3><div class="grid">';
      shs.forEach(function(sh){
        var n = SERIES.filter(function(x){return x.sid===sh.id;}).length;
        h += '<a class="sheikh" href="#/sheikh/'+sh.id+'">'+avatar(sh)+'<div class="info"><h4>'+nameHtml(sh)+'</h4><div class="tag">'+esc(shTag(sh))+'</div>'+arcBadge(sh)+secChips(sh,true)+'<div class="cnt">'+((sh.kind==="alim")?esc(eraEn(sh.era)||""):esc(plSeries(n)))+'</div></div></a>';
      });
      h += '</div>';
    }
    if(srs.length){
      h += '<h3 class="sec">'+esc(t("series"))+'</h3><div class="rows">';
      srs.slice(0,80).forEach(function(x){ h += rowHtml(x); });
      h += '</div>';
    }
    if(bks.length){
      h += '<h3 class="sec">'+esc(t("books_h"))+' ('+arN(bks.length)+')</h3><div class="rows">';
      bks.slice(0,40).forEach(function(b){
        h += '<a class="row" href="#/sheikh/'+encodeURIComponent(b.sid)+'"><div class="ri"><div class="rt">'+esc(b.title)+'</div><div class="rmeta"><span class="chip small">'+esc(b.scholar)+'</span><span class="chip small">'+esc(b.category)+'</span></div></div></a>';
      });
      h += '</div>';
      if(bks.length>40) h += '<p class="muted">نعرض أول '+arN(40)+' من '+arN(bks.length)+' نتيجة في الكتب. <a href="#/books" style="color:var(--teal);font-weight:800">افتح فهرس الكتب ←</a></p>';
      else h += '<p class="muted"><a href="#/books" style="color:var(--teal);font-weight:800">افتح فهرس الكتب ←</a></p>';
    }
    if(!shs.length && !srs.length && !bks.length){
      var sug = TOPICS.slice(0,6).map(function(tp){ return '<button class="btn" type="button" data-sug="'+esc(tp)+'">'+esc(topicName(tp))+'</button>'; }).join('');
      h += '<div class="empty" id="searchempty"><b>'+esc(t("nores_t"))+'</b>'+esc(t("nores_p"))+'<div class="chips">'+sug+'</div></div>';
    }
    h += '<div id="epres"></div>';
    setTimeout(function(){ try{ epSearch(q.trim()); }catch(e){} }, 0);
    return h;
  }

  function vApp(){
    var h = '<a class="crumb" href="#/">'+esc(t("home"))+'</a>';
    h += '<section class="hero"><h2>'+esc(t("app_t"))+'</h2><p>'+esc(t("app_p"))+'</p></section>';
    h += '<div class="install"><h4>'+esc(t("inst_t"))+'</h4><p>'+esc(t("inst_p"))+'</p>'
      + '<ol><li>'+esc(t("inst_1"))+'</li><li>'+esc(t("inst_2"))+'</li><li>'+esc(t("inst_3"))+'</li></ol>'
      + '<div class="links"><button class="btn primary" id="installBtn">'+esc(t("inst_btn"))+'</button>'
      + '<button class="btn" id="shareApp">'+esc(t("share"))+'</button></div>'
      + '<div class="note">'+esc(t("app_note"))+'</div></div>';
    return h;
  }

  function vNotFound(){
    return '<div class="empty"><b>'+esc(t("notfound_t"))+'</b><a class="btn" href="#/" style="margin-top:12px">'+esc(t("notfound_b"))+'</a></div>';
  }

  function installCard(){
    return '<div class="install" id="installCard"><h4>'+esc(t("inst_t"))+'</h4>'
      + '<p>'+esc(t("inst_p"))+'</p>'
      + '<ol><li>'+esc(t("inst_1"))+'</li><li>'+esc(t("inst_2"))+'</li><li>'+esc(t("inst_3"))+'</li></ol>'
      + '<div class="links"><button class="btn primary" id="installBtn">'+esc(t("inst_btn"))+'</button></div></div>';
  }

  function platformSteps(){
    var ua = navigator.userAgent || "";
    if(/iPad|iPhone|iPod/.test(ua)) return t("inst_guide_ios");
    if(/Android/.test(ua)) return t("inst_guide_android");
    return t("inst_guide_desktop");
  }
  function showInstallGuide(){
    var m = document.createElement("div");
    m.className = "modal";
    m.id = "installModal";
    var installed = false;
    try{ installed = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; }catch(e){}
    var body = installed ? esc(t("inst_done")) : platformSteps();
    m.innerHTML = '<div class="box"><h4>'+esc(t("inst_guide_t"))+'</h4><ol style="list-style:none;margin:0;padding:0"><li>'+body+'</li></ol>'
      + '<button class="btn primary close" id="closeGuide">'+esc(t("close"))+'</button></div>';
    m.addEventListener("click", function(e){ if(e.target===m) m.remove(); });
    document.body.appendChild(m);
    (document.getElementById("closeGuide")||{addEventListener:function(){}}).addEventListener("click", function(){ m.remove(); });
  }
  window.addEventListener("appinstalled", function(){ toast(t("inst_btn")); });

  /* ---------------- tools ---------------- */
  var TK_TASBIH="sh_tasbih_v1", TK_CITY="sh_city_v1";
  var CITIES=[["القاهرة",30.0444,31.2357],["الجيزة",30.0131,31.2089],["الإسكندرية",31.2001,29.9187],["المنصورة",31.0409,31.3785],["أسيوط",27.1809,31.1837],["الرياض",24.7136,46.6753],["جدة",21.4858,39.1925],["مكة المكرمة",21.3891,39.8579],["المدينة المنورة",24.5247,39.5692],["الكويت",29.3759,47.9774],["الدوحة",25.2854,51.5310],["دبي",25.2048,55.2708],["عمان",31.9454,35.9284],["بيروت",33.8938,35.5018],["بغداد",33.3152,44.3661],["الخرطوم",15.5007,32.5599],["الجزائر",36.7538,3.0588],["تونس",36.8065,10.1815],["الرباط",34.0209,-6.8416],["إستانبول",41.0082,28.9784],["لندن",51.5074,-0.1278],["باريس",48.8566,2.3522],["برلين",52.5200,13.4050],["نيويورك",40.7128,-74.0060],["دسوق",31.1339,30.6461]];
  function pad2(n){ return (n<10?"0":"")+n; }
  function todayKey(){ var d=new Date(); return pad2(d.getDate())+"-"+pad2(d.getMonth()+1)+"-"+d.getFullYear(); }
  function hijriToday(){
    try{
      if(L!=="ar") return new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{day:"numeric",month:"long",year:"numeric",numberingSystem:"latn"}).format(new Date()).replace(/\s*AH$/,"")+" AH";
      return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura",{day:"numeric",month:"long",year:"numeric",numberingSystem:"arab"}).format(new Date());
    }catch(e){ return ""; }
  }
  function gregToday(){
    try{ if(L!=="ar") return new Intl.DateTimeFormat("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",numberingSystem:"latn"}).format(new Date()); return new Intl.DateTimeFormat("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric",numberingSystem:"arab"}).format(new Date()); }catch(e){ return ""; }
  }
  function pskelHtml(){ var s='<div class="pskel" aria-hidden="true">'; for(var i=0;i<6;i++) s+='<i></i>'; return s+'</div><div class="pskelcap">'+esc(t("prayer_loading"))+'</div>'; }
  function vTools(){
    var h='<a class="crumb" href="#/">'+esc(t("home"))+'</a>';
    h+='<h2 class="sec">'+esc(t("tools_t"))+'</h2><div class="note" style="margin-bottom:14px">'+esc(t("tools_p"))+'</div>';

    /* hijri + gregorian */
    h+='<div class="group"><h4>'+esc(t("hijri_t"))+'</h4><div class="rows"><div class="row"><div class="t"><b>'+esc(hijriToday()||"—")+'</b><small>'+esc(gregToday())+'</small></div></div></div></div>';

    /* prayer times */
    h+='<div class="group"><h4>'+esc(t("prayer_t"))+'</h4>';
    h+='<div class="rows"><div class="row" style="gap:8px;flex-wrap:wrap"><select id="citySel" class="btn" style="flex:1;min-width:150px">';
    CITIES.forEach(function(c,i){ h+='<option value="'+i+'">'+esc((L!=="ar"&&CITY_EN[c[0]])?CITY_EN[c[0]]:c[0])+'</option>'; });
    h+='</select><button class="btn" id="geoBtn">'+esc(t("prayer_loc"))+'</button></div>';
    h+='<div id="prayerBox" class="note" style="margin:8px 0 0">'+pskelHtml()+'</div></div></div>';

    /* zakat */
    h+='<div class="group"><h4>'+esc(t("zakat_t"))+'</h4><div class="rows">';
    h+='<div class="row" style="gap:8px;flex-wrap:wrap"><input id="zakatIn" class="btn" type="number" inputmode="decimal" placeholder="'+esc(t("zakat_amount"))+'" style="flex:1;min-width:140px"><button class="btn primary" id="zakatBtn">'+esc(t("zakat_calc"))+'</button></div>';
    h+='<div id="zakatOut" class="note" style="margin:8px 0 0">'+esc(t("zakat_note"))+'</div></div></div>';

    /* qibla */
    h+='<div class="group"><h4>'+esc(t("qibla_t"))+'</h4><div class="rows">';
    h+='<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" id="qiblaBtn" style="flex:1;min-width:160px">'+esc(t("qibla_btn"))+'</button></div>';
    h+='<div id="qiblaBox" class="note" style="margin:8px 0 0">'+esc(t("qibla_hint"))+'</div></div></div>';

    /* tasbih */
    var tc=load(TK_TASBIH,0);
    h+='<div class="group"><h4>'+esc(t("tasbih_t"))+'</h4><div class="rows">';
    h+='<div style="text-align:center;padding:10px 0"><button id="tasbihBtn" class="btn primary" style="font-size:1.6rem;padding:18px 28px;width:100%">'+esc(t("tasbih_hint"))+'</button>';
    h+='<div id="tasbihN" style="font-size:2.2rem;font-weight:900;margin:14px 0 6px">'+tc+'</div>';
    h+='<button id="tasbihReset" class="btn">'+esc(t("tasbih_reset"))+'</button></div></div></div>';

    h+='<div class="note">'+esc(t("tools_note"))+'</div>';
    return h;
  }
  function paintPrayers(lat,lon,label){
    var box=document.getElementById("prayerBox");
    if(!box) return;
    box.innerHTML=pskelHtml();
    var url="https://api.aladhan.com/v1/timings/"+todayKey()+"?latitude="+lat+"&longitude="+lon+"&method=5";
    fetch(url).then(function(r){ return r.json(); }).then(function(j){
      var tm=j&&j.data&&j.data.timings;
      if(!tm) throw new Error("no data");
      var rows=[["Fajr",t("fajr")],["Sunrise",t("sunrise")],["Dhuhr",t("dhuhr")],["Asr",t("asr")],["Maghrib",t("maghrib")],["Isha",t("isha")]];
      if(L!=="ar" && CITY_EN[label]) label=CITY_EN[label];
      var html='<div style="font-weight:800;margin-bottom:6px">'+esc(label)+'</div><div class="rows">';
      rows.forEach(function(r){
        var v=String(tm[r[0]]||"").split(" ")[0];
        html+='<div class="row"><div class="t"><b>'+esc(r[1])+'</b></div><div class="ptime" style="font-weight:900;font-size:1.6rem;line-height:1.15;letter-spacing:.02em">'+esc(v)+'</div></div>';
      });
      html+='</div>';
      var now=new Date(), mins=now.getHours()*60+now.getMinutes(), best=null;
      rows.forEach(function(r){
        var v=String(tm[r[0]]||"").split(" ")[0]; if(!v) return;
        var p=v.split(":"); var m=parseInt(p[0],10)*60+parseInt(p[1],10);
        if(r[0]==="Sunrise") return;
        if(m>=mins && (!best || m<best.m)) best={n:r[1],m:m};
      });
      if(!best){
        var fv=String(tm["Fajr"]||"").split(" ")[0].split(":");
        if(fv.length===2) best={n:t("fajr"), m:parseInt(fv[0],10)*60+parseInt(fv[1],10)+1440};
      }
      if(best){
        html+='<div style="margin-top:10px;font-weight:900;font-size:1.15rem">'+esc(t("prayer_next"))+' '+esc(best.n)+' — '+esc(String(Math.floor(best.m/60)%24)+":"+pad2(best.m%60))+'</div>';
        html+='<div id="prayerCount" style="margin-top:4px;font-weight:900;color:var(--teal)"></div>';
      }
      box.innerHTML=html;
      if(best){
        if(window._pcTimer) clearInterval(window._pcTimer);
        var target=best.m;
        var tick=function(){
          var el=document.getElementById("prayerCount"); if(!el){ clearInterval(window._pcTimer); return; }
          var n=new Date(), nowm=n.getHours()*60+n.getMinutes()+n.getSeconds()/60;
          var left=target-nowm; if(left<0) left+=1440;
          var hh=Math.floor(left/60), mm=Math.floor(left%60);
          el.textContent = (L==="ar") ? (t("prayer_countdown")+" "+hh+" س "+pad2b(mm)+" د") : (t("prayer_countdown")+" "+hh+"h "+pad2b(mm)+"m");
        };
        tick(); window._pcTimer=setInterval(tick, 20000);
      }
    }).catch(function(){
      box.innerHTML='<div class="pempty"><b>'+esc(t("prayer_err"))+'</b><button class="btn" id="prayerRetry" type="button">'+esc(t("retry"))+'</button></div>';
      var rb=document.getElementById("prayerRetry");
      if(rb) rb.addEventListener("click", function(){ paintPrayers(lat,lon,label); });
    });
  }
  function wireTools(){
    var qb=document.getElementById("qiblaBtn");
    if(qb) qb.addEventListener("click", function(){
      var box=document.getElementById("qiblaBox");
      if(!navigator.geolocation){ box.textContent=t("qibla_err"); return; }
      box.innerHTML=pskelHtml();
      navigator.geolocation.getCurrentPosition(function(pos){
        var lat=pos.coords.latitude, lon=pos.coords.longitude;
        var brg=Math.round(qiblaBearing(lat,lon)*10)/10;
        box.innerHTML='<div class="qwrap"><div class="qdial"><div class="qneedle" id="qneedle" style="transform:rotate('+brg+'deg)">\u25B2</div><div class="qkaaba">\u25A0</div></div>'
          +'<div class="qnum">'+brg+'°<small>'+esc(t("qibla_from_north"))+'</small></div></div>'
          +'<div style="margin-top:8px">'+esc(t("qibla_note"))+'</div>';
        var needle=document.getElementById("qneedle");
        function onOrient(ev){
          var hd=ev.webkitCompassHeading!=null?ev.webkitCompassHeading:(ev.alpha!=null?(360-ev.alpha):null);
          if(hd==null||!needle) return;
          needle.style.transform="rotate("+(brg-hd)+"deg)";
        }
        if(window.DeviceOrientationEvent){
          if(typeof DeviceOrientationEvent.requestPermission==="function"){
            DeviceOrientationEvent.requestPermission().then(function(st){ if(st==="granted") window.addEventListener("deviceorientation",onOrient,true); }).catch(function(){});
          } else { window.addEventListener("deviceorientation",onOrient,true); }
        }
      }, function(){ box.textContent=t("qibla_err"); }, {enableHighAccuracy:true, timeout:12000});
    });
    var sel=document.getElementById("citySel");
    if(sel){
      var saved=load(TK_CITY,null);
      var defIdx=-1; CITIES.forEach(function(cc,ii){ if(cc[0]==="دسوق") defIdx=ii; }); if(defIdx<0) defIdx=0;
      if(typeof saved==="number" && saved>=0 && saved<CITIES.length){ sel.value=String(saved); }
      else { sel.value=String(defIdx); }
      var c=CITIES[parseInt(sel.value,10)||0];
      paintPrayers(c[1],c[2],c[0]);
      if(typeof saved!=="number" && navigator.geolocation){
        navigator.geolocation.getCurrentPosition(function(pos){
          var la=pos.coords.latitude, lo=pos.coords.longitude, best=defIdx, bd=1e9;
          CITIES.forEach(function(cc,ii){ var d=Math.abs(cc[1]-la)+Math.abs(cc[2]-lo); if(d<bd){bd=d;best=ii;} });
          if(bd<3){ sel.value=String(best); store(TK_CITY,best); var cc2=CITIES[best]; paintPrayers(cc2[1],cc2[2],cc2[0]); }
        }, function(){}, {timeout:8000, maximumAge:600000});
      }
      sel.addEventListener("change", function(){
        var ci=parseInt(sel.value,10)||0; store(TK_CITY,ci);
        paintPrayers(CITIES[ci][1],CITIES[ci][2],CITIES[ci][0]);
      });
      var gb=document.getElementById("geoBtn");
      if(gb) gb.addEventListener("click", function(){
        if(!navigator.geolocation){ toast(t("prayer_err")); return; }
        gb.textContent="…";
        navigator.geolocation.getCurrentPosition(function(pos){
          gb.textContent=t("prayer_loc");
          paintPrayers(pos.coords.latitude, pos.coords.longitude, t("prayer_here"));
        }, function(){ gb.textContent=t("prayer_loc"); toast(t("prayer_err")); }, {timeout:8000, maximumAge:600000});
      });
    }
    var zb=document.getElementById("zakatBtn");
    if(zb) zb.addEventListener("click", function(){
      var inp=document.getElementById("zakatIn"), out=document.getElementById("zakatOut");
      var v=parseFloat(String(inp.value||"").replace(/[^\d.]/g,""));
      if(!v || v<=0){ out.textContent=t("zakat_note"); return; }
      var z=v*0.025;
      out.innerHTML='<b style="font-size:1.3rem">'+esc(z.toFixed(2))+'</b> '+esc(t("zakat_res"))+'<br><small>'+esc(t("zakat_note"))+'</small>';
    });
    var tb=document.getElementById("tasbihBtn");
    if(tb) tb.addEventListener("click", function(){
      var n=load(TK_TASBIH,0)+1; store(TK_TASBIH,n);
      var el=document.getElementById("tasbihN"); if(el) el.textContent=n;
      if(navigator.vibrate){ try{ navigator.vibrate(12); }catch(e){} }
    });
    var tr=document.getElementById("tasbihReset");
    if(tr) tr.addEventListener("click", function(){
      store(TK_TASBIH,0); var el=document.getElementById("tasbihN"); if(el) el.textContent="0";
    });
  }
  function toolsHome(){
    return '<h3 class="sec">'+esc(t("tools_t"))+'</h3><div class="topics">'
      + '<a class="chip" href="#/tools">'+esc(t("prayer_t"))+'</a>'
      + '<a class="chip" href="#/tools">'+esc(t("hijri_t"))+'</a>'
      + '<a class="chip" href="#/tools">'+esc(t("zakat_t"))+'</a>'
      + '<a class="chip" href="#/tools">'+esc(t("tasbih_t"))+'</a></div>';
  }

  /* ---------------- texts (mutoon) ---------------- */
  function vTexts(){
    var h='<a class="crumb" href="#/">'+esc(t("home"))+'</a>';
    h+='<h2 class="sec">'+esc(t("texts_t"))+'</h2><div class="note" style="margin-bottom:14px">'+esc(t("texts_p"))+'</div><div class="grid">';
    TEXTS.forEach(function(x){
      var _m=txMeta(x);
      h+='<a class="sheikh" href="#/text/'+x.id+'"><div class="avatar" style="background:linear-gradient(135deg,#0f766e,#0b1520)">'+esc(_m.t.replace(/^متن\s*/,"").charAt(0))+'</div>'
        +'<div class="info"><h4>'+esc(_m.t)+'</h4><div class="tag">'+esc(_m.c)+'</div><div class="cnt">'+esc(_m.a)+'</div><div class="bio">'+esc(x.ps.length+" "+t("texts_paras"))+'</div></div></a>';
    });
    h+='</div><div class="note">'+esc(t("texts_lic"))+'</div>';
    return h;
  }
  function vText(id){
    var x=null; TEXTS.forEach(function(y){ if(y.id===id) x=y; });
    if(!x) return vNotFound();
    var h='<a class="crumb" href="#/texts">'+esc(t("texts_all"))+'</a>';
    var _tm=txMeta(x);
    h+='<section class="sheikhhead"><div class="top"><div class="avatar" style="background:linear-gradient(135deg,#0f766e,#0b1520)">'+esc(_tm.t.replace(/^متن\s*/,"").charAt(0))+'</div><div><h2>'+esc(_tm.t)+'</h2><div class="tag">'+esc(_tm.c)+' • '+esc(_tm.a)+'</div></div></div>';
    h+='<div class="links"><a class="btn primary" href="'+esc(x.src)+'" target="_blank" rel="noopener">'+esc(t("texts_src"))+'</a>'
      +'<button class="btn" data-share="'+esc(x.t)+'" data-shareurl="'+esc(location.origin+location.pathname)+'#/text/'+x.id+'">'+shareIcon()+' '+esc(t("share"))+'</button></div></section>';
    h+='<div class="group"><div style="line-height:2.1;font-size:1.02rem;font-weight:600">';
    x.ps.forEach(function(par,i){ h+='<p style="margin:0 0 12px">'+esc(par)+'</p>'; });
    h+='</div></div>';
    h+='<div class="note">'+esc(t("texts_lic"))+'</div>';
    return h;
  }
  function textsHome(){
    if(!TEXTS.length) return '';
    var h='<h3 class="sec">'+esc(t("texts_t"))+'</h3><div class="topics">';
    TEXTS.forEach(function(x){ h+='<a class="chip" href="#/text/'+x.id+'">'+esc(txMeta(x).t)+'</a>'; });
    h+='</div>';
    return h;
  }

  function shNorm(s){return String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/ابن/g,"بن").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[ؤئ]/g,"ء").toLowerCase();}
  function shToks(s){return shNorm(s).split(/[^0-9a-z\u0600-\u06FF]+/).filter(Boolean).map(function(w){return w.replace(/^ال/,"");});}
    function shRank2(sh,q){
    var toks=shToks(q); if(!toks.length) return 3;
    var nm=shToks(sh.name||"");
    var qs=toks.join(" ");
    if(nm.join(" ")===qs) return 5;
    var sq=shNorm(q).replace(/\s+/g,""), nmq=shNorm(sh.name||"").replace(/\s+/g,"");
    if(nmq===sq) return 5;
    if(sq.length>2&&nmq.indexOf(sq)>=0) return 4;
    if(toks.every(function(t){return nm.indexOf(t)>=0;})) return 4;
    if(toks.every(function(t){return nm.some(function(w){return w.indexOf(t)===0;});})) return 3;
    return shRank((sh.name||"")+" "+(sh.tag||"")+" "+(sh.era||"")+" "+(shBio(sh)||""), q);
  }
  function shRank(hay,q){
    var toks=shToks(q); if(!toks.length) return 2;
    var ws=shToks(hay);
    var sq2=shNorm(q).replace(/\s+/g,"");
    if(sq2.length>2&&shNorm(hay).replace(/\s+/g,"").indexOf(sq2)>=0) return 2;
    if(toks.every(function(t){return ws.indexOf(t)>=0;})) return 2;
    if(toks.every(function(t){return ws.some(function(w){return w.indexOf(t)===0;});})) return 1;
    return 0;
  }
  function shMatch(hay,q){return shRank(hay,q)>0;}
  function sheikhGrid(ft,q){
    var h='<div class="grid">', shown=0;
    var qq=(q||"").trim();
    var list=S.filter(function(sh){
      if(!ft) return true;
      return SERIES.some(function(x){return x.sid===sh.id && x.g===ft;});
    });
    if(qq){
      var scored=list.map(function(sh){return {sh:sh, r:shRank2(sh,qq)};}).filter(function(o){return o.r>0;});
      scored.sort(function(a,b){return b.r-a.r;});
      list=scored.map(function(o){return o.sh;});
    }
    list.forEach(function(sh){
      var ss = SERIES.filter(function(x){return x.sid===sh.id;});
      shown++;
      var n = ss.length;
      h += '<a class="sheikh" href="#/sheikh/'+sh.id+'">'+avatar(sh)+'<div class="info"><h4>'+nameHtml(sh)+'</h4><div class="tag">'+esc(shTag(sh))+'</div>'+arcBadge(sh)+secChips(sh,true)+'<div class="cnt">'+((sh.kind==="alim")?esc(eraEn(sh.era)||""):esc(plSeries(n)))+'</div><div class="bio">'+esc(shBio(sh))+'</div></div></a>';
    });
    if(!shown) h += '<div class="note">'+esc(t("nores_t"))+'</div>';
    return h+'</div>';
  }
  function vSheikhs(){
    var h='<a class="crumb" href="#/">'+esc(t("home"))+'</a>';
    h+='<h2 class="sec">'+esc(t("sheikhs_h"))+' <span style="font-size:.8rem;color:var(--mut);font-weight:800">('+S.length+')</span></h2>';
    h+='<p style="margin:0 0 12px"><a href="/ruhala/" style="font-weight:800;color:#0f766e">'+esc(t("ruhala_h"))+' ←</a></p>';
    h+='<section class="lesson-subjects" aria-labelledby="pickhelp-t"><h3 id="pickhelp-t">'+esc(t("pickhelp_t"))+'</h3><ul style="margin:0;padding-inline-start:20px;line-height:1.9;font-size:1rem"><li>'+esc(t("pickhelp_1"))+'</li><li>'+esc(t("pickhelp_2"))+'</li><li>'+esc(t("pickhelp_3"))+'</li></ul><p style="margin:8px 0 0;font-size:.9rem;color:var(--mut);font-weight:700">'+esc(t("embed_note"))+'</p></section>';
    h+='<input id="shsheikhq" class="shq" type="search" placeholder="'+(L==="ar"?"ابحث باسم الشيخ أو التخصص…":"Search a scholar or a topic…")+'" aria-label="'+(L==="ar"?"بحث في الشيوخ":"Search scholars")+'" value="'+esc(shQuery)+'">';
    h+='<div class="ftlabel">'+esc(t("filter_topic"))+'</div><div class="topics" id="shtopics">';
    h+='<button type="button" class="chip'+(shTopic?"":" on")+'" data-st="">'+esc(t("all_topics"))+'<span class="n">'+arN(S.length)+'</span></button>';
    TOPICS.forEach(function(tp){
      var n = S.filter(function(sh){ return SERIES.some(function(x){return x.sid===sh.id && x.g===tp;}); }).length;
      if(!n) return;
      h+='<button type="button" class="chip'+(tp===shTopic?" on":"")+'" data-st="'+esc(tp)+'">'+esc(topicName(tp))+'<span class="n">'+arN(n)+'</span></button>';
    });
    h+='</div><div id="shgridwrap">'+sheikhGrid(shTopic, shQuery)+'</div>';
    return h;
  }

  /* ---------------- verified book catalogue ---------------- */
  function allBooks(){
    var out=[];
    S.forEach(function(sh){
      (sh.books||[]).forEach(function(b){
        if(!b||!b.t) return;
        out.push({title:String(b.t),category:String(b.c||"عام"),sid:sh.id,scholar:sh.name,url:String(b.u||"")});
      });
    });
    return out;
  }
  var BOOKS_SHOWN=60, BOOKS_CATEGORY="";
  function booksResultsMarkup(term){
    var q=String(term||"").trim(), rows=allBooks();
    if(BOOKS_CATEGORY) rows=rows.filter(function(b){return b.category===BOOKS_CATEGORY;});
    if(q){var nq=epNorm(q);rows=rows.filter(function(b){return epNorm(b.title+" "+b.category+" "+b.scholar).indexOf(nq)>=0;});}
    var total=rows.length, shown=rows.slice(0,BOOKS_SHOWN), h="";
    if(!total)return '<div class="empty"><b>لا توجد نتائج مطابقة</b><p>جرّب اسم كتاب أو شيخ أو تخصص مختلف.</p></div>';
    h+='<p class="books-catalog-count" role="status">نتائج البحث: <b>'+arN(total)+'</b> كتاب</p><div class="books-catalog-list">';
    shown.forEach(function(b){
      h+='<article class="books-catalog-item"><div class="books-catalog-copy"><b>'+esc(b.title)+'</b><span>'+esc(b.scholar)+'</span></div><div class="books-catalog-meta"><span class="chip small">'+esc(b.category)+'</span><a href="#/sheikh/'+encodeURIComponent(b.sid)+'">ملف الشيخ ←</a></div></article>';
    });
    h+='</div>';
    if(total>shown.length)h+='<div class="books-catalog-more"><span>عرض '+arN(shown.length)+' من '+arN(total)+'</span><button type="button" class="btn" id="booksMore">عرض المزيد</button></div>';
    return h;
  }
  function booksCategoryMarkup(){
    var counts={};
    allBooks().forEach(function(b){counts[b.category]=(counts[b.category]||0)+1;});
    var cats=Object.keys(counts).sort(function(x,y){return counts[y]-counts[x];});
    var h='<div class="books-catalog-filters" aria-label="تصفية حسب التخصص"><button type="button" class="chip'+(!BOOKS_CATEGORY?' on':'')+'" data-book-cat="">كل التخصصات <span class="n">'+arN(allBooks().length)+'</span></button>';
    cats.forEach(function(cat){h+='<button type="button" class="chip'+(BOOKS_CATEGORY===cat?' on':'')+'" data-book-cat="'+esc(cat)+'">'+esc(cat)+' <span class="n">'+arN(counts[cat])+'</span></button>';});
    return h+'</div>';
  }
  function vBooks(){
    var total=allBooks().length; BOOKS_SHOWN=60; BOOKS_CATEGORY="";
    var h='<a class="crumb" href="#/">'+esc(t("home"))+'</a>';
    h+='<section class="books-catalog-head"><span>مكتبة المؤلفات</span><h1 class="sec">كتب ومؤلفات العلماء</h1><p>فهرس قابل للبحث يجمع المؤلفات المسجلة في ملفات الشيوخ، مع إظهار اسم المؤلف والتخصص دون نسبة كتاب إلى شيخ غير مسجل في بيانات الموسوعة.</p><strong>'+arN(total)+' كتابًا مسجلًا</strong></section>';
    h+='<label class="books-catalog-search" for="booksSearch">ابحث باسم الكتاب أو العالم أو التخصص</label><input id="booksSearch" class="shq" type="search" autocomplete="off" placeholder="مثال: التفسير، ابن باز، أصول الفقه…" aria-label="البحث في الكتب">';
    h+=booksCategoryMarkup()+'<div id="booksResults" aria-live="polite">'+booksResultsMarkup("")+'</div>';
    return h;
  }

  function vLessons(){
    var h='<a class="crumb" href="#/">'+esc(t("home"))+'</a>';
    h+='<h2 class="sec">'+esc(t("lessons"))+' <span style="font-size:.8rem;color:var(--mut);font-weight:800">('+SERIES.length+')</span></h2>';
    var subjects=[["tafsir","تفسير القرآن","Quran commentary"],["hadith","الحديث","Hadith"],["tazkiya","التزكية والرقائق","Spiritual growth"]];
    h+='<section class="lesson-subjects" aria-labelledby="lesson-subject-title"><h3 id="lesson-subject-title">'+(L==="ar"?'تصفّح حسب ما تريد تعلّمه':'Browse by subject')+'</h3><div class="lesson-subject-links">';
    subjects.forEach(function(subject){h+='<a class="btn" href="/section/'+subject[0]+'/">'+esc(L==="ar"?subject[1]:subject[2])+'</a>';});
    h+='</div></section>';
    h+='<div class="topics" style="margin-bottom:18px">';
    TOPICS.forEach(function(tp){
      var n = SERIES.filter(function(x){return x.g===tp;}).length;
      h += '<a class="chip" href="#/topic/'+encodeURIComponent(tp)+'">'+esc(topicName(tp))+'<span class="n">'+arN(n)+'</span></a>';
    });
    h+='</div>';
    SERIES_CATALOG_ITEMS=SERIES; SERIES_CATALOG_SHOWN=60;
    h+='<div id="seriesCatalogResults">'+seriesCatalogMarkup()+'</div>';
    return h;
  }

  function paintNav(){
    var row=document.getElementById("navrow"); if(!row) return;
    var p=parse(), cur=p[0]||"/";
    row.querySelectorAll("a").forEach(function(a){
      var k=a.getAttribute("data-nav");
      a.classList.toggle("on", k===cur || (k==="/" && !p.length));
    });
    var mb=document.getElementById("moreBtn");
    if(mb){ var anyOn=false; row.querySelectorAll("#moreMenu a").forEach(function(a){ if(a.classList.contains("on")) anyOn=true; }); mb.classList.toggle("on", anyOn); }
  }

  /* ---------------- router ---------------- */
  function parse(){
    var h = location.hash.replace(/^#/,"") || "/";
    var qi = h.indexOf("?"); if(qi >= 0) h = h.slice(0, qi);
    return h.split("/").filter(Boolean);
  }
  function hashQuery(){
    var h = location.hash, qi = h.indexOf("?");
    return qi >= 0 ? h.slice(qi+1) : "";
  }
  function animateCounts(root){
    /* الأرقام تُعرض نهائية من أول لحظة: مفيش عدّاد بيبدأ من صفر ولا رقم متحرك */
    var els = root.querySelectorAll("[data-count]");
    Array.prototype.forEach.call(els, function(el){
      var n = parseInt(el.getAttribute("data-count"), 10) || 0;
      el.textContent = arN(n);
    });
  }

  function render(){
    var p = parse();
    try{ var _sq=new URLSearchParams(location.search).get("q") || new URLSearchParams(hashQuery()).get("q"); if(_sq && !qEl.value.trim()){ qEl.value=_sq; } }catch(e){}
    var q = qEl.value.trim();
    var html;
    if(q.length >= 2 && p[0]!=="series"){ html = vSearch(q); }
    else if(!p.length){ html = (L==="ar" && STATIC_HOME_HTML) ? STATIC_HOME_HTML : vHome(); }
    else if(p[0]==="sheikh"){ html = vSheikh2(decodeURIComponent(p[1]||"")); }
    else if(p[0]==="series"){ html = vSeries2(p[1], p[2], p[3]); }
    else if(p[0]==="topic"){ html = vTopic(decodeURIComponent(p[1]||"")); }
    else if(p[0]==="favs"){ html = vFavs(); }
    else if(p[0]==="app"){ html = vApp(); }
    else if(p[0]==="tools"){ html = vTools(); }
    else if(p[0]==="sheikhs"){ html = vSheikhs(); }
    else if(p[0]==="lessons"){ html = vLessons(); }
    else if(p[0]==="books"){ html = vBooks(); }
    else if(p[0]==="start"){ html = vStart(); }
    else if(p[0]==="texts"){ html = vTexts(); }
    else if(p[0]==="text"){ html = vText(decodeURIComponent(p[1]||"")); }
    else { html = vNotFound(); }
    app.innerHTML = html;
    try{
      if(window.__booted){ app.querySelectorAll('.rise').forEach(function(el){ el.style.animation='none'; el.style.opacity='1'; }); }
      else { window.__booted = 1; }
      animateCounts(app);
    }catch(e){}
    var ei = document.getElementById("endInstall");
    if(ei){
      var isHome = (!p.length && q.length < 2);
      ei.innerHTML = isHome ? installCard() : "";
      if(isHome && L!=="ar") latinDigits(ei);
    }
    try{ setHeadTitle(p); }catch(e){}
    paintNav();
    window.scrollTo(0,0);
    wire();
    if(p[0]==="sheikh") upgradeSheikh(p[1]);
    if(p[0]==="series") upgradeSeries(p[1], p[2], p[3]);
    if(L!=="ar") latinDigits(app);
  }
  /* في الإنجليزية: كل الأرقام لاتينية، وأي اسم مدينة عربي معروف يتحول لإنجليزي */
  function latinDigits(root){
    if(!root) return;
    var w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list=[];
    while((n=w.nextNode())) if(/[\u0660-\u0669\u06F0-\u06F9]/.test(n.nodeValue)) list.push(n);
    list.forEach(function(t){
      t.nodeValue=t.nodeValue.replace(/[\u0660-\u0669]/g,function(d){return String(d.charCodeAt(0)-0x0660);})
                             .replace(/[\u06F0-\u06F9]/g,function(d){return String(d.charCodeAt(0)-0x06F0);});
    });
  }
  function wire(){
    var dxForm=document.getElementById("dxSearch"), dxInput=document.getElementById("dxQuery");
    if(dxForm && dxInput){dxForm.addEventListener("submit",function(ev){ev.preventDefault();var value=dxInput.value.trim();if(value.length<2){dxInput.focus();return;}qEl.value=value;render();});}
    app.querySelectorAll("[data-sug]").forEach(function(b){ b.addEventListener("click", function(){ qEl.value=b.getAttribute("data-sug")||""; qEl.dispatchEvent(new Event("input")); try{ qEl.focus(); }catch(e){} }); });
    app.querySelectorAll("[data-st]").forEach(function(b){
      b.addEventListener("click", function(ev){
        ev.preventDefault();
        shTopic = b.getAttribute("data-st") || "";
        var w = document.getElementById("shgridwrap");
        if(w) w.innerHTML = sheikhGrid(shTopic, shQuery);
        app.querySelectorAll("[data-st]").forEach(function(x){
          x.classList.toggle("on", (x.getAttribute("data-st")||"") === shTopic);
        });
      });
    });
    var seriesMore=document.getElementById("seriesMore");
    if(seriesMore){seriesMore.addEventListener("click",function(){SERIES_CATALOG_SHOWN+=60;var box=document.getElementById("seriesCatalogResults");if(box)box.innerHTML=seriesCatalogMarkup();});}
    var bq=app.querySelector("#booksSearch");
    if(bq){bq.addEventListener("input",function(){BOOKS_SHOWN=60;var box=document.getElementById("booksResults");if(box)box.innerHTML=booksResultsMarkup(bq.value);});}
    app.querySelectorAll("[data-book-cat]").forEach(function(btn){
      btn.addEventListener("click",function(){
        BOOKS_CATEGORY=btn.getAttribute("data-book-cat")||"";BOOKS_SHOWN=60;
        app.querySelectorAll("[data-book-cat]").forEach(function(x){x.classList.toggle("on",(x.getAttribute("data-book-cat")||"")===BOOKS_CATEGORY);});
        var box=document.getElementById("booksResults");if(box)box.innerHTML=booksResultsMarkup(bq?bq.value:"");
      });
    });
    var booksMore=document.getElementById("booksMore");
    if(booksMore){booksMore.addEventListener("click",function(){BOOKS_SHOWN+=60;var box=document.getElementById("booksResults");if(box)box.innerHTML=booksResultsMarkup(bq?bq.value:"");});}
    var sq = app.querySelector("#shsheikhq");
    if(sq){
      sq.addEventListener("input", function(){
        shQuery = sq.value;
        var w = document.getElementById("shgridwrap");
        if(w) w.innerHTML = sheikhGrid(shTopic, shQuery);
      });
    }
    app.querySelectorAll("[data-shfav]").forEach(function(b){
      b.addEventListener("click", function(ev){
        ev.preventDefault(); ev.stopPropagation();
        var id=b.getAttribute("data-shfav");
        var on=toggleShFav(id);
        b.classList.toggle("on", on);
        b.textContent = on ? "★ "+t("favs") : "☆ "+t("favs");
      });
    });
    app.querySelectorAll("[data-fav]").forEach(function(b){
      b.addEventListener("click", function(ev){
        ev.preventDefault(); ev.stopPropagation();
        var pid = b.getAttribute("data-fav");
        var item = null;
        SERIES.forEach(function(x){ if(x.pid===pid) item=x; });
        if(!item){ favs().forEach(function(f){ if(f.pid===pid) item=f; }); }
        if(!item) return;
        var added = toggleFav(item);
        b.classList.toggle("on", added);
        if(parse()[0]==="favs") render();
      });
    });
    app.querySelectorAll("[data-share]").forEach(function(b){
      b.addEventListener("click", function(){
        shareIt(b.getAttribute("data-share"), b.getAttribute("data-shareurl") || location.href);
      });
    });
    app.querySelectorAll("[data-copy]").forEach(function(b){
      b.addEventListener("click", function(){
        var u = b.getAttribute("data-copy");
        var done = function(){ var o=b.textContent; b.textContent=t("copied"); setTimeout(function(){ b.textContent=o; },1600); };
        if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(u).then(done).catch(function(){ prompt(t("prompt_copy"), u); }); }
        else { prompt("انسخ الرابط:", u); }
      });
    });
    var cover = document.getElementById("cover");
    var playNow = document.getElementById("playNow");
    if(cover) cover.addEventListener("click", startPlayer);
    if(playNow) playNow.addEventListener("click", startPlayer);
    try{ mountYT(); }catch(e){}
    wireTools();
    var sa = document.getElementById("shareApp");
    if(sa) sa.addEventListener("click", function(){ shareIt(t("app_t"), location.origin + location.pathname + "#/app"); });
    var ib = document.getElementById("installBtn");
    if(ib){
      ib.addEventListener("click", function(){
        if(deferredPrompt){
          var p = deferredPrompt; deferredPrompt = null;
          try{
            p.prompt();
            p.userChoice.then(function(r){ if(r && r.outcome==="accepted") toast(t("inst_btn")); }).catch(function(){});
            return;
          }catch(e){}
        }
        showInstallGuide();
      });
    }
  }
  function startPlayer(){
    var f = document.getElementById("frame");
    if(!f || f.querySelector("iframe")) return;
    var pid = f.getAttribute("data-pid");
    if(pid && pid.indexOf("iw:")===0) return;
    var ifr = document.createElement("iframe");
    ifr.src = "https://www.youtube-nocookie.com/embed/videoseries?list="+encodeURIComponent(pid)+"&rel=0&autoplay=1";
    ifr.title = "player";
    ifr.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    ifr.allowFullscreen = true;
    ifr.referrerPolicy = "strict-origin-when-cross-origin";
    f.innerHTML = "";
    f.appendChild(ifr);
  }

  function shareBtns(title, url){
    var w = "https://wa.me/?text=" + encodeURIComponent(title + "\n" + url);
    return '<button class="btn" data-copy="'+esc(url)+'">🔗 '+esc(t("copy_link"))+'</button>'
         + '<a class="btn" href="'+esc(w)+'" target="_blank" rel="noopener">'+esc(t("whatsapp"))+'</a>';
  }
  function shareIt(title, url){
    if(navigator.share){ navigator.share({title:title, text:title, url:url}).catch(function(){}); return; }
    window.open("https://wa.me/?text="+encodeURIComponent(title+"\n"+url), "_blank");
  }
  try{ window.__shareIt = shareIt; }catch(e){}
  function dailyPick(){
    var d = new Date();
    return SERIES[Math.floor((d.getFullYear()*372 + d.getMonth()*31 + d.getDate())) % SERIES.length];
  }

  /* لا توجد عدادات زيارات/تحميلات نشطة؛ لا تُرسل بيانات الزيارة إلى أي خدمة خارجية. */

  /* ---------------- language, theme, boot ---------------- */
  function setHeadTitle(p){
    var base = (L==="ar") ? "موسوعة الشيوخ" : t("site_name");
    var tt = base;
    try{
      if(p[0]==="sheikh" && byId[p[1]]) tt = byId[p[1]].name + " — " + base;
      else if(p[0]==="series"){ var sr=null; SERIES.forEach(function(x){ if(x.sid===p[1] && x.pid===p[2]) sr=x; }); if(sr) tt = sr.title + " — " + sr.sname + " — " + base; }
      else if(p[0]==="lessons") tt = t("lessons") + " — " + base;
      else if(p[0]==="books") tt = t("books_h") + " — " + base;
      else if(p[0]==="start") tt = t("start_h") + " — " + base;
      else if(p[0]==="topic") tt = decodeURIComponent(p[1]||"") + " — " + base;
      else if(p[0]==="texts") tt = t("texts_t") + " — " + base;
      else if(p[0]==="tools") tt = t("tools_t") + " — " + base;
    }catch(e){}
    document.title = tt;
  }
  function applyLang(l, noNav){
    L = (T[l] ? l : "ar");
    try{ localizeSeries(); }catch(e){}
    if(!noNav){
      var onEn = /^\/en(\/|$)/.test(location.pathname);
      if(L==="en" && !onEn){ location.replace("/en/"+location.hash); return; }
      if(L==="ar" && onEn){ location.replace("/"+location.hash); return; }
    }
    store(LG_KEY, L);
    document.documentElement.lang = L;
    document.documentElement.dir = (L==="ar"||L==="ur"||L==="fa") ? "rtl" : "ltr";
    var tag=document.getElementById("tagline"); if(tag) tag.textContent = t("tagline");
    try{
      var _t = t("site_name") + " — " + t("tagline");
      var _d = t("hero_p");
      if(L==="ar"){ _t = "موسوعة الشيوخ — خطب ودروس وسلاسل على يوتيوب"; _d = "مكتبة مرتبة لأبرز الدعاة والعلماء، تُعرض عبر يوتيوب، مجانية وبلا إعلانات."; }
      document.title = _t;
      var _md = document.querySelector('meta[name="description"]'); if(_md) _md.setAttribute("content", _d);
      var _og = document.querySelector('meta[property="og:title"]'); if(_og) _og.setAttribute("content", _t);
      var _od = document.querySelector('meta[property="og:description"]'); if(_od) _od.setAttribute("content", _d);
      var _c = document.querySelector('link[rel="canonical"]'); if(_c) _c.setAttribute("href", location.origin + location.pathname);
    }catch(e){}
    if(qEl) qEl.placeholder = t("search");
    var f1=document.getElementById("foot1"); if(f1) f1.textContent = t("foot1"); var alk=document.getElementById("allLinks"); if(alk) alk.textContent = t("all_links");
    var al=document.getElementById("appLink"); if(al) al.textContent = t("app_t");
    var f2=document.getElementById("foot2"); if(f2) f2.textContent = t("foot2");
    document.querySelectorAll("[data-i18n]").forEach(function(el){ var k=el.getAttribute("data-i18n"); var v=t(k); if(v!==undefined && v!=="") el.textContent=v; });
    var lv=document.getElementById("visitsLabel"); if(lv) lv.textContent = t("visitors");
    var il=document.getElementById("installsLabel"); if(il) il.textContent = t("installs");
    document.querySelectorAll("#langMenu [data-lang]").forEach(function(b){
      b.classList.toggle("on", b.getAttribute("data-lang")===L);
    });
    document.getElementById("langBtn").setAttribute("aria-label", t("lang"));
    var sn=document.querySelector("header h1"); if(sn) sn.textContent=t("site_name");
    var NAVK={"/":"home",sheikhs:"sheikhs_h",lessons:"lessons",books:"books_h",texts:"texts_t",tools:"tools_short"};
    document.querySelectorAll("#navrow a[data-nav]").forEach(function(a){
      var k=NAVK[a.getAttribute("data-nav")];
      if(k) a.textContent=t(k).replace(/^→\s*/,"");
    });
    var tl=document.getElementById("toolsLink"); if(tl) tl.textContent=t("tools_short");
    var xl=document.getElementById("textsLink"); if(xl) xl.textContent=t("texts_t");
    var fl=document.getElementById("favBtn"); if(fl) fl.setAttribute("aria-label", t("favs"));
    render();
  }
  function setTheme(th){
    document.documentElement.setAttribute("data-theme", th);
    var tb=document.getElementById("themeBtn");
    if(tb) tb.innerHTML = th==="dark" ? '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:24px;height:24px;display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round"><circle cx="12" cy="12" r="4.2" style="fill:none;stroke:currentColor"></circle><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" style="fill:none;stroke:currentColor"></path></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:24px;height:24px;display:block;fill:currentColor"><path d="M20.5 15.2A9 9 0 1 1 8.8 3.5a7.2 7.2 0 0 0 11.7 11.7z"></path></svg>';
    store(TH_KEY, th);
  }
  setTheme(load(TH_KEY,"light"));
  var FS_KEY="sh_fs", FS=[["1","100%","100%"],["1.12","115%","115%"],["1.24","130%","130%"]], fsI=0;
  (function(){
    try{ var v=load(FS_KEY,"1"); for(var i=0;i<FS.length;i++){ if(FS[i][0]===v) fsI=i; } }catch(e){}
    applyFont();
  })();
  function applyFont(){
    document.documentElement.style.fontSize=(16*parseFloat(FS[fsI][0]))+"px";
    var lv=document.getElementById("fontLvl"); if(lv) lv.textContent=(L==="en"?FS[fsI][2]:FS[fsI][1]);
    var fb=document.getElementById("fontBtn"); if(fb) fb.setAttribute("aria-label", L==="en"?"Text size":"حجم الخط");
  }
  (function(){
    var fb=document.getElementById("fontBtn");
    if(!fb) return;
    fb.addEventListener("click", function(){ fsI=(fsI+1)%FS.length; store(FS_KEY, FS[fsI][0]); applyFont(); });
  })();
  var HC_KEY="sh_hc", RL_KEY="sh_rl";
  function setHc(on){ document.documentElement.classList.toggle("hc", on);
    var b=document.getElementById("hcBtn"), s2=document.getElementById("hcState");
    if(b) b.setAttribute("aria-pressed", on?"true":"false");
    if(s2) s2.textContent = on ? (L==="en"?"On":"مفتوح") : (L==="en"?"Off":"مقفول");
    store(HC_KEY, on?"1":"0");
  }
  function setRl(on){ document.documentElement.classList.toggle("rl", on);
    var b=document.getElementById("rlBtn"), s2=document.getElementById("rlState");
    if(b) b.setAttribute("aria-pressed", on?"true":"false");
    if(s2) s2.textContent = on ? (L==="en"?"On":"مفتوح") : (L==="en"?"Off":"مقفول");
    store(RL_KEY, on?"1":"0");
  }
  (function(){
    var bar=document.createElement("div"); bar.id="rlbar"; document.body.appendChild(bar);
    function place(y){ var h=bar.offsetHeight||42; bar.style.top=Math.max(0,Math.min(window.innerHeight-h, y-h/2))+"px"; }
    document.addEventListener("pointermove", function(e){ if(document.documentElement.classList.contains("rl")) place(e.clientY); }, {passive:true});
    window.addEventListener("scroll", function(){ if(document.documentElement.classList.contains("rl")) place(window.innerHeight*0.45); }, {passive:true});
    setHc(load(HC_KEY,"0")==="1"); setRl(load(RL_KEY,"0")==="1");
    var hb=document.getElementById("hcBtn"); if(hb) hb.addEventListener("click", function(){ setHc(!document.documentElement.classList.contains("hc")); });
    var rb=document.getElementById("rlBtn"); if(rb) rb.addEventListener("click", function(){ setRl(!document.documentElement.classList.contains("rl")); });
  })();
  var moreBtn=document.getElementById("moreBtn"), moreMenu=document.getElementById("moreMenu");
  if(moreBtn&&moreMenu){
    moreBtn.addEventListener("click", function(e){
      e.stopPropagation();
      var open=moreMenu.classList.toggle("hide")===false;
      moreBtn.setAttribute("aria-expanded", open?"true":"false");
      moreBtn.setAttribute("aria-label", open ? (L==="en"?"Close menu":"إغلاق القائمة") : (L==="en"?"More":"المزيد"));
    });
    document.addEventListener("click", function(e){
      if(moreMenu.classList.contains("hide")) return;
      if(moreMenu.contains(e.target)||moreBtn.contains(e.target)) return;
      moreMenu.classList.add("hide"); moreBtn.setAttribute("aria-expanded","false");
    });
    document.addEventListener("keydown", function(e){ if(e.key==="Escape"){ moreMenu.classList.add("hide"); moreBtn.setAttribute("aria-expanded","false"); } });
    moreMenu.querySelectorAll("a").forEach(function(a){ a.addEventListener("click", function(){ moreMenu.classList.add("hide"); moreBtn.setAttribute("aria-expanded","false"); }); });
  }
  /* أدوات الهيدر تنتقل إلى قائمة ☰ على الموبايل */
  (function(){
    var tools=document.getElementById("shTools"), menu=document.getElementById("moreMenu");
    if(!tools||!menu) return;
    var ids=["shareBtn","dlBtn","langBtn","themeBtn"];
    var order=Array.prototype.slice.call(tools.children);
    var wrap=document.createElement("div");
    wrap.className="menu-tools"; wrap.id="menuTools";
    wrap.setAttribute("role","group"); wrap.setAttribute("aria-label","أدوات الصفحة");
    function apply(){
      var mob=window.matchMedia("(max-width:759px)").matches, els=[];
      ids.forEach(function(id){ var el=document.getElementById(id); if(el) els.push(el); });
      var cw=tools.querySelector(".cw"); if(cw) els.push(cw);
      if(mob){
        if(!wrap.parentNode) menu.insertBefore(wrap, menu.firstChild);
        els.forEach(function(el){ if(el.parentNode!==wrap) wrap.appendChild(el); });
      } else {
        order.forEach(function(el){ if(el.parentNode!==tools) tools.appendChild(el); });
        if(wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }
    }
    apply();
    var t=null;
    window.addEventListener("resize", function(){ clearTimeout(t); t=setTimeout(apply,150); });
  })();
  /* ظهور تدريجي عند التمرير — يحترم تقليل الحركة، ويفكّ أي عنصر داخل الشاشة فورًا */
  (function(){
    if(!("IntersectionObserver" in window)) return;
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var SEL=".sec,.tcard,.sheikh,.hstat,.wkcard,.row,.startcard,.bookcard,.chip";
    var io=new IntersectionObserver(function(es){
      for(var i=0;i<es.length;i++){ var e=es[i]; if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }
    },{rootMargin:"0px 0px -6% 0px",threshold:0.05});
    function scan(){
      var n=document.querySelectorAll(SEL);
      for(var i=0;i<n.length;i++){
        var el=n[i];
        if(el.__rv) continue;
        el.__rv=1; el.classList.add("reveal"); io.observe(el);
      }
    }
    function flush(){ /* أمان: أي حاجة جوّه الشاشة تظهر فورًا */
      var n=document.querySelectorAll(".reveal:not(.in)");
      for(var i=0;i<n.length;i++){ var r=n[i].getBoundingClientRect(); if(r.top<window.innerHeight*0.98&&r.bottom>0) n[i].classList.add("in"); }
    }
    scan(); flush();
    setTimeout(function(){ scan(); flush(); }, 600);
    new MutationObserver(function(){ scan(); }).observe(document.body,{childList:true,subtree:true});
    window.addEventListener("scroll", function(){ if(!window.__rvf){ window.__rvf=1; requestAnimationFrame(function(){ window.__rvf=0; flush(); }); } }, {passive:true});
  })();
  (document.getElementById("themeBtn")||{addEventListener:function(){}}).addEventListener("click", function(){
    setTheme(document.documentElement.getAttribute("data-theme")==="dark" ? "light" : "dark");
  });
  (document.getElementById("langBtn")||{addEventListener:function(){}}).addEventListener("click", function(){
    (document.getElementById("langMenu")||{classList:{toggle:function(){},add:function(){},remove:function(){}}}).classList.toggle("hide");
  });
  document.querySelectorAll("#langMenu [data-lang]").forEach(function(b){
    b.addEventListener("click", function(){
      applyLang(b.getAttribute("data-lang"));
      (document.getElementById("langMenu")||{classList:{toggle:function(){},add:function(){},remove:function(){}}}).classList.add("hide");
    });
  });
  qEl.addEventListener("input", function(){ var qv=qEl.value.trim(); if(qv.length>=2 || (parse()[0]!=="sheikh" && parse()[0]!=="series")) render(); });
  qEl.addEventListener("keydown", function(e){ if(e.key==="Enter"){ qEl.blur(); if(parse().length) location.hash="#/"; else render(); } });
  window.addEventListener("hashchange", function(){ if(qEl.value.trim().length<2) render(); else { qEl.value=""; render(); } });
  window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); deferredPrompt=e; var ib=document.getElementById("installBtn"); if(ib) ib.classList.remove("hide"); });
  paintFavCount();
  var EN_PATH = /^\/en(\/|$)/.test(location.pathname);
  applyLang(EN_PATH ? "en" : load(LG_KEY,"ar"), true);
  loadI18n();
  loadBooks();

  /* ================= full episode data ================= */
  function epMeta(sid){ return MANIFEST[sid] || null; }
  function loadEps(sid, cb){
    if(EPCACHE[sid]) return cb(EPCACHE[sid]);
    var m = MANIFEST[sid];
    if(!m || !m.f || !m.f.length) return cb(null);
    var acc = [];
    (function next(i){
      if(i >= m.f.length){
        var byPid = {}, order = [];
        acc.forEach(function(s){
          if(!byPid[s.p]){ byPid[s.p] = {t:s.t,g:s.g,p:s.p,n:0,e:[]}; order.push(s.p); }
          byPid[s.p].e = byPid[s.p].e.concat(s.e); byPid[s.p].n += (s.n || s.e.length);
        });
        var merged = order.map(function(pid){ return byPid[pid]; });
        merged.forEach(function(se){ (se.e||[]).forEach(function(e){ if(e && e[3]) IWAUD[e[0]] = e[3]; }); });
        EPCACHE[sid] = merged; return cb(merged);
      }
      fetch(m.f[i] + "?t=" + Date.now(), {cache:"reload"}).then(function(r){ return r.json(); }).then(function(j){
        acc = acc.concat((j.d && j.d[sid]) || j.s || []); next(i + 1);
      }).catch(function(){ next(i + 1); });
    })(0);
  }
  function unavailableNote(vid){
    var reason = (window.__EPISODE_AVAILABILITY__||{})[vid];
    if(reason !== "private" && reason !== "recording") return "";
    if(L!=="ar") return reason==="private" ? "Private on YouTube" : "Livestream recording unavailable on YouTube";
    return reason==="private" ? "فيديو خاص على يوتيوب" : "تسجيل البث غير متاح على يوتيوب";
  }
  function availabilityMarkup(vid){
    var text = unavailableNote(vid);
    return text ? '<small class="availability-note">'+esc(text)+'</small>' : '';
  }
  function epListHtml(sid, pid, eps, cur){
    var h = '';
    eps.forEach(function(e, i){
      var on = (cur && cur === e[0]) ? ' on' : '';
      h += '<a class="ep'+on+'" href="#/series/'+sid+'/'+pid+'/'+e[0]+'">'
         + '<span class="epi">'+arD(i+1)+'</span>'
         + '<span class="ept2">'+esc(e[1])+availabilityMarkup(e[0])+'</span>'
         + '<span class="epd">'+esc(e[2]||"")+'</span></a>';
    });
    return h;
  }
  function upgradeSheikh(sid){
    var host = document.getElementById("epsHost");
    if(!host) return;
    loadEps(sid, function(data){
      if(!data) return;
      var map = {};
      data.forEach(function(s){ map[s.p] = s; });
      host.querySelectorAll(".epgroup").forEach(function(det){
        var pid = det.getAttribute("data-pid");
        var s = map[pid];
        if(!s) return;
        var badge = det.querySelector(".epn");
        if(badge) badge.textContent = plEps(s.n);
        var cov = det.querySelector(".epcov img");
        if(cov && s.e && s.e.length && s.e[0][0]){
          cov.onerror = function(){ var w = this.parentNode; if(w) w.style.display = "none"; };
          cov.src = "https://i.ytimg.com/vi/" + s.e[0][0] + "/mqdefault.jpg";
        }
        var box = det.querySelector(".eplist");
        if(box) box.innerHTML = epListHtml(sid, pid, s.e, null);
      });
      host.querySelectorAll(".epgroup").forEach(function(det){
        if(det.querySelector(".ep")) return;
        var b = det.querySelector(".epn");
        if(b) b.textContent = t("eps_unavail");
      });
      var q = document.getElementById("shq");
      if(q){
        q.addEventListener("input", function(){
          var v = q.value.trim();
          var shown = 0;
          host.querySelectorAll(".epgroup").forEach(function(det){
            var any = false;
            det.querySelectorAll(".ep").forEach(function(a){
              var ok = !v || a.textContent.indexOf(v) > -1;
              a.style.display = ok ? "" : "none";
              if(ok) any = true;
            });
            det.style.display = any ? "" : "none";
            if(v && any){ det.open = true; shown++; }
          });
          var st = document.getElementById("shqstate");
          if(st) st.textContent = v ? (shown + ' ' + t("series_results")) : '';
        });
      }
    });
  }
  function seriesReportUrl(item, vid, episode){
    var route = location.origin + '/#/series/' + encodeURIComponent(item.sid) + '/' + encodeURIComponent(item.pid);
    if(vid) route += '/' + encodeURIComponent(vid);
    var about = item.sname + ': ' + item.title + (episode ? ' | الحلقة ' + arD(episode) : '');
    return '/report/?'+new URLSearchParams({url:route, about:about}).toString();
  }
  function upgradeSeries(sid, pid, vid){
    var box = document.getElementById("serEps");
    if(!box) return;
    loadEps(sid, function(data){
      if(!data) return;
      var s = null;
      data.forEach(function(x){ if(x.p === pid) s = x; });
      if(!s) return;
      if(document.getElementById("serEps")!==box) return;
      var report = document.getElementById("seriesReport");
      if(report && vid){
        var ix = s.e.findIndex(function(ep){return ep[0]===vid;});
        var item = SERIES.find(function(row){return row.sid===sid&&row.pid===pid;});
        if(ix>=0 && item) report.href=seriesReportUrl(item,vid,ix+1);
      }
      var covEl = document.getElementById("cover");
      if(covEl && !covEl.querySelector("img") && s.e && s.e.length && s.e[0][0]){
        var im = document.createElement("img");
        im.className = "covimg"; im.alt = ""; im.loading = "eager"; im.decoding = "async";
        im.onerror = function(){
          if(this.dataset.hq !== "1" && s.e[0][0]){ this.dataset.hq = "1"; this.src = "https://i.ytimg.com/vi/" + s.e[0][0] + "/hqdefault.jpg"; }
          else { this.remove(); }
        };
        im.src = "https://i.ytimg.com/vi/" + s.e[0][0] + "/maxresdefault.jpg";
        covEl.insertBefore(im, covEl.firstChild);
      }
      box.innerHTML = epListHtml(sid, pid, s.e, vid || null);
      var c = document.getElementById("epcount");
      if(c) c.textContent = '(' + arN(s.n) + ')';
      var cw = document.getElementById("serCountWrap"), cn = document.getElementById("serCount"), cl = document.getElementById("serCountL");
      if(cw && cn && cl && +s.n > 0){ cn.textContent = arD(s.n); cl.textContent = epsWord(+s.n); cw.hidden = false; }
      var head = document.getElementById("ephead");
      if(head) head.style.display = '';
    });
  }
  if(byId["masry"] && !byId["elmasry"]) byId["elmasry"]=byId["masry"];
  function vSheikh2(id){
    var sh = byId[id];
    if(!sh) return vNotFound();
    var n = SERIES.filter(function(x){return x.sid===sh.id;}).length;
    var m = MANIFEST[id] || {s:n, e:0};
    var nb = (sh.books||[]).length;
    var h = '<a class="crumb" href="#/sheikhs">'+esc(t("all_sheikhs"))+'</a>';
    var _bigName = shLatin(sh) || sh.name, _subName = shLatin(sh) ? sh.name : '';
    h += '<section class="sheikhhead"><div class="top">'+avatar(sh)+'<div><h2>'+esc(_bigName)+'</h2>'+(_subName?'<div class="lat big">'+esc(_subName)+'</div>':'')+'<div class="tag">'+esc(shTag(sh))+'</div>'+secChips(sh)+'</div></div>';
    if(sh.kind!=="alim"){
      h += '<div class="shstats">'
        + '<div class="cs"><b>'+arD(m.s)+'</b><span>'+esc(seriesWord(m.s))+'</span></div>'
        + '<div class="cs"><b>'+arD(m.e||0)+'</b><span>'+esc(epsWord(m.e||0))+'</span></div>'
        + (nb? '<div class="cs"><b>'+nb+'</b><span>'+esc(L==="ar" ? countNoun(+nb,'مؤلف','مؤلفان','مؤلفات','مؤلفًا') : t("books_h"))+'</span></div>' : '')
        + '</div>';
    }
    var profile = sh.profile;
    h += '<div class="bio">'+esc(profile ? profile.bio : shBio(sh))+'</div>';
    if(profile){
      function profileList(items){return '<ul>'+items.map(function(x){return '<li><a class="bsrc" href="'+esc(x[1])+'" target="_blank" rel="noopener">'+esc(x[0])+'</a></li>';}).join('')+'</ul>';}
      h += '<div class="facts" id="profile-references"><h4>'+(L==="ar"?'مصادر السيرة':'Biography sources')+'</h4>'+profileList(profile.references)+'</div>';
      h += '<div class="facts" id="profile-publisher"><h4>'+(L==="ar"?'من مؤلفاته لدى دار المنارة':'Selected books from Dar Al-Manara')+'</h4><p>'+(L==="ar"?'روابط إلى فهرس الناشر، وليست روابط تنزيل مجاني.':'Publisher catalog links, not free downloads.')+'</p>'+profileList(profile.publisherTitles)+'</div>';
    }
    var fs = shFacts(sh);
    if(fs.length){
      h += '<div class="facts"><h4>'+esc(t("bio_src_h"))+'</h4><ul>';
      fs.forEach(function(f){
        if(L!=="ar"){
          var lab=(FACTS_EN.l[f[0]])||f[0];
          var val;
          if(f[0]==="أهم الأعمال"){
            val=f[1].split("؛").map(function(it){
              it=it.trim(); if(!it) return "";
              var e=(ENX.bk&&ENX.bk[it])||(ENX.t&&ENX.t[it]);
              return e ? (e+" ("+it+")") : it;
            }).filter(Boolean).join(" ; ");
          } else if(f[0]==="ملاحظة"){
            val=(ENX.note&&ENX.note[f[1]])||f[1];
          } else {
            val=(FACTS_EN.v[f[1]])||(f[0]==="الزمن"?eraEn(f[1]):((FACTS_EN.s[f[1]])||(FACTS_EN.src[f[1]])||f[1]));
          }
          h += '<li><span>'+esc(lab)+'</span> '+(f[2]?('<a class="bsrc" href="'+esc(f[2])+'" target="_blank" rel="noopener">'+esc(val)+'</a>'):('<b>'+esc(val)+'</b>'))+'</li>';
          return;
        }
        h += '<li><span>'+esc(f[0])+'</span> '+(f[2]?('<a class="bsrc" href="'+esc(f[2])+'" target="_blank" rel="noopener">'+esc(f[1])+'</a>'):('<b>'+esc(f[1])+'</b>'))+'</li>';
      });
      h += '</ul></div>';
    }
    h += '<div class="links">'+(sh.ch?('<a class="btn primary" href="'+esc(sh.ch)+'" target="_blank" rel="noopener">'+ytIcon()+' '+esc(profile ? (L==="ar"?profile.channelLabel:"Ali al-Tantawi recording archive on YouTube") : (sh.src==="archive"?(L==="ar"?"أرشيف المحاضرات على يوتيوب":"Lecture archive on YouTube"):t("channel")))+'</a>'):'');
    h += '<button class="btn star'+(isShFav(sh.id)?" on":"")+'" data-shfav="'+esc(sh.id)+'">'+(isShFav(sh.id)?"★":"☆")+' '+esc(t("favs"))+'</button>';
    h += shareBtns(sh.name, location.origin+location.pathname+'#/sheikh/'+sh.id) + '</div>';
    h += '</section>';
    if(sh.books && sh.books.length){
      h += '<div class="group books"><h4>'+esc(t("books_h"))+' <span class="n">('+sh.books.length+')</span></h4><div class="rows">';
      sh.books.forEach(function(b){
        h += '<div class="row book"><div class="ri"><div class="rt">'+esc((L!=="ar"&&ENX.bk&&ENX.bk[b.t])?(ENX.bk[b.t]+" ("+b.t+")"):b.t)+'</div><div class="rmeta"><span class="chip small">'+esc(b.c)+'</span> <a class="bsrc" href="'+esc(b.u)+'" target="_blank" rel="noopener">'+esc(t("books_src"))+'</a></div></div></div>';
      });
      h += '</div><div class="note">'+esc(t("books_note"))+'</div></div>';
    }
    if(sh.watch && sh.watch.length){
      h += '<div class="group books"><h4>'+esc(t("watch_h"))+'</h4><div class="rows">';
      sh.watch.forEach(function(w){
        var _wt=(L!=="ar"&&w.t_en)?w.t_en:w.t, _wd=(L!=="ar"&&w.d_en)?w.d_en:w.d;
        h += '<div class="row book"><div class="ri"><div class="rt">'+esc(_wt)+'</div><div class="bio" style="margin:4px 0 6px">'+esc(_wd)+'</div><div class="rmeta"><a class="bsrc" href="'+esc(w.u)+'" target="_blank" rel="noopener">'+esc(t("watch_open"))+'</a></div></div></div>';
      });
      h += '</div></div>';
    }
    if(m.f && m.f.length){
      h += '<input id="shq" class="shq" type="search" placeholder="'+esc(t("search_eps"))+' '+esc(sh.name)+'…" aria-label="'+esc(t("search_eps"))+'">';
      h += '<div class="shqstate" id="shqstate"></div>';
    }
    h += '<div id="epsHost">';
    Object.keys(sh.groups).forEach(function(g){
      h += '<div class="group"><h4>'+esc(topicName(g))+' <span class="n">('+sh.groups[g].length+')</span></h4>';
      sh.groups[g].forEach(function(it){
        h += '<details class="epgroup" data-pid="'+esc(it[1])+'"><summary>'
          + '<span class="epcov"><img alt="" loading="lazy" decoding="async"></span>'
          + '<span class="epmain"><span class="ept">'+esc(it[0])+'</span><span class="epn"></span></span>'
          + '<a class="goplay" href="#/series/'+sh.id+'/'+esc(it[1])+'" aria-label="'+esc(t("play"))+'">'+playIcon()+'</a>'
          + '</summary>'
          + '<div class="eplist"></div></details>';
      });
      h += '</div>';
    });
    h += '</div>';
    h += '<div class="note">'+esc(t("note_rights"))+'</div>';
    return h;
  }
  /* ---------- مشغل يوتيوب: سرعة، رجوع/تقديم، حلقة تالية، حفظ الموضع ---------- */
  var POS_KEY="sh_pos_v1", LAST_KEY="sh_last_v1";
  var YTL={loading:false,player:null,timer:null,pid:"",sid:"",vid:"",title:"",lastSave:0};
  function arD(x){ if(L!=="ar") return String(x); return String(x).replace(/[0-9]/g,function(d){return "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".charAt(+d);}); }
  /* جمع عربي صحيح: ١ مفرد، ٢ مثنى، ٣-١٠ جمع قلة، ١١+ مفرد منصوب */
  /* أرقام العدّ بفواصل آلاف عربية — للأعداد بس، مش للسنين ولا المواقيت */
  function arN(n){
    var s = String(Math.round(+n || 0));
    if(s.length > 3) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u066C');
    return arD(s);
  }
  function arPlural(n, one, two, few, many){
    n = +n || 0;
    if(n === 1) return one;
    if(n === 2) return two;
    if(n >= 3 && n <= 10) return arD(n) + ' ' + few;
    return arD(n) + ' ' + many;
  }
  /* كلمة العدد الصح للعربي: ١ مفرد، ٢ مثنى، ٣-١٠ جمع، ١١+ مفرد منصوب */
  function countNoun(n, one, two, few, many){
    n = +n || 0;
    if(n === 1) return one;
    if(n === 2) return two;
    if(n >= 3 && n <= 10) return few;
    return many;
  }
  function arcBadge(sh){ return (sh && sh.src === 'archive') ? '<div class="arcnote">قناة أرشيفية — لم نتحقق من ارتباطها بجهة رسمية</div>' : ''; }
  function plSeries(n){ return (L === "ar") ? arPlural(n, 'سلسلة واحدة', 'سلسلتان', 'سلاسل', 'سلسلة') : arD(n) + ' ' + t("series"); }
  /* نفس السلسلة لكن الرقم بارز — الرقم العربي ٥ يشبه الدايرة ويُقرأ صفرًا لو كان صغيرًا */
  function plSeriesBadge(n){ n = +n || 0;
    if(n === 0) return '';
    if(L !== "ar") return '<span class="nbadge">' + arD(n) + '</span> ' + t("series");
    if(n === 1) return 'سلسلة واحدة';
    if(n === 2) return 'سلسلتان';
    return '<span class="nbadge">' + arD(n) + '</span> ' + ((n >= 3 && n <= 10) ? 'سلاسل' : 'سلسلة');
  }
  function plSeriesHtml(n){ n = +n || 0;
    if(L !== "ar") return '<b>' + arD(n) + '</b> ' + t("series");
    if(n === 1) return 'سلسلة واحدة';
    if(n === 2) return 'سلسلتان';
    return '<b>' + arD(n) + '</b> ' + ((n >= 3 && n <= 10) ? 'سلاسل' : 'سلسلة');
  }
  function plEps(n){ return (L === "ar") ? arPlural(n, 'حلقة واحدة', 'حلقتان', 'حلقات', 'حلقة') : arD(n) + ' ' + ((+n === 1) ? t("ep") : t("eps")); }
  function seriesWord(n){ n=+n||0; if(L!=="ar") return t("series"); return (n>=3&&n<=10)?'سلاسل':'سلسلة'; }
  function epsWord(n){ n=+n||0; if(L!=="ar") return (n===1)?t("ep"):t("eps"); return (n>=3&&n<=10)?'حلقات':'حلقة'; }
  function plSheikhs(n){ return (L === "ar") ? arPlural(n, 'شيخ واحد', 'شيخان', 'شيوخ', 'شيخًا') : arD(n) + ' ' + t("sheikhs_h"); }
  function fmtT(s){ s=Math.max(0,Math.floor(s||0)); var m=Math.floor(s/60), ss=s%60; return m+":"+(ss<10?"0":"")+ss; }
  function posAll(){ try{ return JSON.parse(localStorage.getItem(POS_KEY)||"{}"); }catch(e){ return {}; } }
  function posSave(vid,sec,meta){ if(!vid) return; try{ var o=posAll(); o[vid]={t:Math.floor(sec),at:Date.now()}; var ks=Object.keys(o); if(ks.length>300){ ks.sort(function(a,b){return (o[a].at||0)-(o[b].at||0);}); delete o[ks[0]]; } localStorage.setItem(POS_KEY,JSON.stringify(o)); if(meta) localStorage.setItem(LAST_KEY,JSON.stringify(meta)); }catch(e){} }
  function posGet(vid){ var o=posAll(); return o[vid]?o[vid].t:0; }
  function lastPlayed(){ try{ return JSON.parse(localStorage.getItem(LAST_KEY)||"null"); }catch(e){ return null; } }
  function ytApi(cb){ if(window.YT&&window.YT.Player) return cb(); if(YTL.loading){ var t=setInterval(function(){ if(window.YT&&window.YT.Player){ clearInterval(t); cb(); } },300); return; } YTL.loading=true; var prev=window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady=function(){ if(prev){ try{prev();}catch(e){} } cb(); }; var s=document.createElement("script"); s.src="https://www.youtube.com/iframe_api"; s.async=true; document.head.appendChild(s); }
  function mountYT(){
    var f=document.getElementById("frame"); if(!f) return;
    var vid=f.getAttribute("data-vid"); if(!vid) return;
    YTL.pid=f.getAttribute("data-pid")||""; YTL.sid=f.getAttribute("data-sid")||""; YTL.vid=vid; YTL.title=f.getAttribute("data-title")||"";
    var start=posGet(vid);
    ytApi(function(){
      var ff=document.getElementById("frame"); if(!ff) return;
      try{
        var old=ff.querySelector("iframe"); if(old) old.parentNode.removeChild(old);
        var holder=document.createElement("div"); holder.id="ytp"; holder.style.cssText="position:absolute;inset:0"; ff.appendChild(holder);
        YTL.player=new YT.Player("ytp",{videoId:vid,playerVars:{rel:0,hl:"ar",start:(start>10?Math.floor(start):0)},events:{
          onReady:function(){ buildCtl(ff); startTimer(); },
          onStateChange:function(ev){ if(ev.data===0){ nextEp(YTL.pid,YTL.vid); } }
        }});
      }catch(e){}
    });
  }
  function buildCtl(f){
    if(document.getElementById("pctl")) return;
    var d=document.createElement("div"); d.id="pctl"; d.className="pctl";
    d.innerHTML='<button class="pbtn" data-act="speed">\u0661\u00d7</button>'
      +'<button class="pbtn" data-act="back">\u21ba \u0661\u0665\u0660\u0665</button>'
      +'<button class="pbtn" data-act="fwd">\u0663\u0660\u0665 \u21bb</button>'
      +'<button class="pbtn" data-act="next">\u0627\u0644\u062d\u0644\u0642\u0629 \u0627\u0644\u062a\u0627\u0644\u064a\u0629 \u23ed</button>';
    d.innerHTML='<button class="pbtn" data-act="speed">'+arD("1")+'\u00d7</button>'
      +'<button class="pbtn" data-act="back">\u21ba '+arD("15")+'\u062b</button>'
      +'<button class="pbtn" data-act="fwd">'+arD("30")+'\u062b \u21bb</button>'
      +'<button class="pbtn" data-act="next">\u0627\u0644\u062d\u0644\u0642\u0629 \u0627\u0644\u062a\u0627\u0644\u064a\u0629 \u23ed</button>';
    f.parentNode.insertBefore(d, f.nextSibling);
    var speeds=[1,1.25,1.5,2], si=0;
    d.addEventListener("click", function(e){
      var b=e.target; while(b&&b!==d&&!b.getAttribute) b=b.parentNode;
      if(!b||b===d) return;
      var act=b.getAttribute("data-act"); var p=YTL.player; if(!p||!p.getCurrentTime) return;
      if(act==="speed"){ si=(si+1)%speeds.length; try{p.setPlaybackRate(speeds[si]);}catch(err){} b.textContent=arD(String(speeds[si]).replace(".", "\u066b"))+"\u00d7"; }
      else if(act==="back"){ p.seekTo(Math.max(0,p.getCurrentTime()-15), true); }
      else if(act==="fwd"){ p.seekTo(p.getCurrentTime()+30, true); }
      else if(act==="next"){ nextEp(YTL.pid, YTL.vid); }
    });
  }
  function startTimer(){
    if(YTL.timer) clearInterval(YTL.timer);
    YTL.timer=setInterval(function(){
      var p=YTL.player; if(!p||!p.getCurrentTime) return;
      var t=p.getCurrentTime(); if(!(t>0)) return;
      var now=Date.now();
      if(now-YTL.lastSave>5000){ YTL.lastSave=now; posSave(YTL.vid,t,{vid:YTL.vid,sid:YTL.sid,pid:YTL.pid,title:YTL.title,t:Math.floor(t),at:now}); }
    },1000);
  }
  function nextEp(pid, vid){
    var sr=null; SERIES.forEach(function(x){ if(x.pid===pid) sr=x; });
    if(!sr) return;
    var i=-1; sr.episodes.forEach(function(e,k){ if(e[0]===vid) i=k; });
    if(i>=0 && i+1<sr.episodes.length){ var nx=sr.episodes[i+1]; location.hash="#/series/"+encodeURIComponent(sr.sid)+"/"+encodeURIComponent(pid)+"/"+encodeURIComponent(nx[0]); }
  }

  function vSeries2(sid, pid, vid){
    var item = null;
    SERIES.forEach(function(x){ if(x.pid===pid && x.sid===sid) item=x; });
    if(!item) return vNotFound();
    addRecent(item);
    setLast({sid:sid, pid:pid, vid:vid||"", title:item.title, sname:item.sname, ts:Date.now()});
    var url = item.pid.indexOf("iw:")===0 ? (location.origin+location.pathname+"#/series/"+sid+"/"+encodeURIComponent(pid)) : "https://www.youtube.com/playlist?list="+item.pid;
    var h = '<a class="crumb" href="#/sheikh/'+sid+'">'+esc("→ "+item.sname)+'</a>';
    h += '<header class="serhead"><h1 class="sertitle">'+esc(item.title)+'</h1>'
      + '<div class="sermeta"><span id="serCountWrap" hidden><span class="nbadge" id="serCount"></span><span id="serCountL"></span><i class="sepdot" aria-hidden="true"></i></span>'
      + '<a class="sermeta-l" href="#/sheikh/'+sid+'">'+esc(item.sname)+'</a>'
      + '<i class="sepdot" aria-hidden="true"></i><a class="chip small" href="#/topic/'+encodeURIComponent(item.g)+'">'+esc(topicName(item.g))+'</a></div></header>';
    var sourceScholar=byId[sid];
    if(sourceScholar && sourceScholar.src==="archive") h+='<p class="note">'+esc((L==="ar"?"الأرشيف: ":"Archive: ")+sourceScholar.srcName)+'</p>';

    if(vid && unavailableNote(vid)){
      h += '<p class="note">'+esc(unavailableNote(vid))+'</p>';
    } else if(vid && IWAUD[vid]){
      h += '<div class="playerbox"><div class="frame" style="height:auto;padding:16px 12px"><audio controls preload="metadata" style="width:100%" src="'+esc(IWAUD[vid])+'"></audio><p style="margin:10px 0 0;font-size:14px;opacity:.75">'+esc("تسجيل صوتي — المصدر: إسلام ويب")+'</p></div></div>';
    } else if(vid){
      var _sp = posGet(vid);
      h += '<div class="playerbox"><div class="frame" id="frame" data-vid="'+esc(vid)+'" data-pid="'+esc(item.pid)+'" data-sid="'+esc(sid)+'" data-title="'+esc(item.title)+'"><iframe src="https://www.youtube.com/embed/'+esc(vid)+'?rel=0&hl=ar" title="'+esc(item.title)+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy" style="width:100%;height:100%;border:0"></iframe></div></div>';
      if(_sp > 10) h += '<div class="resume-line">\u0643\u0645\u0651\u0644 \u0645\u0646 '+fmtT(_sp).replace(/[0-9]/g,function(d){return "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".charAt(+d);})+' \u2014 \u0627\u0644\u0645\u0634\u063a\u0651\u0644 \u0628\u064a\u0628\u062f\u0623 \u0645\u0646 \u0647\u0646\u0627</div>';
    } else if(item.pid.indexOf('iw:')===0){
      h += '<p class="note" style="margin:10px 0 0">'+esc("اختر أي حلقة من القائمة تحت للتشغيل — كلها تسجيلات صوتية من إسلام ويب.")+'</p>';
    } else {
      h += '<div class="playerbox"><div class="frame" id="frame" data-pid="'+esc(item.pid)+'">'
        + '<div class="cover" id="cover"><div class="big">'+playIcon()+'</div><p>'+esc(t("cover"))+'</p></div></div></div>';
    }
    h += '<div class="links" style="margin-top:14px">';
    if(!vid) h += '<button class="btn primary" id="playNow">'+playIcon()+' '+esc(t("play"))+'</button>';
    h += '<a class="btn" href="'+url+'" target="_blank" rel="noopener">'+ytIcon()+' '+esc(t("yt"))+'</a>';
    h += '<a class="btn" id="seriesReport" href="'+esc(seriesReportUrl(item,vid))+'">أبلغ عن رابط لا يعمل</a>';
    h += shareBtns(item.title+' — '+item.sname, location.origin+location.pathname+'#/series/'+sid+'/'+pid);
    h += '</div>';
    if(L!=="ar") h += '<p class="lnote">'+esc(t("lang_note"))+'</p>';
    h += '<div class="note">'+esc(t("note_sheikh"))+': <b>'+esc(item.sname)+'</b> • '+esc(t("note_group"))+': '+esc(topicName(item.g))+'<br>'+esc(t("note_rights"))+'</div>';
    h += '<h4 class="ephead" id="ephead" style="display:none">'+esc(t("all_eps"))+' <span id="epcount"></span></h4><div class="eplist" id="serEps"></div>';
    var others = SERIES.filter(function(x){ return x.sid===sid && x.pid!==pid; }).slice(0,6);
    if(others.length){
      h += '<h3 class="sec">'+esc(t("more"))+'</h3><div class="rows">';
      others.forEach(function(x){ h += rowHtml(x); });
      h += '</div>';
    }
    return h;
  }

  /* ---------- كل الأرقام الظاهرة عربية-هندية (قاعدة سامي) ---------- */
  var ARD="\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669";
  var PED="\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9";
  function fixDigitsIn(node){
    if(!node) return;
    if(node.nodeType===3){
      var v=node.nodeValue||"", n=v;
      if(typeof L!=="undefined" && L!=="ar"){
        /* في الإنجليزية: كل الأرقام لاتينية */
        n=n.replace(/[\u0660-\u0669]/g,function(d){return String(d.charCodeAt(0)-0x0660);}).replace(/[\u06F0-\u06F9]/g,function(d){return String(d.charCodeAt(0)-0x06F0);});
      } else {
        for(var i=0;i<10;i++){ if(n.indexOf(String(i))>=0) n=n.split(String(i)).join(ARD.charAt(i)); if(n.indexOf(PED.charAt(i))>=0) n=n.split(PED.charAt(i)).join(ARD.charAt(i)); }
      }
      if(n!==v) node.nodeValue=n;
      return;
    }
    if(node.nodeType!==1) return;
    var tag=node.tagName; if(tag==="SCRIPT"||tag==="STYLE"||tag==="TEXTAREA") return;
    for(var c=node.firstChild;c;c=c.nextSibling) fixDigitsIn(c);
  }
  var FD_BUSY=false, FD_AGAIN=false;
  function fixDigits(){
    if(FD_BUSY){ FD_AGAIN=true; return; }
    FD_BUSY=true;
    try{ fixDigitsIn(document.body); }catch(e){}
    setTimeout(function(){ FD_BUSY=false; if(FD_AGAIN){ FD_AGAIN=false; fixDigits(); } },0);
  }
  try{
    fixDigits();
    new MutationObserver(function(){ fixDigits(); }).observe(document.body,{childList:true,subtree:true,characterData:true});
  }catch(e){}

})();

;
/* ==== sami-a11y.js ==== */

/* حارس: وقّف أي عمل دوري لما التاب يبقى مخفي — ٢٢ ديسمبر */
(function(){try{document.addEventListener('visibilitychange',function(){document.documentElement.setAttribute('data-sami-hidden',document.hidden?'1':'0');});}catch(e){}})();
function _createForOfIteratorHelper(e, t) { var _n = "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"]; if (!_n) { if (Array.isArray(e) || (_n = _unsupportedIterableToArray(e)) || t && e && "number" == typeof e.length) { _n && (e = _n); var o = 0, F = function F() {}; return { s: F, n: function n() { return o >= e.length ? { done: !0 } : { done: !1, value: e[o++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var a, i, u = !0; return { s: function s() { _n = _n.call(e); }, n: function n() { u = !0; var r = _n.next(); return r.done ? { done: !0 } : { value: r.value, done: u = !1 }; }, e: function e(r) { a = !0, i = r; }, f: function f() { try { if (!u) { var r = _n.return; if (null != r && (r = r.call(_n), Object(r) !== r)) throw TypeError("iterator result is not an object"); } } finally { if (a) throw i; } } }; }
function _slicedToArray(e, i) { return _iterableToArrayLimit(e, i) || _unsupportedIterableToArray(e, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(t, e) { if (t) { if ("string" == typeof t) return _arrayLikeToArray(t, e); var o = {}.toString.call(t).slice(8, -1); return "Object" === o && t.constructor && (o = t.constructor.name), "Map" === o || "Set" === o ? Array.from(t) : "Arguments" === o || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? _arrayLikeToArray(t, e) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == t || t === ("undefined" != typeof Symbol && [][Symbol.iterator]) || t === []["@@iterator"])) return r; if (null != t) { var e, n, i, a, o = [], u = !0, f = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; u = !1; } else for (; !(u = (e = i.call(t)).done) && (o.push(e.value), o.length !== l); u = !0); } catch (r) { f = !0, n = r; } finally { try { if (!u && null != (a = t.return) && (a = a.call(t), Object(a) !== a)) return; } finally { if (f) throw n; } } return o; } }
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
/* © سامي صالح. Shared accessibility control, v2.2. No network requests. */
(function () {
  'use strict';

  var script = document.currentScript;
  var boot = function boot() {
    if (document.querySelector('sami-a11y') || document.querySelector('[data-existing-a11y]')) return;
    var key = 'sami.a11y.v2';
    var legacyKey = 'sami.a11y.v1';
    var sizes = [0.9, 1, 1.15, 1.3, 1.5, 1.75, 2];
    var english = !/^ar(?:-|$)/i.test(document.documentElement.lang || 'ar');
    var msg = english ? ['Text, contrast and colours', 'Smaller text', 'Larger text', 'High contrast', 'Reset', 'Close', 'Site colour', 'Dark mode', 'Light mode'] : ['حجم الخط والتباين والألوان', 'تصغير الخط', 'تكبير الخط', 'تباين عالٍ', 'استعادة الإعدادات الأصلية', 'إغلاق', 'لون الموقع', 'الوضع الليلي', 'الوضع النهاري'];
    var PALETTES = [['bronze','برونزي'],['gold','ذهبي'],['emerald','زمردي'],['sky','سماوي'],['sand','رملي'],['olive','زيتوني'],['rose','وردي'],['amber','كهرماني'],['turquoise','فيروزي'],['navy','كحلي'],['violet','بنفسجي'],['charcoal','فحمي'],['night','أسود']];
    var SWATCH = {bronze:['#f6f0e4','#8a5a30'],gold:['#f7f2e6','#C9A227'],emerald:['#f2f6f2','#0b5a46'],sky:['#e9f4fb','#17607e'],sand:['#f7f0e2','#886933'],olive:['#f5f6ec','#5f6b2a'],rose:['#fdf1f3','#9d3b52'],amber:['#fdf6e8','#9b6018'],turquoise:['#eefaf8','#0f6f6a'],navy:['#101a2b','#3a6ea5'],violet:['#f4f1fb','#5b3f9e'],charcoal:['#1b1d20','#62707b'],night:['#0f1620','#D8C39A']};
    var PDEF = 'bronze';
    var root = document.documentElement;
    var index = 1,
      contrast = false,
      palette = null,
      appearance = null;
    var get = function get(k) {
      try {
        return localStorage.getItem(k);
      } catch (_) {
        return null;
      }
    };
    var store = function store(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch (_) {}
    };
    var unpack = function unpack(v) {
      try {
        return JSON.parse(v);
      } catch (_) {
        return v;
      }
    };
    var obj = function obj(v) {
      return v && _typeof(v) === 'object' && !Array.isArray(v) ? v : {};
    };
    var cleanPalette = function cleanPalette(v) {
      return PALETTES.some(function (_ref) {
        var _ref2 = _slicedToArray(_ref, 1),
          k = _ref2[0];
        return k === v;
      }) ? v : null;
    };
    var mode = function mode(v) {
      if (v === 'dark' || v === 'd') return 'dark';
      if (v === 'light' || v === 'l') return 'light';
      return null;
    };
    function capabilities() {
      var attr = root.hasAttribute('data-theme'),
        body = document.body.classList.contains('dark');
      function visit(rules) {
        var _iterator = _createForOfIteratorHelper(rules),
          _step;
        try {
          for (_iterator.s(); !(_step = _iterator.n()).done;) {
            var rule = _step.value;
            var sel = rule.selectorText || '';
            if (/\[data-theme\s*=\s*["']?dark\b/i.test(sel)) attr = true;
            if (/\bbody\.dark\b/i.test(sel)) body = true;
            if (rule.cssRules && !(attr && body)) visit(rule.cssRules);
            if (attr && body) return;
          }
        } catch (err) {
          _iterator.e(err);
        } finally {
          _iterator.f();
        }
      }
      var _iterator2 = _createForOfIteratorHelper(document.styleSheets),
        _step2;
      try {
        for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
          var sheet = _step2.value;
          if (attr && body) break;
          try {
            visit(sheet.cssRules || []);
          } catch (_) {}
        }
      } catch (err) {
        _iterator2.e(err);
      } finally {
        _iterator2.f();
      }
      var palettes = root.hasAttribute('data-jqt') || getComputedStyle(root).getPropertyValue('--t-bg1').trim() !== '' || !!document.querySelector('link[href*="sami-themes"], link[href*="themes"]');
      return {
        attr: attr,
        body: body,
        palettes: palettes
      };
    }
    var caps = capabilities();
    var isDark = function isDark() {
      return caps.attr ? root.getAttribute('data-theme') === 'dark' : document.body.classList.contains('dark');
    };
    function appearanceApply() {
      if (caps.palettes && palette && root.getAttribute('data-jqt') !== palette) root.setAttribute('data-jqt', palette);
      if (appearance === null) return;
      if (caps.attr && root.getAttribute('data-theme') !== appearance) root.setAttribute('data-theme', appearance);
      if (caps.body && document.body.classList.contains('dark') !== (appearance === 'dark')) document.body.classList.toggle('dark', appearance === 'dark');
      if (caps.palettes && root.getAttribute('data-jqdark') !== (appearance === 'dark' ? '1' : '0')) root.setAttribute('data-jqdark', appearance === 'dark' ? '1' : '0');
    }
    function persist() {
      store(key, {
        index: index,
        contrast: contrast,
        palette: palette,
        appearance: appearance
      });
    }
    function read(migrate) {
      var fresh = obj(unpack(get(key))),
        old = obj(unpack(get(legacyKey)));
      var validIndex = function validIndex(n) {
        return Number.isInteger(n) && n >= 0 && n < sizes.length;
      };
      index = validIndex(fresh.index) ? fresh.index : validIndex(old.index) ? old.index : 1;
      contrast = typeof fresh.contrast === 'boolean' ? fresh.contrast : old.contrast === true;
      var primary = caps.attr ? 'sh_theme' : 'th';
      var secondary = primary === 'th' ? 'sh_theme' : 'th';
      palette = cleanPalette(fresh.palette) || (migrate ? cleanPalette(unpack(get('jq_theme'))) : null);
      appearance = mode(fresh.appearance) || (migrate ? mode(unpack(get(primary))) || mode(unpack(get(secondary))) : null);
      if (migrate && (validIndex(old.index) || typeof old.contrast === 'boolean' || palette !== null || appearance !== null)) persist();
    }
    read(true);
    appearanceApply();
    var host = document.createElement('sami-a11y');
    host.dir = english ? 'ltr' : 'rtl';
    if (script && script.dataset.side === 'start') host.setAttribute('data-side', 'start');
    var shadow = host.attachShadow({
      mode: 'open'
    });
    shadow.innerHTML = "<style>\n      :host{all:initial;display:block;position:fixed;inset-block-end:var(--sami-a11y-bottom,max(12px,env(safe-area-inset-bottom)));inset-block-start:auto;inset-inline-end:var(--sami-a11y-edge,12px);z-index:2147483000;color:var(--si-ink,#121212);color-scheme:light;font:16px/1.4 system-ui,sans-serif;direction:".concat(english ? 'ltr' : 'rtl', "}\n      :host([data-side=\"start\"]){inset-inline-start:var(--sami-a11y-edge,12px);inset-inline-end:auto}:host([data-side=\"start\"]) section{inset-inline-start:0;inset-inline-end:auto}:host([data-mounted]) section{inset-block-start:calc(100% + 6px)!important;inset-block-end:auto!important}\n      button{font:inherit;box-sizing:border-box;min-inline-size:44px;min-block-size:44px;padding:7px 11px;color:var(--si-card,#fff);background:var(--si-hd1,#123a34);border:2px solid var(--si-line,#fff);border-radius:9px;cursor:pointer}#toggle{font:900 17px/1 system-ui,Tahoma,sans-serif!important;color:var(--si-ink,#123a34)!important;background:var(--si-card,#fff)!important;border:2px solid var(--si-hd1,#123a34)!important;min-inline-size:44px;min-block-size:44px;border-radius:12px}button:focus-visible{outline:3px solid #0759c4;outline-offset:2px}button:disabled{opacity:.65;cursor:default}\n      #toggle{padding:0!important;inline-size:46px;block-size:46px;border-radius:50%!important;overflow:hidden;background:transparent!important;border:2px solid var(--si-hd1,#123a34)!important;box-shadow:0 2px 8px #0006}#toggle .jqi{display:block;inline-size:100%;block-size:100%;object-fit:cover}:host([data-mounted]){display:inline-flex;align-items:center;margin:0}:host([data-mounted]) #toggle{inline-size:46px;block-size:46px;border-radius:12px!important;border:1.5px solid rgba(255,255,255,.55)!important;background:transparent!important;box-shadow:none!important;margin:0 3px}section{box-sizing:border-box;position:absolute;inset-inline-end:0;inset-block-end:calc(100% + 6px);inset-block-start:auto;inline-size:min(280px,calc(100vw - 28px));max-block-size:calc(100dvh - 82px);overflow:auto;padding:12px;background:var(--si-card,#fff);color:var(--si-ink,#121212);border:2px solid var(--si-hd1,#123a34);border-radius:10px;box-shadow:0 3px 14px #0005}section[hidden]{display:none}section button{margin-block:3px}output{display:inline-block;min-inline-size:64px;text-align:center;font-weight:bold}\n      #high,#reset,#close,#dark{display:block;inline-size:100%}#high[aria-pressed=\"true\"]{background:#000;color:#ffed59;border-color:#ffed59}\n      .grp{margin-block-start:10px;padding-block-start:8px;border-block-start:1px solid var(--si-line,#d7d7d7)}.grp[hidden]{display:none}.grp>strong{display:block;margin-block-end:6px}\n      #pals{display:grid;grid-template-columns:1fr 1fr;gap:6px}#pals button{display:flex!important;align-items:center;justify-content:center;gap:7px}#pals .sw{inline-size:18px;block-size:18px;border-radius:50%;flex:0 0 auto;border:1px solid rgba(255,255,255,.6);box-shadow:0 0 0 1px rgba(0,0,0,.25)}#pals button{margin:0;min-block-size:42px;font-size:14px}\n      #pals button[aria-pressed=\"true\"]{background:#000;color:#ffed59;border-color:#000}\n      #dark[aria-pressed=\"true\"]{background:#000;color:#ffed59;border-color:#000}\n    </style><button type=\"button\" id=\"toggle\" aria-label=\"").concat(msg[0], "\" aria-expanded=\"false\" aria-controls=\"tools\"><span class=\"jqi\" aria-hidden=\"true\" style=\"font:900 17px/1 system-ui,Tahoma,sans-serif;letter-spacing:.2px\">Aa</span></button><section id=\"tools\" hidden aria-label=\"").concat(msg[0], "\"><strong>").concat(msg[0], "</strong><div><button type=\"button\" id=\"plus\" aria-label=\"").concat(msg[2], "\">+</button><output aria-live=\"polite\"></output><button type=\"button\" id=\"minus\" aria-label=\"").concat(msg[1], "\">\u2212</button></div><button type=\"button\" id=\"high\" aria-pressed=\"false\">").concat(msg[3], "</button><div class=\"grp\" id=\"palwrap\" hidden><strong>").concat(msg[6], "</strong><div id=\"pals\"></div></div><div class=\"grp\" id=\"darkwrap\" hidden><button type=\"button\" id=\"dark\" aria-pressed=\"false\">").concat(msg[7], "</button></div><button type=\"button\" id=\"reset\">").concat(msg[4], "</button><button type=\"button\" id=\"close\">").concat(msg[5], "</button></section>");
    var q = function q(s) {
      return shadow.querySelector(s);
    };
    var theme = document.createElement('style');
    theme.textContent = "html[data-sami-contrast],html[data-sami-contrast] body{background:#000!important;color:#fff!important}\n    html[data-sami-contrast] body :where(:not(sami-a11y,svg,svg *,img,picture,video,canvas,iframe)){color:#fff!important;background-image:none!important;border-color:#fff!important;text-shadow:none!important;box-shadow:none!important}\n    html[data-sami-contrast] body :where(div,section,article,aside,main,header,footer,nav,figure,figcaption,fieldset,form,dialog,details,summary,blockquote,pre,p,h1,h2,h3,h4,h5,h6,ul,ol,li,dl,dt,dd,table,thead,tbody,tfoot,caption,tr,th,td,button,input,select,textarea,[role=\"button\"]:not(a,span,strong,em,b,i,small,mark,code)){background-color:#000!important}\n    html[data-sami-contrast] body :where(span,a,strong,em,b,i,small,mark,code,abbr,cite,del,dfn,kbd,label,q,s,samp,sub,sup,time,u,var){background-color:transparent!important}\n    html[data-sami-contrast] body :is(a,a *){color:#ffed59!important;text-decoration:underline!important}\n    html[data-sami-contrast] body :where(button,input,select,textarea,[role=\"button\"]){outline:1px solid #fff;outline-offset:-1px}\n    html[data-sami-contrast] body :focus-visible{outline:3px solid #ffed59!important;outline-offset:2px!important}\n    html[data-sami-contrast] body :where([aria-pressed=\"true\"],[aria-current=\"page\"],:checked){outline:2px solid #ffed59!important}";
    document.head.append(theme);
    var mount = script && script.dataset.mount && document.getElementById(script.dataset.mount);
    if (mount) {
      host.style.position = 'relative';
      host.style.inset = 'auto';
      host.setAttribute('data-mounted', '');
      mount.append(host);
    } else document.body.append(host);
    // v2.4: keep the floating button clear of any other fixed/sticky UI (site header, install button…)
    // by pushing it down in 12px steps until nothing overlaps it.
    function avoidOverlap() {
      if (mount) return;
      try {
        for (var pass = 0; pass < 3; pass++) {
          var r = host.getBoundingClientRect();
          if (!r.width) return;
          var lift = 0;
          var _iterator3 = _createForOfIteratorHelper(document.body.querySelectorAll('*')),
            _step3;
          try {
            for (_iterator3.s(); !(_step3 = _iterator3.n()).done;) {
              var el = _step3.value;
              if (el === host || host.contains(el)) continue;
              var cs = getComputedStyle(el);
              if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
              if (cs.display === 'none' || cs.visibility === 'hidden' || cs.pointerEvents === 'none') continue;
              var b = el.getBoundingClientRect();
              if (b.width < 8 || b.height < 8 || b.height > 260) continue;
              var hOverlap = b.right > r.left - 6 && b.left < r.right + 6;
              var vOverlap = b.bottom > r.top - 6 && b.top < r.bottom + 6;
              if (hOverlap && vOverlap && b.bottom >= r.bottom - 4) lift = Math.max(lift, innerHeight - b.top + 12);
            }
          } catch (err) {
            _iterator3.e(err);
          } finally {
            _iterator3.f();
          }
          if (!lift) return;
          host.style.setProperty('--sami-a11y-bottom', Math.round(lift) + 'px');
        }
      } catch (_) {}
    }
    avoidOverlap();
    addEventListener('resize', function () {
      avoidOverlap();
    }, {
      passive: true
    });
    addEventListener('orientationchange', function () {
      setTimeout(avoidOverlap, 300);
    }, {
      passive: true
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
      setTimeout(avoidOverlap, 60);
    });
    var previous = new Map();
    var excludes = 'sami-a11y,[data-sami-a11y-ignore],svg,math,script,style,template,noscript,iframe';
    var selector = 'body *';
    var pending = 0,
      lastSignature = '';
    var signature = function signature() {
      try {
        return document.body.scrollHeight + ':' + document.getElementsByTagName('*').length;
      } catch (_) {
        return '';
      }
    };
    function restore() {
      var _iterator4 = _createForOfIteratorHelper(previous),
        _step4;
      try {
        for (_iterator4.s(); !(_step4 = _iterator4.n()).done;) {
          var _step4$value = _slicedToArray(_step4.value, 2),
            el = _step4$value[0],
            old = _step4$value[1];
          if (!el.isConnected) continue;
          if (old.value) el.style.setProperty('font-size', old.value, old.priority);else el.style.removeProperty('font-size');
        }
      } catch (err) {
        _iterator4.e(err);
      } finally {
        _iterator4.f();
      }
      previous.clear();
    }
    // full=true only when the chosen size changes; mutations only measure elements not yet scaled.
    function applyScale(full) {
      if (full) restore();
      if (sizes[index] === 1) {
        if (full) restore();
        return;
      }
      var edits = [];
      var _iterator5 = _createForOfIteratorHelper(document.querySelectorAll(selector)),
        _step5;
      try {
        for (_iterator5.s(); !(_step5 = _iterator5.n()).done;) {
          var _el = _step5.value;
          if (previous.has(_el)) continue;
          if (!(_el instanceof HTMLElement) || _el.closest(excludes)) continue;
          if (!_el.matches('input,textarea,select,button') && !Array.from(_el.childNodes).some(function (n) {
            return n.nodeType === 3 && n.textContent.trim();
          })) continue;
          var _px = parseFloat(getComputedStyle(_el).fontSize);
          if (_px > 0) edits.push([_el, _px]);
        }
      } catch (err) {
        _iterator5.e(err);
      } finally {
        _iterator5.f();
      }
      for (var _i = 0, _edits = edits; _i < _edits.length; _i++) {
        var _edits$_i = _slicedToArray(_edits[_i], 2),
          el = _edits$_i[0],
          px = _edits$_i[1];
        previous.set(el, {
          value: el.style.getPropertyValue('font-size'),
          priority: el.style.getPropertyPriority('font-size')
        });
        el.style.setProperty('font-size', "".concat(Math.round(px * sizes[index] * 100) / 100, "px"), 'important');
      }
      lastSignature = signature();
    }
    function queue(full) {
      if (full) {
        pending = 0;
        applyScale(true);
        return;
      }
      if (pending) clearTimeout(pending);
      pending = setTimeout(function () {
        pending = 0;
        if (sizes[index] === 1) return;
        var s = signature();
        if (s === lastSignature) return;
        applyScale(false);
      }, 250);
    }
    function render() {
      document.documentElement.toggleAttribute('data-sami-contrast', contrast);
      q('output').textContent = new Intl.NumberFormat(english ? 'en' : 'ar-EG', {
        style: 'percent'
      }).format(sizes[index]);
      q('#minus').disabled = index === 0;
      q('#plus').disabled = index === sizes.length - 1;
      q('#high').setAttribute('aria-pressed', String(contrast));
      appearanceApply();
      var dark = isDark();
      var dbtn = q('#dark');
      if (dbtn) {
        dbtn.setAttribute('aria-pressed', String(dark));
        dbtn.textContent = dark ? msg[8] : msg[7];
      }
      var _iterator6 = _createForOfIteratorHelper(shadow.querySelectorAll('#pals button')),
        _step6;
      try {
        for (_iterator6.s(); !(_step6 = _iterator6.n()).done;) {
          var b = _step6.value;
          b.setAttribute('aria-pressed', String(b.dataset.k === (document.documentElement.getAttribute('data-jqt') || PDEF)));
        }
      } catch (err) {
        _iterator6.e(err);
      } finally {
        _iterator6.f();
      }
      queue(true);
    }
    function save() {
      persist();
      render();
    }
    function show(open) {
      var focus = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : true;
      /* 20 Dec: panel must stay on screen - if the toggle sits in the top half, open downward */
      try {
        var hostEl = shadow.host;
        var sec = q('section');
        var tr = q('#toggle').getBoundingClientRect();
        var vh = window.innerHeight || 800;
        var below = vh - (tr.top + tr.height) - 12;
        var above = tr.top - 12;
        var useDown = below >= 260 || below >= above;
        if (useDown) hostEl.setAttribute('data-mounted', '');
        else if (hostEl.hasAttribute('data-mounted')) hostEl.removeAttribute('data-mounted');
        /* anchor the panel to the viewport so it is never clipped */
        var spaceAbove = tr.top - 12;
        var spaceBelow = vh - (tr.top + tr.height) - 12;
        var goDown = spaceBelow >= 240 && spaceBelow > spaceAbove;
        sec.style.setProperty('position', 'fixed', 'important');
        sec.style.setProperty('inset-inline-end', '12px', 'important');
        sec.style.setProperty('inset-inline-start', 'auto', 'important');
        if (goDown) {
          sec.style.setProperty('inset-block-start', Math.round(tr.bottom + 8) + 'px', 'important');
          sec.style.setProperty('inset-block-end', 'auto', 'important');
          sec.style.setProperty('max-block-size', Math.max(200, spaceBelow - 8) + 'px', 'important');
          sec.style.setProperty('max-height', Math.max(200, spaceBelow - 8) + 'px', 'important');
        } else {
          sec.style.setProperty('inset-block-start', 'auto', 'important');
          sec.style.setProperty('inset-block-end', Math.round(vh - tr.top + 8) + 'px', 'important');
          sec.style.setProperty('max-block-size', Math.max(200, spaceAbove - 8) + 'px', 'important');
          sec.style.setProperty('max-height', Math.max(200, spaceAbove - 8) + 'px', 'important');
        }
        sec.style.setProperty('overflow', 'auto', 'important');
        sec.style.setProperty('z-index', '2147483001', 'important');
      } catch (e) {}
      q('section').hidden = !open;
      if (open) { try { sec.scrollTop = sec.scrollHeight; } catch (e) {} }
      q('#toggle').setAttribute('aria-expanded', String(open));
      if (focus) (open ? q('#minus').disabled ? q('#plus') : q('#minus') : q('#toggle')).focus();
    }
    q('#toggle').onclick = function () {
      return show(q('section').hidden);
    };
    q('#close').onclick = function () {
      return show(false);
    };
    q('#plus').onclick = function () {
      index = Math.min(index + 1, sizes.length - 1);
      save();
      if (q('#plus').disabled) q('#minus').focus();
    };
    q('#minus').onclick = function () {
      index = Math.max(index - 1, 0);
      save();
      if (q('#minus').disabled) q('#plus').focus();
    };
    q('#high').onclick = function () {
      contrast = !contrast;
      save();
    };
    q('#reset').onclick = function () {
      index = 1;
      contrast = false;
      if (caps.palettes) palette = PDEF;
      if (caps.attr || caps.body) appearance = 'light';
      save();
    };
    function setupAppearance() {
      if (caps.palettes && !q('#pals').children.length) {
        var wrap = q('#palwrap');
        wrap.hidden = false;
        var box = q('#pals');
        var _iterator7 = _createForOfIteratorHelper(PALETTES),
          _step7;
        try {
          var _loop = function _loop() {
            var _step7$value = _slicedToArray(_step7.value, 2),
              k = _step7$value[0],
              label = _step7$value[1];
            var b = document.createElement('button');
            b.type = 'button';
            b.dataset.k = k;
            var dot = document.createElement('span');
            dot.className = 'sw';
            dot.setAttribute('aria-hidden', 'true');
            var sw = SWATCH[k] || ['#888888', '#444444'];
            dot.style.setProperty('background', sw[0], 'important');
            dot.style.setProperty('box-shadow', 'inset 0 0 0 3px ' + sw[1], 'important');
            var lbl = document.createElement('span');
            lbl.textContent = label;
            b.appendChild(dot);
            b.appendChild(lbl);
            b.onclick = function () {
              palette = k;
              save();
            };
            box.append(b);
          };
          for (_iterator7.s(); !(_step7 = _iterator7.n()).done;) {
            _loop();
          }
        } catch (err) {
          _iterator7.e(err);
        } finally {
          _iterator7.f();
        }
      }
      if (caps.attr || caps.body) q('#darkwrap').hidden = false;
    }
    q('#dark').onclick = function () {
      appearance = isDark() ? 'light' : 'dark';
      save();
    };
    setupAppearance();
    function refreshAppearance() {
      var next = capabilities();
      caps = {
        attr: caps.attr || next.attr,
        body: caps.body || next.body,
        palettes: caps.palettes || next.palettes
      };
      setupAppearance();
      appearanceApply();
      render();
    }
    // Re-check after late styles and any later page initializer. Idempotent writes avoid loops.
    if (document.readyState !== 'complete') window.addEventListener('load', refreshAppearance, {
      once: true
    });
    window.addEventListener('pageshow', function () {
      read(false);
      refreshAppearance();
    });
    var watchAppearance = new MutationObserver(appearanceApply);
    watchAppearance.observe(root, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-jqt', 'data-jqdark']
    });
    watchAppearance.observe(document.body, {
      attributes: true,
      attributeFilter: ['class']
    });
    shadow.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !q('section').hidden) {
        e.stopPropagation();
        show(false);
      }
    });
    document.addEventListener('pointerdown', function (e) {
      if (!q('section').hidden && !e.composedPath().includes(host)) show(false, false);
    });
    window.addEventListener('storage', function (e) {
      if (e.key === key || e.key === null) {
        read(false);
        render();
      }
    });
    window.addEventListener('resize', function () {
      if (index !== 1) queue(false);
    }, {
      passive: true
    });
    new MutationObserver(function () {
      if (index !== 1) queue(false);
    }).observe(document.body, {
      subtree: true,
      childList: true
    });
    render();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {
    once: true
  });else boot();
})();