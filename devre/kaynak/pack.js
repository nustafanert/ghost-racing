const fs=require('fs'),T='../tools/';const {build}=require(T+'design.js');const D=build();const rt=JSON.parse(fs.readFileSync(T+'route.json'));const {ctx}=require(T+'engine').makeEngine();const Sim=require(T+'sim.js');const s=new Sim(D);
const W={},deg={};for(const [a,b,x,y,n] of rt.wires){(W[n]=W[n]||[]).push(a,b,x,y);for(const k of [[a,b],[x,y]].map(p=>p+'|'+n))deg[k]=(deg[k]||0)+1;}
const dots=[];for(const k in deg)if(deg[k]>2)dots.push(...k.split('|')[0].split(',').map(Number));
const idx=Object.fromEntries(s.els.map(e=>[e.name,e.id]));
const boxes=D.comps.map(c=>{const el=new ctx.ElementStore[c.type].mod(Object.assign({},c.arg));const [w,h]=el.size;return [c.x,c.y,w,h,c.type,idx[c.name]??-1];});
const miss=Object.keys(W).filter(n=>s.get(n)===undefined);if(miss.length)console.log('ag yok',miss);
const data='const WIRES='+JSON.stringify(W).replace(/\],/g,'],\n')+';\nconst DOTS='+JSON.stringify(dots)+';\nconst BOXES='+JSON.stringify(boxes).replace(/\],/g,'],\n')+';';
let h=fs.readFileSync('page.html','utf8');const put=(k,v)=>{if(!h.includes(k))throw k;h=h.split(k).join(v);};
put('/*DESIGN*/',fs.readFileSync(T+'design.js','utf8').replace(/module\.exports=\{build\};/,''));put('/*SIM*/',fs.readFileSync(T+'sim.js','utf8').replace("if(typeof module!=='undefined')module.exports=Sim;else root.Sim=Sim;",'root.Sim=Sim;').replace('})(this)','})(window)'));put('/*DATA*/',data);put('/*LINK*/',process.argv[2]||'');
const out='/Users/mert/Documents/GitHub/LogicLab/sayfa';fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+'/ghost-racing.html',h);console.log('KB',h.length>>10);
