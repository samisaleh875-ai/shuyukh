/* أدوات النسخة التجريبية — تخزين محلي فقط */
(function(){
'use strict';
var kind=document.body&&document.body.getAttribute('data-prototype-tool');
if(!kind)return;
function read(key,fallback){try{var v=JSON.parse(localStorage.getItem(key)||'null');return v==null?fallback:v;}catch(e){return fallback;}}
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch(e){alert('تعذر الحفظ في هذا المتصفح.');}}
function el(id){return document.getElementById(id);}
function ar(n){return new Intl.NumberFormat('ar-EG').format(n);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
if(kind==='study-plan'){
 var KEY='shuyukh.study-plan.v1';
 var defaults=[
  {id:'d1',title:'تحديد موضوع علمي أبدأ به ومصدر دراسته',category:'عام',done:false},
  {id:'d2',title:'مراجعة باب مختار في العقيدة',category:'العقيدة',done:false},
  {id:'d3',title:'قراءة درس في فقه العبادات',category:'الفقه',done:false},
  {id:'d4',title:'قراءة حديث مع شرح معتمد',category:'الحديث',done:false},
  {id:'d5',title:'تدبر مقطع قرآني والرجوع إلى تفسير موثوق',category:'التفسير',done:false},
  {id:'d6',title:'مراجعة قاعدة لغوية أو نحوية',category:'اللغة',done:false},
  {id:'d7',title:'قراءة فصل من السيرة النبوية',category:'السيرة',done:false}
 ];
 var tasks=read(KEY,null);if(!Array.isArray(tasks)){tasks=defaults.slice();write(KEY,tasks);}
 function render(){
  var done=tasks.filter(function(t){return t.done;}).length, pct=tasks.length?Math.round(done/tasks.length*100):0;
  el('planProgressText').textContent=ar(done)+' من '+ar(tasks.length)+' مهام مكتملة';
  el('planProgressPct').textContent=ar(pct)+'٪';el('planProgressBar').style.width=pct+'%';
  el('planTaskList').innerHTML=tasks.length?tasks.map(function(t){
   return '<article class="px-task-row'+(t.done?' is-done':'')+'"><label><input type="checkbox" data-task="'+esc(t.id)+'" '+(t.done?'checked':'')+'><span><b>'+esc(t.title)+'</b><small>'+esc(t.category||'عام')+'</small></span></label><button type="button" class="px-delete" data-delete="'+esc(t.id)+'" aria-label="حذف المهمة">×</button></article>';
  }).join(''):'<p class="px-note">لا توجد مهام في القائمة. أضف أول مهمة من النموذج أعلاه.</p>';
 }
 el('planAddBtn').addEventListener('click',function(){
  var title=el('planTaskInput').value.trim();if(!title){el('planTaskInput').focus();return;}
  tasks.push({id:'u'+Date.now(),title:title,category:el('planCategory').value,done:false});write(KEY,tasks);el('planTaskInput').value='';render();
 });
 el('planTaskInput').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();el('planAddBtn').click();}});
 el('planTaskList').addEventListener('change',function(e){
  var id=e.target.getAttribute('data-task');if(!id)return;
  tasks=tasks.map(function(t){return t.id===id?Object.assign({},t,{done:e.target.checked}):t;});write(KEY,tasks);render();
 });
 el('planTaskList').addEventListener('click',function(e){
  var b=e.target.closest('[data-delete]');if(!b)return;
  tasks=tasks.filter(function(t){return t.id!==b.getAttribute('data-delete');});write(KEY,tasks);render();
 });
 el('planResetBtn').addEventListener('click',function(){if(!confirm('إعادة القائمة الافتراضية؟ سيتم استبدال المهام الحالية.'))return;tasks=defaults.map(function(t){return Object.assign({},t);});write(KEY,tasks);render();});
 render();
}
if(kind==='notes'){
 var KEY2='shuyukh.benefits.v1', notes=read(KEY2,[]);if(!Array.isArray(notes))notes=[];
 function render(){
  var q=(el('benefitSearch').value||'').trim().toLowerCase();
  var filtered=notes.filter(function(n){return !q||[n.title,n.body,n.source].join(' ').toLowerCase().indexOf(q)>=0;});
  el('benefitCount').textContent=ar(notes.length)+' فائدة محفوظة';
  el('benefitList').innerHTML=filtered.length?filtered.slice().reverse().map(function(n){
   var src=n.source?'<a href="'+esc(n.source)+'" target="_blank" rel="noopener noreferrer">فتح المصدر ↗</a>':'<span>لم يضف مصدر</span>';
   return '<article class="px-benefit-card"><div class="px-benefit-head"><b>'+esc(n.title)+'</b><time>'+esc(n.date)+'</time></div><p>'+esc(n.body).replace(/\n/g,'<br>')+'</p><div class="px-benefit-foot">'+src+'<button type="button" class="px-delete" data-remove="'+esc(n.id)+'">حذف</button></div></article>';
  }).join(''):'<p class="px-note">لا توجد نتائج. اكتب أول فائدة أو غيّر كلمة البحث.</p>';
 }
 el('benefitForm').addEventListener('submit',function(e){
  e.preventDefault();
  var title=el('benefitTitle').value.trim(),body=el('benefitBody').value.trim(),source=el('benefitSource').value.trim();
  if(!title||!body)return;
  if(source){try{var u=new URL(source);if(!/^https?:$/.test(u.protocol))throw new Error('protocol');}catch(e){alert('رابط المصدر غير صحيح.');return;}}
  notes.push({id:'n'+Date.now(),title:title,body:body,source:source,date:new Date().toLocaleDateString('ar-EG')});
  write(KEY2,notes);el('benefitForm').reset();render();
 });
 el('benefitSearch').addEventListener('input',render);
 el('benefitList').addEventListener('click',function(e){
  var b=e.target.closest('[data-remove]');if(!b)return;
  notes=notes.filter(function(n){return n.id!==b.getAttribute('data-remove');});write(KEY2,notes);render();
 });
 el('benefitExport').addEventListener('click',function(){
  var blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),notes:notes},null,2)],{type:'application/json'});
  var url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='shuyukh-benefits.json';a.click();setTimeout(function(){URL.revokeObjectURL(url);},1000);
 });
 render();
}
})();
