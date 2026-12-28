/* SHUYUKH DIGITAL EXPERIENCE v2 — photo-led, data-backed homepage */
(function(){
'use strict';
/* بديل الصورة الناقصة: دايرة بالحرف الأول من الاسم */
window.dxPh=function(img){try{var n=(img.getAttribute('alt')||'؟').trim().charAt(0);var sp=document.createElement('span');sp.className='dx-ph-fallback';sp.textContent=n;var r=img.getBoundingClientRect();if(r.width)sp.style.width=r.width+'px';if(r.height)sp.style.height=r.height+'px';img.replaceWith(sp);}catch(e){}};
var app=document.getElementById('app'); if(!app)return;
var S=window.__SHEIKHS_DATA__||[], MAP=window.__SEC_SHEIKH__||{}, SEC=(window.__SECTIONS__&&window.__SECTIONS__.sections)||[];
var PHOTO='/brand/shuyukh-v1/scholars/';
var PHOTO_IDS=new Set(window.__SCHOLAR_PHOTOS__||[]);
var cats=[
{id:'aqeedah',name:'العقيدة',en:'AQEEDAH',desc:'أصول الاعتقاد والتوحيد وبناء اليقين',cover:['ibnbaz','fawzan','badr_abdulrazzaq','ahmad_sayyed'],glyph:'◈'},
{id:'fiqh',name:'الفقه',en:'FIQH',desc:'فقه العبادات والمعاملات وأصول الفقه',cover:['uthaymeen','kamali','ali_gomaa','deddo'],glyph:'⚖'},
{id:'hadith',name:'الحديث وعلومه',en:'HADITH',desc:'السنة النبوية وشروح الحديث ومصطلحه',cover:['huwaini','adwy','jibrin','hassan'],glyph:'▤'},
{id:'tafsir',name:'التفسير وعلوم القرآن',en:'TAFSIR',desc:'التفسير والتدبر وعلوم القرآن الكريم',cover:['sharawi','abdelkafy','samir','nabuls'],glyph:'۞'},
{id:'tazkiya',name:'التزكية والرقائق',en:'TAZKIYAH',desc:'أعمال القلوب والسلوك والتربية الإيمانية',cover:['shouman','yaqoub','habib_omar','bin_mesfr'],glyph:'✧'},
{id:'lugha',name:'اللغة العربية',en:'ARABIC',desc:'النحو والبلاغة واللغة وأدبها',cover:['deddo','samarrai','shams_alddin','yousri'],glyph:'أ'},
{id:'fatwa',name:'الفتاوى',en:'FATWA',desc:'الأسئلة الشرعية وأجوبة أهل العلم',cover:['ibnbaz','uthaymeen','ali_gomaa','karima'],glyph:'؟'},
{id:'qiraat',name:'القراءات والتلاوات',en:'QIRAAT',desc:'القراء والتلاوات والروايات القرآنية',cover:['sudais','afasy','muaiqly','saad_ghamdi'],glyph:'♫'},
{id:'usra',name:'الأسرة والمجتمع',en:'FAMILY',desc:'الأسرة والتربية والعلاقات الاجتماعية',cover:['saydah','hosny','jasem','hulaibi'],glyph:'⌂'},
{id:'sira',name:'السيرة والتاريخ',en:'SEERAH',desc:'السيرة النبوية والتاريخ والدعوة',cover:['huwaini','hassan','kishk','sergany'],glyph:'✥'}
,{id:'ifriqiya',name:'علماء إفريقيا',en:'AFRICAN SCHOLARS',desc:'تراجم علماء غرب إفريقيا والسودان الغربي والمغرب الإسلامي',cover:['ibnabdis','kharshi'],glyph:'◇'}
,{id:'asia',name:'علماء آسيا والهند',en:'ASIAN SCHOLARS',desc:'تراجم علماء شبه القارة الهندية وآسيا الوسطى وخراسان',cover:[],glyph:'⌖'}
,{id:'andalus',name:'الأندلس والمغرب',en:'ANDALUS & MAGHREB',desc:'تراجم أعلام الأندلس والمغرب الأقصى',cover:['iyad'],glyph:'✥'}
,{id:'alimat',name:'العالمات',en:'WOMEN SCHOLARS',desc:'تراجم العالمات والمحدثات والفقيهات عبر العصور',cover:['fihriyya'],glyph:'✧'}

];
var featured=['ibnbaz','sharawi','fawzan','uthaymeen','abdelkafy','shouman','saydah','sudais','afasy','ali_gomaa','muaiqly','deddo'];
var spotlight=[
{sid:'samir',title:'عقيدتنا',pid:'PLSUcSqxe9RhyDlHYURbQ8gdwaqKLHSHip',tag:'مسار علمي'},
{sid:'huwaini',title:'مدرسة الحياة',pid:'PLDEC3C061AEEDAFBE',tag:'علوم الحديث'},
{sid:'shouman',title:'سلاسل تربوية',pid:'',tag:'تزكية ورقائق'},
{sid:'sharawi',title:'خواطر قرآنية',pid:'',tag:'تفسير وتدبر'}
];
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function ar(n){return new Intl.NumberFormat('ar-EG').format(Number(n)||0);}
function scholar(id){return S.find(function(x){return x.id===id;});}
function img(id,cls,alt){
 var sh=scholar(id),label=alt||(sh&&sh.name)||'عالم';
 if(!PHOTO_IDS.has(id))return '<span class="dx-photo-fallback" role="img" aria-label="لا تتوفر صورة فوتوغرافية موثقة لـ '+esc(label)+'"><svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><circle cx="32" cy="32" r="26"/><path d="M32 13 38 25 51 27 41.5 36.5 44 50 32 43.5 20 50 22.5 36.5 13 27 26 25Z"/></svg></span>';
 return '<img class="'+(cls||'')+'" src="'+PHOTO+encodeURIComponent(id)+'.jpg" alt="'+esc(label)+'" loading="lazy" decoding="async" onerror="window.dxPh&&window.dxPh(this)">';
}
function sectionCount(id){return Object.keys(MAP).filter(function(k){return (MAP[k]||[]).includes(id);}).length;}
function sectionIcon(id){
 var d={
 aqeedah:'<circle cx="12" cy="12" r="8.5"/><path d="m12 5 2.1 4.8L19 12l-4.9 2.2L12 19l-2.1-4.8L5 12l4.9-2.2L12 5Z"/>',
 fiqh:'<path d="M12 4v15M6 7h12M7 7l-4 7h8L7 7Zm10 0-4 7h8l-4-7ZM8 20h8"/>',
 hadith:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5v-12Z"/><path d="M4 6h13M8 8.5h8M8 12h8M8 15.5h6"/>',
 tafsir:'<path d="M3.5 5.5c3.2-1.4 5.9-1.2 8.5.6v14c-2.6-1.8-5.3-2-8.5-.6v-14Zm17 0c-3.2-1.4-5.9-1.2-8.5.6v14c2.6-1.8 5.3-2 8.5-.6v-14Z"/>',
 tazkiya:'<path d="M20.5 8.8c0 5-8.5 10.2-8.5 10.2S3.5 13.8 3.5 8.8A4.4 4.4 0 0 1 12 6.5a4.4 4.4 0 0 1 8.5 2.3Z"/>',
 lugha:'<path d="M4 6h16M7 3v3m10-3v3M6 10h12M8 14h8M10 18h4"/>',
 fatwa:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9a2.5 2.5 0 0 1-2.5 2.5H10l-5.5 4v-4.7A2.5 2.5 0 0 1 4 14V5.5Z"/><path d="M9.5 8.5a2.5 2.5 0 1 1 4.5 1.5c-1.1 1.2-2 1.4-2 3m0 2.5v.1"/>',
 qiraat:'<path d="M3 12h2l2-5 4 10 3-8 2 3h5"/>',
 usra:'<path d="m3 11 9-7 9 7M5.5 9.5V20h13V9.5M9 20v-6h6v6"/>',
 sira:'<path d="M5 20V5.5A2.5 2.5 0 0 1 7.5 3H20v17H7.5A2.5 2.5 0 0 1 5 17.5"/><path d="M9 7h7M9 11h7M9 15h5"/>',
 ifriqiya:'<circle cx="12" cy="12" r="9"/><path d="M3.5 12h17M12 3c3 3.1 3 14.9 0 18M12 3c-3 3.1-3 14.9 0 18"/>',
 asia:'<circle cx="12" cy="12" r="9"/><path d="M3.5 12h17M12 3c3 3.1 3 14.9 0 18M12 3c-3 3.1-3 14.9 0 18"/>',
 andalus:'<path d="M4 20V9a8 8 0 0 1 16 0v11M8 20v-8a4 4 0 0 1 8 0v8M2 20h20"/>',
 alimat:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5v-12Z"/><path d="m12 7 .9 2.2 2.4.2-1.8 1.5.6 2.3-2.1-1.2-2.1 1.2.6-2.3-1.8-1.5 2.4-.2L12 7Z"/>'
 };
 return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+(d[id]||d.hadith)+'</svg>';
}
function portraitCard(id){var sh=scholar(id);if(!sh)return '';return '<a class="dx-scholar" href="#/sheikh/'+encodeURIComponent(id)+'"><div class="dx-scholar-photo dx-photo">'+img(id,'','صورة '+sh.name)+'<span class="dx-photo-shade"></span><span class="dx-open">↗</span></div><div class="dx-scholar-info"><b>'+esc(sh.name)+'</b><small>'+esc(sh.tag||'ملف علمي')+'</small><span class="dx-scholar-meta">'+(sh.ch?'قناة مرتبطة':'ترجمة علمية')+'</span></div></a>';}
function sectionCard(c,i){
 var ids=Object.keys(MAP).filter(function(id){return (MAP[id]||[]).includes(c.id)&&PHOTO_IDS.has(id)&&!!scholar(id);}).slice(0,4);
 var lead=ids[0]||'';
 var collage=ids.slice(0,4).map(function(id,j){return '<span class="dx-collage-img dx-photo">'+img(id,'','عالم في قسم '+c.name)+'</span>';}).join('');
 var n=sectionCount(c.id);
 return '<a class="dx-category" href="/section/'+c.id+'/" style="--dx-index:'+i+'"><div class="dx-category-visual"><div class="dx-category-collage">'+collage+'</div><span class="dx-category-glyph">' +sectionIcon(c.id)+'</span><span class="dx-category-count">'+ar(n)+' ملفًا</span><span class="dx-category-number">'+String(i+1).padStart(2,'0')+'</span></div><div class="dx-category-copy"><span class="dx-category-en">'+c.en+'</span><h3>'+c.name+'</h3><p>'+c.desc+'</p><span class="dx-category-link">اكتشف القسم <b>←</b></span></div></a>';
}
function playlistCards(){
 var out=[];
 S.forEach(function(sh){
  if(out.length>=6)return;
  Object.keys(sh.groups||{}).forEach(function(g){
   (sh.groups[g]||[]).forEach(function(p){
    if(out.length>=6||!p||!p[0]||!p[1])return;
    out.push({name:sh.name,title:p[0],pid:p[1],id:sh.id,group:g});
   });
  });
 });
 return out.map(function(p,i){
  var s=scholar(p.id);
  return '<a class="dx-series" href="https://www.youtube.com/playlist?list='+encodeURIComponent(p.pid)+'" target="_blank" rel="noopener noreferrer"><span class="dx-series-index">'+String(i+1).padStart(2,'0')+'</span><span class="dx-series-portrait dx-photo">'+img(p.id,'','صورة '+p.name)+'</span><span class="dx-series-copy"><small>'+esc(p.group)+' · '+esc(p.name)+'</small><b>'+esc(p.title)+'</b><em>فتح السلسلة ↗</em></span><span class="dx-series-play">▶</span></a>';
 }).join('');
}
function render(){
 if(location.hash&&location.hash!=='#'&&location.hash!=='#/')return;
 var series=S.reduce(function(n,x){return n+Object.keys(x.groups||{}).reduce(function(m,k){return m+(x.groups[k]||[]).length;},0);},0);
 var official=window.__SITE_COUNTS__||{};
 var metric=function(key,fallback){var value=Number(official[key]);return Number.isFinite(value)&&value>=0?value:fallback;};
 var metrics={
  scholars:metric('sheikhs',S.length),
  series:metric('series',series),
  episodes:metric('episodes',0),
  sections:metric('sections',cats.length)
 };
 var people=featured.map(portraitCard).join('');
 var cards=cats.map(sectionCard).join('');
 var seriesHtml=playlistCards();
 var lead=scholar('ibnbaz'),second=scholar('huwaini'),third=scholar('sharawi');
 app.innerHTML=
 '<div class="dx-home" data-digital-home="2">'+
 '<section class="dx-hero">'+
  '<div class="dx-hero-bg"></div><div class="dx-hero-grid">'+
   '<div class="dx-hero-content"><span class="dx-eyebrow"><i></i> موسوعة معرفية رقمية</span><h1>العلم أقرب.<br><em>والطريق أوضح.</em></h1><p>اكتشف العلماء، وتتبّع السلاسل والدروس، وانتقل بين علوم الشريعة في مكتبة واحدة صُممت لتكون حيّة وسهلة الاستكشاف.</p>'+
    '<form class="dx-search" id="dxSearch"><span>⌕</span><input id="dxQuery" type="search" placeholder="ابحث عن شيخ، درس، سلسلة أو علم…" aria-label="ابحث في الموسوعة"><button type="submit">اكتشف <b>←</b></button></form>'+
    '<div class="dx-hero-actions"><a class="dx-btn-gold" href="#/sheikhs">استكشف الشيوخ <b>←</b></a><a class="dx-btn-glass" href="/sections/">دليل العلوم</a></div>'+
    '<div class="dx-live"><span class="dx-live-dot"></span><span>مكتبة مفتوحة للاستكشاف</span><i></i><span>محتوى مرتبط بمصادره الأصلية</span></div>'+
   '</div>'+
   '<div class="dx-hero-art"><div class="dx-art-panel"><div class="dx-art-panel-head"><span>أعلام من الموسوعة</span><b>ملفات علمية موثقة</b></div><div class="dx-art-gallery"><div class="dx-gallery-main dx-photo">'+img('ibnbaz','','الشيخ عبدالعزيز بن باز')+'</div><div class="dx-gallery-side"><div class="dx-photo">'+img('uthaymeen','','الشيخ محمد بن صالح العثيمين')+'</div><div class="dx-photo">'+img('fawzan','','الشيخ صالح الفوزان')+'</div><div class="dx-photo">'+img('sharawi','','الشيخ محمد متولي الشعراوي')+'</div></div></div><div class="dx-art-panel-foot"><span><b>'+ar(S.length)+'</b> ملف عالم وداعية</span><span>تراجم · سلاسل · دروس</span></div></div></div></div>'+
   '<div class="dx-hero-bottom"><span>منصة للمعرفة والبحث</span><span>01 / 04</span></div>'+
 '</section>'+
 '<section class="dx-stats"><div class="dx-stat-intro"><span>الموسوعة بالأرقام</span><b>مساحة علمية تتسع للاكتشاف</b></div>'+
  '<div class="dx-stat"><b data-dx-count="'+metrics.scholars+'" data-dx-metric="scholars">'+ar(metrics.scholars)+'</b><span>عالم وداعية</span></div><div class="dx-stat"><b data-dx-count="'+metrics.series+'" data-dx-metric="series">'+ar(metrics.series)+'</b><span>سلسلة متاحة</span></div><div class="dx-stat"><b data-dx-count="'+metrics.episodes+'" data-dx-metric="episodes">'+ar(metrics.episodes)+'</b><span>حلقة متاحة</span></div><div class="dx-stat"><b data-dx-count="'+metrics.sections+'" data-dx-metric="sections">'+ar(metrics.sections)+'</b><span>قسمًا علميًا</span></div>'+
 '</section>'+
 (function(){var L=official.log;if(!L)return '';return '<p class="numlog numlog-mini"><b>سجل تحديث '+L.date+':</b> العدّاد كان '+ar(L.old)+' حلقة وبقى '+ar(L.now)+' — الفرق '+ar(L.diff)+' كله تكرار بنفس معرّف الفيديو، ورجّعنا '+ar(L.restored)+' حلقة كانت ناقصة. <a href="/methodology/#numlog">التفصيل ←</a></p>';})()+
 '<section class="dx-section dx-sections"><div class="dx-section-head"><div><span class="dx-overline">EXPLORE THE KNOWLEDGE</span><h2>تصفّح <em>العلوم</em></h2><p>كل علم بوابة، وكل بوابة تقودك إلى أعلامه وسلاسله.</p></div><a href="/sections/" class="dx-text-link">كل الأقسام <b>←</b></a></div><div class="dx-category-grid">'+cards+'</div></section>'+
 '<section class="dx-feature-band"><div class="dx-feature-head"><div><span class="dx-overline">PEOPLE OF KNOWLEDGE</span><h2>وجوه <em>من الموسوعة</em></h2><p>ملفات العلماء والدعاة وصورهم وموضوعاتهم.</p></div><a class="dx-text-link" href="#/sheikhs">استكشف الفهرس ←</a></div><div class="dx-people-rail">'+people+'</div></section>'+
 '<section class="dx-section dx-library"><div class="dx-section-head"><div><span class="dx-overline">LISTEN & LEARN</span><h2>سلاسل تستحق <em>البداية</em></h2><p>انتقل مباشرة إلى قوائم التشغيل من مصادرها الأصلية.</p></div><a href="#/series" class="dx-text-link">مكتبة السلاسل ←</a></div><div class="dx-series-grid">'+seriesHtml+'</div></section>'+
 '<section class="dx-journey"><div class="dx-journey-copy"><span class="dx-overline">YOUR LEARNING JOURNEY</span><h2>ابدأ من حيث أنت.<br><em>وتقدّم بخطوات واضحة.</em></h2><p>اكتشف مسارات التعلم، ونظّم قراءتك، واجمع فوائدك العلمية في مساحة واحدة.</p><div class="dx-journey-links"><a href="/tools/study-plan/">خطتي العلمية <b>↗</b></a><a href="/tools/notes/">دفتر الفوائد <b>↗</b></a><a href="#/texts">المتون العلمية <b>←</b></a></div></div><div class="dx-journey-visual"><div class="dx-journey-ring"></div><div class="dx-journey-core">اقرأ<br><b>·</b><br>تعلّم</div><span class="dx-journey-node n1">01 · اكتشف</span><span class="dx-journey-node n2">02 · استمع</span><span class="dx-journey-node n3">03 · دوّن</span><span class="dx-journey-node n4">04 · راجع</span></div></section>'+
 '<section class="dx-footer-cta"><span class="dx-overline">A LIVING KNOWLEDGE LIBRARY</span><h2>رحلتك العلمية تبدأ <em>من هنا.</em></h2><a href="#/sheikhs">ادخل إلى فهرس الشيوخ <b>←</b></a></section>'+
 '</div>';
 var form=document.getElementById('dxSearch');
 if(form)form.addEventListener('submit',function(e){e.preventDefault();var val=(document.getElementById('dxQuery').value||'').trim();if(!val)return;var q=document.getElementById('q');if(q){q.value=val;q.dispatchEvent(new Event('input',{bubbles:true}));}else location.hash='#/sheikhs';});
 animateCounts();
}
function animateCounts(){
 /* الأرقام بتظهر نهائية من أول لحظة. مفيش عدّاد يبدأ من صفر:
    لو الصفحة اتلقطت في لقطة أو المتصفح وقف requestAnimationFrame، الرقم يفضل صح. */
 var els=app.querySelectorAll('[data-dx-count]');
 [].forEach.call(els,function(el){
  var target=Number(el.getAttribute('data-dx-count'))||0;
  el.textContent=ar(target);
 });
}
var queued=false;
function schedule(){if(queued)return;queued=true;setTimeout(function(){queued=false;if((!location.hash||location.hash==='#'||location.hash==='#/')&&!app.querySelector('[data-digital-home]'))render();},60);}
var observer=new MutationObserver(schedule);observer.observe(app,{childList:true});
window.addEventListener('hashchange',function(){if(!location.hash||location.hash==='#/'||location.hash==='#')schedule();});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',schedule);else schedule();
setTimeout(schedule,200);
})();
