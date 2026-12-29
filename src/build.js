// node src/build.js：把公式提前渲染好，生成 index.html
const fs=require('fs'),path=require('path'),katex=require(process.env.KATEX||'katex');
const {mods,qs}=require('./content');
const k=(s,d)=>katex.renderToString(s,{displayMode:d,output:'html',throwOnError:true,strict:false});
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const txt=s=>s.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/).map(x=>x.startsWith('$$')?k(x.slice(2,-2),true):x.startsWith('$')?k(x.slice(1,-1),false):esc(x).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')).join('');
const blk=b=>typeof b==='string'?`<p>${txt(b)}</p>`:b.f?`<div class="f">${b.f.map(x=>k(x,true)).join('')}</div>`
 :`<div class="scroll"><table>${b.tab.map((r,i)=>`<tr>${r.map((c,j)=>i&&j?`<td>${txt(c)}</td>`:`<th>${txt(c)}</th>`).join('')}</tr>`).join('')}</table></div>`;
const D={mods:mods.map(m=>({t:m.t,p:m.p.map(p=>({t:p.t,b:p.b.map(blk).join('')}))})),
 qs:qs.map(q=>({t:q.t,m:q.m,q:q.q.map(blk).join(''),...(q.o?{o:q.o.map(txt),a:q.a,e:txt(q.e)}:{s:q.s.map(s=>s.map(txt))})}))};
const html=fs.readFileSync(path.join(__dirname,'template.html'),'utf8').replace('/*DATA*/',()=>JSON.stringify(D).replace(/<\//g,'<\\/'));
fs.writeFileSync(path.join(__dirname,'../index.html'),html);
console.log('讲解',mods.reduce((n,m)=>n+m.p.length,0),'练习',qs.length,'大小KB',Math.round(html.length/1024));
