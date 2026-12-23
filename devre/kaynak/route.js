// Yerlesimi gercek eleman siniflarindan okur, kablolari izgarada A* ile ceker, simulator.io kurallarina gore dogrular
const {makeEngine}=require('./engine'),{build}=require('./design'),fs=require('fs');
const D=build(); const E=makeEngine(); const {ctx,board}=E;
const W=300,H=185; const id=(x,y)=>y*W+x;
const PIN={ // baglanti sirasi -> pin adi
  and:a=>[...Array(a.inputSize).keys()].map(i=>'i'+i).concat('o'),
  not:()=>['i','o'],buffer:()=>['i','o'],ffd:()=>['d','ck','q','nq'],halfadder:()=>['a','b','s','c'],fulladder:()=>['a','b','ci','s','co'],
  decoder:a=>[...Array(a.decoderInputSize).keys()].map(i=>'i'+i).concat([...Array(1<<a.decoderInputSize).keys()].map(i=>'o'+i)),
  mux:a=>['o'].concat([...Array(1<<a.muxInputSize).keys()].map(i=>'d'+i),[...Array(a.muxInputSize).keys()].map(i=>'s'+i)),
  clock:()=>['c','stp'],switch:()=>['p'],button:()=>['p'],led:()=>['p'],segmentdisplay:a=>a.segmentDisplay==='b8'?['b7','b6','b5','b4','b3','b2','b1','b0']:['b3','b2','b1','b0']};
PIN.or=PIN.xor=PIN.and;
const block=new Int32Array(W*H).fill(-1); const soft=new Float32Array(W*H);
const nets=new Map(); const net=n=>{if(!nets.has(n))nets.set(n,{name:n,pins:[],trees:[]});return nets.get(n);};
const elems=[]; let bad=0;
const place=(x,y,w,h,name,k)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=id(x+i,y+j);if(block[p]!==-1){console.log('CAKISMA',name,'x',elems[block[p]]?.name,x+i,y+j);bad++;}block[p]=k;}
  for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){const X=x+i,Y=y+j;if(X>0&&Y>0)soft[id(X,Y)]+=0.6;}};
for(const c of D.comps){const el=new ctx.ElementStore[c.type].mod(Object.assign({},c.arg));const names=PIN[c.type](c.arg);const neg=[];
  if(c.type==='not')neg.push(1);if(c.type==='ffd')neg.push(3);
  const k=elems.length;elems.push({name:c.name,e:c.type,g:[c.x,c.y],a:c.arg,n:neg});
  place(c.x,c.y,el.size[0],el.size[1],c.name,k);
  el.connectors.forEach((con,i)=>{const p=names[i];let n=c.pins[p];if(n===undefined)return;if(n==='1'){neg.push(i);return;}if(n[0]==='~'){neg.push(i);n=n.slice(1);}
    net(n).pins.push({x:c.x+con.pos[0],y:c.y+con.pos[1],dir:con.dir,out:con.type===1,el:c.name,pin:p});});}
