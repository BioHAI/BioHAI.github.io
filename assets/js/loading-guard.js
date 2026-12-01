/* Inlined after the loading shell so recovery also works when deferred scripts fail. */
(() => {
  'use strict';
  const loader=document.getElementById('site-loader');
  if(!loader)return;
  const recovery=document.getElementById('loading-recovery');
  const retry=document.getElementById('loading-retry');
  let completed=false;
  function reveal(){
    if(completed)return;
    loader.dataset.state='slow';
    recovery.hidden=false;
    loader.querySelector('.site-loader-caption span').textContent='加载比预期稍久';
  }
  function scriptFailed(event){if(event.target?.tagName==='SCRIPT')reveal();}
  const timer=setTimeout(reveal,10000);
  retry.addEventListener('click',()=>location.reload());
  window.addEventListener('error',scriptFailed,true);
  window.BioHAILoading={complete(){
    completed=true;
    clearTimeout(timer);
    window.removeEventListener('error',scriptFailed,true);
  }};
})();
