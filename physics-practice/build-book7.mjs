import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const source=path.join(root,'content/book-ch7');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function image(alt,relative){
 if(!/^assets\/book-ch7\/[a-z0-9-]+\.(jpg|svg)$/.test(relative))throw Error('Unsupported book image: '+relative);
 let data=fs.readFileSync(path.join(source,relative));
 if(relative.endsWith('.svg')){
  // Match the host theme, preserving the geometry and vector directions.
  let svg=data.toString().replace(/<rect width="[^"]+" height="[^"]+" fill="#ffffff"\/>/,'');
  svg=svg.replace(/<svg /,'<svg class="book7-vector" ').replaceAll('fill="#2b2829"','fill="var(--ink)"').replaceAll('#a85f00','var(--force)').replaceAll('#0072b2','var(--opp)').replaceAll('#bdbabb','var(--border)').replaceAll('#6f6b6c','var(--border)');
  // SVG remains inline to inherit light/dark theme variables. Panels stack on phones.
  svg=svg.replace(' aria-labelledby="title desc"',' aria-label="'+escape(alt)+'"').replace(/ id="(?:title|desc)"/g,'');
  if(/solution-q(?:08|09)\.svg$/.test(relative)){
   const names=relative.includes('q08')?['גוף 1','גוף 2','גוף 3']:['מצב א','מצב ב','מצב ג'];
   svg='<div class="book7-vector-grid">'+names.map((name,i)=>svg.replace('viewBox="0 0 900 330"',`viewBox="${i*300} 0 300 330"`).replace(/aria-label="[^"]*"/,`aria-label="${name}: ${escape(alt)}"`)).join('')+'</div>';
  }
  return `<figure class="book7-figure solution-figure">${svg}<figcaption>${escape(alt)}</figcaption></figure>`;
 }
 return `<figure class="book7-figure"><img src="data:image/jpeg;base64,${data.toString('base64')}" alt="${escape(alt)}" loading="lazy" decoding="async"><figcaption>${escape(alt)}</figcaption></figure>`;
}
function inline(s){return escape(s).replace(/\b(?:F_G|F_sp|W|T|N|f|F)(?: = (?:W|T|N|f))?\b/g,'<bdi dir="ltr">$&</bdi>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>');}
export function markdown(text){
 const lines=text.trim().split('\n');let html='';
 for(let i=0;i<lines.length;){
  const line=lines[i].trim();if(!line){i++;continue;}
  const img=line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
  if(img){html+=image(img[1],img[2]);i++;continue;}
  if(line.startsWith('|')){
   const rows=[];while(i<lines.length&&lines[i].trim().startsWith('|'))rows.push(lines[i++].trim());
   const cells=l=>l.slice(1,-1).split('|').map(x=>x.trim());
   const head=cells(rows[0]),body=rows.slice(2).map(cells);
   html+='<div class="book7-table-wrap" tabindex="0" role="region" aria-label="טבלת התרגיל"><table><thead><tr>'+head.map(x=>'<th scope="col">'+inline(x)+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr>'+r.map(x=>'<td>'+inline(x||' ')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';continue;
  }
  if(/^(?:- |\d+\. )/.test(line)){
   const ordered=/^\d+\. /.test(line),tag=ordered?'ol':'ul',pattern=ordered?/^\d+\. /:/^- /;const items=[];
   while(i<lines.length&&pattern.test(lines[i].trim()))items.push(lines[i++].trim().replace(pattern,''));
   html+=`<${tag}>`+items.map(x=>'<li>'+inline(x)+'</li>').join('')+`</${tag}>`;continue;
  }
  const heading=line.match(/^#{1,6}\s+(.+)/);if(heading){html+='<h4>'+inline(heading[1])+'</h4>';i++;continue;}
  const p=[line];i++;while(i<lines.length&&lines[i].trim()&&!/^(?:!\[|\||#|- |\d+\. )/.test(lines[i].trim()))p.push(lines[i++].trim());
  html+='<p>'+inline(p.join(' '))+'</p>';
 }
 return html;
}
const between=(text,start,end)=>{const a=text.indexOf(start);if(a<0)throw Error('Missing section: '+start);const b=end?text.indexOf(end,a+start.length):text.length;if(b<0)throw Error('Missing end: '+end);return text.slice(a+start.length,b).trim();};
export function book7Data(){
 const md=fs.readFileSync(path.join(source,'book-ch7-forces.md'),'utf8');
 const qs=[...md.matchAll(/^### שאלה (\d+): (.+)\n([\s\S]*?)(?=^### |^## |$(?![\s\S]))/gm)];
 const solutions=[...md.matchAll(/^### פתרון (\d+)\n([\s\S]*?)(?=^### |^## |$(?![\s\S]))/gm)];
 if(qs.length!==14||solutions.length!==14)throw Error('Chapter needs exactly 14 questions and solutions');
 const result={title:'פרק 7 כוחות בחיי היום יום',grade:'כיתות ח׳',
  summary:markdown(between(md,'### עיקרי הדברים','### שאלה 1:')),
  exercises:qs.map((q,i)=>{
   const n=Number(q[1]);if(n!==i+1||Number(solutions[i][1])!==n)throw Error('Chapter numbering mismatch');
   let answer=solutions[i][2].replace('את הבחנה זו כדאי לשמור כהערת מורה; התשובה הקצרה לפי סיווג הספר היא "כוח אלסטי".','התשובה לפי סיווג המערכת האלסטית כולה היא "כוח אלסטי".');
   // The student page explains the missing figure without developer instructions.
   if(n===10)answer='בלי צילום הכריכה לא ניתן לקבוע את כל הכוחות על הסירה המסוימת. אם היא צפה במנוחה במים שקטים ואין כוחות אופקיים, פועלים עליה משיכת כדור הארץ מטה וכוח הציפה מעלה, בגדלים שווים. בסירה ממונעת, נגררת או בעלת מפרש ייתכנו כוחות נוספים.';
   let question=q[3].replace(/\*\*הערת תמלול:\*\*[^\n]+\n?/g,'').replace('**תיאור האיור לצורכי נגישות, אינו תמלול:**','**תיאור האיור:**');
   return {number:n,title:q[2],pending:n===10,question:markdown(question),solution:markdown(answer),note:n===12?'בתרגול הזה הזניחו חיכוך בין הנעליים למדרון. הציגו כוחות וכיוונים בלבד, ללא חישוב מספרי.':n===4?'התייחסו לילד ולרתמה כאל מערכת אחת, והניחו שהרצועות מתוחות בשני הצילומים.':n===8?'הניחו שהגופים במנוחה ושאין כוחות נוספים שיש להביא בחשבון.':''};
  }),
  example:markdown(between(md,'### דוגמה נוספת מעמוד 99: תרגיל 2, הסוס והכרכרה','## חלק ב׳:')),
  exampleSolution:markdown(between(md,'### פתרון הדוגמה הנוספת: הסוס והארגז','## נספח למורה'))
 };
 // Replace the handwritten answer with the corrected concise answer in the worked example.
 result.example=result.example.split('<p><strong>תמלול הפתרון')[0];
 result.exampleSolution+=image('איור 7.12: על הארגז פועלים T ימינה, f שמאלה, N מעלה ו־W מטה. הקצה השמאלי חתוך בצילום המקור.','assets/book-ch7/fig-7-12.jpg');
 return result;
}
export default function buildBook7(){return 'const Book7Content = '+JSON.stringify(book7Data()).replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029')+';';}

export function buildBook7Intro(){
 const intro=fs.readFileSync(path.join(root,'source/book7-intro.html'),'utf8');
 const photo=fs.readFileSync(path.join(root,'assets/book7-wall-run.jpeg')).toString('base64');
 return intro.replace('/*__BOOK7_INTRO_IMAGE__*/','data:image/jpeg;base64,'+photo);
}
