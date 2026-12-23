// Insan gibi oynayan otomat: ritmi takip eder, dogru bolgenin ortasina nisan alir, zamanlamasi rastgele sapar (ms, 60 tik = 1 sn)
let sd0=12345;const U=()=>(sd0=(sd0*1103515245+12345)&0x7fffffff)/0x7fffffff,g=()=>Math.sqrt(-2*Math.log(1-U()*.999999))*Math.cos(6.2832*U());
function run(T,turns,sd,slow){const {build}=require(T+'/design'),Sim=require(T+'/sim'),{TG}=require(T+'/ref');const D=build(),nw=turns===16;const sc=[];
 for(let k=0;k<150;k++){const s=new Sim(D);s.clockOn=true;if(slow)s.toggle('SLOW');for(let i=0;i<200+k;i++)s.tick();s.press('START');
  const st=()=>s.get('Q0')+2*s.get('Q1')+4*s.get('Q2');let e=s.edges,b=-1,at=-1,seen=0,t=0;
  while(t++<9000){if(t===at)s.press('VITES');s.tick();
   if(s.edges!==e){e=s.edges;for(let i=0;i<0;i++);if(seen)b++;
     if(seen&&b>=0){const q=b>>2,p=b%4;if(q<turns&&p===TG[q]-1){const per=slow?44:nw&&q>7?20:26;at=t+Math.max(1,Math.round(per+(nw?.75:.5)*per+g()*sd*.06));}}}
   if(!seen&&s.get('n0')&&st()===5){seen=1;b=0;const p=0;if(TG[0]===1)at=t+40;}
   if(seen&&st()!==5)break;}
  let L=0;for(let i=0;i<(nw?5:4);i++)L+=s.get('L'+i)<<i;sc.push(L);}
 return (sc.reduce((a,x)=>a+x,0)/sc.length).toFixed(1)+'/'+turns+' ort, tam puan %'+Math.round(100*sc.filter(x=>x===turns).length/sc.length);}
for(const sd of [0,30,50,80,120])console.log('sapma',sd+'ms','| eski',run('../tools8',8,sd),'| yeni',run('../tools',16,sd),'| yeni yavas',run('../tools',16,sd,1));
