'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../assets/js/loading-guard.js'),'utf8');
function harness(){
 const caption={textContent:'正在载入内容'},loader={dataset:{},querySelector:()=>caption},recovery={hidden:true};
 const callbacks={},listeners=new Map();let reloads=0,cancelled=false;
 const context={document:{getElementById:id=>({'site-loader':loader,'loading-recovery':recovery,'loading-retry':{addEventListener:(type,fn)=>callbacks[type]=fn}}[id])},location:{reload:()=>reloads++},window:{addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:(name,fn)=>{if(listeners.get(name)===fn)listeners.delete(name);}},setTimeout:(fn,delay)=>{callbacks.timeout=fn;assert.equal(delay,10000);return 1;},clearTimeout:id=>{assert.equal(id,1);cancelled=true;}};
 vm.runInNewContext(source,context);
 return{caption,loader,recovery,callbacks,listeners,complete:()=>context.window.BioHAILoading.complete(),get reloads(){return reloads;},get cancelled(){return cancelled;}};
}
test('Slow boot offers a retry even without Vue or the application bundle',()=>{
 const h=harness();assert.equal(h.recovery.hidden,true);h.callbacks.timeout();
 assert.equal(h.recovery.hidden,false);assert.equal(h.loader.dataset.state,'slow');
 h.callbacks.click();assert.equal(h.reloads,1);
});
test('Normal boot cancels the watchdog and ignores late callbacks',()=>{
 const h=harness();h.complete();assert.equal(h.cancelled,true);assert.equal(h.listeners.size,0);
 h.callbacks.timeout();assert.equal(h.recovery.hidden,true);
});
test('Script failures reveal recovery immediately; image errors do not',()=>{
 const h=harness();h.listeners.get('error')({target:{tagName:'IMG'}});assert.equal(h.recovery.hidden,true);
 h.listeners.get('error')({target:{tagName:'SCRIPT'}});assert.equal(h.recovery.hidden,false);
 h.complete();assert.equal(h.listeners.size,0);
});
