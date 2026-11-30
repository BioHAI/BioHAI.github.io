'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {createComponent}=require('../assets/js/member-photo.js');
function harness(){
 const cleanup=[],focused=[],opener={isConnected:true,focus:options=>focused.push(options)},env={document:{activeElement:opener}};
 const Vue={ref:value=>({value}),nextTick:async()=>{},onBeforeUnmount:fn=>cleanup.push(fn)};
 let api;const state=createComponent(Vue,env).setup({}, {expose:value=>{api=value;}});
 const dialog={open:false,showModal(){this.open=true;},close(){this.open=false;state.onClose();},getBoundingClientRect:()=>({left:20,top:20,right:500,bottom:600})};
 state.dialog.value=dialog;return{state,api,dialog,cleanup,focused};
}
test('Opening a member uses the full photo, resets errors, and closing restores focus',async()=>{
 const {state,api,dialog,focused}=harness();
 await api.open({name:'成员',image:'portrait.webp',thumbnail:'small.webp'});
 assert.equal(dialog.open,true);assert.equal(state.person.value.image,'portrait.webp');assert.equal(state.loading.value,true);
 state.failed.value=true;state.loading.value=false;state.close();
 assert.equal(state.person.value,null);assert.equal(state.failed.value,false);assert.deepEqual(focused,[{preventScroll:true}]);
 await api.open({name:'另一成员',image:'another.jpg'});assert.equal(state.loading.value,true);assert.equal(state.failed.value,false);
});
test('Only clicks outside the dialog dismiss it; missing portraits do not open a dialog',async()=>{
 const {state,api,dialog,cleanup}=harness();
 await api.open({name:'没有照片'});assert.equal(dialog.open,false);
 await api.open({name:'成员',image:'portrait.webp'});
 state.onBackdrop({target:{},clientX:0,clientY:0});assert.equal(dialog.open,true);
 state.onBackdrop({target:dialog,clientX:25,clientY:25});assert.equal(dialog.open,true);
 state.onBackdrop({target:dialog,clientX:5,clientY:25});assert.equal(dialog.open,false);
 await api.open({image:'portrait.webp'});cleanup[0]();assert.equal(dialog.open,false);
});
