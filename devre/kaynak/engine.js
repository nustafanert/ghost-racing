// simulator.io'nun kendi istemci siniflarini Node icinde calistirir (ekran yok)
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT=path.join(__dirname,'../site/js/');
function makeEngine(){
  const noop=()=>{};
  const errors=[];
  const ctx={module:undefined,setTimeout,clearTimeout,Math,JSON,Object,Array,isNaN,parseInt,Date,Error,
    console:{log:(...a)=>{ if(/ERROR/.test(String(a[0]))) errors.push(a.map(String).join(' ')); }},
    window:{}, localStorage:null, initConfig:null};
  ctx.$=()=>({bind:noop,on:noop,prop:noop}); ctx.document={}; ctx.jQuery=ctx.$; ctx.$.fn=ctx.jQuery.fn={};
  vm.createContext(ctx);
  const files=['event.js','config.js','helper.js','shared/tooloptions.js','shared/element.js','shared/element/gate.js',
    'shared/element/andgate.js','shared/element/orgate.js','shared/element/xorgate.js','shared/element/switch.js','shared/element/button.js','shared/element/led.js','shared/element/notgate.js','shared/element/buffergate.js','shared/element/halfadder.js','shared/element/fulladder.js','shared/element/flipflopd.js','shared/element/flipfloprs.js','shared/element/flipflopjk.js','shared/element/shiftregister.js','shared/element/decoder.js','shared/element/mux.js','shared/element/demux.js','shared/element/clock.js','shared/element/segmentdisplay.js','shared/defs.js','shared/boardstorage.js','boardlogic.js','boardevent.js','simulator.js'];
  for(const f of files) vm.runInContext(fs.readFileSync(ROOT+f,'utf8'),ctx,{filename:f});
  ctx.__noop=noop;
  vm.runInContext(`
    Event.on('setTool',__noop);Event.on('updateClock',__noop);Event.on('setClockAvailable',__noop);
    var __sys={mode:0,getMode:function(){return this.mode;},
      renderer:{setDirty:__noop,addDirtyMapQuad:__noop,resizeBoard:__noop,overlayTextAdd:function(){return {};},overlayTextRemove:__noop,overlayTextSetFloating:__noop,overlayTextUnsetFloating:__noop,reset:__noop},
      tool:{getTool:function(){return 1;}},
      transaction:{addEvent:__noop,start:__noop,commit:function(){__board.logic.onCommit();},reset:__noop}};
    Event.on('setMode',function(m){__sys.mode=m;});
    var __board={};
    __board.logic=new BoardLogic(__sys,__board);
    __board.storage=new BoardStorage(__sys,__board,{versionLogic:1,versionStorage:1,token:null,quadSize:16});
    __board.event=new BoardEventManager(__sys,__board);
    var __sim=new Simulator(__sys,__board); __sim.syncTicks=true; __sys.simulator=__sim;
  `,ctx);
  return {ctx,errors,board:ctx.__board,sim:ctx.__sim,Event:ctx.Event,sys:ctx.__sys};
}
module.exports={makeEngine};
if(require.main===module){
  const e=makeEngine();
  const L=e.board.logic;
  console.log('ffd',L.addElement('ffd',[10,10],{dir:0},[3]));
  console.log('clk',L.addElement('clock',[2,10],{dir:0},[]));
  console.log('wire',L.addWire({geo:[[6,12],[10,12]]}));
  console.log('fb',L.addWire({geo:[[14,12],[16,12]]}),L.addWire({geo:[[16,12],[16,8]]}),L.addWire({geo:[[8,8],[16,8]]}),L.addWire({geo:[[8,8],[8,10]]}),L.addWire({geo:[[8,10],[10,10]]}));
  L.onCommit();
  e.Event.send('setMode',1); e.sim.startStableClock();
  let last=null,out=[];const ff=e.board.storage.elementsGlo[0];
  for(let i=0;i<60;i++){e.sim.singleTick(); if(ff.state!==last){out.push(i+':'+ff.state);last=ff.state;}}
  console.log(out.join(' '),'errors',e.errors);
}
