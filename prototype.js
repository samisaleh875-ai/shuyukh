/* موسوعة الشيوخ — الصفحة الرئيسية التجريبية v1 */
(function(){
  'use strict';
  var app=document.getElementById('app');
  if(!app) return;
  var sections=[
    {id:'aqeedah',name:'العقيدة',desc:'التوحيد وأصول الاعتقاد والرد على الشبهات',icon:'◈',color:'#5877b8'},
    {id:'fiqh',name:'الفقه',desc:'العبادات والمعاملات والفقه المذهبي وأصوله',icon:'⚖',color:'#a77c48'},
    {id:'hadith',name:'الحديث',desc:'شرح السنة والأحاديث وعلوم الحديث',icon:'▤',color:'#387d78'},
    {id:'tafsir',name:'التفسير',desc:'تفسير القرآن وتدبره وعلومه',icon:'۞',color:'#4b8c71'},
    {id:'tazkiya',name:'التزكية والرقائق',desc:'أعمال القلوب والتربية الإيمانية والسلوك',icon:'✧',color:'#a45e78'},
    {id:'lugha',name:'اللغة',desc:'علوم العربية والنحو والبلاغة',icon:'أ',color:'#7a6aa5'},
    {id:'fatwa',name:'الفتوى',desc:'أسئلة الناس وأجوبة الفقهاء',icon:'؟',color:'#98713c'},
    {id:'qiraat',name:'القراءات',desc:'التلاوات والقراءات والمصاحف المسموعة',icon:'♫',color:'#347c91'},
    {id:'usra',name:'الأسرة',desc:'الزواج وتربية الأبناء وأحكام الأسرة',icon:'⌂',color:'#a16b8d'},
    {id:'sira',name:'السيرة والدعوة',desc:'السيرة النبوية والتاريخ الإسلامي والدعوة والخطابة',icon:'✥',color:'#557e9d'}
  ];
  var planned=[
    {name:'علماء إفريقيا',desc:'تراجم العلماء ومصادرهم من غرب إفريقيا والسودان الغربي',icon:'◉'},
    {name:'علماء آسيا والهند',desc:'مدارس العلم في شبه القارة وآسيا الوسطى',icon:'◎'},
    {name:'الأندلس والمغرب',desc:'أعلام الأندلس والمغرب وتراثهم العلمي',icon:'⌘'},
    {name:'العالمات',desc:'الفقيهات والمحدثات والعالمات عبر العصور',icon:'✿'}
  ];
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function ar(n){return new Intl.NumberFormat('ar-EG').format(Number(n)||0);}
  function home(){return !location.hash || location.hash==='#' || location.hash==='#/';}
  function listPlaylists(data){
    var out=[];
    (data||[]).forEach(function(sh){
      Object.keys(sh.groups||{}).forEach(function(group){
        (sh.groups[group]||[]).forEach(function(row){
          if(row&&row[0]&&row[1]&&out.length<6) out.push({title:row[0],id:row[1],name:sh.name});
        });
      });
      if(out.length>=6) return;
    });
    return out.slice(0,6);
  }
  function render(){
    if(!home()||!window.__SHEIKHS_DATA__) return;
    var data=window.__SHEIKHS_DATA__||[];
    var secMap=window.__SEC_SHEIKH__||{};
    var channelCount=data.filter(function(s){return !!s.ch;}).length;
    var playlistCount=data.reduce(function(n,s){return n+Object.keys(s.groups||{}).reduce(function(m,k){return m+((s.groups[k]||[]).length);},0);},0);
    var sectionCards=sections.map(function(s){
      var n=data.filter(function(sh){return (secMap[sh.id]||[]).indexOf(s.id)>=0;}).length;
      return '<a class="px-card" href="/section/'+s.id+'/" style="--px-accent:'+s.color+'"><span class="px-card-icon">'+s.icon+'</span><strong>'+esc(s.name)+'</strong><small>'+esc(s.desc)+'</small><em>'+ar(n)+' ملفًا في الفهرس ←</em></a>';
    }).join('');
    var plannedCards=planned.map(function(s){
      return '<div class="px-card is-planned"><span class="px-card-icon">'+s.icon+'</span><strong>'+esc(s.name)+'</strong><small>'+esc(s.desc)+'</small><em>مسار بحث وتوثيق</em></div>';
    }).join('');
    var featured=data.filter(function(s){return s.ch;}).slice(0,8).map(function(s){
      var initial=(s.name||'ش').replace(/^(الشيخ|الدكتور|د.|أ.د.)\s*/,'').trim().charAt(0)||'ش';
      return '<a class="px-person" href="#/sheikh/'+encodeURIComponent(s.id)+'"><i class="px-person-mark">'+esc(initial)+'</i><span><b>'+esc(s.name)+'</b><small>'+esc(s.tag||'ملف تعريفي')+'</small></span></a>';
    }).join('');
    var playlists=listPlaylists(data.slice(0,16)).map(function(p){
      return '<a href="https://www.youtube.com/playlist?list='+encodeURIComponent(p.id)+'" target="_blank" rel="noopener noreferrer"><span>'+esc(p.title)+'<small>'+esc(p.name)+'</small></span><b aria-hidden="true">↗</b></a>';
    }).join('');
    app.innerHTML=
      '<div class="px-home" data-prototype-home="1">'+
        '<section class="px-hero">'+
          '<span class="px-kicker">مكتبة علمية رقمية · مصادر موثقة</span>'+
          '<h1>موسوعة الشيوخ</h1>'+
          '<p>بوابة معرفية تجمع تراجم العلماء والدعاة، والسلاسل العلمية، والدروس والكتب والمتون في تجربة عربية واضحة وسهلة التصفح. كل تسجيل يُعرض من مصدره الأصلي، مع حفظ الحقوق لأصحابه.</p>'+
          '<form class="px-search" id="pxSearch"><input id="pxSearchInput" type="search" placeholder="ابحث باسم شيخ أو علم أو سلسلة…" aria-label="البحث في الموسوعة"><button type="submit">ابحث الآن</button></form>'+
          '<div class="px-hero-actions"><a class="px-primary" href="#/start">ابدأ رحلتك العلمية <span>←</span></a><a class="px-secondary" href="#/sheikhs">تصفّح فهرس الشيوخ</a></div>'+
          '<div class="px-metrics">'+
            '<div class="px-metric"><b>'+ar(data.length)+'</b><span>ملفًا في فهرس الشيوخ والعلماء</span></div>'+
            '<div class="px-metric"><b>'+ar(playlistCount)+'</b><span>سجل سلسلة في قاعدة البيانات</span></div>'+
            '<div class="px-metric"><b>'+ar(sections.length)+'</b><span>قسمًا علميًا منشورًا</span></div>'+
            '<div class="px-metric"><b>'+ar(channelCount)+'</b><span>ملفًا مرتبطًا بقناة</span></div>'+
          '</div>'+
        '</section>'+
        '<section class="px-section"><div class="px-section-head"><div><h2>تصفّح العلوم والأقسام</h2><p>بطاقات واضحة لكل مجال، مع عدد الملفات المرتبطة به من قاعدة البيانات.</p></div><a class="px-link" href="/sections/">دليل الأقسام الكامل ←</a></div><div class="px-section-grid">'+sectionCards+'</div></section>'+
        '<section class="px-section"><div class="px-section-head"><div><h2>مسارات علمية قيد التوسّع</h2><p>أقسام نجهّزها بعد استكمال التراجم والمصادر والتحقق من بياناتها.</p></div></div><div class="px-section-grid">'+plannedCards+'</div></section>'+
        '<section class="px-section"><div class="px-section-head"><div><h2>أعلام في الموسوعة</h2><p>نماذج من الملفات المرتبطة بقنوات مسجلة في قاعدة البيانات.</p></div><a class="px-link" href="#/sheikhs">جميع الأسماء ←</a></div><div class="px-feature-grid">'+featured+'</div></section>'+
        '<section class="px-section px-split">'+
          '<div class="px-panel"><h3>سلاسل من مكتبة الموسوعة</h3><div class="px-list">'+(playlists||'<p class="px-note">تُحمّل السلاسل بعد تجهيز بيانات المكتبة.</p>')+'</div><p class="px-note" style="margin-top:12px">تُفتح قوائم التشغيل على يوتيوب من روابطها الأصلية. لا نعيد رفع الفيديو أو الصوت إلى خوادم الموسوعة.</p></div>'+
          '<div class="px-panel"><h3>مكتبة الكتب والمتون</h3><p class="px-note">كتب مرجعية مرتبطة بصفحات الناشرين، ومتُون علمية متاحة للقراءة والمراجعة.</p><div class="px-list" style="margin-top:12px"><a href="/books/"><span>الكتب المرجعية<small>بيانات الناشر ورابط المصدر</small></span><b>↗</b></a><a href="#/texts"><span>المتون العلمية<small>قراءة النصوص ومتابعة الحفظ</small></span><b>←</b></a><a href="/rights/"><span>المصادر وحقوق المحتوى<small>سياسة التوثيق والنشر</small></span><b>↗</b></a></div><div id="pxBooks" class="px-book-grid" style="margin-top:12px"></div></div>'+
        '</section>'+
        '<section class="px-section"><div class="px-section-head"><div><h2>مركز الأدوات والمسارات</h2><p>أدوات مساعدة للتعلم والتنظيم، مع الاحتفاظ بالأدوات الحالية وتطويرها تدريجيًا.</p></div><a class="px-link" href="#/tools">كل الأدوات ←</a></div><div class="px-tools-grid">'+
          '<a class="px-tool" href="#/tools"><i>◷</i><span>مواقيت الصلاة</span></a>'+
          '<a class="px-tool" href="#/tools"><i>☾</i><span>التقويم الهجري</span></a>'+
          '<a class="px-tool" href="#/tools"><i>٪</i><span>حاسبة الزكاة</span></a>'+
          '<a class="px-tool" href="#/tools"><i>۞</i><span>المسبحة الإلكترونية</span></a>'+
          '<a class="px-tool" href="/tools/study-plan/"><i>↗</i><span>خطة طالب العلم</span></a>'+
          '<a class="px-tool" href="/tools/notes/"><i>✎</i><span>دفتر الفوائد</span></a>'+
          '<a class="px-tool" href="#/favs"><i>☆</i><span>المفضلة والمتابعة</span></a>'+
          '<a class="px-tool" href="#/texts"><i>▤</i><span>المتون العلمية</span></a>'+
          '<a class="px-tool" href="/suggest/"><i>＋</i><span>اقترح شيخًا أو مصدرًا</span></a>'+
        '</div></section>'+
        '<section class="px-section"><div class="px-note">منهج الموسوعة: لا نضيف قناة أو مادة مرئية قبل التحقق من نسبتها لصاحبها. نُظهر نقص البيانات بوضوح، ونحافظ على روابط المصادر وحقوق أصحاب المحتوى.</div></section>'+
      '</div>';
    var form=document.getElementById('pxSearch');
    if(form) form.addEventListener('submit',function(e){
      e.preventDefault();
      var val=(document.getElementById('pxSearchInput').value||'').trim();
      if(!val) return;
      var q=document.getElementById('q');
      if(q){q.value=val;q.dispatchEvent(new Event('input',{bubbles:true}));}
      else location.hash='#/sheikhs';
    });
    fetch('/books.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('books');return r.json();}).then(function(d){
      var box=document.getElementById('pxBooks'); if(!box||!Array.isArray(d.items))return;
      box.innerHTML=d.items.slice(0,3).map(function(b){
        return '<article class="px-book"><b>'+esc(b.title)+'</b><small>'+esc(b.author)+' · '+esc(b.publisher)+'</small><a href="'+esc(b.url)+'" target="_blank" rel="noopener noreferrer">صفحة الكتاب لدى الناشر ↗</a></article>';
      }).join('');
    }).catch(function(){});
  }
  var queued=false;
  function schedule(){if(queued)return;queued=true;setTimeout(function(){queued=false;if(home()&&!app.querySelector('[data-prototype-home]'))render();},30);}
  var observer=new MutationObserver(schedule);
  observer.observe(app,{childList:true});
  window.addEventListener('hashchange',function(){if(home())schedule();});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',schedule);else schedule();
  setTimeout(schedule,150);
})();
