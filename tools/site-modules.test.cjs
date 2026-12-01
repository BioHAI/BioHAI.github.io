'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {validateConfig,validateModule,safeLink,selectModules,readEmbedded}=require('../assets/js/site-modules.js');
const record=(id,type='notice',extra={})=>({id,type,title:'测试模块',subtitle:'',enabled:true,pages:['home'],position:'after-hero',items:[{title:'资源或问题',text:'正文与答案',url:'People.html'}],...extra});
test('Page and placement selection preserves editorial order and excludes hidden modules',()=>{
 const config=validateConfig({version:1,modules:[record('third'),record('hidden','notice',{enabled:false}),record('people','notice',{pages:['people']}),record('footer','faq',{position:'after-content'}),record('first')]});
 assert.deepEqual(selectModules(config,'home','after-hero').map(m=>m.id),['third','first']);
 assert.deepEqual(selectModules(config,'home','after-content').map(m=>m.id),['footer']);
 assert.deepEqual(selectModules(config,'people','after-hero').map(m=>m.id),['people']);
});
test('Each module template validates its actual content and limits without interpreting markup',()=>{
 for(const type of ['notice','cards','links','faq'])assert.equal(validateModule(record(type,type)).type,type);
 const raw=record('plain');raw.items[0].text='<script>alert(1)</script>';assert.equal(validateModule(raw).items[0].text,raw.items[0].text);
 for(const overrides of [{pages:[]},{pages:['unknown']},{enabled:'false'},{position:'floating'},{items:[]},{items:Array(13).fill({title:'test'})}])assert.throws(()=>validateModule(record('invalid','cards',overrides)));
 assert.throws(()=>validateModule(record('faq','faq',{items:[{title:'没有答案'}]})),/答案/);
 assert.throws(()=>validateModule(record('links','links',{items:[{title:'没有链接'}]})),/链接/);
 assert.throws(()=>validateConfig({version:1,modules:[record('same'),record('same')]}),/重复/);
 assert.throws(()=>validateConfig({version:1,settings:{visitorMap:'false'},modules:[]}),/开关/);
});
test('Links allow explicit web, email and known local pages; unsafe protocols and paths are rejected',()=>{
 for(const url of ['https://example.org/data','mailto:lab@hnu.edu.cn','People.html?q=test#student-directory','#latest-research'])assert.equal(safeLink(url),url);
 for(const url of ['javascript:alert(1)','data:text/html,test','//evil.example','https://user:password@example.org','../.local-admin/config','People.html.evil','People.html\\evil']){
  assert.throws(()=>safeLink(url),url);
 }
 assert.throws(()=>validateModule(record('image','cards',{items:[{title:'图',image:'images/../secret.png'}]})),/上传/);
});
test('A missing or malformed optional configuration cannot prevent the website from opening',()=>{
 for(const doc of [{getElementById:()=>null},{getElementById:()=>({textContent:'not json'})},{getElementById:()=>({textContent:'{"version":2}'})}]){
  assert.deepEqual(readEmbedded(doc),{version:1,settings:{visitorMap:true,collaboration:true},modules:[]});
 }
});