// LED / buton sekilleri: komsu hucreler birim kablolarla bagli
const hE=new Int32Array(W*H).fill(0),vE=new Int32Array(W*H).fill(0); // kenar sahibi net no (1..)
const netList=[];const netNo=new Map();const no=n=>{if(!netNo.has(n)){netList.push(n);netNo.set(n,netList.length);}return netNo.get(n);};
const fixed=[];
for(const l of D.leds){const N=net(l.net),k0=elems.length;
  for(const [x,y] of l.cells){const k=elems.length;elems.push({name:l.name,e:l.type,g:[x,y],a:l.type==='led'?{color:l.color}:{},n:[],shape:true});if(block[id(x,y)]!==-1){console.log('CAKISMA',l.name,x,y,elems[block[id(x,y)]].name);bad++;}block[id(x,y)]=k;soft[id(x,y)]+=0.3;}
  const S=new Set(l.cells.map(c=>c.join()));const edges=[];
  // yayilan agac: 8-komsuluk yok, 4-komsu; kopuk parcalar ayri "ada"
  const seen=new Set();
  for(const c of l.cells){if(seen.has(c.join()))continue;const comp=[];const q=[c];seen.add(c.join());while(q.length){const [x,y]=q.shift();comp.push([x,y]);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const s=(x+dx)+','+(y+dy);if(S.has(s)&&!seen.has(s)){seen.add(s);q.push([x+dx,y+dy]);edges.push([x,y,x+dx,y+dy]);}}}
    N.trees.push({pts:comp,shape:l.name});}
  for(const [a,b,c,d] of edges){fixed.push([l.net,Math.min(a,c),Math.min(b,d),a===c?1:0]);}
}
if(bad)console.log('cakisma',bad);
for(const n of nets.keys())no(n);
for(const [n,x,y,v] of fixed)(v?vE:hE)[id(x,y)]=no(n);
// elle cizilen yollar
let tbad=0;const ptsOf=new Map(); // net -> kablo noktalari
for(const t of D.trunks){net(t.net);const me=no(t.net);if(!ptsOf.has(t.net))ptsOf.set(t.net,new Set());const S=ptsOf.get(t.net);
  for(let i=0;i+1<t.pts.length;i++){let [x,y]=t.pts[i];const [X,Y]=t.pts[i+1];if(x!==X&&y!==Y){console.log('EGIK',t.net,t.pts[i],t.pts[i+1]);tbad++;continue;}
    const dx=Math.sign(X-x),dy=Math.sign(Y-y);S.add(id(x,y));
    while(x!==X||y!==Y){const nx=x+dx,ny=y+dy;const A=dx?hE:vE,p=id(Math.min(x,nx),Math.min(y,ny));if(A[p]&&A[p]!==me){if(tbad++<40)console.log('UST USTE',t.net,'/',netList[A[p]-1],x,y);}else A[p]=me;x=nx;y=ny;S.add(id(x,y));
      const b=block[id(x,y)];if(b!==-1){const el=elems[b];const okShape=el.shape&&D.leds.some(l=>l.net===t.net&&l.name===el.name);const okPin=nets.get(t.net).pins.some(q=>q.x===x&&q.y===y);if(!okShape&&!okPin){if(tbad++<40)console.log('ELEMANDAN GECIYOR',t.net,el.name,x,y);}}}}}
// yazilar: uzerinden kablo gecmesi pahali
for(const t of D.texts){const w=Math.ceil(t.text.length*0.62*t.size)+1,h=Math.ceil(t.size);for(let j=-Math.floor(h/2)-(h>1?0:0);j<=Math.floor(h/2);j++)for(let i=0;i<w;i++){const X=Math.round(t.x+i),Y=Math.round(t.y+j);if(X>0&&Y>0&&X<W&&Y<H)soft[id(X,Y)]+=14;}}
const DX=[0,1,0,-1],DY=[-1,0,1,0];
const edgeOwner=(x,y,d)=>d===0?vE[id(x,y-1)]:d===1?hE[id(x,y)]:d===2?vE[id(x,y)]:hE[id(x-1,y)];
const setEdge=(x,y,d,v)=>{if(d===0)vE[id(x,y-1)]=v;else if(d===1)hE[id(x,y)]=v;else if(d===2)vE[id(x,y)]=v;else hE[id(x-1,y)]=v;};
// p noktasinda baska netlerin durumu: null=bos, 'H'/'V' = duz gecis, 'X'=dugum
function others(x,y,me){let h=0,v=0,o=0,own=0,netsH=0,netsV=0;for(let d=0;d<4;d++){const w=edgeOwner(x,y,d);if(!w)continue;if(w===me){own++;continue;}o++;if(d%2)netsH++;else netsV++;}
  if(!o)return 0;if(netsH===2&&netsV===0&&edgeOwner(x,y,1)===edgeOwner(x,y,3))return 1;if(netsV===2&&netsH===0&&edgeOwner(x,y,0)===edgeOwner(x,y,2))return 2;return 3;}
