'use strict';
const Book7Practice=(()=>{
 const $=s=>document.querySelector(s),escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const key='physics-practice-book7-v1',data=Book7Content,checks=Book7Checks;
 let state={schema:1,current:1,records:{}},active=false;
 try{const value=JSON.parse(localStorage.getItem(key)||'null');if(value?.schema===1&&value.records&&typeof value.records==='object'&&!Array.isArray(value.records)){state=value;state.current=data.exercises.some(x=>x.number===value.current)?value.current:1;}}catch{}
 const exercise=()=>data.exercises.find(x=>x.number===state.current);
 function record(){let r=state.records[state.current];if(!r||typeof r!=='object'||Array.isArray(r))r=state.records[state.current]={};if(!r.answers||typeof r.answers!=='object'||Array.isArray(r.answers))r.answers={};r.notes=typeof r.notes==='string'?r.notes.slice(0,12000):'';return r;}
 function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{$('#saved').textContent='השמירה אינה זמינה. השאירו את הדף פתוח.';}}
 const finished=number=>!!state.records[number]?.finished&&checks.complete(number,state.records[number]);
 function hash(number){try{history.replaceState(null,'','#book7-q'+number);}catch{}}
 function status(kind,text){const box=$('#book7-result');box.hidden=!text;box.className='message '+(kind||'');box.textContent=text;}
 function progress(){
  $('#book7-total').textContent=`${data.exercises.filter(x=>!x.pending&&finished(x.number)).length} מתוך 13 שאלות הושלמו`;
  $('#book7-exercise').innerHTML=data.exercises.map(x=>`<option value="${x.number}" ${x.number===state.current?'selected':''}>${x.number}. ${escape(x.title)}${x.pending?' (איור חסר)':finished(x.number)?' ✓':''}</option>`).join('');
  $('#book7-dots').innerHTML=data.exercises.map(x=>`<button data-book7-question="${x.number}" class="${finished(x.number)?'done':''}" aria-current="${x.number===state.current}" aria-label="שאלה ${x.number}: ${escape(x.title)}${x.pending?', איור חסר':finished(x.number)?', הושלמה':''}">${x.number}${x.pending?' · איור חסר':finished(x.number)?' ✓':''}</button>`).join('');
  $('#book7-finished').hidden=!finished(state.current);
 }
 function render(){
  const x=exercise(),r=record();progress();
  $('#book7-title').textContent=`שאלה ${x.number}: ${x.title}`;
  $('#book7-question').innerHTML=x.question;$('#book7-assumption').hidden=!x.note;$('#book7-assumption').textContent=x.note;
  $('#book7-pending').hidden=!x.pending;$('#book7-practice').hidden=x.pending;$('#book7-reset').hidden=x.pending;
  $('#book7-notes').value=r.notes;$('#book7-solution-body').innerHTML=x.solution;
  $('#book7-solution').open=false;$('#book7-review').hidden=x.pending||!r.seenSolution;$('#book7-reviewed').checked=!!r.reviewed;
  $('#book7-checks').innerHTML=(checks.questions[x.number]||[]).map(q=>`<div class="book7-check-row"><label for="book7-${q.id}">${escape(q.prompt)}</label><select id="book7-${q.id}" data-book7-check="${q.id}" aria-describedby="book7-feedback-${q.id}"><option value="">בחרו תשובה</option>${q.options.map((v,i)=>`<option value="${i}" ${String(r.answers[q.id])===String(i)?'selected':''}>${escape(v)}</option>`).join('')}</select><p id="book7-feedback-${q.id}" class="book7-check-feedback" hidden></p></div>`).join('');
  $('#book7-back').disabled=x.number===1;$('#book7-next').disabled=x.number===14;
  status('', '');if(r.checked&&!x.pending)results(false);
 }
 function results(focus){
  const r=record(),x=exercise(),vs=checks.validate(x.number,r.answers);
  for(const result of vs){const q=checks.questions[x.number].find(q=>q.id===result.id),el=$('#book7-'+q.id),feedback=$('#book7-feedback-'+q.id);el.setAttribute('aria-invalid',String(!result.correct));feedback.hidden=false;feedback.className='book7-check-feedback '+(result.correct?'ok':'');feedback.textContent=result.correct?'✓ נכון. '+q.reason:result.missing?'בחרו תשובה כדי לבדוק.':'✗ לא נכון. '+q.hint;}
  const wrong=vs.find(x=>!x.correct);
  if(wrong){status('no','✗ השלימו או תקנו את הבחירות המסומנות.');if(focus)$('#book7-'+wrong.id).focus();return false;}
  status('ok','✓ נכון. השלמתם את בדיקת ההבנה. השוו גם את התשובה והתרשים שלכם לפתרון.');return true;
 }
 function invalidate(){const r=record();r.finished=false;r.reviewed=false;r.checked=false;$('#book7-reviewed').checked=false;status('','');progress();}
 function load(number,focus=true){if(!data.exercises.some(x=>x.number===Number(number)))return;state.current=Number(number);render();save();if(active)hash(state.current);if(focus)$('#book7-title').focus();}
 function show(){
  active=true;$('#paper').hidden=true;$('#standard-setup').hidden=true;$('#book7').hidden=false;
  for(const button of document.querySelectorAll('#topics button'))button.setAttribute('aria-pressed',String(button.dataset.bookChapter==='7'));
  const match=location.hash.match(/^#book7-q(\d+)$/);load(match?Number(match[1]):state.current,false);hash(state.current);
 }
 function hide(){const wasActive=active;active=false;$('#book7').hidden=true;$('#paper').hidden=false;$('#standard-setup').hidden=false;if(wasActive&&location.hash.startsWith('#book7')){try{history.replaceState(null,'',location.pathname+location.search);}catch{}}}
 function mount(){
  $('#book7-start').onclick=()=>$('#book7-title').focus();
  $('#book7-summary-body').innerHTML=data.summary;$('#book7-example-body').innerHTML=data.example+'<h4>פתרון קצר</h4>'+data.exampleSolution;
  $('#book7-exercise').onchange=ev=>load(ev.target.value);
  $('#book7-dots').onclick=ev=>{const b=ev.target.closest('[data-book7-question]');if(b)load(b.dataset.book7Question);};
  $('#book7-back').onclick=()=>load(state.current-1);$('#book7-next').onclick=()=>load(state.current+1);
  $('#book7-notes').oninput=ev=>{record().notes=ev.target.value;invalidate();save();};
  $('#book7-checks').onchange=ev=>{const id=ev.target.dataset.book7Check;if(!id)return;const r=record();r.answers[id]=ev.target.value;invalidate();for(const el of $('#book7-checks').querySelectorAll('select'))el.removeAttribute('aria-invalid');for(const el of $('#book7-checks').querySelectorAll('.book7-check-feedback'))el.hidden=true;save();};
  $('#book7-check').onclick=()=>{record().checked=true;results(true);save();};
  $('#book7-solution').ontoggle=()=>{if(!$('#book7-solution').open||exercise().pending)return;record().seenSolution=true;$('#book7-review').hidden=false;save();};
  $('#book7-reviewed').onchange=ev=>{record().reviewed=ev.target.checked;record().finished=false;progress();save();};
  $('#book7-finish').onclick=()=>{const r=record();r.checked=true;if(!results(true)){save();return;}if(!r.seenSolution||!r.reviewed){status('','פתחו את הפתרון, השוו לתשובה ולתרשים שלכם וסמנו את תיבת ההשוואה.');save();return;}r.finished=checks.complete(state.current,r);progress();save();status('ok','✓ השאלה הושלמה. אפשר להמשיך לשאלה הבאה.');};
  $('#book7-reset').onclick=()=>{state.records[state.current]={};render();save();};
  window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#book7'))show();});
 }
 return {mount,show,hide,wantsOpen:()=>location.hash.startsWith('#book7')};
})();
