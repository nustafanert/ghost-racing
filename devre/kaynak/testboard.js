// Bitmis tahta: simulator.io motoru  <->  davranis modeli  <->  sayfadaki motor (tik tik ayni mi?)
const fs=require('fs');const {makeEngine}=require('./engine');const {build}=require('./design');const Sim=require('./sim');const {Ref,CODE}=require('./ref');
const D=build();const board=JSON.parse(fs.readFileSync(process.argv[2]||__dirname+'/board.json'));
let seed=1;const R=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
let dbl=0;
function run(sd,edgesN,skill,slow){seed=sd;const E=makeEngine();E.board.storage.importAll(JSON.parse(JSON.stringify(board)));E.Event.send('setMode',1);E.sim.startStableClock();
  const st=E.board.storage;const s=new Sim(D),r=new Ref();s.clockOn=true;
  // net -> grup
  const grp={};for(const l of D.leds)grp[l.net]=st.getConnectorAtPoint(l.cells[0]).group;
  for(const c of D.comps)if(c.type==='ffd'){const el=st.getElementAtPoint([c.x,c.y]);if(c.pins.q)grp[c.pins.q]=el.connectors[2].group;}
  const padEl=n=>{const cs=D.leds.find(l=>l.name===n).cells;return st.getElementAtPoint(cs[(R()*cs.length)|0]);};
  const names=Object.keys(grp);let ticks=0,edges=0,S=false,V=false,E1=0,b=0,last=0,mn=1e9,mx=0,hist={};
  if(slow){E.sim.clickElement(st.getElementAtPoint((c=>[c.x,c.y])(D.comps.find(c=>c.type==='switch'))));s.toggle('SLOW');}
  let lp=0;const press=n=>{lp=ticks;E.sim.clickElement(padEl(n));s.press(n);};
  while(edges<edgesN){const race=r.st==='KAYIT'||r.st==='DUELLO',li=r.st.startsWith('ISIK');
    if(!S&&!V){if(!race&&!li&&R()<.03){press('START');S=true;}else if(race&&(r.window().includes(r.p)?R()<(s.get('CLK')?.1:.008)*skill:R()<.002)){E1=s.get('CLK');press('VITES');V=true;}else if(li&&R()<.0007){E1=s.get('CLK');press('VITES');V=true;}}
    if(ticks-lp>3&&(S||V)&&R()<.06){press(S?'START':'VITES');dbl++;}const b0=s.edges;E.sim.singleTick();s.tick();ticks++;
    for(const n of names)if((grp[n].powerCount>0?1:0)!==s.get(n))throw Error('tik '+ticks+' net '+n+' farkli');
    if(s.edges!==b0){r.step(S,V,E1);const cl=S||V;S=V=false;edges++;if(last&&!cl){const p=ticks-last;hist[p]=(hist[p]||0)+1;}last=ticks;let g=0;while(!s.idle()&&g++<400){E.sim.singleTick();s.tick();ticks++;for(const n of names)if((grp[n].powerCount>0?1:0)!==s.get(n))throw Error('fark '+n);}
      let q=s.get('Q0')+2*s.get('Q1')+4*s.get('Q2');if(q!==CODE[r.st])throw Error('durum');if(!r.st.startsWith('ISIK')){let L=0,G=0;for(let i=0;i<5;i++){L+=s.get('L'+i)<<i;G+=s.get('G'+i)<<i;}if(L!==r.L||G!==r.G)throw Error('skor');}}
  }
  if(E.errors.length)throw Error(E.errors[0]);return {ticks,edges,nets:names.length,hist};}
let T=0,Ed=0;const PART=(process.argv[3]||'1-12').split('-').map(Number);for(let i=PART[0];i<=PART[1];i++){const o=run(i*991,600,[.5,1,1.6][i%3],i%4===0);T+=o.ticks;Ed+=o.edges;if(i===1||i===4)console.log(i===4?'yavas':'normal','periyot dagilimi',JSON.stringify(o.hist),'izlenen net',o.nets);}
console.log('cift basis',dbl,'TAMAM tik',T,'saat kenari',Ed);