const hist=new Float32Array(W*H);
class Heap{constructor(){this.a=[];}push(k,v){const a=this.a;a.push([k,v]);let i=a.length-1;while(i){const p=(i-1)>>1;if(a[p][0]<=a[i][0])break;[a[p],a[i]]=[a[i],a[p]];i=p;}}pop(){const a=this.a,r=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1][0]<a[c][0])c++;if(a[i][0]<=a[c][0])break;[a[c],a[i]]=[a[i],a[c]];i=c;}}return r;}get size(){return this.a.length;}}
// hedef: pin veya ada; kaynak: net agacinin tum noktalari
function route(me,starts,goal,rip){
  // starts: [{x,y,dirs:[...] veya null}] goal(x,y,d)-> bool
  const best=new Map(),prev=new Map(),h=new Heap();
  const push=(c,x,y,d,from)=>{const k=id(x,y)*4+d;if(best.has(k)&&best.get(k)<=c)return;best.set(k,c);prev.set(k,from);h.push(c+goal.h(x,y),k);};
  for(const s of starts)for(const d of s.dirs)step(s.x,s.y,d,-1,0,null,true);
  function step(x,y,d,pd,c,from,first){const nx=x+DX[d],ny=y+DY[d];if(nx<2||ny<2||nx>=W-2||ny>=H-2)return;
    const own=edgeOwner(x,y,d);let cc=c;if(own&&own!==me){if(!rip)return;cc+=60;}
    if(own===me){ if(!first)return; return; }
    if(!first){ // x,y noktasinda donuyor muyuz?
      const o=others(x,y,me);if(o){const straight=pd===d;const ok=straight&&((d%2===1&&o===2)||(d%2===0&&o===1));if(!ok){if(!rip)return;cc+=50+hist[id(x,y)];}else cc+=2.2;}
      if(pd!==d)cc+=5;}
    else if(others(x,y,me)){ if(!rip)return;cc+=50; }
    const np=id(nx,ny);
    if(goal.at(nx,ny,d)){const o=others(nx,ny,me);if(o){if(!rip)return;cc+=50;}push(cc+1,nx,ny,d,from);return;}
    if(block[np]!==-1)return;
    cc+=1+soft[np]*0.5+hist[np]*0.2;
    // yakin paralel kablo cezasi
    if(d%2===1){if(hE[id(nx,ny-1)]&&hE[id(nx,ny-1)]!==me)cc+=.25;if(hE[id(nx,ny+1)]&&hE[id(nx,ny+1)]!==me)cc+=.25;}else{if(vE[id(nx-1,ny)]&&vE[id(nx-1,ny)]!==me)cc+=.25;if(vE[id(nx+1,ny)]&&vE[id(nx+1,ny)]!==me)cc+=.25;}
    push(cc,nx,ny,d,from);}
  while(h.size){const [,k]=h.pop();const d=k%4,p=k>>2,x=p%W,y=(p/W)|0;const c=best.get(k);
    if(goal.at(x,y,d)){const path=[[x,y]];let kk=k;for(;;){const f=prev.get(kk);const d0=kk%4,q=kk>>2;path.push([q%W-DX[d0],((q/W)|0)-DY[d0]]);if(f===null)break;kk=f;}return path;}
    if(best.get(k+0.5))continue;best.set(k+0.5,1);
    for(let nd=0;nd<4;nd++)if((nd+2)%4!==d)step(x,y,nd,d,c,k,false);}
  return null;}
const paths=new Map(); // net no -> list of paths
function pinDirs(p){return p.dir===4?[0,1,2,3]:[p.dir];}
const touched=[];
function islands(name){const N=nets.get(name),me=no(name);const par=new Map();const f=a=>{while(par.get(a)!==a)a=par.get(a);return a;};const add=a=>{if(!par.has(a))par.set(a,a);};
  const info=new Map();for(const p of N.pins){const k=id(p.x,p.y);add(k);info.set(k,{dirs:pinDirs(p),out:p.out});}for(const t of N.trees)for(const [x,y] of t.pts){const k=id(x,y);add(k);info.set(k,{dirs:[0,1,2,3]});}
  for(const k of ptsOf.get(name)||[]){add(k);if(!info.has(k))info.set(k,{dirs:[0,1,2,3]});}
  for(const k of [...par.keys()]){const x=k%W,y=(k/W)|0;for(let d=0;d<4;d++)if(edgeOwner(x,y,d)===me){const q=id(x+DX[d],y+DY[d]);if(par.has(q))par.set(f(k),f(q));}}
  const g=new Map();for(const k of par.keys()){const r=f(k);if(!g.has(r))g.set(r,{pts:[],starts:[],out:false,real:false});const o=g.get(r),i=info.get(k);const s={x:k%W,y:(k/W)|0,dirs:i.dirs};o.pts.push(s);o.starts.push(s);if(i.out)o.out=true;if(block[k]!==-1)o.real=true;}
  return [...g.values()];}
