// Teacher recommendation: class demo vs. independent work, per source question.
const Book7Plan={
 1:{k:'class',t:'הדגמה בכיתה',w:'יישור קו: שמות, סימנים, מי מפעיל וכיוון. משלימים יחד את הטבלה בגרירה, וכל השאר נשען עליה.'},
 2:{k:'self',t:'עבודה עצמית',w:'תרגול ישיר של הטבלה. מתאים לבדיקה עצמית מיד אחרי שאלה 1.'},
 3:{k:'self',t:'עבודה עצמית',w:'שאלת בחירה קצרה על משיכת כדור הארץ בלי מגע. אפשר גם כשאלת פתיחה מהירה.'},
 4:{k:'self',t:'עבודה עצמית',w:'מזהים מתי יש מגע ומתי אין. מתרגל את מה שהודגם בשאלה 9.'},
 5:{k:'class',t:'הדגמה בכיתה (חלקית)',w:'מדגימים את מצבים 2, 3 ו־5: אותה משקולת עם חץ מעלה וחץ מטה, וחיכוך על הארגז. את שאר המצבים פותרים לבד.'},
 6:{k:'class',t:'הדגמה בכיתה',w:'מקשרים כל אינטראקציה לכוח אחד: כדור הארץ, החוט והלוח. זה הצעד שממנו בונים תרשים כוחות.'},
 7:{k:'self',t:'עבודה עצמית',w:'קריאת תרשים מוכן ומשמעות האותיות. בדיקה עצמית טובה אחרי שאלה 6.'},
 8:{k:'self',t:'עבודה עצמית',w:'שרטוט עצמאי של שלושה תרשימי כוחות פשוטים. כאן התלמידים מתרגלים את ההרגל.'},
 9:{k:'class',t:'הדגמה בכיתה',w:'הכוח הנורמלי בניצב למשטח, גם בשיפוע וגם מתחת למסילה. זו הטעות הנפוצה ביותר בשרטוט, ולכן מדגימים.'},
 11:{k:'class',t:'הדגמה בכיתה',w:'מבחינים בין שני כוחות על אותו גוף לבין זוג פעולה ותגובה. דיון קצר בכיתה מונע בלבול בהמשך.'},
 12:{k:'self',t:'עבודה עצמית (אתגר)',w:'תרשים כוחות במדרון עם חבל. לתלמידים שסיימו או כשיעורי בית.'},
 13:{k:'self',t:'עבודה עצמית',w:'תרשים אחד למצבים שונים. מחזק את ההבנה שהתרשים הוא הפשטה.'},
 14:{k:'self',t:'עבודה עצמית (הרחבה)',w:'שאלה פתוחה לכתיבה או לשיעורי בית.'}
};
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
  $('#book7-exercise').innerHTML=data.exercises.map(x=>`<option value="${x.number}" ${x.number===state.current?'selected':''}>${x.number}. ${escape(x.title)}${Book7Plan[x.number]?' · '+(Book7Plan[x.number].k==='class'?'בכיתה':'עצמי'):''}${x.pending?' (איור חסר)':finished(x.number)?' ✓':''}</option>`).join('');
  $('#book7-dots').innerHTML=data.exercises.map(x=>`<button data-book7-question="${x.number}" class="${finished(x.number)?'done':''} ${Book7Plan[x.number]?'plan-'+Book7Plan[x.number].k:''}" aria-current="${x.number===state.current}" aria-label="שאלה ${x.number}: ${escape(x.title)}${Book7Plan[x.number]?', המלצה: '+Book7Plan[x.number].t:''}${x.pending?', איור חסר':finished(x.number)?', הושלמה':''}">${x.number}${x.pending?' · איור חסר':finished(x.number)?' ✓':''}</button>`).join('');
  $('#book7-finished').hidden=!finished(state.current);
 }
 function render(){
  const x=exercise(),r=record();progress();
  $('#book7-title').textContent=`שאלה ${x.number}: ${x.title}`;
  {const pl=Book7Plan[x.number],el=$('#book7-plan');el.hidden=!pl;if(pl){el.className='book7-plan plan-'+pl.k;el.innerHTML=`<strong>המלצה למורה: ${escape(pl.t)}.</strong> ${escape(pl.w)}`;}}
  $('#book7-question').innerHTML=x.question;$('#book7-assumption').hidden=!x.note;$('#book7-assumption').textContent=x.note;
  $('#book7-pending').hidden=!x.pending;$('#book7-practice').hidden=x.pending;$('#book7-reset').hidden=x.pending;
  $('#book7-solution-body').innerHTML=x.solution;
  $('#book7-solution').open=false;$('#book7-review').hidden=x.pending||!r.seenSolution;$('#book7-reviewed').checked=!!r.reviewed;
  $('#book7-checks').innerHTML=(checks.questions[x.number]||[]).map(q=>`<div class="book7-check-row"><label for="book7-${q.id}">${escape(q.prompt)}</label><select id="book7-${q.id}" data-book7-check="${q.id}" aria-describedby="book7-feedback-${q.id}"><option value="">בחרו תשובה</option>${q.options.map((v,i)=>`<option value="${i}" ${String(r.answers[q.id])===String(i)?'selected':''}>${escape(v)}</option>`).join('')}</select><p id="book7-feedback-${q.id}" class="book7-check-feedback" hidden></p></div>`).join('');
  const fill=!!checks.table&&x.number===1;$('#book7-fill').hidden=!fill;
  if(fill){$('#book7-question .book7-table-wrap')?.remove();selected=null;renderFill();}
  $('#book7-back').disabled=x.number===1;$('#book7-next').disabled=x.number===14;
  status('', '');if(r.checked&&!x.pending)results(false);
 }
 /* Question 1: drag cards from the bank into blank table cells. Click, tap and keyboard work too. */
 const T=checks.table,cols=T?.columns||[];let selected=null,drag=null,suppress=false;
 const fmt=t=>escape(t).replace(/\b[A-Za-z_]+\b/g,'<bdi dir="ltr">$&</bdi>');
 const cardText=id=>T.cards.find(c=>c.id===id)?.text;
 function placed(){const r=record();if(!r.table||typeof r.table!=='object'||Array.isArray(r.table))r.table={};for(const [b,c] of Object.entries(r.table))if(!T.blanks.some(x=>x.id===b)||!cardText(c))delete r.table[b];return r.table;}
 const hints=['זהו את הכוח לפי הסימן שלו ולפי מי שמפעיל אותו.','לכל כוח אות משלו: W, N, T, F_sp, f או F.','כל הכוחות נמדדים באותה יחידה, וקילוגרם הוא יחידה של מסה.','הכיוון נקבע לפי מי שמפעיל: כדור הארץ, משטח, חוט או קפיץ. חיכוך אינו תמיד בכיוון התנועה.','שאלו מי נוגע בגוף, מושך אותו או מעוות.'];
 function renderFill(){
  const p=placed(),used=new Set(Object.values(p)),r=record(),vs=r.tableChecked?checks.tableValidate(p):[];
  const bank=T.cards.filter(c=>!used.has(c.id));
  $('#book7-bank').innerHTML=bank.length?bank.map(c=>`<button type="button" class="book7-chip${selected===c.id?' selected':''}" data-card="${c.id}" aria-pressed="${selected===c.id}">${fmt(c.text)}</button>`).join(''):'<span class="muted">כל הכרטיסים הנדרשים בטבלה.</span>';
  $('#book7-fill-table').innerHTML='<thead><tr>'+cols.map(c=>`<th scope="col">${escape(c)}</th>`).join('')+'</tr></thead><tbody>'+T.rows.map((row,ri)=>'<tr>'+row.cells.map((cell,ci)=>{
   const label=` data-label="${escape(cols[ci])}"`;
   if(!row.blanks.includes(ci))return `<td${label}><span>${fmt(cell)}</span></td>`;
   const id=ri+'-'+ci,card=p[id],v=vs.find(x=>x.id===id),state=v&&!v.missing?(v.correct?' ok':' bad'):'';
   const where=`${escape(cols[ci])}, שורה ${ri+1}`;
   return `<td class="book7-blank-cell"${label}><button type="button" class="book7-blank${card?' filled':''}${state}" data-blank="${id}"${card?` data-card="${card}"`:''} aria-label="${where}: ${card?escape(cardText(card))+'. לחצו להחזרה':'משבצת ריקה'}">${card?fmt(cardText(card)):'<span class="book7-blank-hint">גררו לכאן</span>'}</button></td>`;
  }).join('')+'</tr>').join('')+'</tbody>';
  fillMessage();
 }
 function fillMessage(){
  const r=record(),box=$('#book7-fill-result');if(!r.tableChecked){box.hidden=true;return;}
  const vs=checks.tableValidate(placed()),wrong=vs.filter(x=>!x.missing&&!x.correct),missing=vs.filter(x=>x.missing).length;
  box.hidden=false;
  if(!wrong.length&&!missing){box.className='book7-check-feedback ok';box.textContent='✓ נכון. כל המשבצות במקומן. השוו גם לפתרון הקצר.';return;}
  box.className='book7-check-feedback';
  if(!wrong.length){box.textContent=`השלימו את הטבלה. ${missing===1?'נותרה משבצת ריקה אחת':'נותרו '+missing+' משבצות ריקות'}.`;return;}
  box.textContent=`✗ לא נכון. ${wrong.length===1?'משבצת אחת אינה במקומה':wrong.length+' משבצות אינן במקומן'}${missing?`, ו־${missing===1?'אחת ריקה':missing+' ריקות'}`:''}. לחצו על משבצת אדומה כדי להחזיר את הכרטיס ונסו שוב. רמז: ${hints[T.blanks.find(b=>b.id===wrong[0].id).col]}`;
 }
 function fillChanged(focusBlank){const r=record();r.tableChecked=false;invalidate();save();renderFill();if(focusBlank)$(`[data-blank="${focusBlank}"]`)?.focus();}
 function put(blank,card){const p=placed();for(const [b,c] of Object.entries(p))if(c===card)delete p[b];p[blank]=card;selected=null;fillChanged(blank);}
 function takeBack(blank){const p=placed();delete p[blank];fillChanged(blank);}
 function fillClick(ev){
  if(suppress)return;const chip=ev.target.closest('.book7-chip'),blank=ev.target.closest('.book7-blank');
  if(chip){selected=selected===chip.dataset.card?null:chip.dataset.card;renderFill();$(`.book7-chip[data-card="${chip.dataset.card}"]`)?.focus();return;}
  if(blank){if(selected)put(blank.dataset.blank,selected);else if(blank.dataset.card)takeBack(blank.dataset.blank);}
 }
 function endDrag(){if(!drag)return;drag.ghost?.remove();for(const el of document.querySelectorAll('.book7-blank.over'))el.classList.remove('over');try{drag.el.releasePointerCapture(drag.id);}catch{}drag=null;}
 function dragStart(ev){const el=ev.target.closest('.book7-chip,.book7-blank[data-card]');if(!el||ev.button!==0)return;endDrag();drag={el,id:ev.pointerId,x:ev.clientX,y:ev.clientY,card:el.dataset.card,from:el.dataset.blank,ghost:null};try{el.setPointerCapture(ev.pointerId);}catch{}}
 function dragMove(ev){
  if(!drag||ev.pointerId!==drag.id)return;
  if(!drag.ghost&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>8){drag.ghost=document.createElement('div');drag.ghost.className='ghost book7-ghost';drag.ghost.innerHTML=fmt(cardText(drag.card));document.body.append(drag.ghost);}
  if(!drag.ghost)return;drag.ghost.style.left=ev.clientX+'px';drag.ghost.style.top=ev.clientY+'px';
  const over=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.book7-blank');for(const el of document.querySelectorAll('.book7-blank.over'))if(el!==over)el.classList.remove('over');over?.classList.add('over');
 }
 function dragEnd(ev){
  if(!drag||ev.pointerId!==drag.id)return;const d=drag,moved=!!d.ghost;endDrag();if(!moved)return;
  suppress=true;setTimeout(()=>suppress=false,0);
  const target=document.elementFromPoint(ev.clientX,ev.clientY),blank=target?.closest('.book7-blank');
  if(blank)put(blank.dataset.blank,d.card);else if(d.from&&target?.closest('#book7-bank'))takeBack(d.from);
 }
 function fillCheck(){record().tableChecked=true;save();renderFill();const bad=$('.book7-blank.bad');if(bad)bad.focus();}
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
  $('#book7-checks').onchange=ev=>{const id=ev.target.dataset.book7Check;if(!id)return;const r=record();r.answers[id]=ev.target.value;invalidate();for(const el of $('#book7-checks').querySelectorAll('select'))el.removeAttribute('aria-invalid');for(const el of $('#book7-checks').querySelectorAll('.book7-check-feedback'))el.hidden=true;save();};
  $('#book7-check').onclick=()=>{record().checked=true;results(true);save();};
  $('#book7-solution').ontoggle=()=>{if(!$('#book7-solution').open||exercise().pending)return;record().seenSolution=true;$('#book7-review').hidden=false;save();};
  $('#book7-reviewed').onchange=ev=>{record().reviewed=ev.target.checked;record().finished=false;progress();save();};
  $('#book7-fill').addEventListener('click',fillClick);$('#book7-fill').addEventListener('pointerdown',dragStart);
  document.addEventListener('pointermove',dragMove);document.addEventListener('pointerup',dragEnd);document.addEventListener('pointercancel',endDrag);window.addEventListener('blur',endDrag);
  $('#book7-fill').addEventListener('lostpointercapture',()=>{if(drag&&!drag.ghost)endDrag();});
  $('#book7-fill').addEventListener('keydown',ev=>{if(ev.key==='Escape'&&selected){selected=null;renderFill();}});
  $('#book7-fill-check').onclick=fillCheck;
  $('#book7-fill-clear').onclick=()=>{record().table={};selected=null;fillChanged();};
  $('#book7-finish').onclick=()=>{const r=record();r.checked=true;if(state.current===1&&T&&!checks.tableValidate(placed()).every(x=>x.correct)){r.tableChecked=true;renderFill();status('no','✗ השלימו ותקנו את הטבלה לפני הסימון כהושלם.');save();return;}if(!results(true)){save();return;}if(!r.seenSolution||!r.reviewed){status('','פתחו את הפתרון, השוו לתשובה ולתרשים שלכם וסמנו את תיבת ההשוואה.');save();return;}r.finished=checks.complete(state.current,r);progress();save();status('ok','✓ השאלה הושלמה. אפשר להמשיך לשאלה הבאה.');};
  $('#book7-reset').onclick=()=>{state.records[state.current]={};render();save();};
  window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#book7'))show();});
 }
 return {mount,show,hide,wantsOpen:()=>location.hash.startsWith('#book7')};
})();
