/* Floating cohort navigation for the student directory. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BioHAIStudentCohorts=api;})(typeof window==='object'?window:this,function(){
 'use strict';
 function cohortId(degree,year){return 'student-cohort-'+degree+'-'+String(year||'unassigned').replace(/[^a-zA-Z0-9-]/g,'');}
 function navigationGroups(groups){return groups.map(group=>{
  const years=[...new Set(group.members.map(p=>String(p.cohort||'')).filter(Boolean))].sort((a,b)=>Number(b)-Number(a));
  return{id:group.id,label:group.id==='phd'?'博士':'硕士',title:group.zh,years:years.map(year=>({year,id:cohortId(group.id,year),count:group.members.filter(p=>String(p.cohort)===year).length}))};
 }).filter(group=>group.years.length);}
 function currentSection(sections,line){let selected=sections[0]?.id||'';for(const section of sections){if(section.top>line)break;selected=section.id;}return selected;}
 function createComponent(Vue,env=window){
  const {ref,computed,watch,onMounted,onBeforeUnmount,nextTick}=Vue;
  return{props:{groups:{type:Array,required:true}},emits:['layout'],setup(props,{emit}){
   const nav=ref(null),active=ref(''),rows=computed(()=>navigationGroups(props.groups));
   const doc=env.document;let frame=0,observer,headerHeight=90,navHeight=104,disposed=false;
   function updateActive(){
    frame=0;if(disposed)return;
    const directory=doc.getElementById('student-directory');
    const sections=[...(directory?.querySelectorAll('[data-student-cohort]')||[])].map(node=>({id:node.id,top:node.getBoundingClientRect().top}));
    active.value=currentSection(sections,headerHeight+navHeight+32);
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
    const offset=id==='student-directory'?headerHeight+20:headerHeight+navHeight+24;
    const top=Math.max(0,target.getBoundingClientRect().top+env.scrollY-offset);
    env.scrollTo({top,behavior:animated&&!reduced?'smooth':'instant'});
    if(keyboard)target.querySelector('[data-cohort-heading]')?.focus({preventScroll:true});
    schedule();
   }
   function followHash(animated=true){
    const id=env.location.hash.slice(1);
    if(id==='student-directory'||rows.value.some(row=>row.years.some(year=>year.id===id)))jump(id,false,animated);
   }
   const onHash=()=>followHash();
   watch(active,async()=>{
    await nextTick();if(disposed)return;
    const link=nav.value?.querySelector('[aria-current="location"]'),track=link?.parentElement;if(!track)return;
    const left=link.offsetLeft,right=left+link.offsetWidth;
    if(left<track.scrollLeft)track.scrollLeft=Math.max(0,left-4);
    else if(right>track.scrollLeft+track.clientWidth)track.scrollLeft=right-track.clientWidth+4;
   });
   watch(()=>props.groups,async()=>{await nextTick();if(!disposed)measure();},{deep:true});
   onMounted(async()=>{
    await nextTick();if(disposed)return;
    measure();
    if('ResizeObserver' in env){observer=new env.ResizeObserver(measure);const header=doc.querySelector('.site-header');if(header)observer.observe(header);if(nav.value)observer.observe(nav.value);}
    env.addEventListener('scroll',schedule,{passive:true});env.addEventListener('resize',measure,{passive:true});env.addEventListener('hashchange',onHash);
    followHash(false);
   });
   onBeforeUnmount(()=>{disposed=true;observer?.disconnect();env.cancelAnimationFrame(frame);env.removeEventListener('scroll',schedule);env.removeEventListener('resize',measure);env.removeEventListener('hashchange',onHash);});
   return{nav,rows,active,jump};
  },template:`<nav ref="nav" v-if="rows.length" class="student-cohort-nav" aria-label="学生年级跳转"><span class="cohort-nav-title">年级跳转</span><div class="cohort-nav-groups"><div v-for="row in rows" :key="row.id" class="cohort-nav-row"><span class="cohort-nav-degree">{{row.label}}</span><div class="cohort-year-links"><a v-for="year in row.years" :key="year.id" :href="'#'+year.id" :aria-label="'跳转到 '+year.year+' 级'+row.title+'，'+year.count+' 人'" :aria-current="active===year.id?'location':undefined" @click.prevent="jump(year.id,true,true,$event.detail===0)">{{year.year}} 级<span>{{year.count}}</span></a></div></div></div></nav>`};
 }
 return{cohortId,navigationGroups,currentSection,createComponent};
});