function routeNet(name,rip){const N=nets.get(name),me=no(name);paths.set(name,[]);
  // adalar: her pin ve her LED adasi
  let isl=islands(name);
  if(isl.length<2)return true;touched.push(name+'('+isl.length+')');
  const src=isl.findIndex(i=>i.out);const cur=isl.splice(src<0?0:src,1)[0];let tree=[...cur.starts];
  const ripped=new Set();
  while(isl.length){ // agaca en yakin adayi bagla
    let bi=-1,bd=1e9;isl.forEach((s,i)=>{for(const a of s.starts)for(const b of tree){const d=Math.abs(a.x-b.x)+Math.abs(a.y-b.y);if(d<bd){bd=d;bi=i;}}});
    const t=isl.splice(bi,1)[0];
    const goals=new Map();for(const s of tree)goals.set(id(s.x,s.y),s);
    const xs=tree.map(s=>s.x),ys=tree.map(s=>s.y);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const goal={at:(x,y,d)=>{const s=goals.get(id(x,y));return !!s&&s.dirs.includes((d+2)%4);},h:(x,y)=>Math.max(0,x0-x,x-x1)+Math.max(0,y0-y,y-y1)};
    let path=route(me,t.starts,goal,false);
    if(!path&&rip){path=route(me,t.starts,goal,true);}
    if(!path)return {fail:name,t};
    for(let i=0;i+1<path.length;i++){const [ax,ay]=path[i],[bx,by]=path[i+1];const d=bx>ax?1:bx<ax?3:by>ay?2:0;const o=edgeOwner(ax,ay,d);if(o&&o!==me){ripped.add(netList[o-1]);hist[id(ax,ay)]+=6;unroute(netList[o-1]);}
      setEdge(ax,ay,d,me);}
    path.forEach(([x,y],i)=>{const o=others(x,y,me);if(o){const mine=[0,1,2,3].filter(d=>edgeOwner(x,y,d)===me);const straight=mine.length===2&&(mine[0]+2)%4===mine[1];const ok=straight&&((mine[0]%2===1&&o===2)||(mine[0]%2===0&&o===1));if(!ok){hist[id(x,y)]+=8;for(let d=0;d<4;d++){const w=edgeOwner(x,y,d);if(w&&w!==me){ripped.add(netList[w-1]);unroute(netList[w-1]);}}}}});
    paths.get(name).push(path);
    // agaca ekle
    for(const s of t.starts)tree.push(s);
    path.forEach(([x,y],i)=>{if(i===0||i===path.length-1){return;}tree.push({x,y,dirs:[0,1,2,3]});});
  }
  return {ok:true,ripped:[...ripped]};}
const isFixed=new Set(fixed.map(([n,x,y,v])=>(v?'v':'h')+id(x,y)));
function unroute(name){const me=no(name);for(const p of paths.get(name)||[])for(let i=0;i+1<p.length;i++){const [ax,ay]=p[i],[bx,by]=p[i+1];const d=bx>ax?1:bx<ax?3:by>ay?2:0;setEdge(ax,ay,d,0);}
  paths.set(name,[]);}
