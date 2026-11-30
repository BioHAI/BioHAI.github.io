/* Original portraits are loaded only when a member photo is opened. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BioHAIMemberPhoto=api;})(typeof window==='object'?window:this,function(){
 'use strict';
 function createComponent(Vue,env=window){
  const {ref,nextTick,onBeforeUnmount}=Vue;
  return{setup(_props,{expose}){
   const dialog=ref(null),person=ref(null),loading=ref(false),failed=ref(false);let opener;
   async function open(member){
    if(!member?.image)return;
    opener=env.document.activeElement;person.value=member;loading.value=true;failed.value=false;
    await nextTick();if(!dialog.value)return;
    if(!dialog.value.open)dialog.value.showModal();
   }
   function close(){dialog.value?.close();}
   function onClose(){person.value=null;loading.value=false;failed.value=false;if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;}
   function onBackdrop(event){
    if(event.target!==dialog.value)return;
    const bounds=dialog.value.getBoundingClientRect();
    if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)close();
   }
   onBeforeUnmount(()=>{if(dialog.value?.open)dialog.value.close();});
   expose({open});return{dialog,person,loading,failed,close,onClose,onBackdrop};
  },template:`<dialog ref="dialog" class="member-photo-dialog" aria-labelledby="member-photo-title" @click="onBackdrop" @close="onClose"><template v-if="person"><header class="member-photo-header"><div><h2 id="member-photo-title">{{person.name}}</h2><p v-if="person.rankZh||person.roleLabel">{{person.rankZh||person.roleLabel}}<span v-if="person.cohort"> · {{person.cohort}} 级</span></p></div><button type="button" class="member-photo-close" autofocus aria-label="关闭照片预览" @click="close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header><div class="member-photo-stage" :aria-busy="loading"><p v-if="loading" class="member-photo-status" role="status">正在加载照片…</p><img :key="person.image" :src="person.image" :alt="person.name+'的照片大图'" :class="{'is-loading':loading,'has-failed':failed}" decoding="async" @load="loading=false" @error="loading=false;failed=true"><p v-if="failed" class="member-photo-status" role="status">照片暂时无法加载，请稍后重试</p></div></template></dialog>`};
 }
 return{createComponent};
});
