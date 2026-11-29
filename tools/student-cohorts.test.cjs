'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {cohortId,navigationGroups,compactGroups,currentSection,createComponent}=require('../assets/js/student-cohorts.js');
test('Navigation follows visible cohorts and separates doctoral and master years',()=>{
 const groups=[{id:'phd',zh:'博士研究生',members:[{cohort:'2025'},{cohort:'2027'},{cohort:'2025'}]},{id:'master',zh:'硕士研究生',members:[{cohort:'2025'}]}];
 const rows=navigationGroups(groups);assert.deepEqual(rows[0].years.map(y=>[y.year,y.count]),[['2027',1],['2025',2]]);
 assert.notEqual(rows[0].years[1].id,rows[1].years[0].id);assert.equal(cohortId('phd','2025'),rows[0].years[1].id);
 assert.deepEqual(navigationGroups([{...groups[0],members:[]}]),[]);
 assert.deepEqual(navigationGroups([{...groups[1],members:[{cohort:'2024'}]}])[0].years.map(y=>y.year),['2024']);
});
test('Scroll tracking handles the first, repeated-year and final cohort boundaries',()=>{
 const sections=[{id:'phd-2026',top:-100},{id:'phd-2025',top:300},{id:'master-2026',top:900}];
 assert.equal(currentSection(sections,-200),'phd-2026');assert.equal(currentSection(sections,300),'phd-2025');assert.equal(currentSection(sections,1000),'master-2026');assert.equal(currentSection([],200),'');
});
test('Collapsed navigation shows only three cohorts and keeps the current year visible across degree boundaries',()=>{
 const rows=navigationGroups([{id:'phd',members:[2026,2025,2024,2023].map(cohort=>({cohort}))},{id:'master',members:[2025,2024,2023].map(cohort=>({cohort}))}]);
 const ids=active=>compactGroups(rows,active).flatMap(row=>row.years.map(year=>year.id));
 assert.deepEqual(ids(''),rows[0].years.slice(0,3).map(year=>year.id));
 for(const year of rows.flatMap(row=>row.years)){assert.equal(ids(year.id).length,3);assert.ok(ids(year.id).includes(year.id));}
 assert.deepEqual(compactGroups([],''),[]);
 assert.deepEqual(compactGroups(rows.slice(1),''),rows.slice(1));
 assert.equal(compactGroups([{...rows[0],years:rows[0].years.slice(0,1)}],'')[0].years.length,1);
});
test('Navigation measures sticky offsets, honors deep links and reduced motion, and cleans up listeners',async()=>{
 const mounted=[],unmounted=[],listeners=new Map(),frames=new Map(),events=[],refs=[];let nextFrame=0,disconnected=false;
 const Vue={ref:value=>{const r={value};refs.push(r);return r;},computed:get=>({get value(){return get();}}),watch(){},nextTick:async()=>{},onMounted:fn=>mounted.push(fn),onBeforeUnmount:fn=>unmounted.push(fn)};
 const heading={focus:options=>events.push(['focus',options])};
 const target={getBoundingClientRect:()=>({top:1000}),querySelector:()=>heading};
 const directory={getBoundingClientRect:()=>({top:80,bottom:2000}),querySelectorAll:()=>[{id:'student-cohort-phd-2025',getBoundingClientRect:()=>({top:120})}]};
 const header={getBoundingClientRect:()=>({height:76})},nav={getBoundingClientRect:()=>({height:123})};
 const env={document:{getElementById:id=>id==='student-directory'?directory:target,querySelector:()=>header},innerHeight:800,scrollY:500,scrollTo:options=>events.push(['scroll',options]),location:{pathname:'/People.html',search:'?q=test',hash:'#student-cohort-phd-2025'},history:{replaceState:(_a,_b,url)=>events.push(['url',url])},matchMedia:()=>({matches:true}),requestAnimationFrame:fn=>{frames.set(++nextFrame,fn);return nextFrame;},cancelAnimationFrame:id=>frames.delete(id),addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:(name,fn)=>{assert.equal(listeners.get(name),fn);listeners.delete(name);},ResizeObserver:class{observe(){}disconnect(){disconnected=true;}}};
 const layouts=[],component=createComponent(Vue,env),state=component.setup({groups:[{id:'phd',zh:'博士研究生',members:[{cohort:'2025'}]}]},{emit:(_name,value)=>layouts.push(value)});refs[0].value=nav;
 await mounted[0]();assert.deepEqual(layouts.at(-1),{header:76,nav:123});assert.deepEqual(events.find(e=>e[0]==='scroll')[1],{top:1404,behavior:'instant'});assert.ok(!events.some(e=>e[0]==='url'||e[0]==='focus'));
 state.expanded.value=true;state.jump('student-cohort-phd-2025',true,true,true);assert.equal(state.expanded.value,false);assert.equal(events.find(e=>e[0]==='url')[1],'/People.html?q=test#student-cohort-phd-2025');assert.deepEqual(events.find(e=>e[0]==='focus')[1],{preventScroll:true});
 listeners.get('scroll')();listeners.get('scroll')();assert.equal(frames.size,1);
 [...frames.values()][0]();assert.equal(state.active.value,'student-cohort-phd-2025');assert.equal(state.inView.value,true);frames.clear();listeners.get('scroll')();
 state.expanded.value=true;listeners.get('keydown')({key:'Escape'});assert.equal(state.expanded.value,false);
 directory.getBoundingClientRect=()=>({top:900,bottom:2000});[...frames.values()][0]();assert.equal(state.inView.value,false);frames.clear();listeners.get('scroll')();
 unmounted[0]();assert.equal(frames.size,0);assert.equal(listeners.size,0);assert.equal(disconnected,true);
});
