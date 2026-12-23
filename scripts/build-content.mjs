// Reads content/ and writes data/plan.json. Run: npm run content
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseDeep } from './parse-deep.mjs';
import { createRequire } from 'node:module';
import { parseEnglish } from './parse-english.mjs';
import * as X from '../content/weekends-and-jobs.mjs';
const dir = fileURLToPath(new URL('../content/', import.meta.url));
const read = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const START = '2026-12-23'; // first day of the plan; keep it a Wednesday

// ---- lessons ----
function lessons(){const out=[];
for(const f of['lessons-1.txt','lessons-2.txt','lessons-3.txt']){let cur=null,code=null,mode='body';
 for(const line of read(dir+f).split('\n')){
  if(line==='~~~'){ if(code===null)code=[];else{const c=code.join('\n');code=null;
     if(mode==='ans')cur.ans=c;else cur.code=c;}continue}
  if(code!==null){code.push(line);continue}
  let m;
  if(m=line.match(/^# (.*)/)){cur={t:m[1],body:[],q:[]};out.push(cur);mode='body';continue}
  if(!line)continue;
  if(m=line.match(/^RANK: (.*)/)){cur.rank=m[1];continue}
  if(m=line.match(/^Q: (.*)/)){cur.q.push([m[1]]);continue}
  if(m=line.match(/^A: (.*)/)){cur.q.at(-1).push(m[1]);continue}
  if(m=line.match(/^DRILL: (.*)/)){cur.drill=m[1];continue}
  if(m=line.match(/^DONE: (.*)/)){cur.done=m[1];continue}
  if(/^ANS:/.test(line)){mode='ans';continue}
  if(m=line.match(/^AVOID: (.*)/)){cur.avoid=m[1];continue}
  cur.body.push(line)}
 if(code!==null)throw f+' open code'}
for(const l of out)if(!['must','medium','low'].includes(l.rank))throw `${l.t}: RANK must be must, medium or low`;
return out}

// ---- DSA ----

const HELP=`const toList=a=>a.reduceRight((n,v)=>({val:v,next:n}),null);
const fromList=h=>{const o=[];while(h&&o.length<1e4){o.push(h.val);h=h.next}return o};
const toTree=a=>{if(!a.length)return null;const n=a.map(v=>v===null?null:{val:v,left:null,right:null});let k=1;for(const x of n){if(!x)continue;if(k<n.length)x.left=n[k++];if(k<n.length)x.right=n[k++]}return n[0]};
const fromTree=r=>{const o=[],q=[r];for(const n of q){o.push(n?n.val:null);if(n)q.push(n.left,n.right)}while(o.length&&o.at(-1)===null)o.pop();return o};
const deepSort=x=>Array.isArray(x)?x.map(deepSort).sort((a,b)=>{const p=JSON.stringify(a),q=JSON.stringify(b);return p<q?-1:p>q?1:0}):x;`;
const dsa=read(dir+'dsa.txt').trim().split('\n===\n').map(b=>{const L=b.split('\n');const[t,p,lv,fn]=L[0].split('|');const o={t,p,lv,fn,x:[]};let code=null;
for(const l of L.slice(1)){if(l.startsWith('T: ')&&code!==null){const i=l.lastIndexOf(' => ');o.x.push([l.slice(3,i),l.slice(i+4)]);continue}
if(l==='C:'){code=[];continue}if(code){code.push(l);continue}
const k=l[0],v=l.slice(3);if(k==='H')o.h=v.split('|');else o[k.toLowerCase()]=v}
o.c=code.join('\n');return o});

// ---- SQL ----

const schema=read(dir+'schema.sql').trim();
const sql=read(dir+'sql.txt').trim().split('\n===\n').map(b=>{const[a,q,...n]=b.split('\n');const i=a.indexOf('|');
let f=q.replace(/;$/,'').replace(/ (FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|LEFT JOIN|UNION ALL)\b/g,'\n$1').replace(/(?<!LEFT) JOIN\b/g,'\nJOIN')+';';
// indent by paren depth, only break at line starts
let d=0,out='';for(let k=0;k<f.length;k++){const c=f[k];if(c==='(')d++;if(c===')')d--;out+=c;if(c==='\n')out+='  '.repeat(d)}
out=out.replace(/OVER \(([^()]*)\)/g,(m,x)=>'OVER ('+x.replace(/\s+/g,' ')+')').replace(/^(WITH (RECURSIVE )?\w+ AS \()SELECT/,'$1\n  SELECT').replace(/\), (\w+ AS \()SELECT/g,'\n), $1\n  SELECT').replace(/\) SELECT/g,'\n)\nSELECT').replace(/EXISTS \(SELECT 1\n\s+/g,'EXISTS (SELECT 1 ');
return{t:a.slice(0,i),s:a.slice(i+1),c:out,n:n.join(' ')}});

// ---- run every SQL example, so each output shown is real ----
const SQL = await createRequire(import.meta.url)('../public/sql-asm.js')();
function asTable(code) {
  const db = new SQL.Database();
  try {
    db.run(schema);
    const last = db.exec(code).at(-1);
    if (!last) return '(0 rows)';
    const rows = [last.columns, ...last.values.map(r => r.map(c => String(c ?? 'NULL')))];
    const width = last.columns.map((_, i) => Math.max(...rows.map(r => r[i].length)));
    rows.splice(1, 0, width.map(w => '-'.repeat(w)));
    return rows.map(r => r.map((c, i) => c.padEnd(width[i])).join('  ').trimEnd()).join('\n');
  } finally { db.close(); }
}
const deep = parseDeep(dir + 'deep/');
sql.forEach((q, k) => { if (!deep.sql[k]?.teach) throw `SQL ${k + 1} (${q.t}) has no lesson in deep/sql.md`; });
for (const [k, parts] of Object.entries(deep.sql))
  for (const b of Object.values(parts).flat().flatMap(p => p.b)) {
    if (!b.code || b.pg || b.out !== undefined) continue;
    try { b.out = asTable(b.code); } catch (e) { throw `SQL lesson ${+k + 1}: ${e.message}\n${b.code}`; }
  }

// ---- check every DSA answer, then write ----
let bad = 0;
for (const d of dsa) for (const [a, b] of d.x) {
  const [got, want] = new Function(`${HELP}\n${d.c}\nreturn [JSON.stringify(${a}), JSON.stringify(${b})]`)();
  if (got !== want) { bad++; console.error('FAILED', d.t, a, got); }
}
if (bad) process.exit(1);
const plan = { start: START, lessons: lessons(), dsa, help: HELP, sql, schema, ...X, deep, english: parseEnglish(read(dir + 'english.txt')) };
fs.writeFileSync(new URL('../data/plan.json', import.meta.url), JSON.stringify(plan, null, 1));
console.log(`Built: ${plan.lessons.length} lessons, ${dsa.length} DSA, ${sql.length} SQL`);
