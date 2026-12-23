// simulator.io ile ayni tik kurallari: iki asamali, kirli eleman kuyrugu, saat kenari devre durulunca
(function(root){
function Sim(design){
  const nets=new Map(), els=[]; const names=[];
  const net=n=>{let k=nets.get(n);if(k===undefined){k=names.length;nets.set(n,k);names.push(n);}return k;};
  // tek ucu olan net tahtada kablosuzdur: simulator.io onu izlemez
  const use={};const inc=n=>{if(n!==undefined&&n!=='1'){n=n.replace('~','');use[n]=(use[n]||0)+1;}};
  design.comps.forEach(c=>Object.values(c.pins).forEach(inc));design.leds.forEach(l=>inc(l.net));
  const readers=[];
  const IN={and:1,or:1,xor:1};
  const add=(c)=>{const e={t:c.type,name:c.name,in:[],neg:[],out:[],onet:[],oval:[],oneg:[],st:0,ckh:false,val:0};
    const inp=(p)=>{let n=c.pins[p],ng=false;if(n===undefined||n==='1'){e.in.push(-1);e.neg.push(n==='1');return;}if(n[0]==='~'){ng=true;n=n.slice(1);}e.in.push(net(n));e.neg.push(ng);};
    const out=(p,neg)=>{const n=c.pins[p];e.onet.push(n===undefined||use[n]<2?-1:net(n));e.oval.push(false);e.oneg.push(!!neg);};
    switch(c.type){
      case 'and':case 'or':case 'xor':for(let i=0;i<c.arg.inputSize;i++)inp('i'+i);out('o');break;
      case 'not':inp('i');out('o',true);break; case 'buffer':inp('i');out('o');break;
      case 'ffd':inp('d');inp('ck');out('q');out('nq',true);break;
      case 'halfadder':inp('a');inp('b');out('s');out('c');break;
      case 'fulladder':inp('a');inp('b');inp('ci');out('s');out('co');break;
      case 'decoder':for(let i=0;i<c.arg.decoderInputSize;i++)inp('i'+i);for(let i=0;i<(1<<c.arg.decoderInputSize);i++)out('o'+i);break;
      case 'mux':for(let i=0;i<(1<<c.arg.muxInputSize);i++)inp('d'+i);for(let i=0;i<c.arg.muxInputSize;i++)inp('s'+i);out('o');e.n=1<<c.arg.muxInputSize;break;
      case 'clock':inp('stp');out('c');break;
      case 'switch':case 'button':out('p');break;
      default:return null;}
    els.push(e);return e;};
  design.comps.forEach(add);
  design.leds.filter(l=>l.type==='button').forEach(l=>add({type:'button',name:l.name,pins:{p:l.net},arg:{}}));
  design.leds.forEach(l=>net(l.net));
  names.forEach(()=>readers.push([]));
  els.forEach((e,i)=>{e.id=i;new Set([...e.in,...e.onet]).forEach(n=>{if(n>=0)readers[n].push(e);});});
  const cnt=new Int32Array(names.length), pw=new Uint8Array(names.length);
  let dirty=[],mark=new Uint8Array(els.length),dg=[],gm=new Uint8Array(names.length);
  const S=this; S.names=names;S.els=els;S.byName=Object.fromEntries(els.map(e=>[e.name,e]));S.clockOn=false;S.allow=false;S.ticks=0;S.edges=0;
  const push=e=>{if(!mark[e.id]){mark[e.id]=1;dirty.push(e);}};
  const rd=(e,i)=>{const n=e.in[i];return (n<0?false:!!pw[n])!==e.neg[i];};
  const set=(e,i,v)=>{v=!!v;if(e.oneg[i])v=!v;if(e.oval[i]===v)return;e.oval[i]=v;const n=e.onet[i];if(n<0)return;cnt[n]+=v?1:-1;if(!gm[n]){gm[n]=1;dg.push(n);}};
  const tick=e=>{let r,n;switch(e.t){
    case 'and':r=true;for(let i=0;i<e.in.length;i++)r=r&&rd(e,i);set(e,0,r);break;
    case 'or':r=false;for(let i=0;i<e.in.length;i++)r=r||rd(e,i);set(e,0,r);break;
    case 'xor':r=false;for(let i=0;i<e.in.length;i++)r=r!==rd(e,i);set(e,0,r);break;
    case 'not':case 'buffer':set(e,0,rd(e,0));break;
    case 'ffd':{const d=rd(e,0),c=rd(e,1);if(c!==e.ckh&&!c)e.st=d;e.ckh=c;set(e,0,e.st);set(e,1,e.st);break;}
    case 'halfadder':n=rd(e,0)+rd(e,1);set(e,0,n&1);set(e,1,n>>1);break;
    case 'fulladder':n=rd(e,0)+rd(e,1)+rd(e,2);set(e,0,n&1);set(e,1,n>>1);break;
    case 'decoder':n=0;for(let i=0;i<e.in.length;i++)if(rd(e,i))n|=1<<i;for(let i=0;i<e.onet.length;i++)set(e,i,n===i);break;
    case 'mux':n=0;for(let i=0;i<e.in.length-e.n;i++)if(rd(e,e.n+i))n|=1<<i;set(e,0,rd(e,n));break;
    case 'clock':if(S.clockOn){if(S.allow){e.st=!e.st;if(!e.st)S.edges++;}}else e.st=false;set(e,0,e.st);break;
    case 'switch':break;
    case 'button':set(e,0,e.val);e.val=0;break;}};
  S.tick=()=>{S.ticks++;if(!dirty.length){S.allow=true;for(const e of els)if(e.t==='clock')push(e);if(!dirty.length)return;}
    const d=dirty;dirty=[];for(const e of d)mark[e.id]=0;for(const e of d)tick(e);
    for(const n of dg){gm[n]=0;pw[n]=cnt[n]>0?1:0;for(const e of readers[n])push(e);}dg.length=0;S.allow=false;};
  S.idle=()=>dirty.length===0;
  // yalnizca tempo zinciri calisiyorsa mantik durulmustur (ekrani okumak icin)
  S.quiet=()=>{for(const e of dirty)if(!/^(t[bsf]\d|slowg|fastg)/.test(e.name))return false;return true;};
  S.press=n=>{const e=S.byName[n];e.val=1;push(e);};
  S.toggle=n=>{const e=S.byName[n];e.val=1-e.val;set(e,0,e.val);push(e);};
  S.get=n=>pw[nets.get(n)];
  S.reset=()=>{cnt.fill(0);pw.fill(0);gm.fill(0);mark.fill(0);dirty=[];dg=[];S.ticks=S.edges=0;S.allow=false;for(const e of els){e.st=0;e.ckh=false;e.val=0;e.oval.fill(false);push(e);}};
  // baslangic: tum elemanlar kirli
  els.forEach(e=>{e.oval=e.oval.map(()=>false);push(e);});
}
if(typeof module!=='undefined')module.exports=Sim;else root.Sim=Sim;
})(this);
