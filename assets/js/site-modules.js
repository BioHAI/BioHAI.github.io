/* Shared by the public website and local studio. Content is rendered as text, never HTML. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BioHAIModules=api;})(typeof window!=='undefined'?window:globalThis,function(){
 'use strict';
 const PAGES=[{id:'home',label:'首页',file:'index.html'},{id:'people',label:'团队成员',file:'People.html'},{id:'publications',label:'论文成果',file:'Publication.html'},{id:'news',label:'新闻动态',file:'News.html'},{id:'research',label:'研究方向',file:'Research.html'},{id:'openings',label:'加入我们',file:'Openings.html'},{id:'alumni',label:'毕业校友',file:'OtherStu.html'}];
 const TYPES=[{id:'notice',label:'公告',description:'发布招生、讲座或团队通知',symbol:'01'},{id:'cards',label:'图文卡片',description:'展示项目、研究平台或专题',symbol:'02'},{id:'links',label:'资源链接',description:'汇集代码、数据集与常用资源',symbol:'03'},{id:'faq',label:'常见问答',description:'让申请流程与常见问题更清晰',symbol:'04'}];
 const POSITIONS=[{id:'after-hero',label:'页面介绍下方'},{id:'after-content',label:'主要内容下方'}];
 const DEFAULTS={version:1,settings:{visitorMap:true,collaboration:true},modules:[]};
 function text(value,max,label){if(value==null)return '';if(typeof value!=='string'||value.length>max)throw Error(label+'格式不正确或过长');return value.trim();}
 function required(value,label){if(!value)throw Error('请填写'+label);return value;}
 function safeLink(value){
  const s=text(value,2000,'链接');if(!s)return '';
  if(/[\s\\\u0000-\u001f]/.test(s))throw Error('链接不能包含空格或反斜线');
  if(/^#[a-zA-Z][\w-]*$/.test(s))return s;
  if(PAGES.some(p=>s===p.file||s.startsWith(p.file+'?')||s.startsWith(p.file+'#')))return s;
  if(/^mailto:[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(s))return s;
  try{const u=new URL(s);if(!['https:','http:'].includes(u.protocol)||u.username||u.password)throw Error();return u.href;}catch{throw Error('链接请使用 http / https 地址、邮箱链接或站内页面名称');}
 }
 function safeImage(value){const s=text(value,1000,'图片');if(!s)return '';if(!/^images\/[a-zA-Z0-9_/.-]+\.(?:png|jpe?g|webp)$/i.test(s)||s.split('/').some(p=>p==='..'||p===''))throw Error('图片请通过上传选择');return s;}
 function validateModule(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('模块内容不正确');
  const id=required(text(input.id,100,'模块编号'),'模块编号');if(!/^[a-zA-Z][\w-]*$/.test(id))throw Error('模块编号不正确');
  if(!TYPES.some(t=>t.id===input.type))throw Error('请选择模块类型');
  if(!POSITIONS.some(p=>p.id===input.position))throw Error('请选择展示位置');
  if(!Array.isArray(input.pages)||!input.pages.length||input.pages.some(p=>!PAGES.some(x=>x.id===p)))throw Error('请至少选择一个有效页面');
  if(typeof input.enabled!=='boolean')throw Error('模块显示状态不正确');
  const title=required(text(input.title,160,'模块标题'),'模块标题');
  if(!Array.isArray(input.items)||!input.items.length||input.items.length>(input.type==='notice'?1:12))throw Error(input.type==='notice'?'公告应包含一条内容':'每个模块需包含 1–12 条内容');
  const items=input.items.map((item,i)=>{
   if(!item||typeof item!=='object')throw Error('第 '+(i+1)+' 条内容不正确');
   const result={title:text(item.title,160,'条目标题'),text:text(item.text,4000,'正文'),url:safeLink(item.url),linkLabel:text(item.linkLabel,60,'链接文字'),image:safeImage(item.image),thumbnail:safeImage(item.thumbnail)};
   if(input.type!=='notice')required(result.title,'第 '+(i+1)+' 条的'+(input.type==='faq'?'问题':'标题'));
   if(['notice','faq'].includes(input.type))required(result.text,input.type==='faq'?'问题答案':'公告内容');
   if(input.type==='links')required(result.url,'资源链接');
   if(input.type!=='cards'){result.image='';result.thumbnail='';}
   return result;
  });
  return{id,type:input.type,title,subtitle:text(input.subtitle,500,'模块简介'),pages:[...new Set(input.pages)],position:input.position,enabled:input.enabled,items};
 }
 function validateConfig(input){
  if(!input||input.version!==1||!Array.isArray(input.modules)||input.modules.length>40)throw Error('模块配置版本不正确，最多支持 40 个模块');
  const settings={...DEFAULTS.settings,...input.settings};for(const key of Object.keys(DEFAULTS.settings))if(typeof settings[key]!=='boolean')throw Error('页面功能开关不正确');
  const modules=input.modules.map(validateModule);if(new Set(modules.map(m=>m.id)).size!==modules.length)throw Error('模块编号重复');
  return{version:1,settings:{visitorMap:settings.visitorMap,collaboration:settings.collaboration},modules};
 }
 function selectModules(config,page,position){return(config?.modules||[]).filter(m=>m.enabled&&m.pages.includes(page)&&m.position===position);}
 function readEmbedded(doc){try{return validateConfig(JSON.parse(doc.getElementById('site-modules-config').textContent));}catch{return JSON.parse(JSON.stringify(DEFAULTS));}}
 function createComponents(Vue){
  const ModuleBlock={props:{module:{type:Object,required:true},assetPrefix:{type:String,default:''},preview:{type:Boolean,default:false}},setup(props){
   const failed=Vue.ref({});Vue.watch(()=>props.module.items.map(item=>item.image+item.thumbnail+item._previewUrl).join(),()=>{failed.value={};});
   const href=url=>{try{const clean=safeLink(url);return PAGES.some(p=>clean.startsWith(p.file))?props.assetPrefix+clean:clean;}catch{return '';}};
   const imageUrl=item=>props.preview&&item._previewUrl?item._previewUrl:props.assetPrefix+(item.thumbnail||item.image||'');
   const external=url=>props.preview||/^https?:/.test(href(url))?{target:'_blank',rel:'noopener noreferrer'}:{};
   return{href,imageUrl,external,failed};
  },template:`<section class="content-module" :class="'module-'+module.type" :id="'module-'+module.id" :aria-labelledby="'module-title-'+module.id">
   <header class="module-heading"><h2 :id="'module-title-'+module.id">{{module.title||'模块标题'}}</h2><p v-if="module.subtitle">{{module.subtitle}}</p></header>
   <div v-if="module.type==='notice'" class="module-notice-body"><p>{{module.items[0]?.text}}</p><a v-if="href(module.items[0]?.url)" class="module-link" :href="href(module.items[0].url)" v-bind="external(module.items[0].url)">{{module.items[0].linkLabel||'了解详情'}} <span aria-hidden="true">↗</span></a></div>
   <div v-else-if="module.type==='cards'" class="module-card-grid" :style="{'--module-columns':Math.min(3,module.items.length)}"><article v-for="(item,i) in module.items" :key="i" class="module-card"><div v-if="(item.image||item._previewUrl)&&!failed[i]" class="module-card-visual"><img :src="imageUrl(item)" :alt="item.title" loading="lazy" decoding="async" @error="failed[i]=true"></div><div class="module-card-body"><h3>{{item.title||'卡片标题'}}</h3><p v-if="item.text">{{item.text}}</p><a v-if="href(item.url)" class="module-link" :href="href(item.url)" v-bind="external(item.url)">{{item.linkLabel||'了解更多'}} <span aria-hidden="true">↗</span></a></div></article></div>
   <div v-else-if="module.type==='links'" class="module-resource-grid" :style="{'--module-columns':Math.min(3,module.items.length)}"><a v-for="(item,i) in module.items" :key="i" class="module-resource" :href="href(item.url)||undefined" v-bind="external(item.url)"><span><strong>{{item.title||'资源名称'}}</strong><span v-if="item.text">{{item.text}}</span><small v-if="item.linkLabel">{{item.linkLabel}}</small></span><span class="module-resource-arrow" aria-hidden="true">↗</span></a></div>
   <div v-else-if="module.type==='faq'" class="module-faq-list"><details v-for="(item,i) in module.items" :key="i"><summary>{{item.title||'问题'}}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><div><p>{{item.text}}</p><a v-if="href(item.url)" class="module-link" :href="href(item.url)" v-bind="external(item.url)">{{item.linkLabel||'了解更多'}} <span aria-hidden="true">↗</span></a></div></details></div>
  </section>`};
  const SiteModules={components:{ModuleBlock},props:['config','page','position'],setup(props){return{visible:Vue.computed(()=>selectModules(props.config,props.page,props.position))};},template:`<div v-if="visible.length" class="wrap site-module-stack"><ModuleBlock v-for="item in visible" :key="item.id" :module="item"/></div>`};
  return{ModuleBlock,SiteModules};
 }
 return{PAGES,TYPES,POSITIONS,DEFAULTS,safeLink,validateModule,validateConfig,selectModules,readEmbedded,createComponents};
});
