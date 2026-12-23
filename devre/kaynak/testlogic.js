const {build}=require('./design'),Sim=require('./sim'),{Ref,CODE}=require('./ref');
const o=JSON.parse(process.env.OPT||'{}');const D=build(o);
let rng=1;const R=()=>{rng=(rng*1103515245+12345)&0x7fffffff;return rng/0x7fffffff;};
const num=(s,p,n)=>{let v=0;for(let i=0;i<n;i++)v|=s.get(p+i)<<i;return v;};
let early=0,fin=[],per={},checks=0,edges=0,races=0,seen={},maxT=0,minT=1e9,trans={};
function compare(s,r,where){
  const o={st:num(s,'Q',3),p:s.get('P0')+2*s.get('P1'),t:num(s,'T',4),L:num(s,'L',5),G:num(s,'G',5)};
  const e={st:CODE[r.st],p:null,t:r.t,L:r.L,G:r.G};
  // P isikta/yarista anlamli; bekleme durumlarinda bir kenar gecikmeyle sifirlanir
  const lit=['ISIK1','ISIK2','KAYIT','DUELLO'].includes(r.st);
  if(o.st!==e.st||o.t!==e.t||(lit&&o.p!==r.p)) throw Error(where+' durum '+JSON.stringify({o,e,p:r.p,s:r.st}));
  if(!r.st.startsWith('ISIK')&&(o.L!==e.L||o.G!==e.G)) throw Error(where+' skor '+JSON.stringify({o,e}));
  if(['KAYIT','DUELLO'].includes(r.st)){const w=r.window();for(let j=0;j<4;j++){if(!!s.get('w'+j)!==w.includes(j))throw Error(where+' hedef');if(!!s.get('n'+j)!==(j===r.p))throw Error(where+' ibre');}}
  if(r.st==='SONUC'){if(!!s.get('LWIN')!==(r.L>r.G)||!!s.get('GWIN')!==(r.L<=r.G))throw Error(where+' kazanan');}
  if(!!s.get('m1')!==(r.st==='HATALI'))throw Error('hatali lamba');
  // hayalet hafizasi: sahibi olan yazmacin sirali icerigi
  if(['HAZIR','ISIK2','SONUC','HATALI'].includes(r.st)){const row=s.get('W')?'B':'A';const m=[...Array(16).keys()].map(i=>s.get(row+(15-i)));if(m.join()!==r.ghost.join())throw Error(where+' hafiza '+m+' / '+r.ghost);}
  checks++;
}
function run(seed,nEdges,skill,rate,slow){rng=seed;const s=new Sim(D),r=new Ref();s.clockOn=true;if(slow)s.toggle('SLOW');
  let e0=s.edges,S=false,V=false,last=0;
  // ilk durulma
  let pressedS=false,pressedV=false,onTime=0;
  for(let k=0;k<nEdges;){
    // rastgele anda tikla
    const before=s.edges;
    const race=['KAYIT','DUELLO'].includes(r.st),li=r.st.startsWith('ISIK');
    if(!pressedS&&!pressedV){
      if(!race&&!li&&R()<0.02){s.press('START');pressedS=true;}
      else if(race&&R()<rate){ if(r.window().includes(r.p)?(s.get('CLK')||R()<.15)&&R()<skill:R()<0.02){onTime=s.get('CLK');if(!onTime)early++;s.press('VITES');pressedV=true;} }
      else if(li&&R()<0.0015){s.press('VITES');pressedV=true;}
      else if(R()<0.0005){ if(R()<.5){s.press('START');pressedS=true;}else{onTime=s.get('CLK');s.press('VITES');pressedV=true;} }
    }
    s.tick();
    if(s.edges!==before){ // CLK dustu: bu kenarda ornekleniyor; tiklama kenardan once islenmisse sayilir
      const from=r.st; const wasT=r.t;r.step(pressedS,pressedV,onTime);if(r.st==='SONUC'&&from==='DUELLO'){fin.push([r.L,r.G]);} if(from!==r.st)trans[from+'>'+r.st]=(trans[from+'>'+r.st]||0)+1; seen[r.st]=1;
      pressedS=pressedV=false; 
      if(last){const h=wasT>7?'donus':'gidis';per[h]=per[h]||{};per[h][s.ticks-last]=(per[h][s.ticks-last]||0)+1;maxT=Math.max(maxT,s.ticks-last);minT=Math.min(minT,s.ticks-last);} last=s.ticks;
      // kenardan sonra durulana kadar bekle ve karsilastir (bu arada tiklama yok)
      let g=0;while(!s.idle()&&g++<400){const b=s.edges;s.tick();}
      compare(s,r,'seed'+seed+' kenar'+k);k++;edges++;
      // kalan yari periyotta rastgele bekleme
    }
  }
}
for(let i=1;i<=60;i++)run(i*7919,2000,[.3,.6,.9,1][i%4],[.02,.08,.2,.7][(i>>2)%4],process.env.SLOW==='1');
console.log('kenar',edges,'karsilastirma',checks,'periyot tik',minT,maxT);console.log(trans);console.log('erken basis',early,'biten duello',fin.length,'en yuksek',Math.max(...fin.map(f=>f[0])),'galibiyet',fin.filter(f=>f[0]>f[1]).length);console.log('beat suresi (tik) dagilimi',JSON.stringify(per));
console.log('FF',D.comps.filter(c=>c.type==='ffd').length,'eleman',D.comps.length,'LED/buton hucre',D.leds.reduce((a,l)=>a+l.cells.length,0));
