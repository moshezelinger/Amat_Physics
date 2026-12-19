const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const C=require('./source/book7-checks.js');
let count=0;const test=(name,fn)=>{fn();console.log('✓ '+name);count++;};
const expectedNumbers=[1,2,3,4,5,6,7,8,9,11,12,13,14];
test('13 available questions; source question 10 cannot be graded or completed',()=>{
 assert.deepEqual(Object.keys(C.questions).map(Number),expectedNumbers);
 assert.equal(C.complete(10,{checked:true,reviewed:true,seenSolution:true}),false);
});
test('Each question has distinct choices, feedback and an unambiguous correct option',()=>{
 for(const qs of Object.values(C.questions))for(const q of qs){assert.equal(new Set(q.options).size,q.options.length);assert.ok(q.options[q.answer]);assert.ok(q.reason.length>15);assert.ok(q.hint.length>15);}
});
test('Missing and wrong choices never pass; correcting all answers makes review possible',()=>{
 for(const n of expectedNumbers){const qs=C.questions[n];assert.ok(C.validate(n).every(x=>x.missing&&!x.correct));const answers=Object.fromEntries(qs.map(q=>[q.id,String(q.answer)]));assert.ok(C.validate(n,answers).every(x=>x.correct));answers[qs[0].id]='';assert.ok(C.validate(n,answers)[0].missing);answers[qs[0].id]=(qs[0].answer+1)%qs[0].options.length;assert.equal(C.validate(n,answers)[0].correct,false);}
});
test('Completion requires correct checks, an opened solution and a separate self review',()=>{
 const answers=Object.fromEntries(C.questions[11].map(q=>[q.id,q.answer]));
 assert.equal(C.complete(11,{answers,reviewed:true,seenSolution:true}),false);
 assert.equal(C.complete(11,{answers,checked:true,reviewed:true}),false);
 assert.equal(C.complete(11,{answers,checked:true,seenSolution:true}),false);
 assert.equal(C.complete(11,{answers,checked:true,seenSolution:true,reviewed:true}),true);
});
test('Independent physics expectations: friction is on the crate; same-body forces are not a third-law pair',()=>{
 const answer=id=>{const q=Object.values(C.questions).flat().find(q=>q.id===id);return q.options[q.answer];};
 assert.equal(answer('5e'),'חיכוך');assert.equal(answer('11b'),'לא, שניהם פועלים על החבילה');
 assert.equal(answer('13a'),'שהוא במגע עם משטח, אך לא בהכרח במנוחה');
 assert.equal(answer('14a'),'יישאר במנוחה');assert.equal(answer('14b'),'ימשיך במהירות קבועה בקו ישר');
 assert.equal(answer('9d'),'מטה וימינה בקירוב, בניצב למסילה בנקודת המגע');
});
(async()=>{
 const {book7Data}=await import('./build-book7.mjs');const d=book7Data();
 test('All source questions and complete answers are embedded, with the requested grade and name',()=>{
  assert.equal(d.title,'פרק 7 כוחות בחיי היום יום');assert.equal(d.grade,'כיתות ח׳');
  assert.deepEqual(d.exercises.map(x=>x.number),Array.from({length:14},(_,i)=>i+1));
  for(const x of d.exercises){assert.ok(x.question.length>50);assert.ok(x.solution.length>100);assert.equal(x.pending,x.number===10);}
  assert.match(d.exercises[11].note,/הזניחו חיכוך/);
 });
 test('Every photo is embedded for offline use and all solution SVGs follow host theme variables',()=>{
  const html=JSON.stringify(d);assert.equal((html.match(/data:image\/jpeg;base64/g)||[]).length,13);
  assert.equal((html.match(/class=\\"book7-vector\\"/g)||[]).length,8);
  assert.doesNotMatch(html,/<script|onerror=|<iframe|src=\\"(?:https?:|assets\/)/);
  assert.match(html,/var\(--force\)/);assert.doesNotMatch(html,/#a85f00|#0072b2/);
 });
 test('Solution vector geometry: balloon equilibrium, track normal and equal vertical forces',()=>{
  const xml=n=>fs.readFileSync(path.join(__dirname,'content/book-ch7/assets/book-ch7/solution-q'+n+'.svg'),'utf8');
  const arrows=s=>[...s.matchAll(/<polygon points="([^"]+)"/g)].map(m=>m[1].split(' ')[0].split(',').map(Number));
  const balloon=arrows(xml('06')).map(([x,y])=>[x-215,y-185]);
  assert.equal(balloon.reduce((a,p)=>a+p[0],0),0);assert.equal(balloon.reduce((a,p)=>a+p[1],0),0);
  const car=arrows(xml('09'));assert.equal(car[2][1]-180,180-car[3][1]);
  const normalC=[car[5][0]-750,car[5][1]-180];assert.equal(normalC[0]*200+normalC[1]*-160,0);
 });
 test('Question 1 drag table: 2 or 3 blanks per row, matching solution text, and completion needs a correct table',()=>{
  const T=C.table,md=fs.readFileSync(path.join(__dirname,'content/book-ch7/book-ch7-forces.md'),'utf8');
  for(const row of T.rows){assert.ok(row.blanks.length>=2&&row.blanks.length<=3);assert.ok(md.includes('| '+row.cells.join(' | ')+' |'));}
  assert.equal(T.cards.length,T.blanks.length+T.distractors.length);assert.equal(new Set(T.cards.map(c=>c.id)).size,T.cards.length);
  assert.ok(C.tableValidate().every(x=>x.missing&&!x.correct));
  const free=[...T.cards],table={};for(const b of T.blanks){const i=free.findIndex(c=>c.text===b.answer);table[b.id]=free.splice(i,1)[0].id;}
  assert.ok(C.tableValidate(table).every(x=>x.correct));
  const answers=Object.fromEntries(C.questions[1].map(q=>[q.id,q.answer])),done={answers,checked:true,reviewed:true,seenSolution:true};
  assert.equal(C.complete(1,done),false);assert.equal(C.complete(1,{...done,table}),true);
  const kg=T.cards.find(c=>c.text==='קילוגרם (kg)').id;assert.equal(C.complete(1,{...done,table:{...table,[T.blanks.find(b=>b.col===2).id]:kg}}),false);
 });
 console.log(`${count} chapter check groups passed`);
})().catch(error=>{console.error(error);process.exitCode=1;});
