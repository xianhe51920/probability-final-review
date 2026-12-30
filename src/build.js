// node src/build.js：把公式提前渲染好，生成 index.html
const fs=require('fs'),path=require('path'),katex=require(process.env.KATEX||'katex');
const {mods,qs,jd,ch,fl,note}=require('./content'),papers=require('./papers');
const k=(s,d)=>katex.renderToString(s,{displayMode:d,output:'html',throwOnError:true,strict:false});
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const txt=s=>s.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/).map(x=>x.startsWith('$$')?k(x.slice(2,-2),true):x.startsWith('$')?k(x.slice(1,-1),false):esc(x).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')).join('');
const blk=b=>typeof b==='string'?`<p>${txt(b)}</p>`:b.f?`<div class="fx">${b.f.map(x=>k(x,true)).join('')}</div>`
 :`<div class="scroll"><table>${b.tab.map((r,i)=>`<tr>${r.map((c,j)=>i&&j?`<td>${txt(c)}</td>`:`<th>${txt(c)}</th>`).join('')}</tr>`).join('')}</table></div>`;
const D={mods:mods.map(m=>({t:m.t,p:m.p.map(p=>({t:p.t,b:p.b.map(blk).join('')}))})),
 qs:qs.map(q=>({t:q.t,m:q.m,q:q.q.map(blk).join(''),...(q.o?{o:q.o.map(txt),a:q.a,e:txt(q.e)}:{s:q.s.map(s=>s.map(txt))})})),
 jd:jd.map(x=>[txt(x[0]),x[1],txt(x[2])]),ch:ch.map(x=>[txt(x[0]),x[1].map(txt),x[2],txt(x[3])]),fl:fl.map(x=>x.map(txt)),
 papers:papers.map(p=>({t:p.t,jd:p.jd.map(x=>[txt(x[0]),x[1],txt(x[2])]),ch:p.ch.map(x=>[x[0].map(blk).join(''),x[1].map(txt),x[2],txt(x[3])]),fl:p.fl.map(x=>[x[0].map(blk).join(''),txt(x[1]),txt(x[2])]),ca:p.ca.map(c=>({q:c.q.map(blk).join(''),s:c.s.map(s=>s.map(txt))}))})),
 note:note.map(([h,r])=>`<h2>${h}</h2><div class="scroll"><table>${r.map((c,i)=>`<tr>${c.map(y=>r[0].length===3&&!i?`<th>${txt(y)}</th>`:`<td>${txt(y)}</td>`).join('')}</tr>`).join('')}</table></div>`).join('')};
const html=fs.readFileSync(path.join(__dirname,'template.html'),'utf8').replace('/*DATA*/',()=>JSON.stringify(D).replace(/<\//g,'<\\/'));
fs.writeFileSync(path.join(__dirname,'../index.html'),html);
console.log('讲解',mods.reduce((n,m)=>n+m.p.length,0),'题目',qs.length+jd.length+ch.length+fl.length,'大小KB',Math.round(html.length/1024));