const span=n=>{const N=nets.get(n);const a=[...N.pins.map(p=>[p.x,p.y]),...N.trees.flatMap(t=>t.pts)];const xs=a.map(p=>p[0]),ys=a.map(p=>p[1]);return Math.max(...xs)-Math.min(...xs)+Math.max(...ys)-Math.min(...ys);};
let queue=[...nets.keys()].sort((a,b)=>{const pa=/^(gp|lp)/.test(a)?0:1,pb=/^(gp|lp)/.test(b)?0:1;return pa-pb||span(a)-span(b);});
let iter=0,failed=[];
while(queue.length&&iter<6000){iter++;const n=queue.shift();const r=routeNet(n,true);if(r===true)continue;if(r.fail){console.log('OLMADI',n,JSON.stringify(r.t.starts.slice(0,2)));unroute(n);failed.push(n);continue;}for(const x of r.ripped)if(!queue.includes(x)){queue.push(x);}}
console.log('elle yol hatasi',tbad,'| yonlendiricinin tamamladigi net',new Set(touched).size,[...new Set(touched)].join(' ').slice(0,1500));
console.log('yineleme',iter,'basarisiz',failed.length,'kuyruk',queue.length);
// ucu bosta kalan kablolari kisalt
const keep=new Set(D.trunks.filter(t=>t.pts.length===2&&t.pts[0][0]===15).map(t=>t.net+id(...t.pts[0])));
let cut=0;for(let again=true;again;){again=false;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(block[id(x,y)]!==-1)continue;const by={};for(let d=0;d<4;d++){const o=edgeOwner(x,y,d);if(o)(by[o]=by[o]||[]).push(d);}for(const o in by)if(by[o].length===1&&!keep.has(netList[o-1]+id(x,y))){setEdge(x,y,by[o][0],0);cut++;again=true;}}}
// ayni noktada iki farkli net: yalniz duz kesisme serbest
let clash=0;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const by={};for(let d=0;d<4;d++){const o=edgeOwner(x,y,d);if(o)(by[o]=by[o]||[]).push(d);}const ks=Object.keys(by);if(ks.length>1){const ok=ks.length===2&&ks.every(k=>by[k].length===2&&(by[k][0]+2)%4===by[k][1]);if(!ok&&clash++<40)console.log('NOKTA CAKISMASI',x,y,ks.map(k=>netList[k-1]).join(' / '));}}
console.log('budanan',cut,'nokta cakismasi',clash);
// kablolari parca halinde cikar
const wires=[];
for(const [n] of nets){const me=no(n);const runs=[];
  const node=(x,y)=>{const ds=[0,1,2,3].filter(d=>edgeOwner(x,y,d)===me);return !(ds.length===2&&(ds[0]+2)%4===ds[1])||block[id(x,y)]!==-1;};
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    if(hE[id(x,y)]===me&&(hE[id(x-1,y)]!==me||node(x,y))){let e=x+1;while(hE[id(e,y)]===me&&!node(e,y))e++;wires.push([x,y,e,y,n]);}
    if(vE[id(x,y)]===me&&(vE[id(x,y-1)]!==me||node(x,y))){let e=y+1;while(vE[id(x,e)]===me&&!node(x,e))e++;wires.push([x,y,x,e,n]);}}}
// gercek motorla dogrula: once elemanlar sonra kablolar
const L=board.logic;let f1=0,f2=0;
for(const e of elems){if(!L.addElement(e.e,e.g.slice(),JSON.parse(JSON.stringify(Object.assign({dir:0},e.a))),e.n)){f1++;console.log('eleman konmadi',e.name,e.g);}}
for(const w of wires)if(!L.addWire({geo:[[w[0],w[1]],[w[2],w[3]]]})){f2++;if(f2<10)console.log('kablo konmadi',w);}
L.onCommit();
// baglanti denetimi
const st=board.storage;let wrong=0;const grpNet=new Map();
const conAt=(x,y)=>st.getConnectorAtPoint([x,y]);
for(const [n,N] of nets){const pts=[...N.pins.map(p=>[p.x,p.y]),...N.trees.flatMap(t=>t.pts)];if(pts.length<2)continue;if(0)continue;const gs=new Set(pts.map(p=>{const c=conAt(p[0],p[1]);return c&&c.group;}));if(gs.size!==1||gs.has(null)){wrong++;if(wrong<15)console.log('KOPUK',n,gs.size,gs.has(null));}
  for(const g of gs)if(g){if(grpNet.has(g)&&grpNet.get(g)!==n){wrong++;console.log('KISA DEVRE',n,grpNet.get(g));}grpNet.set(g,n);if(new Set(g.connectors).size!==pts.length){wrong++;console.log('fazla/eksik uc',n,new Set(g.connectors).size,pts.length);}}}
console.log('eleman',elems.length,'kablo',st.wiresGlo.length,'eleman hatasi',f1,'kablo hatasi',f2,'net hatasi',wrong,'motor hatasi',E.errors.length,E.errors.slice(0,3));
let ti=0;for(const t of D.texts){L.addText({geo:[t.x,t.y],text:t.text,size:t.size});}
const out=st.exportAll();
let len=0,cross=0;for(const w of wires)len+=w[2]-w[0]+w[3]-w[1];
console.log('toplam kablo boyu',len,'boyut',Math.max(...st.wiresGlo.map(w=>w.geo[1][0])),Math.max(...st.wiresGlo.map(w=>w.geo[1][1])),'json KB',(JSON.stringify(out).length/1024)|0);
fs.writeFileSync(__dirname+'/board.json',JSON.stringify(out));
fs.writeFileSync(__dirname+'/route.json',JSON.stringify({wires,failed}));
