/* Optional development-only DOM smoke test: NODE_PATH=<jsdom install>/node_modules node physics-practice/book7.dom.test.cjs */
const assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM,VirtualConsole}=require('jsdom');
const checks=require('./source/book7-checks.js');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
function boot(hash='',saved={}){
 const errors=[],console=new VirtualConsole();console.on('jsdomError',e=>errors.push(e));
 const dom=new JSDOM(html,{url:'https://example.test/physics-practice/'+hash,runScripts:'dangerously',virtualConsole:console,beforeParse(w){w.matchMedia=()=>({matches:false});w.Element.prototype.scrollIntoView=()=>{};w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};for(const [k,v]of Object.entries(saved))w.localStorage.setItem(k,v);}});
 assert.deepEqual(errors.map(e=>e.message),[]);return dom;
}
const dom=boot('#book7-q3'),w=dom.window,$=s=>w.document.querySelector(s);
const change=el=>el.dispatchEvent(new w.Event('change',{bubbles:true}));
const select=n=>{$('#book7-exercise').value=String(n);change($('#book7-exercise'));};
let count=0;const test=(name,fn)=>{fn();console.log('✓ '+name);count++;};
test('Direct link opens grade 8 chapter while retaining the four original topics',()=>{
 assert.equal($('#book7').hidden,false);assert.equal($('#paper').hidden,true);
 assert.equal($('#book7-heading').textContent,'פרק 7 כוחות בחיי היום יום');assert.match($('#book7-title').textContent,/שאלה 3/);
 assert.equal(w.document.querySelectorAll('#topics [data-topic]').length,4);
});
test('Opening contains the four supplied videos in order, external fallbacks and an embedded wall photo',()=>{
 const ids=['-FmaF5KnJ4c','mmaC4NqWK_E','r0SEvzS74Ts','Bj0DYRwMwFg'];
 const frames=[...w.document.querySelectorAll('.book7-opening iframe')];assert.equal(frames.length,4);
 frames.forEach((frame,i)=>{assert.equal(frame.src,'https://www.youtube-nocookie.com/embed/'+ids[i]);assert.ok(frame.title);assert.equal(frame.loading||frame.getAttribute('loading'),'lazy');assert.doesNotMatch(frame.src,/autoplay/);});
 const links=[...w.document.querySelectorAll('.book7-video a')];assert.equal(links.length,4);links.forEach((a,i)=>assert.ok(a.href.includes(ids[i])));
 assert.ok(w.document.querySelector('.book7-wall-question img').src.startsWith('data:image/jpeg;base64,'));
 const hash=w.location.hash;$('#book7-start').click();assert.equal(w.document.activeElement,$('#book7-title'));assert.equal(w.location.hash,hash);
});
test('All 14 questions navigate; source photos are embedded; no solution is revealed automatically',()=>{
 for(let n=1;n<=14;n++){select(n);assert.match($('#book7-title').textContent,new RegExp('שאלה '+n+':'));assert.equal($('#book7-solution').open,false);for(const img of $('#book7-question').querySelectorAll('img'))assert.ok(img.src.startsWith('data:image/jpeg;base64,'));}
 select(12);assert.match($('#book7-assumption').textContent,/הזניחו חיכוך/);assert.equal($('#book7-assumption').hidden,false);
});
test('Missing and wrong choices receive feedback, without marking the open response as correct',()=>{
 select(3);$('#book7-check').click();assert.equal($('#book7-3a').getAttribute('aria-invalid'),'true');
 const q=checks.questions[3][0];$('#book7-3a').value=String((q.answer+1)%q.options.length);change($('#book7-3a'));$('#book7-check').click();assert.match($('#book7-feedback-3a').textContent,/לא נכון/);assert.match($('#book7-total').textContent,/^0 מתוך/);
});
test('Correct concept choice needs solution comparison before manual completion',()=>{
 const q=checks.questions[3][0];$('#book7-3a').value=String(q.answer);change($('#book7-3a'));$('#book7-check').click();$('#book7-finish').click();assert.match($('#book7-total').textContent,/^0 מתוך/);
 $('#book7-solution').open=true;$('#book7-solution').dispatchEvent(new w.Event('toggle'));assert.equal($('#book7-review').hidden,false);
 $('#book7-reviewed').checked=true;change($('#book7-reviewed'));$('#book7-finish').click();assert.match($('#book7-total').textContent,/^1 מתוך/);
});
test('Editing the student response revokes self review and completion, without losing choices',()=>{
 const q=checks.questions[3][0];$('#book7-notes').value='<b>הכדור</b> נמשך מטה בכל המצבים';$('#book7-notes').dispatchEvent(new w.Event('input',{bubbles:true}));assert.match($('#book7-total').textContent,/^0 מתוך/);assert.equal($('#book7-reviewed').checked,false);assert.equal($('#book7-3a').value,String(q.answer));
 select(4);select(3);assert.match($('#book7-notes').value,/<b>/);assert.equal($('#book7-notes').querySelector('b'),null);
});
test('Missing cover figure has no graded interaction and cannot count as completed',()=>{
 select(10);assert.equal($('#book7-pending').hidden,false);assert.equal($('#book7-practice').hidden,true);assert.equal($('#book7-review').hidden,true);assert.equal($('#book7-checks').children.length,0);
});
test('Returning to standard practice restores normal controls and preserves both storage records',()=>{
 w.document.querySelector('#topics [data-topic="net"]').click();assert.equal($('#paper').hidden,false);assert.equal($('#book7').hidden,true);assert.equal($('#standard-setup').hidden,false);assert.ok(w.localStorage.getItem('physics-practice-v1'));
 w.document.querySelector('[data-book-chapter]').click();select(3);assert.match($('#book7-notes').value,/בכל המצבים/);
});
test('Reload restores response and current question; resetting affects only the current chapter question',()=>{
 const saved=Object.fromEntries(Array.from({length:w.localStorage.length},(_,i)=>{const k=w.localStorage.key(i);return[k,w.localStorage.getItem(k)];}));
 const copy=boot('#book7',saved),doc=copy.window.document;assert.match(doc.querySelector('#book7-title').textContent,/שאלה 3/);assert.match(doc.querySelector('#book7-notes').value,/בכל המצבים/);doc.querySelector('#book7-reset').click();assert.equal(doc.querySelector('#book7-notes').value,'');assert.equal(copy.window.localStorage.getItem('physics-practice-v1'),saved['physics-practice-v1']);copy.window.close();
});
test('Both themes toggle and every displayed form control has an associated label',()=>{
 const before=w.document.documentElement.dataset.theme;$('#theme').click();assert.notEqual(w.document.documentElement.dataset.theme,before);
 for(let n=1;n<=14;n++){select(n);for(const field of $('#book7-checks').querySelectorAll('select'))assert.ok(w.document.querySelector(`label[for="${field.id}"]`));}
});
w.close();console.log(`${count} chapter DOM workflow groups passed`);
