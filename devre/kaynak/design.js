// GHOST RACING - duzenli yerlesim: ustte oyun/skor/hafiza, ortada ana hat, altta beyin
// '~net' = girişte tersleyici, '1' = sabit 1 (bagli olmayan tersleyicili giris)
function build(opt={}){
  const comps=[],texts=[],leds=[],trunks=[],mods=[]; let mod='';
  const C=(type,name,x,y,pins,arg={})=>{comps.push({type,name,x,y,pins,arg:Object.assign({dir:0},arg),mod});};
  const T=(x,y,text,size=1)=>texts.push({x,y,text,size});
  const G=t=>(name,x,y,ins,out,dir=0)=>{const p={o:out};ins.forEach((n,i)=>p['i'+i]=n);C(t,name,x,y,p,{inputSize:ins.length,dir});};
  const AND=G('and'),OR=G('or'),XOR=G('xor');
  const FF=(name,x,y,d,ck,q,nq)=>C('ffd',name,x,y,Object.assign({d,ck},q?{q}:{},nq?{nq}:{}));
  const COL={g:'00ff00',r:'ff0000',b:'0000ff',y:'ffff00'};
  const SHAPE=(name,x,y,rows,net,color)=>{const cells=[];rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch==='#')cells.push([x+i,y+j]);}));leds.push({name,net,color:COL[color],type:'led',cells,mod});};
  const PAD=(name,x,y,w,h,net)=>{const cells=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++)cells.push([x+i,y+j]);leds.push({name,net,type:'button',cells,mod});};
  const P=(net,...pts)=>trunks.push({net,pts});           // elle cizilen kablo yolu
  const MOD=(name,x0,y0,x1,y1)=>{mod=name;mods.push({name,x0,y0,x1,y1});};

  // ================= ANA HAT =================
  const BUS={BIT:70,GBIT:71, m1:74,LWIN:75,GWIN:76,SWAP:77, sl1:80,sl2:81,sl3:82, w0:85,w1:86,w2:87,w3:88, n0:91,n1:92,n2:93,n3:94, SLIP:97,LEAD:98, CLK:101,RACE:102,LIGHTS:103,V:104,E:105, S:107,L:108,F:109,T3:110};
  const LBL={BIT:'isabet',GBIT:'hayalet biti',m1:'hatalı',LWIN:'kupa',GWIN:'hayalet',SWAP:'yeni rekor',sl1:'start 2',sl2:'start 3',sl3:'start 4',w0:'hedef 1',w1:'hedef 2',w2:'hedef 3',w3:'hedef 4',n0:'ibre 1',n1:'ibre 2',n2:'ibre 3',n3:'ibre 4',SLIP:'rüzgâr',LEAD:'öndesin',CLK:'SAAT',RACE:'yarış var',LIGHTS:'ışıklar',V:'V',E:'zamanında',S:'S',L:'ışık bitti',F:'yarış bitti',T3:'dönüş'};
  const BX=15, BE={BIT:152,GBIT:167,m1:112,LWIN:113,GWIN:114,SWAP:176,sl1:156,sl2:159,sl3:160,w0:246,w1:247,w2:248,w3:249,n0:151,n1:152,n2:153,n3:164,SLIP:236,LEAD:138,CLK:185,RACE:230,LIGHTS:121,V:62,E:50,S:42,L:155,F:250,T3:196};
  mod='BUS'; for(const n in BUS){P(n,[BX,BUS[n]],[BE[n],BUS[n]]);T(7,BUS[n],LBL[n],1);}
  const UP=(net,x,y)=>P(net,[x,BUS[net]],[x,y]);           // ana hattan dik kablo
  T(7,67.5,'ANA HAT',2);

  // ================= PIST (ekran) =================
  MOD('PIST',2,1,77,43);
  T(3,3,'GHOST RACING',3); T(3,6,'Saati sürekli çalıştır, sonra START',1);
  T(3,14,'HAYALET',2); T(3,36,'SEN',2);
  C('decoder','decG',20,15,{i0:'~G1',i1:'~G2',i2:'~G3',i3:'~G4',o15:'gp0',o14:'gp1',o13:'gp2',o12:'gp3',o11:'gp4',o10:'gp5',o9:'gp6',o8:'gp7',o7:'gp8'},{dir:1,decoderInputSize:4});
  C('decoder','decL',20,32,{i0:'L1',i1:'L2',i2:'L3',i3:'L4',o0:'lp0',o1:'lp1',o2:'lp2',o3:'lp3',o4:'lp4',o5:'lp5',o6:'lp6',o7:'lp7',o8:'lp8'},{dir:3,decoderInputSize:4});
  for(let k=0;k<9;k++){const cx=5+5*k,dx=21+k,r=k<4?k:8-k;
    SHAPE('gcar'+k,4+5*k,23,['.##.','####'],'gp'+k,'b'); SHAPE('lcar'+k,4+5*k,26,['.##.','####'],'lp'+k,'g');
    if(k===4){P('gp4',[dx,18],[dx,23]);P('lp4',[dx,32],[dx,27]);}
    else{P('gp'+k,[dx,18],[dx,19+r],[cx,19+r],[cx,23]);P('lp'+k,[dx,32],[dx,31-r],[cx,31-r],[cx,27]);}}
  T(48.5,24.5,'🏁',3);
  C('segmentdisplay','segG',48,1,{b4:'G4',b3:'G3',b2:'G2',b1:'G1',b0:'G0'},{segmentDisplay:'b8'}); T(57,3,'hayalet skoru',1);
  C('segmentdisplay','segL',48,27,{b4:'L4',b3:'L3',b2:'L2',b1:'L1',b0:'L0'},{segmentDisplay:'b8'}); T(57,33.5,'senin skorun',1);
  // skor bitleri: ustte hayalet, altta sen. Araba her 2 puanda bir kademe ilerler
  for(let i=0;i<5;i++){const yg=14-i,yl=40-i,gx=88-i,a=14+5*i,b=42+5*i;
    if(i){P('G'+i,[32-i,15],[32-i,yg],[gx,yg]);P('L'+i,[25+i,35],[25+i,yl],[gx,yl]);}
    P('G'+i,[55-i,9],[55-i,yg],[gx,yg],[gx,a],[111,a],[111,a+1],[110,a+1]); P('L'+i,[55-i,35],[55-i,yl],[gx,yl],[gx,b],[111,b],[111,b+1],[110,b+1]);
    P('G'+i,[91,a],[91,a+1],[93,a+1]); P('L'+i,[91,b],[91,b+1],[93,b+1]);}
  SHAPE('ghostIcon',58,15,['..####..','.######.','##.##.##','##.##.##','########','########','########','##.##.##'],'GWIN','b');
  SHAPE('cup',57,24,['#.######.#','#.######.#','##########','..######..','...####...','....##....','....##....','..######..'],'LWIN','y');
  SHAPE('foul',49,16,['##..##','.####.','..##..','.####.','##..##'],'m1','r');
  T(66,16,'Hayalet',1); T(66.5,28,'Kupa',1); T(48.6,21.8,'Hatalı',1);
  P('m1',[75,BUS.m1],[75,23],[56,23],[56,20],[54,20]); P('LWIN',[76,BUS.LWIN],[76,26],[66,26]); P('GWIN',[77,BUS.GWIN],[77,19],[65,19]);

  // ================= 5 ISABET (kumanda) =================
  MOD('ISABET',1,44,74,68);
  T(3,45.5,'START',2); PAD('START',4,48,6,3,'SRAW'); T(3,53.5,'VİTES',2); PAD('VITES',4,56,8,4,'VRAW');
  T(11.6,46.5,'Start',1);T(11.6,49.5,'Hedef',1);T(11.6,52.5,'İbre',1);
  for(let j=0;j<4;j++){const c=17+7*j;
    SHAPE('sl'+j,c,46,['####','####'],j?'sl'+j:'LIGHTS','r'); SHAPE('w'+j,c,49,['####','####'],'w'+j,'y'); SHAPE('n'+j,c,52,['####','####'],'n'+j,'g');
    const s=j?'sl'+j:'LIGHTS'; P(s,[c+5,BUS[s]],[c+5,46],[c+3,46]);
    P('w'+j,[c+4,BUS['w'+j]],[c+4,49],[c+3,49]); P('w'+j,[c+4,55],[c+3,55],[c+3,56]);
    P('n'+j,[c+1,BUS['n'+j]],[c+1,53]); P('n'+j,[c+2,53],[c+2,56]);
    AND('h'+j,c+2,56,['w'+j,'n'+j],'h'+j,1);
    P('h'+j,[c+3,58],[c+3,63-j],[47,63-j]);}
  T(47,45,'5 İSABET',2); T(11.6,44,'Tempo',1); SHAPE('tempo',17,44,['#'.repeat(25)],'CLK','b'); UP('CLK',45,44); P('CLK',[45,44],[41,44]);
  OR('hm',47,60,['h3','h2','h1','h0'],'MATCH'); AND('hn',53,60,['MATCH','V','~K','E'],'HN'); UP('E',50,63); P('E',[50,63],[53,63]);
  OR('b1',57,60,['HN','H'],'BIT'); AND('b2',63,60,['BIT','RACE','~n3'],'dH'); FF('H',68,60,'dH','CLK','H');
  OR('k1',57,50,['V','K'],'k1'); AND('k2',63,50,['k1','RACE','~n3'],'dK'); FF('K',68,50,'dK','CLK','K');
  UP('V',51,50); P('V',[51,50],[57,50]); P('V',[51,61],[53,61]);
  P('K',[72,50],[73,50],[73,48],[52,48],[52,62],[53,62]); P('K',[52,51],[57,51]);
  P('H',[72,60],[73,60],[73,58],[56,58],[56,61],[57,61]);
  UP('RACE',61,51); P('RACE',[61,51],[63,51]); P('RACE',[61,61],[63,61]);
  UP('n3',62,52); P('n3',[62,52],[63,52]); P('n3',[62,62],[63,62]);
  UP('CLK',67,52); P('CLK',[67,52],[68,52]); P('CLK',[67,62],[68,62]);
  UP('BIT',60,55); P('BIT',[60,55],[59,55]); SHAPE('hit',58,54,['##','##'],'BIT','g'); T(52.6,55,'İsabet',1);
  T(68,54.5,'K: basıldı',1); T(68,64.5,'H: isabet',1);

  // ================= 6 SKOR =================
  MOD('SKOR',78,1,147,68);
  T(92,3,'6 SKOR VE KARŞILAŞTIRMA',2); T(92,12,'hayaletin sayacı',1); T(92,40.5,'senin sayacın',1);
  UP('BIT',78,46); UP('n3',79,17); UP('GBIT',80,18);
  AND('Ge',81,17,['n3','GBIT'],'Gc0'); P('n3',[79,17],[81,17]); P('GBIT',[80,18],[81,18]); P('Gc0',[83,17],[93,17]);
  AND('Le',81,45,['n3','BIT'],'Lc0'); P('n3',[79,45],[81,45]); P('BIT',[78,46],[81,46]); P('Lc0',[83,45],[93,45]);
  UP('LIGHTS',98,16); UP('CLK',104,17);
  for(const [t,y0] of [['G',15],['L',43]])for(let i=0;i<5;i++){const y=y0+5*i;
    C('halfadder',t+'ha'+i,93,y,Object.assign({a:t+i,b:t+'c'+i,s:t+'s'+i},i<4?{c:t+'c'+(i+1)}:{}));
    AND(t+'cl'+i,100,y,[t+'s'+i,'~LIGHTS'],'d'+t+i); P('LIGHTS',[98,y+1],[100,y+1]);
    FF(t+i,106,y,'d'+t+i,'CLK',t+i); P('CLK',[104,y+2],[106,y+2]);
    if(i<4)P(t+'c'+(i+1),[96,y+2],[97,y+2],[97,y+3],[90,y+3],[90,y+7],[93,y+7]);}
  const FY=i=>15+5*i;
  for(let i=0;i<5;i++){C('fulladder','fa'+i,124,FY(i),{a:'G'+i,b:'~L'+i,ci:i===0?'1':'cc'+i,s:'sd'+i,co:'cc'+(i+1)});
    P('G'+i,[111,FY(i)],[124,FY(i)]); P('L'+i,[111,43+5*i],[115+i,43+5*i],[115+i,FY(i)+1],[124,FY(i)+1]);
    if(i<4)P('cc'+(i+1),[127,FY(i)+2],[128,FY(i)+2],[128,FY(i)+3],[122,FY(i)+3],[122,FY(i)+7],[124,FY(i)+7]);}
  T(117,12,'hayalet − sen',1);
  OR('ne',133,23,['sd0','sd1','sd2','sd3','sd4'],'NE');
  P('sd0',[127,15],[131,15],[131,23],[133,23]);P('sd1',[127,20],[130,20],[130,24],[133,24]);P('sd2',[127,25],[133,25]);P('sd3',[127,30],[130,30],[130,26],[133,26]);P('sd4',[127,35],[131,35],[131,27],[133,27]);
  AND('sl',139,23,['NE','cc5'],'SLIP'); C('not','ld',133,37,{i:'cc5',o:'LEAD'}); P('cc5',[127,37],[133,37]); P('cc5',[129,37],[129,40],[137,40],[137,24],[139,24]);
  UP('LEAD',138,37); P('LEAD',[135,37],[138,37]); UP('SLIP',143,23); P('SLIP',[141,23],[143,23]);
  SHAPE('ledLead',139,48,['##'],'LEAD','g'); P('LEAD',[138,48],[139,48]); T(139,50,'öndesin',1);
  SHAPE('ledSlip',144,20,['##'],'SLIP','b'); P('SLIP',[143,23],[143,20],[144,20]); T(139,18,'rüzgâr',1);

  // ================= 7 HAFIZA =================
  MOD('HAFIZA',149,1,284,68);
  T(152,3,'7 HAYALETİN HAFIZASI',2); T(152,6,'16 tur = 16 bit = 2 byte. İki yazmaç: biri hayalet, diğeri sen.',1);
  const OW={A:['W','~W'],B:['~W','W']};
  for(const [r,y] of [['A',16],['B',36]]){
    T(155,y-5,'Yazmaç '+r,1);
    AND('g'+r+'1',158,y-1,['BIT',OW[r][0]],'g'+r+'1'); AND('g'+r+'2',158,y+3,[OW[r][1],r+'15'],'g'+r+'2'); OR('g'+r+'o',164,y,['g'+r+'1','g'+r+'2'],'d'+r);
    P('BIT',[152,y-1],[158,y-1]); P('W',[153,y],[158,y]); P('W',[153,y+3],[158,y+3]);
    P('g'+r+'1',[160,y-1],[162,y-1],[162,y],[164,y]); P('g'+r+'2',[160,y+3],[162,y+3],[162,y+1],[164,y+1]);
    for(let i=0;i<16;i++){const x=171+7*i; FF(r+i,x,y,i?r+(i-1):'d'+r,'SCK',r+i); P(i?r+(i-1):'d'+r,[i?x-3:166,y],[x,y]); P('SCK',[x-1,y+5],[x-1,y+2],[x,y+2]);
      SHAPE('mem'+r+i,x+4,y-5,['##','##'],r+i,'r'); P(r+i,[x+5,y],[x+5,y-4]);if(i===15)P(r+i,[x+4,y],[x+5,y]);}
    P('SCK',[168,y+5],[275,y+5]);
    P(r+'15',[281,y],[282,y],[282,y+7],[156,y+7],[156,y+4],[158,y+4]);}
  UP('BIT',152,15); P('W',[153,54],[153,16]);
  OR('gbit',164,29,['gA2','gB2'],'GBIT'); P('gA2',[162,19],[162,29],[164,29]); P('gB2',[161,39],[161,30],[164,30]);
  P('GBIT',[166,29],[167,29],[167,BUS.GBIT]);
  AND('sck',160,58,['CLK','n3'],'SCK'); UP('CLK',157,58); P('CLK',[157,58],[160,58]); UP('n3',158,59); P('n3',[158,59],[160,59]); P('SCK',[162,58],[168,58],[168,21]); T(153,62.5,'her tur 1 kez kaydır',1);
  XOR('wx',178,57,['SWAP','W'],'dW'); FF('W',186,57,'dW','CLK','W','Wn');
  UP('SWAP',176,57); P('SWAP',[176,57],[178,57]); UP('CLK',184,59); P('CLK',[184,59],[186,59]); P('W',[190,57],[192,57],[192,54],[153,54]); P('W',[174,54],[174,58],[178,58]);
  SHAPE('ownB',195,57,['##'],'W','b'); P('W',[192,57],[195,57]); T(198,57,'hayalet B yazmacında',1);
  SHAPE('ownA',195,60,['##'],'Wn','b'); P('Wn',[190,59],[193,59],[193,60],[195,60]); T(198,60,'hayalet A yazmacında',1);
  T(178,63.5,'W: hangi yazmaç hayalet?',1);

  // ================= 1 GIRIS =================
  const Y=113;
  MOD('GIRIS',1,Y-1,34,Y+50);
  T(7,Y+1,'1 GİRİŞ',2);
  P('SRAW',[4,49],[2,49],[2,Y+8],[9,Y+8]); P('VRAW',[5,59],[5,Y+17],[9,Y+17]);
  FF('sa',9,Y+6,'sb_n','SRAW','sa'); FF('sb',19,Y+6,'sa','CLK','sb','sb_n'); XOR('sx',27,Y+6,['sb','sa'],'S');
  FF('va',9,Y+15,'vb_n','VRAW','va'); FF('vb',19,Y+15,'va','CLK','vb','vb_n'); XOR('vx',27,Y+15,['vb','va'],'V');
  for(const [t,y,o,ox] of [['s',Y+6,'S',31],['v',Y+15,'V',33]]){
    P(t+'a',[13,y],[19,y]);P(t+'a',[15,y],[15,y-2],[25,y-2],[25,y+1],[27,y+1]);P(t+'b',[23,y],[27,y]);
    P(t+'b_n',[23,y+2],[24,y+2],[24,y+4],[7,y+4],[7,y],[9,y]);P('CLK',[17,y+2],[19,y+2]);P(o,[29,y],[ox,y],[ox,BUS[o]]);}
  T(7,Y+21.5,'tek sinyal',1);
  // ilk basis aninda tempo isigi yaniyor muydu? (V yukselirken CLK'yi ornekler)
  FF('E',21,Y+21,'CLK','~V','E'); P('CLK',[17,Y+21],[21,Y+21]); P('V',[33,Y+15],[33,Y+20],[19,Y+20],[19,Y+23],[21,Y+23]); P('E',[25,Y+21],[34,Y+21],[34,BUS.E]); T(26,Y+23,'zamanlama',1);
  // saat
  T(7,Y+26,'SAAT',2);
  C('clock','CLKGEN',6,Y+28,{c:'CLK'}); P('CLK',[10,Y+30],[17,Y+30],[17,BUS.CLK]);
  const N1=opt.n1||8,N2=opt.n2||12,N3=opt.n3||3; let prev='CLK';
  const chain=(pre,n,y0)=>{for(let i=0;i<n;i++){const rr=(i/4)|0,cc=i%4,x=19+4*cc,y=y0+2*rr;C('buffer',pre+i,x,y,{i:prev,o:pre+i});
      if(cc)P(prev,[x-2,y],[x,y]); else if(rr)P(prev,[33,y-2],[34,y-2],[34,y-1],[18,y-1],[18,y],[19,y]); else P(prev,pre==='tb'?[17,y]:[14,y],[x,y]); prev=pre+i;}};
  chain('tb',N1,Y+30); const base=prev,bx=21+4*((N1-1)%4);
  AND('slowg',12,Y+38,[base,'SLOW'],'slow0'); P(base,[bx,Y+32],[bx+1,Y+32],[bx+1,Y+35],[10,Y+35],[10,Y+38],[12,Y+38]); prev='slow0';
  chain('ts',N2,Y+38); C('switch','SLOW',8,Y+41,{p:'SLOW'}); P('SLOW',[8,Y+41],[10,Y+41],[10,Y+39],[12,Y+39]); T(7,Y+43.5,'yavaş mod',1);
  AND('fastg',12,Y+46,[base,'~T3'],'fast0'); P(base,[10,Y+36],[6,Y+36],[6,Y+46],[12,Y+46]); P('T3',[35,BUS.T3],[35,Y+48],[10,Y+48],[10,Y+47],[12,Y+47]); prev='fast0';
  chain('tf',N3,Y+46); T(7,Y+49.5,'dönüşte tempo hızlanır',1);

  // ================= 2 DURUM MAKINESI =================
  MOD('FSM',36,Y-1,115,Y+50);
  T(66,Y+1,'2 DURUM MAKİNESİ',2);
  C('mux','mx',44,Y+8,{o:'X',d0:'S',d1:'S',d2:'F',d3:'L',d4:'L',d5:'F',d6:'S',d7:'S',s0:'Q0',s1:'Q1',s2:'Q2'},{muxInputSize:3});
  UP('S',42,Y+16);UP('F',41,Y+14);UP('L',40,Y+13);
  [['S',42,[0,1,6,7]],['F',41,[2,5]],['L',40,[3,4]]].forEach(([n,x,a])=>a.forEach(k=>P(n,[x,Y+9+k],[44,Y+9+k])));
  P('X',[48,Y+9],[72,Y+9],[72,Y+45]); T(59.5,Y+7.6,'X: ilerle',1);
  C('decoder','decQ',44,Y+20,{i0:'Q0',i1:'Q1',i2:'Q2',o0:'m0',o1:'m1',o2:'m2',o3:'m3',o4:'m4',o5:'m5',o6:'m6',o7:'m7'},{decoderInputSize:3});
  const SN=['000 Bekle','001 Hatalı','010 Düello','011 Işık 2','100 Işık 1','101 Kayıt','110 Sonuç','111 Hazır'];
  const MX=i=>51+i;
  for(let i=0;i<8;i++){P('m'+i,[47,Y+21+i],[MX(i),Y+21+i]);const ly=Y+33+2*i;SHAPE('st'+i,48,ly,['#'],'m'+i,i===1?'r':(i===2||i===7?'b':(i===5?'g':'y')));T(40,ly,SN[i],1);P('m'+i,[48,ly],[MX(i),ly]);}
  const TAP=(m,y,x=66)=>P('m'+m,[MX(m),y],[x,y]);
  const span={0:[Y+13,Y+33],1:[Y+21,Y+35],2:[Y+14,Y+44],3:[Y+24,Y+39],4:[Y+18,Y+41],5:[Y+24,Y+48],6:[Y+27,Y+49],7:[Y+15,Y+50]};
  for(const i in span)P('m'+i,[MX(+i),Math.min(span[i][0],Y+21+ +i)],[MX(+i),Math.max(span[i][1],Y+33+2*i)]);
  UP('V',62,Y+35); UP('LEAD',63,Y+48); UP('CLK',93,Y+15); P('CLK',[93,Y+15],[93,Y+36]);
  // T2
  OR('f1',66,Y+13,['m0','m2','m7'],'f1');TAP(0,Y+13);TAP(2,Y+14);TAP(7,Y+15); AND('f3',66,Y+17,['V','m4'],'f3');P('V',[62,Y+17],[66,Y+17]);TAP(4,Y+18);
  // T1
  OR('f6',66,Y+22,['m1','m5'],'f6');TAP(1,Y+22);TAP(5,Y+23); AND('f8',66,Y+28,['V','m3'],'f8');P('V',[62,Y+28],[66,Y+28]);TAP(3,Y+29);
  // T0
  OR('lt',66,Y+31,['m3','m4'],'LIGHTS');TAP(3,Y+31);TAP(4,Y+32); 
  const row=(k,y,a,b,Q,ry)=>{ // VE -> VEYA -> XOR -> FF
    OR('o'+k,81,y,[a,b],'T'+k+'x'); XOR('x'+k,87,y,['T'+k+'x','Q'+k],'dQ'+k); FF('Q'+k,95,y,'dQ'+k,'CLK','Q'+k);
    P('T'+k+'x',[83,y],[87,y]);P('dQ'+k,[89,y],[95,y]);P('CLK',[93,y+2],[95,y+2]);
    P('Q'+k,[99,y],[101+(2-k),y],[101+(2-k),ry],[[47,46,45][k],ry],[[47,46,45][k],Y+8]); P('Q'+k,[[47,46,45][k],ry],[39-k,ry],[39-k,Y+23+k],[44,Y+23+k]);
    P('Q'+k,[100,y],[100,y+4],[85,y+4],[85,y+1],[87,y+1]);};
  AND('f2',75,Y+13,['f1','X'],'f2');P('f1',[68,Y+13],[75,Y+13]);P('X',[72,Y+14],[75,Y+14]);P('f2',[77,Y+13],[81,Y+13]);P('f3',[68,Y+17],[79,Y+17],[79,Y+14],[81,Y+14]); row(2,Y+13,'f2','f3','Q2',Y+4);
  AND('f7',75,Y+22,['f6','X'],'f7');P('f6',[68,Y+22],[75,Y+22]);P('X',[72,Y+23],[75,Y+23]);P('f7',[77,Y+22],[81,Y+22]);P('f8',[68,Y+28],[79,Y+28],[79,Y+23],[81,Y+23]); row(1,Y+22,'f7','f8','Q1',Y+5);
  AND('f11',75,Y+31,['LIGHTS','X','~V'],'f11');P('LIGHTS',[68,Y+31],[75,Y+31]);P('X',[72,Y+32],[75,Y+32]);P('V',[62,Y+33],[75,Y+33]);P('f11',[77,Y+31],[81,Y+31]);
  AND('f12',75,Y+36,['X','m6'],'f12');P('X',[72,Y+36],[75,Y+36]);TAP(6,Y+37,75);P('f12',[77,Y+36],[79,Y+36],[79,Y+32],[81,Y+32]); row(0,Y+31,'f11','f12','Q0',Y+6);
  T(95,Y+12,'Q2',1);T(95,Y+21,'Q1',1);T(95,Y+30,'Q0',1);
  // cikislar
  OR('rc',66,Y+40,['m2','m5'],'RACE');TAP(2,Y+40);TAP(5,Y+41);
  AND('lw',66,Y+44,['m6','LEAD'],'LWIN');TAP(6,Y+44);P('LEAD',[63,Y+45],[66,Y+45]); 
  AND('gw0',66,Y+47,['~LEAD','m6'],'gw0');P('LEAD',[63,Y+47],[66,Y+47]);TAP(6,Y+48);
  OR('sw1',75,Y+42,['m5','LWIN'],'sw1');TAP(5,Y+42,75);P('LWIN',[68,Y+44],[73,Y+44],[73,Y+43],[75,Y+43]); AND('sw',81,Y+42,['sw1','X'],'SWAP');P('sw1',[77,Y+42],[81,Y+42]);P('X',[72,Y+45],[79,Y+45],[79,Y+43],[81,Y+43]);
  OR('gw',75,Y+47,['gw0','m7'],'GWIN');P('gw0',[68,Y+47],[75,Y+47]);P('m7',[58,Y+50],[71,Y+50],[71,Y+48],[75,Y+48]);
  // cikis kablolari sagdan yukari
  P('LIGHTS',[70,Y+31],[70,Y+38],[109,Y+38],[109,BUS.LIGHTS]); P('RACE',[68,Y+40],[110,Y+40],[110,BUS.RACE]);
  P('SWAP',[83,Y+42],[111,Y+42],[111,BUS.SWAP]); P('LWIN',[73,Y+44],[113,Y+44],[113,BUS.LWIN]); P('GWIN',[77,Y+47],[114,Y+47],[114,BUS.GWIN]);
  P('m1',[52,Y+20],[112,Y+20],[112,BUS.m1]);
  P('m1',[52,Y+20],[52,Y+22]);

  // ================= 3 RITIM =================
  MOD('RITIM',117,Y-1,161,Y+50);
  T(123,Y+1,'3 RİTİM',2);
  UP('RACE',119,Y+16); UP('LIGHTS',120,Y+36); UP('CLK',133,Y+17);
  OR('rn',123,Y+7,['RACE','LIGHTS'],'RUN');P('RACE',[119,Y+7],[123,Y+7]);P('LIGHTS',[120,Y+8],[123,Y+8]);
  AND('p1',129,Y+7,['RUN','~P0'],'dP0');P('RUN',[125,Y+7],[129,Y+7]); FF('P0',135,Y+7,'dP0','CLK','P0');P('dP0',[131,Y+7],[135,Y+7]);P('CLK',[133,Y+9],[135,Y+9]);
  XOR('p2',123,Y+15,['P1','P0'],'p2'); AND('p3',129,Y+15,['p2','RUN'],'dP1');P('p2',[125,Y+15],[129,Y+15]);P('RUN',[127,Y+7],[127,Y+16],[129,Y+16]); FF('P1',135,Y+15,'dP1','CLK','P1');P('dP1',[131,Y+15],[135,Y+15]);P('CLK',[133,Y+17],[135,Y+17]);
  P('P0',[139,Y+7],[141,Y+7],[141,Y+5],[128,Y+5],[128,Y+8],[129,Y+8]); P('P0',[141,Y+7],[141,Y+12],[122,Y+12],[122,Y+16],[123,Y+16]);
  P('P1',[139,Y+15],[140,Y+15],[140,Y+13],[121,Y+13],[121,Y+15],[123,Y+15]);
  C('decoder','decP',145,Y+7,{i0:'P0',i1:'P1',i2:'~RACE',o0:'n0',o1:'n1',o2:'n2',o3:'n3',o7:'L'},{decoderInputSize:3});
  P('P0',[141,Y+10],[145,Y+10]);P('P1',[140,Y+13],[143,Y+13],[143,Y+11],[145,Y+11]);P('RACE',[119,Y+16],[119,Y+20],[144,Y+20],[144,Y+12],[145,Y+12]);
  for(let j=0;j<4;j++)P('n'+j,[148,Y+8+j],[151+j,Y+8+j],[151+j,BUS['n'+j]]); P('L',[148,Y+15],[155,Y+15],[155,BUS.L]);
  T(129,Y+25,'start ışıkları',1); T(135,Y+6,'P0',1);T(135,Y+14,'P1',1);
  OR('l1a',129,Y+28,['P0','P1'],'l1a'); AND('l1',135,Y+27,['LIGHTS','l1a'],'sl1'); AND('l2',135,Y+31,['LIGHTS','P1'],'sl2'); AND('l3',135,Y+35,['LIGHTS','P1','P0'],'sl3');
  P('P0',[141,Y+12],[141,Y+22],[126,Y+22],[126,Y+37],[135,Y+37]);P('P0',[126,Y+28],[129,Y+28]); P('P1',[140,Y+15],[140,Y+23],[127,Y+23],[127,Y+36],[135,Y+36]);P('P1',[127,Y+29],[129,Y+29]);P('P1',[127,Y+32],[135,Y+32]);
  P('l1a',[131,Y+28],[135,Y+28]);P('LIGHTS',[120,Y+27],[135,Y+27]);P('LIGHTS',[120,Y+31],[135,Y+31]);P('LIGHTS',[120,Y+35],[135,Y+35]);
  [['sl1',Y+27,156],['sl2',Y+31,159],['sl3',Y+35,160]].forEach(([n,y,x])=>P(n,[137,y],[x,y],[x,BUS[n]]));

  // ================= 4 TUR VE PIST =================
  MOD('TUR',163,Y-1,251,Y+50);
  T(199,Y+1,'4 TUR SAYACI VE PİST',2);
  UP('n3',164,Y+16);UP('RACE',178,Y+35);UP('CLK',185,Y+36);
  XOR('t1',174,Y+7,['n3','T0'],'t1x');P('n3',[164,Y+7],[174,Y+7]);
  AND('t3',168,Y+16,['n3','T0'],'tc1');P('n3',[164,Y+16],[168,Y+16]);XOR('t4',174,Y+16,['tc1','T1'],'t4x');P('tc1',[170,Y+16],[174,Y+16]);
  AND('t6',168,Y+25,['tc1','T1'],'tc2');P('tc1',[171,Y+16],[171,Y+21],[165,Y+21],[165,Y+25],[168,Y+25]);XOR('t7',174,Y+25,['tc2','T2'],'t7x');P('tc2',[170,Y+25],[174,Y+25]);
  AND('t8',168,Y+34,['tc2','T2'],'tc3');P('tc2',[171,Y+25],[171,Y+30],[165,Y+30],[165,Y+34],[168,Y+34]);XOR('t9',174,Y+34,['tc3','T3'],'t9x');P('tc3',[170,Y+34],[174,Y+34]);
  [0,1,2,3].forEach(i=>{const y=Y+7+9*i,x=['t1x','t4x','t7x','t9x'][i];AND('tr'+i,180,y,[x,'RACE'],'dT'+i);P(x,[176,y],[180,y]);P('RACE',[178,y+1],[180,y+1]);FF('T'+i,187,y,'dT'+i,'CLK','T'+i);P('dT'+i,[182,y],[187,y]);P('CLK',[185,y+2],[187,y+2]);
    P('T'+i,[191,y],[192,y],[192,y-2],[172,y-2],[172,y+1],[174,y+1]);});
  P('T0',[172,Y+8],[172,Y+11],[166,Y+11],[166,Y+17],[168,Y+17]);P('T1',[172,Y+17],[172,Y+20],[166,Y+20],[166,Y+26],[168,Y+26]);P('T2',[172,Y+26],[172,Y+29],[166,Y+29],[166,Y+35],[168,Y+35]);
  // donus: T3=1 olunca pist tersten okunur
  [0,1,2].forEach(k=>{const y=Y+7+9*k;XOR('mr'+k,198,y,['T'+k,'T3'],'U'+k);P('T'+k,[192,y],[198,y]);P('T3',[196,y+1],[198,y+1]);});
  P('T3',[191,Y+34],[196,Y+34],[196,BUS.T3]); SHAPE('ledT3',197,Y+38,['##'],'T3','b'); P('T3',[196,Y+38],[197,Y+38]); T(200,Y+38,'dönüş',1);
  C('decoder','decT',207,Y+11,{i0:'U0',i1:'U1',i2:'U2',o0:'t0',o1:'t1',o2:'t2',o3:'t3',o4:'t4',o5:'t5',o6:'t6',o7:'t7'},{decoderInputSize:3});
  P('U0',[200,Y+7],[205,Y+7],[205,Y+14],[207,Y+14]);P('U1',[200,Y+16],[204,Y+16],[204,Y+15],[207,Y+15]);P('U2',[200,Y+25],[205,Y+25],[205,Y+16],[207,Y+16]);
  T(213,Y+9.5,'tabela',1); [0,1,2,3].forEach(i=>T(187,Y+6+9*i,'T'+i,1));
  const tx=k=>216+k;
  for(let k=0;k<8;k++){SHAPE('tl'+k,213,Y+12+k,['#'],'t'+k,'y');P('t'+k,[210,Y+12+k],[213,Y+12+k]);P('t'+k,[213,Y+12+k],[tx(k),Y+12+k]);}
  const TT=(k,y)=>{P('t'+k,[tx(k),Y+12+k],[tx(k),y]);P('t'+k,[tx(k),y],[226,y]);};
  OR('g1',226,Y+7,['t2','t4','t6'],'u1');TT(2,Y+7);TT(4,Y+8);TT(6,Y+9); OR('g2',226,Y+21,['t0','t5'],'u2');TT(0,Y+21);TT(5,Y+22); OR('g3',226,Y+28,['t1','t3','t7'],'u3');TT(1,Y+28);TT(3,Y+29);TT(7,Y+30);
  AND('fin',226,Y+41,['t0','T3','n3'],'F');P('t0',[216,Y+21],[216,Y+41],[226,Y+41]);P('T3',[196,Y+38],[196,Y+42],[226,Y+42]);P('n3',[164,Y+16],[164,Y+43],[226,Y+43]);P('F',[228,Y+41],[250,Y+41],[250,BUS.F]);
  const tg=k=>k==='3'?'w3':'tgt'+k; UP('RACE',230,Y+29);UP('SLIP',236,Y+26);
  [['1',7],['2',21],['3',28]].forEach(([k,d])=>{const y=Y+d;AND('g'+k+'r',232,y,['u'+k,'RACE'],tg(k));P('u'+k,[228,y],[232,y]);P('RACE',[230,y+1],[232,y+1]);
    AND('s'+k,238,y-3,[tg(k),'SLIP'],k==='1'?'w0':'s'+k+'o');P(tg(k),[234,y],[235,y],[235,y-3],[238,y-3]);P('SLIP',[236,y-2],[238,y-2]);});
  // pencere: hedef + (ruzgarda) bir onceki vurus
  OR('o1',242,Y+7,['tgt1','s2o'],'w1');P('tgt1',[235,Y+7],[242,Y+7]); OR('o2',242,Y+21,['tgt2','s3o'],'w2');P('tgt2',[235,Y+21],[242,Y+21]);
  P('s2o',[240,Y+18],[241,Y+18],[241,Y+8],[242,Y+8]);P('s3o',[240,Y+25],[241,Y+25],[241,Y+22],[242,Y+22]); 
  P('w0',[240,Y+4],[246,Y+4],[246,BUS.w0]);P('w1',[244,Y+7],[247,Y+7],[247,BUS.w1]);P('w2',[244,Y+21],[248,Y+21],[248,BUS.w2]);P('w3',[235,Y+28],[249,Y+28],[249,BUS.w3]);
  T(172,Y+47,'8 tabela gidiş, 8 tabela dönüş. Gerideysen bir vuruş erken de sayılır.',1);
  return {comps,texts,leds,trunks,mods};
}
module.exports={build};
