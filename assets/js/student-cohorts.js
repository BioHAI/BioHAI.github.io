/* Floating cohort navigation for the student directory. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BioHAIStudentCohorts=api;})(typeof window==='object'?window:this,function(){
 'use strict';
 function cohortId(degree,year){return 'student-cohort-'+degree+'-'+String(year||'unassigned').replace(/[^a-zA-Z0-9-]/g,'');}
 function navigationGroups(groups){return groups.map(group=>{
  const years=[...new Set(group.members.map(p=>String(p.cohort||'')).filter(Boolean))].sort((a,b)=>Number(b)-Number(a));
  return{id:group.id,label:group.id==='phd'?'博士':'硕士',title:group.zh,years:years.map(year=>({year,id:cohortId(group.id,year),count:group.members.filter(p=>String(p.cohort)===year).length}))};
 }).filter(group=>group.years.length);}
 function compactGroups(rows,active,limit=3){
  const years=rows.flatMap(row=>row.years),index=Math.max(0,years.findIndex(year=>year.id===active));
  const start=Math.max(0,Math.min(index-1,years.length-limit)),visible=new Set(years.slice(start,start+limit).map(year=>year.id));
  return rows.map(row=>({...row,years:row.years.filter(year=>visible.has(year.id))})).filter(row=>row.years.length);
 }
 function currentSection(sections,line){let selected=sections[0]?.id||'';for(const section of sections){if(section.top>line)break;selected=section.id;}return selected;}
 function createComponent(Vue,env=window){
  const {ref,computed,watch,onMounted,onBeforeUnmount,nextTick}=Vue;
  return{props:{groups:{type:Array,required:true}},emits:['layout'],setup(props,{emit}){
   const nav=ref(null),active=ref(''),expanded=ref(false),inView=ref(false),toggleButton=ref(null),showAll=ref(false),rows=computed(()=>navigationGroups(props.groups));
   const visibleRows=computed(()=>showAll.value?rows.value:compactGroups(rows.value,active.value)),canExpand=computed(()=>rows.value.reduce((total,row)=>total+row.years.length,0)>3);
   const doc=env.document;let frame=0,observer,headerHeight=90,navHeight=104,disposed=false;
   function updateActive(){
    frame=0;if(disposed)return;
    const directory=doc.getElementById('student-directory');
    const bounds=directory?.getBoundingClientRect();
    inView.value=!!bounds&&bounds.top<env.innerHeight-80&&bounds.bottom>headerHeight+80;
    const sections=[...(directory?.querySelectorAll('[data-student-cohort]')||[])].map(node=>({id:node.id,top:node.getBoundingClientRect().top}));
    active.value=currentSection(sections,headerHeight+32);
   }
   function schedule(){if(!frame&&!disposed)frame=env.requestAnimationFrame(updateActive);}
   function measure(){
    const header=doc.querySelector('.site-header');
    const nextHeader=Math.ceil(header?.getBoundingClientRect().height||90),nextNav=Math.ceil(nav.value?.getBoundingClientRect().height||104);
    if(nextHeader!==headerHeight||nextNav!==navHeight){headerHeight=nextHeader;navHeight=nextNav;emit('layout',{header:headerHeight,nav:navHeight});}
    schedule();
   }
   function jump(id,updateURL=true,animated=true,keyboard=false){
    const target=doc.getElementById(id);if(!target)return;
    active.value=id;
    if(updateURL)env.history.replaceState(null,'',env.location.pathname+env.location.search+'#'+id);
    const reduced=env.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const offset=headerHeight+20;
    const top=Math.max(0,target.getBoundingClientRect().top+env.scrollY-offset);
    env.scrollTo({top,behavior:animated&&!reduced?'smooth':'instant'});
    if(keyboard)target.querySelector('[data-cohort-heading]')?.focus({preventScroll:true});
    expanded.value=false;
    schedule();
   }
   function followHash(animated=true){
    const id=env.location.hash.slice(1);
    if(id==='student-directory'||rows.value.some(row=>row.years.some(year=>year.id===id)))jump(id,false,animated);
   }
   const onHash=()=>followHash();
   async function revealActive(){
    await nextTick();if(disposed)return;
    const panel=nav.value,link=panel?.querySelector('[aria-current="location"]');if(!link||!panel.clientHeight)return;
    const item=link.getBoundingClientRect(),viewport=panel.getBoundingClientRect();
    if(item.top<viewport.top+8)panel.scrollTop+=item.top-viewport.top-8;
    else if(item.bottom>viewport.bottom-8)panel.scrollTop+=item.bottom-viewport.bottom+8;
   }
   watch(active,revealActive);watch(expanded,revealActive);watch(showAll,revealActive);
   function onKey(event){if(event.key==='Escape'&&expanded.value){expanded.value=false;toggleButton.value?.focus();}}
   watch(()=>props.groups,async()=>{await nextTick();if(!disposed)measure();},{deep:true});
   onMounted(async()=>{
    await nextTick();if(disposed)return;
    measure();
    if('ResizeObserver' in env){observer=new env.ResizeObserver(measure);const header=doc.querySelector('.site-header');if(header)observer.observe(header);if(nav.value)observer.observe(nav.value);}
    env.addEventListener('scroll',schedule,{passive:true});env.addEventListener('resize',measure,{passive:true});env.addEventListener('hashchange',onHash);env.addEventListener('keydown',onKey);
    followHash(false);
   });
   onBeforeUnmount(()=>{disposed=true;observer?.disconnect();env.cancelAnimationFrame(frame);env.removeEventListener('scroll',schedule);env.removeEventListener('resize',measure);env.removeEventListener('hashchange',onHash);env.removeEventListener('keydown',onKey);});
   return{nav,toggleButton,rows,visibleRows,canExpand,showAll,active,expanded,inView,jump};
  },template:`<aside v-if="rows.length" class="student-cohort-dock" :class="{'is-expanded':expanded,'is-visible':inView}"><button ref="toggleButton" type="button" class="cohort-nav-toggle" :aria-expanded="expanded" aria-controls="student-cohort-links" :aria-label="expanded?'收起年级导航':'展开年级导航'" @click="expanded=!expanded">年级<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 5 5 5-5 5"/></svg></button><nav ref="nav" id="student-cohort-links" class="student-cohort-nav" aria-label="学生年级跳转"><span class="cohort-nav-title">年级跳转</span><div id="student-cohort-years" class="cohort-nav-groups"><div v-for="row in visibleRows" :key="row.id" class="cohort-nav-row"><span class="cohort-nav-degree">{{row.label}}</span><div class="cohort-year-links"><a v-for="year in row.years" :key="year.id" :href="'#'+year.id" :aria-label="'跳转到 '+year.year+' 级'+row.title" :aria-current="active===year.id?'location':undefined" @click.prevent="jump(year.id,true,true,$event.detail===0)">{{year.year}} 级</a></div></div></div><button v-if="canExpand" type="button" class="cohort-nav-more" :aria-expanded="showAll" aria-controls="student-cohort-years" @click="showAll=!showAll">{{showAll?'收起年级':'展开全部'}}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7 5 5 5-5"/></svg></button></nav></aside>`};
 }
 return{cohortId,navigationGroups,compactGroups,currentSection,createComponent};
});
